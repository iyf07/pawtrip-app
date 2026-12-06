import 'mapbox-gl/dist/mapbox-gl.css';

import { useEffect, useRef, useState } from 'react';
import { Asset } from 'expo-asset';

import type { TripMapProps } from './TripMap.types';

type MapboxGL = typeof import('mapbox-gl').default;
type Map = import('mapbox-gl').Map;
type Marker = import('mapbox-gl').Marker;

const PINS: Record<string, number> = {
  'pin-stop': require('../../assets/icons/pin-stop.png'),
  'pin-stay': require('../../assets/icons/pin-stay.png'),
  'pin-idea': require('../../assets/icons/pin-idea.png'),
};

const TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN;

/** Mapbox GL map for the web. mapbox-gl is loaded on demand (it needs `window`, and Expo renders on a server first). */
export function TripMap({ pins, line, center, dark, onPin, height, mini }: TripMapProps) {
  const box = useRef<HTMLDivElement | null>(null);
  const [map, setMap] = useState<Map | null>(null);
  const gl = useRef<MapboxGL | null>(null);
  const markers = useRef<Marker[]>([]);
  const fitted = useRef<string | null>(null);
  const onPinRef = useRef(onPin);
  useEffect(() => {
    onPinRef.current = onPin;
  }, [onPin]);

  // create the map (again when the colour scheme changes)
  useEffect(() => {
    let alive = true;
    let created: Map | null = null;
    import('mapbox-gl').then((mod) => {
      if (!alive || !box.current || !TOKEN) return;
      const mb = mod.default;
      mb.accessToken = TOKEN;
      gl.current = mb;
      created = new mb.Map({
        container: box.current,
        style: dark ? 'mapbox://styles/mapbox/dark-v11' : 'mapbox://styles/mapbox/outdoors-v12',
        center: [center?.lon ?? -98, center?.lat ?? 39],
        zoom: center ? 10 : 3,
        attributionControl: !mini,
        interactive: !mini,
      });
      if (!mini) created.addControl(new mb.NavigationControl({ showCompass: false }), 'bottom-right');
      setMap(created);
    });
    return () => {
      alive = false;
      markers.current.forEach((m) => m.remove());
      markers.current = [];
      created?.remove();
      fitted.current = null;
      setMap(null);
    };
    // the map is created once per colour scheme; pins/route update separately
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dark]);

  // keep the canvas matched to its box (the box shrinks when a detail pane opens below it)
  useEffect(() => {
    const el = box.current;
    if (!map || !el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => map.resize());
    ro.observe(el);
    return () => ro.disconnect();
  }, [map]);

  // pins + route
  useEffect(() => {
    if (!map || !gl.current) return;
    const mb = gl.current;
    markers.current.forEach((m) => m.remove());
    markers.current = pins.map((p) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.setAttribute('aria-label', p.label);
      const pinUrl = (n: string) => Asset.fromModule(PINS[n] as number).uri;
      const base = (mini ? 'pointer-events:none;' : '') + 'display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;border:0;background-color:transparent;background-repeat:no-repeat;background-size:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35));';
      if (p.kind === 'stop') {
        // the numbered stop sits in the empty circle of the pin
        el.style.cssText = `${base}width:${mini ? 22 : 38}px;height:${mini ? 27 : 46}px;background-image:url(${pinUrl('pin-stop')});padding-bottom:${mini ? 9 : 16}px;font:800 ${mini ? 8 : 13}px Nunito,system-ui,sans-serif;color:#4A3628;`;
        el.textContent = p.label;
      } else if (p.kind === 'stay') {
        el.style.cssText = `${base}width:${mini ? 20 : 36}px;height:${mini ? 24 : 44}px;background-image:url(${pinUrl('pin-stay')});`;
      } else {
        el.style.cssText = `${base}width:${mini ? 20 : 36}px;height:${mini ? 24 : 44}px;background-image:url(${pinUrl('pin-idea')});`;
      }
      el.addEventListener('click', () => onPinRef.current(p.id));
      return new mb.Marker({ element: el, anchor: 'bottom' }).setLngLat([p.lon, p.lat]).addTo(map);
    });

    const draw = () => {
      const data = { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: line ?? [] } } as const;
      const src = map.getSource('route') as import('mapbox-gl').GeoJSONSource | undefined;
      if (src) src.setData(data);
      else if (line && line.length > 1) {
        map.addSource('route', { type: 'geojson', data });
        map.addLayer({
          id: 'route',
          type: 'line',
          source: 'route',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': '#3D7590', 'line-width': 4, 'line-dasharray': [1, 2] },
        });
      }
    };
    if (map.loaded()) draw();
    else map.once('load', draw);

    const pts: [number, number][] = [...pins.map((p) => [p.lon, p.lat] as [number, number]), ...(line ?? [])];
    // refit only when the places really changed (new arrays with the same places leave the view alone); glide after the first fit
    const sig = pts.map((p) => `${p[0].toFixed(5)},${p[1].toFixed(5)}`).join('|') + (pts.length === 0 && center ? `c${center.lon},${center.lat}` : '');
    const first = fitted.current === null;
    if (fitted.current === sig) return;
    fitted.current = sig;
    const ms = first ? 0 : 700;
    const fit = () => {
      if (pts.length === 0) {
        if (center) map.easeTo({ center: [center.lon, center.lat], zoom: mini ? 8 : 10, duration: ms });
      } else if (pts.length === 1) {
        map.easeTo({ center: pts[0], zoom: mini ? 10 : 13, duration: ms });
      } else {
        const b = new mb.LngLatBounds(pts[0], pts[0]);
        pts.forEach((p) => b.extend(p));
        map.fitBounds(b, { padding: mini ? 16 : 48, maxZoom: mini ? 10 : 14, duration: ms });
      }
    };
    map.resize();
    fit();
  }, [map, pins, line, center, mini]);

  // a fixed height, or "fill the parent" (the parent must be position: relative)
  const style: React.CSSProperties =
    typeof height === 'number'
      ? { width: '100%', height, borderRadius: 14, overflow: 'hidden' }
      : { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' };
  return <div ref={box} style={style} />;
}
