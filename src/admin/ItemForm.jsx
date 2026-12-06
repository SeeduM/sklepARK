import { useState } from 'react';
import { createItem, updateItem } from './adminApi';
import { uploadImage } from './uploadImage';
import { DINO_TYPES, getDinoLabel } from '../utils/dinoTypes';
import { getStatus, STATUSES, STATUS_CLASS, STATUS_AVAILABLE } from '../utils/status';
import styles from './ItemForm.module.css';

function emptyVariant() {
  return { mut: '', hp_mut: '', dmg_mut: '', stm_mut: '', weight_mut: '', price: '' };
}

// Warianty z komórki JSON; przy edycji starego dinka (bez variants) migruje
// pojedyncze mutacje/cenę do jednego wariantu, żeby nic nie zginęło.
function initVariants(item) {
  if (item && item.variants) {
    try {
      const arr = JSON.parse(item.variants);
      if (Array.isArray(arr) && arr.length) {
        return arr.map(v => ({ ...emptyVariant(), ...v }));
      }
    } catch { /* fallthrough */ }
  }
  if (item && (item.hp_mut || item.dmg_mut || item.stm_mut || item.weight_mut || item.price)) {
    return [{
      mut: '', hp_mut: String(item.hp_mut || ''), dmg_mut: String(item.dmg_mut || ''),
      stm_mut: String(item.stm_mut || ''), weight_mut: String(item.weight_mut || ''),
      price: String(item.price || ''),
    }];
  }
  return [emptyVariant()];
}

function priceSummary(variants) {
  const prices = variants.map(v => String(v.price || '').trim()).filter(Boolean);
  if (prices.length === 0) return '';
  if (prices.length === 1) return prices[0];
  const withNum = prices.map(p => ({ p, n: (p.match(/\d+/) || [])[0] })).filter(x => x.n != null);
  if (withNum.length === 0) return `od ${prices[0]}`;
  withNum.sort((a, b) => Number(a.n) - Number(b.n));
  return `od ${withNum[0].p}`;
}

function initForm(fields, item) {
  const f = {};
  fields.forEach(fld => {
    const cur = item ? item[fld.key] : undefined;
    if (fld.type === 'status') f[fld.key] = item ? getStatus(cur) : STATUS_AVAILABLE;
    else if (fld.type === 'dino-types') f[fld.key] = cur ? String(cur).split(',').map(s => s.trim()).filter(Boolean) : [];
    else if (fld.type === 'variants') f[fld.key] = initVariants(item);
    else f[fld.key] = cur != null ? String(cur) : '';
  });
  return f;
}

