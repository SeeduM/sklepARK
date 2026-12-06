// Konfiguracja pól formularza per kategoria — jedno źródło prawdy dla ItemForm.
// Kolejność pól tu = kolejność w formularzu. `key` musi == nagłówek kolumny w arkuszu.
//
// Typy pól: text | textarea | number | toggle | image | select | dino-types
// - toggle: zapisuje "TRUE"/"FALSE" (spójne z istniejącymi danymi)
// - image: picker pliku + upload Cloudinary → zapis URL do kolumny
// - dino-types: wielokrotny wybór typów dino, zapis jako "wal,lat"
// - select z `options`: jeśli istniejąca wartość spoza listy, ItemForm dołączy ją dynamicznie

export const QUALITIES = ['Primitive', 'Ramshackle', 'Apprentice', 'Journeyman', 'Mastercraft', 'Ascendant'];
export const WEAPON_TYPES = ['Rifle', 'Pistol', 'Shotgun', 'Bow', 'Crossbow', 'Melee', 'Explosive', 'Heavy', 'Turret', 'Inne'];
export const BP_CATEGORIES = ['Weapon', 'Armor', 'Saddle', 'Structure', 'Tool', 'Inne'];

// Kategoria w UI -> dokładna nazwa zakładki w arkuszu (BLUEPRINTS/SERVICES wielkimi!)
export const SHEET_NAME = {
  Dinos: 'Dinos',
  Weapons: 'Weapons',
  Armor: 'Armor',
  Saddles: 'Saddles',
  Blueprints: 'BLUEPRINTS',
  Services: 'SERVICES',
};

export const CATEGORIES = [
  { key: 'Dinos',      label: '🦖 Dinozaury' },
  { key: 'Weapons',    label: '⚔️ Bronie' },
  { key: 'Armor',      label: '🛡️ Zbroje' },
  { key: 'Saddles',    label: '🐎 Siodła' },
  { key: 'Blueprints', label: '📜 Blueprinty' },
  { key: 'Services',   label: '🔧 Usługi' },
];

const F = {
  name:        { key: 'name', label: 'Nazwa', type: 'text', required: true, placeholder: 'np. Rex', hint: 'Nazwa pozycji — widoczna jako tytuł karty.' },
  image:       { key: 'image_url', label: 'Zdjęcie', type: 'image', hint: 'Wybierz plik z komputera — wgra się automatycznie i wstawi link.' },
  available:   { key: 'available', label: 'Status', type: 'status', hint: 'Dostępny / Niedostępny / W przygotowaniu / Na zamówienie.' },
  price:       { key: 'price', label: 'Cena', type: 'text', placeholder: 'np. od 5000 albo 800 d$', hint: 'Tekst dowolny. Zostaw puste → pokaże "z kalkulatora".' },
  description: { key: 'description', label: 'Opis', type: 'textarea', placeholder: 'Krótki opis pozycji', hint: 'Opis widoczny w okienku szczegółów.' },
};

export const FIELD_CONFIG = {
  Dinos: [
    F.name,
    { key: 'type', label: 'Typ dino', type: 'dino-types', hint: 'Zaznacz jeden lub więcej typów (np. walka + latające).' },
    { key: 'level', label: 'Poziom', type: 'number', placeholder: '180', hint: 'Poziom dino (liczba).' },
    F.image,
    F.available,
    F.description,
    { key: 'hp_base', label: 'HP bazowe', type: 'number', placeholder: '4000', hint: 'Punkty życia bazowe (stałe dla dinka).' },
    { key: 'dmg_base', label: 'Obrażenia bazowe', type: 'number', placeholder: '200', hint: 'Bazowe obrażenia melee (stałe).' },
    { key: 'stm_base', label: 'Stamina bazowa', type: 'number', placeholder: '0', hint: 'Bazowa stamina (stała). 0 jeśli nieistotne.' },
    { key: 'weight_base', label: 'Udźwig bazowy', type: 'number', placeholder: '800', hint: 'Bazowy udźwig (stały).' },
    { key: 'variants', label: 'Warianty mutacji', type: 'variants', hint: 'Każdy wariant = inny tier mutacji + cena. Bazowe staty zostają te same. Min. jeden wariant (nawet "+0"). Cena na karcie = "od najtańszego".' },
    { key: 'yt_url', label: 'Link YouTube', type: 'text', placeholder: 'https://youtu.be/...', hint: 'Opcjonalny film — pokaże się miniaturka w szczegółach.' },
    { key: 'extra_img', label: 'Zdjęcie dodatkowe', type: 'image', hint: 'Opcjonalne drugie zdjęcie (rozwijane w szczegółach).' },
  ],
  Weapons: [
    F.name,
    { key: 'weapon_type', label: 'Typ broni', type: 'select', options: WEAPON_TYPES, hint: 'Kategoria broni.' },
    { key: 'quality', label: 'Jakość', type: 'select', options: QUALITIES, hint: 'Jakość itemu (ARK tier).' },
    F.image, F.available, F.price, F.description,
  ],
  Armor: [
    F.name,
    { key: 'quality', label: 'Jakość', type: 'select', options: QUALITIES, hint: 'Jakość itemu (ARK tier).' },
    F.image, F.available, F.price, F.description,
  ],
  Saddles: [
    F.name,
    { key: 'dino_name', label: 'Dla dino', type: 'select', options: [], dynamic: 'dinoNames', hint: 'Dla jakiego dino to siodło (lista z zakładki Dinos).' },
    { key: 'quality', label: 'Jakość', type: 'select', options: QUALITIES, hint: 'Jakość itemu (ARK tier).' },
    F.image, F.available, F.price, F.description,
  ],
  Blueprints: [
    F.name,
    { key: 'bp_category', label: 'Kategoria BP', type: 'select', options: BP_CATEGORIES, hint: 'Czego dotyczy blueprint.' },
    { key: 'quality', label: 'Jakość', type: 'select', options: QUALITIES, hint: 'Jakość itemu (ARK tier).' },
    F.image, F.available, F.price, F.description,
  ],
  Services: [
    F.name,
    F.image, F.available, F.price, F.description,
  ],
};
