import { useState, type ComponentRef } from 'react';
import { View } from 'react-native';

import { TripMap } from '@/components/TripMap';
import { useSettings } from '@/api/profile';
import { DayStrip } from '@/features/plan/DayBox';
import { useTripTone } from '@/features/trip/tone';
import { useWeather } from '@/lib/weather';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useDayMap } from '@/features/plan/useDayMap';
import { useTripCtx } from '@/features/trip/TripContext';
import { useTransformTarget } from '@/lib/container-transform';

/** Phone map tab: the selected day's stops on a full-height map, with the day strip above. */
export default function MapTab() {
  const dark = useColorScheme() === 'dark';
  const { trip, days, day, setDay, openItem } = useTripCtx();
  const tone = useTripTone(trip.status);
  const settings = useSettings();
  const unit = settings.data?.temp_unit === 'C' ? 'C' : 'F';
  const weather = useWeather(trip, days);
  const { pins, line, center } = useDayMap();
  const [mapEl, setMapEl] = useState<ComponentRef<typeof View> | null>(null);
  useTransformTarget(mapEl, 'map'); // the mint shape settles onto the map card

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 }}>
        <DayStrip color={tone.color} days={days} day={day} setDay={setDay} weather={weather.data} unit={unit} />
      </View>
      <View ref={setMapEl} collapsable={false} style={{ flex: 1, marginHorizontal: 16, marginBottom: 12, borderRadius: 18, overflow: 'hidden' }}>
        <TripMap pins={pins} line={line} center={center} dark={dark} onPin={openItem} height="100%" />
      </View>
    </View>
  );
}
