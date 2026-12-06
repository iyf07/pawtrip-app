import { router, usePathname } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';

import { useAddComment, usePatchItem, useSetDeleted, useSetDogMode, useSetMood, useSetRsvp } from '@/api/items';
import { AddressField } from '@/components/AddressField';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Chip, Segmented } from '@/components/ui/Chip';
import { Field } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { BentoAction } from '@/features/circle/Bento';
import { Meta, Text, fontStyle } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { CAT_COLORS, type CatKey } from '@/constants/theme';
import { useLayout } from '@/hooks/use-layout';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { useT, type Key } from '@/i18n';
import { hrsLabel, relTime } from '@/lib/format';
import { nowIn } from '@/lib/time';

import { useTripCtx } from '../trip/TripContext';
import {
  DOG_MODES,
  ITEM_CATS,
  MOODS,
  aloneIssues,
  catEmoji,
  conflictsOf,
  dogMode,
  hasTime,
  overlapMin,
  timeFields,
  typeOfCat,
  type DogMode,
  type ItemView,
  type Mood,
  type Rsvp,
  CHECK_IN,
  CHECK_LEN,
  CHECK_OUT,
} from './model';
import { Icon, type IconName } from '@/components/ui/Icon';

import { CatIcon } from './CatIcon';
import { AiTag } from './AiTag';
import { FitBadge } from './FitBadge';
import { WhenFields, type When } from './TimeFields';
import { InfoTip } from '@/components/ui/InfoTip';

/** Item detail: fields save when you leave them; RSVP, dog arrangements, comments; the leader confirms. */
export function ItemDetailSheet() {
  const { t } = useT();
  const { openItemId, openItem, items } = useTripCtx();
  const inPane = useDetailInPane();
  const item = items.find((i) => i.id === openItemId);
  if (inPane) return null; // the plan page shows it in its right-hand pane
  return (
    <Sheet visible={!!openItemId} onClose={() => openItem(null)}>
      {openItemId ? item && !item.deletedAt ? <Detail key={item.id} item={item} /> : <Text>{t('item.removed')}</Text> : null}
    </Sheet>
  );
}

/** On a wide screen the plan page shows an entry's detail beside the timeline instead of in a popup. */
export function useDetailInPane() {
  const { wide } = useLayout();
  const path = usePathname();
  return wide && path.endsWith('/plan');
}

/** The detail as a pane (desktop plan page): replaces the map until closed. */
export function ItemDetailPanel() {
  const { t } = useT();
  const th = useTheme();
  const { openItemId, openItem, items } = useTripCtx();
  const item = items.find((i) => i.id === openItemId);
  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: th.line }}>
        <Text weight={800} color="link" onPress={() => openItem(null)} accessibilityRole="button" style={{ paddingVertical: 6 }}>
          ✕ {t('plan.closeDetail')}
        </Text>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        {item && !item.deletedAt ? <Detail key={item.id} item={item} /> : <Text>{t('item.removed')}</Text>}
      </ScrollView>
    </View>
  );
}

