import { geocodeOne, milesBetween } from '@/lib/mapbox';

/** Keep only the entries whose address can be found on the map within `miles` of the trip's place (the model sometimes drifts to another city); adds their coordinates. */
export async function keepNear<T extends { where: string }>(items: T[], home: { lat: number; lon: number }, miles = 50): Promise<(T & { lat: number; lon: number })[]> {
  const out: (T & { lat: number; lon: number })[] = [];
  for (let n = 0; n < items.length; n += 6) {
    const part = items.slice(n, n + 6);
    const hits = await Promise.all(part.map((i) => geocodeOne(i.where, home)));
    part.forEach((i, k) => { const h = hits[k]; if (h && milesBetween(home, h) <= miles) out.push({ ...i, lat: h.lat, lon: h.lon }); });
  }
  return out;
}
