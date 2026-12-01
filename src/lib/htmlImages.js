import { useCallback, useState } from 'react';
import { api, setCmsToken } from './api.js';

const DATA_IMAGE = /data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+/g;
const MIN_CHARS = 20 * 1024; // leave small inline images (icons etc.) alone
const EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };

/**
 * Uploads every large base64 image embedded in `html` to the server and swaps it for its /api/media URL.
 * Keeps course data small (embedded images made one HTML asset 16 MB). If an upload fails, that image stays inline.
 * Returns { html, moved, failed, error }.
 */
export async function externalizeHtmlImages(html) {
  const found = [...new Set((html.match(DATA_IMAGE) || []).filter((u) => u.length >= MIN_CHARS))];
  const urlFor = new Map();
  let error = '';
  for (const uri of found) {
    try {
      const blob = await (await fetch(uri)).blob();
      const file = new File([blob], `image.${EXT[blob.type] || 'png'}`, { type: blob.type });
      const { url } = await api.uploadFile(file);
      urlFor.set(uri, url);
    } catch (err) {
      error = err?.message || 'Upload failed';
      if (err?.code === 'cms_locked') {
        setCmsToken(null);
        window.dispatchEvent(new CustomEvent('cms-relock'));
        break; // every further upload would fail the same way
      }
    }
  }
  let out = html;
  for (const [uri, url] of urlFor) out = out.split(uri).join(url);
  return { html: out, moved: urlFor.size, failed: found.length - urlFor.size, error };
}

/** Shared "choose an .html file" handler for the CMS Theory and Mindmap forms. */
export function useHtmlFileImport(data, onChange, fileInputRef) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const handleFileUpload = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNote('');
    setBusy(true);
    try {
      let html = await file.text();
      const result = await externalizeHtmlImages(html);
      html = result.html;
      if (result.moved) setNote(`Moved ${result.moved} embedded image${result.moved > 1 ? 's' : ''} to file storage.`);
      if (result.failed) setNote(`${result.failed} large embedded image${result.failed > 1 ? 's' : ''} could not be moved (${result.error}); the page may be slow to save.`);
      onChange({
        ...data,
        html,
        htmlFileName: file.name,
        htmlFileSize: (file.size / 1024).toFixed(1) + ' KB',
      });
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [data, onChange, fileInputRef]);

  return { handleFileUpload, busy, note };
}
