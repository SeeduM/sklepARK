// Normalizacja dostępności. Arkusz trzyma "TRUE"/"FALSE" (string) albo boolean —
// a każdy niepusty string jest truthy, więc "FALSE" bez tego dawałoby "Dostępny".
export function isAvailable(val) {
  if (val === true) return true;
  if (val === false || val == null) return false;
  const s = String(val).trim().toUpperCase();
  return s === 'TRUE' || s === 'TAK' || s === '1';
}
