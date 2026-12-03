import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

/** Text colours that stay readable on a photo: dark ink on a light photo, white on a dark one. */
export type PhotoInk = { color: string; shadow: { textShadowColor: string; textShadowRadius: number } };
const LIGHT: PhotoInk = { color: '#FFFFFF', shadow: { textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 6 } };
const DARK: PhotoInk = { color: '#2B1D12', shadow: { textShadowColor: 'rgba(255,255,255,0.55)', textShadowRadius: 6 } };

const cache = new Map<string, PhotoInk>();

/** Average brightness of the lower part of the photo (where the title sits), web only (needs a canvas). */
function measure(url: string): Promise<PhotoInk> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const S = 24;
        const c = document.createElement('canvas');
        c.width = S; c.height = S;
        const g = c.getContext('2d');
        if (!g) return resolve(LIGHT);
        g.drawImage(img, 0, 0, S, S);
        const px = g.getImageData(0, Math.round(S * 0.55), S, S - Math.round(S * 0.55)).data;
        let sum = 0;
        for (let i = 0; i < px.length; i += 4) sum += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
        resolve(sum / (px.length / 4) / 255 > 0.62 ? DARK : LIGHT);
      } catch { resolve(LIGHT); } // tainted canvas etc.
    };
    img.onerror = () => resolve(LIGHT);
    img.src = url;
  });
}

/** Ink colour for text drawn over this photo; white until measured (and always on native). */
export function usePhotoInk(url: string | null | undefined): PhotoInk {
  const [measured, setMeasured] = useState<{ url: string; ink: PhotoInk } | null>(null);
  useEffect(() => {
    if (!url || Platform.OS !== 'web' || cache.has(url)) return;
    let alive = true;
    measure(url).then((ink) => { cache.set(url, ink); if (alive) setMeasured({ url, ink }); });
    return () => { alive = false; };
  }, [url]);
  if (!url) return LIGHT;
  return cache.get(url) ?? (measured?.url === url ? measured.ink : LIGHT);
}
