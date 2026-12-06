import { useState, useEffect, useCallback } from 'react';
import { listItems, deleteItem } from './adminApi';
import { CATEGORIES, FIELD_CONFIG } from './fieldConfig';
import { DINO_TYPES, DINO_ICONS, getDinoLabel } from '../utils/dinoTypes';
import ItemForm from './ItemForm';
import AvailabilityBadge from '../components/AvailabilityBadge';
import styles from './AdminDashboard.module.css';

export default function AdminDashboard({ onLogout, showToast }) {
  const [category, setCategory] = useState('Dinos');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dinoFilter, setDinoFilter] = useState('Wszystkie');
  const [dinoNames, setDinoNames] = useState([]);

  const [formItem, setFormItem] = useState(undefined); // undefined=zamknięty, null=nowy, obj=edycja
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async (cat) => {
    setLoading(true);
    try {
      const data = await listItems(cat);
      setItems(data);
    } catch (e) {
      showToast('Błąd ładowania: ' + e.message, 'err');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // Lista nazw dino (dla selecta w Siodłach).
  useEffect(() => {
    listItems('Dinos')
      .then(d => setDinoNames(d.map(x => x.name).filter(Boolean)))
      .catch(() => {});
  }, []);

  useEffect(() => { load(category); }, [category, load]);

  function changeCategory(cat) {
    setCategory(cat);
    setDinoFilter('Wszystkie');
  }

  const byName = (a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'pl', { sensitivity: 'base' });
  const visibleItems = (category === 'Dinos' && dinoFilter !== 'Wszystkie'
    ? items.filter(it => String(it.type || '').split(',').map(s => s.trim()).includes(dinoFilter))
    : items
  ).slice().sort(byName);

  async function doDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const id = deleteTarget.id;
      await deleteItem(category, id);
      showToast('Usunięto: ' + deleteTarget.name, 'ok');
      setDeleteTarget(null);
      setItems(prev => prev.filter(it => it.id !== id)); // lokalnie, bez refetchu
    } catch (e) {
      showToast('Błąd usuwania: ' + e.message, 'err');
    } finally {
      setDeleting(false);
    }
  }

  function onSaved(savedItem, wasEditing) {
    setFormItem(undefined);
    // Optymistycznie aktualizuj listę lokalnie — bez czekania na ponowny odczyt z Google.
    setItems(prev => wasEditing
      ? prev.map(it => it.id === savedItem.id ? { ...it, ...savedItem } : it)
      : [...prev, savedItem]);
    if (category === 'Dinos') {
      listItems('Dinos').then(d => setDinoNames(d.map(x => x.name).filter(Boolean))).catch(() => {});
    }
  }

  return (
    <div className={styles.dash}>
      <header className={styles.topbar}>
        <span className={styles.brand}>ARK Shop · Panel</span>
        <button className={styles.logout} onClick={onLogout}>Wyloguj</button>
      </header>

      <div className={styles.tabs}>
        {CATEGORIES.map(cat => (
          <button
            key={cat.key}
            className={`${styles.tab} ${category === cat.key ? styles.tabActive : ''}`}
            onClick={() => changeCategory(cat.key)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {category === 'Dinos' && (
        <div className={styles.subfilter}>
          <button
            className={`${styles.chip} ${dinoFilter === 'Wszystkie' ? styles.chipActive : ''}`}
            onClick={() => setDinoFilter('Wszystkie')}
          >Wszystkie</button>
          {DINO_TYPES.map(({ code }) => (
            <button
              key={code}
              className={`${styles.chip} ${dinoFilter === code ? styles.chipActive : ''}`}
              onClick={() => setDinoFilter(code)}
            >
              <span className={styles.chipIcon}>{DINO_ICONS[code]}</span>
              {getDinoLabel(code)}
            </button>
          ))}
        </div>
      )}

      <div className={styles.actions}>
        <span className={styles.count}>{loading ? 'Ładowanie…' : `${visibleItems.length} pozycji`}</span>
        <button className={styles.addBtn} onClick={() => setFormItem(null)}>+ Dodaj nową pozycję</button>
      </div>

      <div className={styles.list}>
        {!loading && visibleItems.length === 0 && (
          <div className={styles.empty}>Brak pozycji. Kliknij „Dodaj nową pozycję”.</div>
        )}
        {visibleItems.map(item => (
          <div key={item.id} className={styles.row}>
            <img
              className={styles.thumb}
              src={item.image_url || '/images/placeholder.jpg'}
              alt={item.name}
              onError={e => { e.target.src = '/images/placeholder.jpg'; }}
            />
            <div className={styles.rowMain}>
              <span className={styles.rowName}>{item.name}</span>
              <span className={styles.rowMeta}>
                {item.quality || item.weapon_type || item.bp_category ||
                  (item.dino_name ? 'Dla: ' + item.dino_name : '') ||
                  (category === 'Dinos' ? `Lvl ${item.level || '?'}` : '')}
              </span>
            </div>
            <span className={styles.badgeWrap}><AvailabilityBadge available={item.available} /></span>
            <span className={styles.rowPrice}>{item.price || '—'}</span>
            <div className={styles.rowBtns}>
              <button className={styles.edit} onClick={() => setFormItem(item)}>Edytuj</button>
              <button className={styles.del} onClick={() => setDeleteTarget(item)}>Usuń</button>
            </div>
          </div>
        ))}
      </div>

      {formItem !== undefined && (
        <ItemForm
          category={category}
          fields={FIELD_CONFIG[category]}
          item={formItem}
          dinoNames={dinoNames}
          onClose={() => setFormItem(undefined)}
          onSaved={onSaved}
          showToast={showToast}
        />
      )}

      {deleteTarget && (
        <div className={styles.overlay} onClick={() => !deleting && setDeleteTarget(null)}>
          <div className={styles.confirm} onClick={e => e.stopPropagation()}>
            <h3>Usunąć pozycję?</h3>
            <p><strong>{deleteTarget.name}</strong> zniknie z oferty. Tej operacji nie można cofnąć.</p>
            <div className={styles.confirmBtns}>
              <button className={styles.cancel} onClick={() => setDeleteTarget(null)} disabled={deleting}>Anuluj</button>
              <button className={styles.confirmDel} onClick={doDelete} disabled={deleting}>
                {deleting ? 'Usuwanie…' : 'Tak, usuń'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