function Detail({ item }: { item: ItemView }) {
  const { t } = useT();
  const th = useTheme();
  const toast = useToast();
  const scheme = useColorScheme();
  const colors = CAT_COLORS[scheme === 'dark' ? 'dark' : 'light'];
  const { trip, days, day, items, members, dogs, userId, person, openItem, setDay } = useTripCtx();

  const patch = usePatchItem(trip.id);
  const del = useSetDeleted(trip.id);
  const rsvp = useSetRsvp(trip.id);
  const dogModeM = useSetDogMode(trip.id);
  const moodM = useSetMood(trip.id);
  const comment = useAddComment(trip.id);

  const [title, setTitle] = useState(item.title);
  const [addr, setAddr] = useState(item.addr);
  const [notes, setNotes] = useState(item.notes);
  const [text, setText] = useState('');

  const save = (p: Parameters<typeof patch.mutate>[0]['patch']) =>
    patch.mutate({ id: item.id, patch: p }, { onError: () => toast(t('common.saveFailed')) });

  const stay = item.type === 'stay';
  const when: When = {
    day: stay ? item.stayFrom : item.day,
    start: item.start ?? 600,
    end: item.end ?? 660,
    stayTo: item.stayTo,
    checkIn: item.checkIn ?? CHECK_IN,
    checkOut: item.checkOut ?? CHECK_OUT,
    checkInEnd: item.checkInEnd ?? (item.checkIn ?? CHECK_IN) + CHECK_LEN,
    checkOutEnd: item.checkOutEnd ?? (item.checkOut ?? CHECK_OUT) + CHECK_LEN,
  };
  const timeSet = hasTime(item);

  function changeWhen(w: When) {
    if (w.day == null) return;
    if (stay) save({ stay_from: days[w.day], stay_to: days[w.stayTo ?? w.day], check_in_min: w.checkIn, check_out_min: w.checkOut, check_in_end_min: w.checkInEnd, check_out_end_min: w.checkOutEnd, date: null, start_min: null, end_min: null });
    else save({ ...timeFields(days, w.day, w.start, w.end), stay_from: null, stay_to: null, check_in_min: null, check_out_min: null, check_in_end_min: null, check_out_end_min: null });
  }

  function changeCat(c: CatKey) {
    if (c === item.cat) return;
    const type = typeOfCat(c);
    const p: Parameters<typeof save>[0] = { cat: c, type, emoji: catEmoji(c) };
    if (type === 'stay' && item.type !== 'stay' && item.day != null) {
      Object.assign(p, { date: null, start_min: null, end_min: null, stay_from: days[item.day], stay_to: days[Math.min(item.day + 1, days.length - 1)], check_in_min: CHECK_IN, check_out_min: CHECK_OUT, check_in_end_min: CHECK_IN + CHECK_LEN, check_out_end_min: CHECK_OUT + CHECK_LEN });
    }
    if (type !== 'stay' && item.type === 'stay' && item.stayFrom != null) {
      Object.assign(p, { stay_from: null, stay_to: null, check_in_min: null, check_out_min: null, check_in_end_min: null, check_out_end_min: null }, timeFields(days, item.stayFrom, 600, 660));
    }
    save(p);
  }

  const conflicts = conflictsOf(item, items);
  const alone = aloneIssues(item, dogs);

  const went = dogs.filter((d) => dogMode(item, d.id) === 'with');
  const now = nowIn(trip.tz);
  const ended = item.day != null && item.end != null && (days[item.day] < now.date || (days[item.day] === now.date && item.end <= now.min));

  async function confirmIt(value: boolean) {
    try {
      await patch.mutateAsync({ id: item.id, patch: { confirmed: value } });
      toast(value ? t('toast.confirmed', { name: item.title }) : t('toast.toIdea'));
      if (value) {
        // an idea became a plan item: show it on the plan, on its day
        if (item.day != null) setDay(item.day);
        openItem(null);
        router.navigate({ pathname: '/trips/[id]/plan', params: { id: trip.id } });
      }
    } catch {
      toast(t('common.saveFailed'));
    }
  }

  async function remove() {
    try {
      await del.mutateAsync({ id: item.id, deleted: true });
      openItem(null);
      toast(t('toast.removed'));
    } catch {
      toast(t('common.saveFailed'));
    }
  }

  async function post() {
    const v = text.trim();
    if (!v) return;
    setText('');
    try {
      await comment.mutateAsync({ itemId: item.id, text: v.slice(0, 2000) });
    } catch {
      setText(v);
      toast(t('common.saveFailed'));
    }
  }

  const row = (icon: IconName, label: string, body: React.ReactNode) => (
    <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 14, borderBottomWidth: 1.5, borderStyle: 'dashed', borderColor: th.line }}>
      <View style={{ width: 28, alignItems: 'center' }}>
        <Icon name={icon} size={26} />
      </View>
      <View style={{ flex: 1 }}>
        <Text weight={800} size={icon === 'ui-clock' ? 20 : undefined}>{label}</Text>
        <View style={{ marginTop: 8 }}>{body}</View>
      </View>
    </View>
  );

  const alert = (bg: string, msg: string, icon: 'ui-warning' | 'ui-dog-warning', action?: { label: string; onPress: () => void }) => (
    <View key={msg} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, backgroundColor: bg, marginTop: 8 }}>
      <Icon name={icon} size={24} />
      <Text size={14} weight={700} style={{ flex: 1 }}>
        {msg}
      </Text>
      {action ? <Button label={action.label} small variant="ghost" onPress={action.onPress} /> : null}
    </View>
  );

  return (
    <View>
      <Field
        value={title}
        onChangeText={setTitle}
        
        maxLength={120}
        onBlur={() => {
          const v = title.trim();
          if (!v) setTitle(item.title);
          else if (v !== item.title) save({ title: v });
        }}
        style={{ fontSize: 22, ...fontStyle(800) }}
      />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
        {ITEM_CATS.map(([c]) => (
          <Chip
            key={c}
            icon={<CatIcon cat={c} size={24} />}
            label={t(`cat.${c}` as Key)}
            on={item.cat === c}
            onPress={() => changeCat(c)}
            textColor="text"
            style={item.cat === c ? { backgroundColor: colors[c].tint, borderColor: colors[c].c } : { borderLeftWidth: 5, borderLeftColor: colors[c].c, opacity: 1 }}
          />
        ))}
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
        <View style={{ backgroundColor: item.confirmed ? th.okBg : th.goldBg, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 }}>
          <Text weight={800} size={12} style={{ color: item.confirmed ? th.ok : th.link }}>
            {t(item.confirmed ? 'st.planned' : 'st.idea')}
          </Text>
        </View>
        {item.ai ? <AiTag size={12} /> : null}
        <FitBadge score={item.fitScore} size={12} />
      </View>

      {conflicts.map((o) => alert(th.dangerBg, t('item.overlap', { name: o.title, min: overlapMin(item, o) }), 'ui-warning'))}
      {alone.map((a) =>
        alert(
          th.warnBg,
          t('item.aloneWarn', { dog: a.dog.name, dur: hrsLabel(a.mins, t), max: t(`scale.alone.${a.dog.alone ?? 3}` as Key) }),
          'ui-dog-warning',
          { label: t('item.assign'), onPress: () => dogModeM.mutate({ itemId: item.id, dogId: a.dog.id, mode: 'sitter' }) },
        ),
      )}

      {row(
        'ui-clock',
        t('add.time'),
        timeSet ? (
          <View style={{ gap: 10 }}>
            <WhenFields days={days} when={when} stay={stay} onChange={changeWhen} />
            {!item.confirmed ? (
              <Button
                label={t('add.noTime')}
                small
                variant="text"
                onPress={() => save({ date: null, start_min: null, end_min: null, stay_from: null, stay_to: null })}
              />
            ) : null}
          </View>
        ) : (
          <View style={{ alignItems: 'flex-start', gap: 6 }}>
            <Meta>{t('item.noTime')}</Meta>
            <Button
                label={t('item.addTime')}
                small
                variant="ghost"
                onPress={() => changeWhen({ day, start: 600, end: 660, stayTo: Math.min(day + 1, days.length - 1), checkIn: CHECK_IN, checkInEnd: CHECK_IN + CHECK_LEN, checkOut: CHECK_OUT, checkOutEnd: CHECK_OUT + CHECK_LEN })}
              />
          </View>
        ),
      )}

      {row(
        'pin-stop',
        t('add.addr'),
        <View>
          <AddressField
            value={addr}
            onChangeText={setAddr}
            
            near={{ lat: trip.lat, lon: trip.lon }}
            placeholder={t('add.addrPh')}
            flush
            onPick={(h) => save({ addr: h.label, lat: h.lat, lon: h.lon })}
            onBlur={() => addr.trim() !== item.addr && save({ addr: addr.trim(), lat: null, lon: null })}
          />
          {item.addr ? (
            <Button
              label={t('item.openMaps')}
              variant="text"
              small
              onPress={() => Linking.openURL(`https://maps.apple.com/?q=${encodeURIComponent(`${item.title} ${item.addr}`)}`)}
            />
          ) : null}
        </View>,
      )}

      {row(
        'tab-members',
        t('item.members'),
        <View style={{ gap: 10 }}>
          {members.map((m) => {
            const r = item.rsvp[m.id];
            return (
              <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <Avatar id={m.id} name={m.name} url={m.url} size={28} border={2} />
                <Text weight={700} style={{ flex: 1, minWidth: 80 }} numberOfLines={1}>
                  {m.id === userId ? t('group.meTag', { name: m.name }) : m.name}
                </Text>
                {m.id === userId || trip.creator_id === userId ? (
                  <Segmented<Rsvp | ''>
                    value={r ?? ''}
                    onChange={(v) => rsvp.mutate({ itemId: item.id, rsvp: v === '' || v === r ? null : v, as: m.id })}
                    options={(['going', 'no', 'maybe'] as const).map((v) => ({ value: v, label: t(`rsvp.${v}` as Key) }))}
                  />
                ) : (
                  <View style={{ backgroundColor: r === 'going' ? th.okBg : r === 'no' ? th.dangerBg : r === 'maybe' ? th.goldBg : 'transparent', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 }}>
                    <Text size={13} weight={800} color={r ? 'text' : 'muted'}>
                      {r ? t(`rsvp.${r}` as Key) : t('item.noReply')}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>,
      )}

      {dogs.length > 0
        ? row(
            'nav-dogs',
            t('group.dogs'),
            <View style={{ gap: 10 }}>
              {dogs.map((d) => (
                <View key={d.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <Text weight={800}>{d.name}</Text>
                  <Segmented<DogMode>
                    value={dogMode(item, d.id)}
                    onChange={(mode) => dogModeM.mutate({ itemId: item.id, dogId: d.id, mode })}
                    options={DOG_MODES.map((m) => ({ value: m, label: t(`mode.${m}` as Key) }))}
                  />
                </View>
              ))}
            </View>,
          )
        : null}

      {item.confirmed && went.length > 0 && ended
        ? row(
            'mood-yay',
            t('fb.title'),
            <View style={{ gap: 10 }}>
              <View style={{ alignItems: 'flex-end' }}><InfoTip tip={t('fb.why')} /></View>
              {went.map((d) => (
                <View key={d.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <Text weight={800}>{d.name}</Text>
                  <Segmented<Mood | ''>
                    value={item.mood[d.id] ?? ''}
                    onChange={(v) => moodM.mutate({ itemId: item.id, dogId: d.id, mood: v === '' || v === item.mood[d.id] ? null : v })}
                    options={MOODS.map(([v]) => ({ value: v, label: t(`mood.${v}` as Key) }))}
                  />
                </View>
              ))}
            </View>,
          )
        : null}

      {row(
        'ui-chat',
        t('item.comments'),
        <View>
          {item.comments.map((c) => {
            const p = person(c.userId);
            return (
              <View key={c.id} style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
                <Avatar id={c.userId} name={p?.name} url={p?.url} size={28} border={2} />
                <View style={{ flex: 1 }}>
                  <Text weight={800} size={14}>
                    {p?.name ?? '?'} <Meta>{relTime(c.at, t)}</Meta>
                  </Text>
                  <Text>{c.text}</Text>
                </View>
              </View>
            );
          })}
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
            <View style={{ flex: 1, marginTop: -14 }}>
              <Field value={text} onChangeText={setText} placeholder={t('item.addComment')} maxLength={2000} returnKeyType="send" onSubmitEditing={post} />
            </View>
            <Button label={t('item.post')} small loading={comment.isPending} onPress={post} style={{ marginBottom: 2 }} />
          </View>
        </View>,
      )}

      {item.fitScore != null && item.fitNote ? <Meta style={{ marginTop: 8 }}>{item.fitNote}</Meta> : null}

      {item.url ? row(
        'pin-stop',
        t('item.link'),
        <Pressable onPress={() => Linking.openURL(item.url)} accessibilityRole="link" accessibilityLabel={t('item.link')}>
          <Text weight={700} color="link" numberOfLines={1}>{item.url.replace(/^https?:\/\/(www\.)?/, '')} ↗</Text>
        </Pressable>,
      ) : null}

      {row(
        'ui-note',
        t('item.notes'),
        <Field
          value={notes}
          onChangeText={setNotes}
          
          multiline
          placeholder={t('add.notesPh')}
          maxLength={2000}
          onBlur={() => notes.trim() !== item.notes && save({ notes: notes.trim() })}
          style={{ marginTop: -14, minHeight: 64, textAlignVertical: 'top' }}
        />,
      )}

      <View style={{ marginTop: 16 }}>
        {!item.confirmed ? (
          <Button label={t('item.confirm')} block disabled={!hasTime(item)} loading={patch.isPending} onPress={() => confirmIt(true)} />
        ) : (
          <Button label={t('item.toIdea')} variant="ghost" block onPress={() => confirmIt(false)} />
        )}
      </View>

      <View style={{ flexDirection: 'row', marginTop: 12 }}><BentoAction danger label={t(item.confirmed ? 'item.remove' : 'item.removeIdea')} onPress={remove} /></View>
    </View>
  );
}
