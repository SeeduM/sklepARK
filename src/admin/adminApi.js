// Wrapper na Apps Script Web App. Wszystkie wywołania idą POST z Content-Type text/plain
// (żeby uniknąć CORS preflight — Apps Script nie odpowiada na OPTIONS).

import { SHEET_NAME } from './fieldConfig';

const URL = import.meta.env.VITE_APPS_SCRIPT_URL;

async function post(payload) {
  if (!URL) throw new Error('Brak VITE_APPS_SCRIPT_URL w .env');
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    redirect: 'follow',
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); }
  catch { throw new Error('Nieoczekiwana odpowiedź serwera: ' + text.slice(0, 120)); }
  if (!data.ok) throw new Error(data.error || 'Błąd serwera');
  return data;
}

function pw() {
  return sessionStorage.getItem('adminPw') || '';
}

export async function login(password) {
  const data = await post({ action: 'login', password });
  return data.ok;
}

export async function listItems(category) {
  const data = await post({ action: 'listItems', sheet: SHEET_NAME[category] });
  return data.items || [];
}

export async function createItem(category, item) {
  return post({ action: 'createItem', sheet: SHEET_NAME[category], password: pw(), item });
}

export async function updateItem(category, item) {
  return post({ action: 'updateItem', sheet: SHEET_NAME[category], password: pw(), item });
}

export async function deleteItem(category, id) {
  return post({ action: 'deleteItem', sheet: SHEET_NAME[category], password: pw(), id });
}
