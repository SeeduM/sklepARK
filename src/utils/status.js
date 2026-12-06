// Status pozycji. Kolumna `available` w arkuszu trzyma etykietę statusu.
// Legacy: stare wiersze mają TRUE/FALSE (boolean lub string) — mapujemy.
//
// 4 statusy + kolory (przygotowanie/zamówienie celowo NIE zielony/czerwony):
//   Dostępny        → zielony
//   Niedostępny     → czerwony
//   W przygotowaniu → bursztynowy
//   Na zamówienie   → niebieski

export const STATUS_AVAILABLE = 'Dostępny';
export const STATUS_UNAVAILABLE = 'Niedostępny';
export const STATUS_PREPARING = 'W przygotowaniu';
export const STATUS_ORDER = 'Na zamówienie';
export const STATUS_SOLDOUT = 'Wyprzedane';

export const STATUSES = [STATUS_AVAILABLE, STATUS_UNAVAILABLE, STATUS_PREPARING, STATUS_ORDER, STATUS_SOLDOUT];

// Klucz CSS per status (klasy w AvailabilityBadge / panelu).
export const STATUS_CLASS = {
  [STATUS_AVAILABLE]: 'available',
  [STATUS_UNAVAILABLE]: 'unavailable',
  [STATUS_PREPARING]: 'preparing',
  [STATUS_ORDER]: 'order',
  [STATUS_SOLDOUT]: 'soldout',
};

export function getStatus(val) {
  const s = String(val == null ? '' : val).trim().toLowerCase();
  if (s === 'true' || s === 'tak' || s === '1' || s === 'dostępny' || s === 'dostepny') return STATUS_AVAILABLE;
  if (s.includes('przygot')) return STATUS_PREPARING;
  if (s.includes('zamów') || s.includes('zamow')) return STATUS_ORDER;
  if (s.includes('wyprzedan')) return STATUS_SOLDOUT;
  if (s === '' || s === 'false' || s === 'nie' || s === '0' || s === 'niedostępny' || s === 'niedostepny') return STATUS_UNAVAILABLE;
  return STATUS_UNAVAILABLE;
}
