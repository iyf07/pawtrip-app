import { useT } from '@/i18n';
import { dayItems, stayBlocks, hasTime, isIdea, isLive } from '@/features/plan/model';
import { buildPins, useDayRoute, useItemCoords } from '@/features/plan/useDayGeo';
import { useTripCtx } from '@/features/trip/TripContext';

/** What the map shows for the selected day: that day's stops in time order, loose ideas and the stay as extra pins, route + drive times. */
export function useDayMap() {
  const { trip, day, items } = useTripCtx();
  const { t } = useT();
  const planned = dayItems(items, day);
  const dayList = [...planned, ...stayBlocks(items, day, (part) => t(part === 'in' ? 'stay.in' : 'stay.out'))];
  const stays = items.filter((i) => isLive(i) && i.type === 'stay' && i.stayFrom != null && day >= i.stayFrom && day <= (i.stayTo ?? i.stayFrom));
  const near = { lat: trip.lat, lon: trip.lon };
  const looseIdeas = items.filter((i) => isLive(i) && isIdea(i) && !hasTime(i));
  const coords = useItemCoords([...planned, ...looseIdeas, ...stays], near);
  const stops = [...planned]
    .sort((a, b) => a.start! - b.start!)
    .filter((i) => coords[i.id])
    .map((i) => ({ id: i.id, ...coords[i.id] }));
  const hotel = stays.find((i) => coords[i.id]);
  const h = hotel ? coords[hotel.id] : null;
  // the drive starts at the stay and ends back there (when the day has stops and the stay has a place)
  const { line, travelTo } = useDayRoute(h && stops.length > 0 ? [{ id: 'hotel-out', ...h }, ...stops, { id: 'hotel-in', ...h }] : stops);
  const pins = buildPins(
    stops,
    looseIdeas.filter((i) => coords[i.id]).map((i) => ({ id: i.id, ...coords[i.id] })),
    stays.filter((i) => coords[i.id]).map((i) => ({ id: i.id, ...coords[i.id] })),
  );
  return { dayList, stays, stops, line, travelTo, pins, center: trip.lat != null && trip.lon != null ? { lat: trip.lat, lon: trip.lon } : null };
}
