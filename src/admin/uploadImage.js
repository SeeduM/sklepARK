// Upload zdjęcia prosto do Cloudinary (unsigned preset) — bez backendu.
// Zwraca secure_url (publiczny link CDN) do wpisania w kolumnę image_url.

const CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export async function uploadImage(file) {
  if (!CLOUD || !PRESET) {
    throw new Error('Brak konfiguracji Cloudinary w .env (CLOUD_NAME / UPLOAD_PRESET)');
  }
  const form = new FormData();
  form.append('file', file);
  form.append('upload_preset', PRESET);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, {
    method: 'POST',
    body: form,
  });
  const data = await res.json();
  if (!res.ok || !data.secure_url) {
    throw new Error(data.error?.message || 'Upload nie powiódł się');
  }
  return data.secure_url;
}
