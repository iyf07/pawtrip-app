import { Platform } from 'react-native';

export type PickedFile = { mime: string; data: string };

/** Let the person choose a checklist file (photo, PDF or text); resolves to its base64 data, or null when nothing was chosen. Web only; other platforms use the paste box. */
export function pickChecklistFile(): Promise<PickedFile | null> {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,application/pdf,text/plain,.txt';
    input.onchange = () => {
      const f = input.files?.[0];
      if (!f || f.size > 3_000_000) return resolve(null);
      const reader = new FileReader();
      reader.onload = () => {
        const url = String(reader.result ?? '');
        const comma = url.indexOf(',');
        resolve(comma > 0 ? { mime: f.type || (f.name.endsWith('.txt') ? 'text/plain' : ''), data: url.slice(comma + 1) } : null);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(f);
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}