export default function ItemForm({ category, fields, item, dinoNames, onClose, onSaved, showToast }) {
  const editing = !!item;
  const [form, setForm] = useState(() => initForm(fields, item));
  const [uploading, setUploading] = useState({});
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  function set(key, val) {
    setForm(f => ({ ...f, [key]: val }));
    if (errors[key]) setErrors(e => ({ ...e, [key]: null }));
  }

  function toggleDinoType(code) {
    setForm(f => {
      const arr = f.type || [];
      return { ...f, type: arr.includes(code) ? arr.filter(c => c !== code) : [...arr, code] };
    });
  }

  function setVariant(idx, key, val) {
    setForm(f => {
      const arr = f.variants.map((v, i) => i === idx ? { ...v, [key]: val } : v);
      return { ...f, variants: arr };
    });
  }
  function addVariant() {
    setForm(f => ({ ...f, variants: [...f.variants, emptyVariant()] }));
  }
  function removeVariant(idx) {
    setForm(f => ({ ...f, variants: f.variants.filter((_, i) => i !== idx) }));
  }
  function moveVariant(idx, dir) {
    setForm(f => {
      const arr = [...f.variants];
      const j = idx + dir;
      if (j < 0 || j >= arr.length) return f;
      [arr[idx], arr[j]] = [arr[j], arr[idx]];
      return { ...f, variants: arr };
    });
  }

  async function onFile(key, file) {
    if (!file) return;
    setUploading(u => ({ ...u, [key]: true }));
    try {
      const url = await uploadImage(file);
      set(key, url);
      showToast('Zdjęcie wgrane ✓', 'ok');
    } catch (e) {
      showToast('Błąd uploadu: ' + e.message, 'err');
    } finally {
      setUploading(u => ({ ...u, [key]: false }));
    }
  }

  function validate() {
    const e = {};
    if (!String(form.name || '').trim()) e.name = 'Podaj nazwę.';
    const hasImageField = fields.some(f => f.key === 'image_url');
    if (hasImageField && !String(form.image_url || '').trim()) e.image_url = 'Dodaj zdjęcie.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(e) {
    e.preventDefault();
    if (saving || Object.values(uploading).some(Boolean)) return;
    if (!validate()) return;

    const payload = {};
    fields.forEach(fld => {
      const v = form[fld.key];
      if (fld.type === 'status') payload[fld.key] = v || STATUS_AVAILABLE;
      else if (fld.type === 'dino-types') payload[fld.key] = (v || []).join(',');
      else if (fld.type === 'variants') {
        const clean = (v || []).filter(row => Object.values(row).some(x => String(x).trim() !== ''));
        payload[fld.key] = JSON.stringify(clean);
        // Cena na karcie = "od najtańszego"; pojedyncze kolumny mutacji czyścimy (żyją teraz w variants).
        payload.price = priceSummary(clean);
        payload.hp_mut = ''; payload.dmg_mut = ''; payload.stm_mut = ''; payload.weight_mut = '';
      }
      else payload[fld.key] = v != null ? String(v) : '';
    });
    if (editing) payload.id = item.id;

    setSaving(true);
    try {
      let savedId = editing ? item.id : null;
      if (editing) {
        await updateItem(category, payload);
      } else {
        const res = await createItem(category, payload);
        savedId = res.id;
      }
      showToast(editing ? 'Zapisano zmiany ✓' : 'Dodano pozycję ✓', 'ok');
      // Optymistycznie: oddaj gotowy wiersz do listy zamiast pełnego refetchu.
      onSaved({ ...payload, id: savedId }, editing);
    } catch (e2) {
      showToast('Błąd zapisu: ' + e2.message, 'err');
      setSaving(false);
    }
  }

  function optionsFor(fld) {
    let opts = fld.dynamic === 'dinoNames' ? (dinoNames || []) : (fld.options || []);
    const cur = form[fld.key];
    if (cur && !opts.includes(cur)) opts = [cur, ...opts]; // zachowaj istniejącą wartość spoza listy
    return opts;
  }

  return (
    <div className={styles.overlay} onClick={() => !saving && onClose()}>
      <form className={styles.modal} onClick={e => e.stopPropagation()} onSubmit={submit}>
        <div className={styles.head}>
          <h2>{editing ? 'Edytuj pozycję' : 'Nowa pozycja'} · {category}</h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Zamknij">×</button>
        </div>

        <div className={styles.fields}>
          {fields.map(fld => (
            <div key={fld.key} className={styles.field}>
              <label className={styles.label}>
                {fld.label}{fld.required && <span className={styles.req}>*</span>}
              </label>

              {fld.type === 'text' && (
                <input className={styles.input} type="text" value={form[fld.key]}
                  placeholder={fld.placeholder || ''} onChange={e => set(fld.key, e.target.value)} />
              )}

              {fld.type === 'number' && (
                <input className={styles.input} type="number" value={form[fld.key]}
                  placeholder={fld.placeholder || ''} onChange={e => set(fld.key, e.target.value)} />
              )}

              {fld.type === 'textarea' && (
                <textarea className={styles.textarea} rows={3} value={form[fld.key]}
                  placeholder={fld.placeholder || ''} onChange={e => set(fld.key, e.target.value)} />
              )}

              {fld.type === 'status' && (
                <div className={styles.statusBtns}>
                  {STATUSES.map(st => (
                    <button type="button" key={st}
                      className={`${styles.statusBtn} ${form[fld.key] === st ? styles[`st_${STATUS_CLASS[st]}`] : ''}`}
                      onClick={() => set(fld.key, st)}>
                      {st}
                    </button>
                  ))}
                </div>
              )}

              {fld.type === 'select' && (
                <select className={styles.input} value={form[fld.key]} onChange={e => set(fld.key, e.target.value)}>
                  <option value="">— wybierz —</option>
                  {optionsFor(fld).map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              )}

              {fld.type === 'dino-types' && (
                <div className={styles.dinoTypes}>
                  {DINO_TYPES.map(({ code }) => (
                    <button type="button" key={code}
                      className={`${styles.dtChip} ${(form.type || []).includes(code) ? styles.dtOn : ''}`}
                      onClick={() => toggleDinoType(code)}>
                      {getDinoLabel(code)}
                    </button>
                  ))}
                </div>
              )}

              {fld.type === 'image' && (
                <div className={styles.imageField}>
                  {form[fld.key] && (
                    <img className={styles.preview} src={form[fld.key]} alt="podgląd" />
                  )}
                  <label className={styles.fileBtn}>
                    {uploading[fld.key] ? 'Wgrywanie…' : (form[fld.key] ? 'Zmień zdjęcie' : 'Wybierz zdjęcie')}
                    <input type="file" accept="image/*" hidden
                      onChange={e => onFile(fld.key, e.target.files[0])} />
                  </label>
                </div>
              )}

              {fld.type === 'variants' && (
                <div className={styles.variants}>
                  {(form[fld.key] || []).map((v, i) => (
                    <div key={i} className={styles.variantRow}>
                      <div className={styles.variantHead}>
                        <input className={styles.vMut} type="text" value={v.mut}
                          placeholder="np. +150" onChange={e => setVariant(i, 'mut', e.target.value)} />
                        <button type="button" className={styles.vMove}
                          onClick={() => moveVariant(i, -1)} disabled={i === 0} aria-label="W górę">↑</button>
                        <button type="button" className={styles.vMove}
                          onClick={() => moveVariant(i, 1)} disabled={i === (form[fld.key] || []).length - 1} aria-label="W dół">↓</button>
                        <button type="button" className={styles.vDel}
                          onClick={() => removeVariant(i)} aria-label="Usuń wariant">×</button>
                      </div>
                      <div className={styles.vStats}>
                        <label>HP mut<input type="number" value={v.hp_mut} placeholder="0"
                          onChange={e => setVariant(i, 'hp_mut', e.target.value)} /></label>
                        <label>DMG mut<input type="number" value={v.dmg_mut} placeholder="0"
                          onChange={e => setVariant(i, 'dmg_mut', e.target.value)} /></label>
                        <label>STM mut<input type="number" value={v.stm_mut} placeholder="0"
                          onChange={e => setVariant(i, 'stm_mut', e.target.value)} /></label>
                        <label>WAGA mut<input type="number" value={v.weight_mut} placeholder="0"
                          onChange={e => setVariant(i, 'weight_mut', e.target.value)} /></label>
                        <label className={styles.vPrice}>Cena<input type="text" value={v.price} placeholder="np. 3000"
                          onChange={e => setVariant(i, 'price', e.target.value)} /></label>
                      </div>
                    </div>
                  ))}
                  <button type="button" className={styles.vAdd} onClick={addVariant}>+ Dodaj wariant</button>
                </div>
              )}

              {fld.hint && <span className={styles.hint}>{fld.hint}</span>}
              {errors[fld.key] && <span className={styles.err}>{errors[fld.key]}</span>}
            </div>
          ))}
        </div>

        <div className={styles.footer}>
          <button type="button" className={styles.cancel} onClick={onClose} disabled={saving}>Anuluj</button>
          <button type="submit" className={styles.save}
            disabled={saving || Object.values(uploading).some(Boolean)}>
            {saving ? 'Zapisywanie…' : (editing ? 'Zapisz zmiany' : 'Dodaj pozycję')}
          </button>
        </div>
      </form>
    </div>
  );
}
