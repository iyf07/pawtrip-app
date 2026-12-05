import { useBuddies } from '@/api/buddies';
import { FriendDetails } from '@/features/buddies/FriendDetails';
import { router } from "expo-router";
import { useState, type ComponentRef } from "react";
import { Pressable, View } from "react-native";

import { useFamily } from "@/api/family";
import {
  useSetTripGroup,
  useDeleteTrip,
  useLeaveTrip,
  useRemoveDogFromTrip,
  useUpdateTrip,
} from "@/api/trips";
import { Avatar, DogAvatar, faceOverlap } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { BENTO_GAP, BentoAction, BentoCard, RoundButton } from "@/features/circle/Bento";
import { PressScale } from "@/components/ui/PressScale";
import { ConfirmSheet, Sheet } from "@/components/ui/Sheet";
import { Meta, Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { PersonTraits } from "@/components/PersonTraits";
import { DogEditSheet } from "@/features/dog/DogEditSheet";
import { AddDogsSheet } from "@/features/dog/AddDogsSheet";
import { AddBuddiesSheet } from "@/features/buddies/AddBuddiesSheet";
import { InviteSheet } from "@/features/trip/InviteSheet";
import { TabBody, useTripCtx } from "@/features/trip/TripContext";
import { useLayout } from "@/hooks/use-layout";
import { useTheme } from "@/hooks/use-theme";
import { useT } from "@/i18n";
import { Reveal } from '@/components/ui/Reveal';
import { useTransformTarget } from '@/lib/container-transform';
import { Unfold } from '@/components/ui/Unfold';

type TripMemberRow = ReturnType<typeof useTripCtx>["trip"]["trip_members"][number];

/** One member: just the basic profile folded; a tap opens interests, diet and dogs, a tap again folds them. */
function MemberRow({ m, i }: { m: TripMemberRow; i: number }) {
  const { t } = useT();
  const { trip, userId } = useTripCtx();
  const buddies = useBuddies();
  const [open, setOpen] = useState(false);
  const name = m.profiles?.display_name || "?";
  const friend = buddies.data?.find((b) => b.userId === m.user_id && b.status === "accepted");
  const groups = trip.trip_groups.filter((g) => g.user_ids.includes(m.user_id)); // a person in several invited groups gets every group's mark
  return (
    <Reveal index={i}>
      <Pressable onPress={friend ? () => setOpen((o) => !o) : undefined} accessibilityRole={friend ? "button" : undefined} accessibilityState={friend ? { expanded: open } : undefined} accessibilityLabel={name}
        style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56, borderTopWidth: i === 0 ? 0 : 1.5, borderStyle: "dashed", borderColor: "rgba(74,54,40,0.18)" }}>
        <Avatar id={m.user_id} name={name} url={m.profiles?.avatar_url} size={44} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text weight={700} numberOfLines={1}>{m.user_id === userId ? t("group.meTag", { name }) : name}</Text>
          {m.profiles?.handle ? <Meta numberOfLines={1}>@{m.profiles.handle}</Meta> : null}
          <PersonTraits profile={m.profiles} />
        </View>
        {groups.map((g) => <Icon key={g.family_id} name={g.kind === "family" ? "nav-family" : "nav-circle"} size={20} />)}
        {m.user_id === trip.creator_id ? (
          <View style={{ backgroundColor: "rgba(255,255,255,0.7)", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
              <Icon name="ui-crown" size={16} />
              <Text weight={800} size={11}>{t("group.organizer").replace(/^\S*👑\s*/u, "")}</Text>
            </View>
          </View>
        ) : null}
        {friend ? <Text plain color="muted" size={18} weight={800}>{open ? "⌃" : "⌄"}</Text> : null}
      </Pressable>
      {friend ? <Unfold show={open}><FriendDetails buddy={friend} /></Unfold> : null}
    </Reveal>
  );
}

export default function Group() {
  const { t } = useT();
  const th = useTheme();
  const { wide } = useLayout();
  const toast = useToast();
  const { trip, userId, isLeader } = useTripCtx();

  const removeDog = useRemoveDogFromTrip();
  const leave = useLeaveTrip();
  const del = useDeleteTrip();
  const update = useUpdateTrip();

  const [editDog, setEditDog] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<null | "leave" | "delete" | "archive">(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [buddiesOpen, setBuddiesOpen] = useState(false);
  const [dogsOpen, setDogsOpen] = useState(false);
  const [groupsOpen, setGroupsOpen] = useState(false);
  const [membersEl, setMembersEl] = useState<ComponentRef<typeof View> | null>(null);
  useTransformTarget(membersEl, 'group'); // the squad-coloured shape settles onto the members card
  const setGroup = useSetTripGroup(trip.id);
  const myGroups = useFamily().data?.squads ?? [];
  const free = myGroups.filter((g) => !trip.trip_groups.some((x) => x.family_id === g.id));


  async function run(p: Promise<unknown>, ok?: string) {
    try {
      await p;
      if (ok) toast(ok);
    } catch {
      toast(t("common.saveFailed"));
    }
  }

  async function doConfirm() {
    const which = confirm;
    try {
      if (which === "leave") await leave.mutateAsync(trip.id);
      else if (which === "archive") await update.mutateAsync({ tripId: trip.id, patch: { status: "completed" } });
      else await del.mutateAsync(trip.id);
      setConfirm(null);
      toast(which === "leave" ? t("toast.left") : which === "archive" ? t("toast.archived") : t("toast.deleted"));
      router.replace("/trips");
    } catch {
      setConfirm(null);
      toast(t("common.saveFailed"));
    }
  }

  const groupsBlock = trip.trip_groups.length > 0 || (isLeader && free.length > 0) ? (
    <BentoCard index={2} tone="periwinkle" title={t("group.groups")} right={isLeader && free.length > 0 ? <RoundButton tone="squad" label={t("group.addGroup")} onPress={() => setGroupsOpen(true)} /> : undefined}>
      {trip.trip_groups.map((g) => {
        const people = trip.trip_members.filter((m) => g.user_ids.includes(m.user_id));
        const pets = trip.trip_dogs.filter((d) => g.dog_ids.includes(d.dog_id));
        return (
          <View key={g.family_id} style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 48 }}>
            <Icon name={g.kind === "family" ? "nav-family" : "nav-circle"} size={28} />
            <Text weight={800} numberOfLines={1} style={{ flex: 1 }}>{g.name}</Text>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {people.slice(0, 3).map((m, i) => <View key={m.user_id} style={{ marginLeft: i ? faceOverlap(28) : 0 }}><Avatar id={m.user_id} name={m.profiles?.display_name || "?"} url={m.profiles?.avatar_url} size={28} /></View>)}
              {pets.slice(0, 2).map((d) => <View key={d.dog_id} style={{ marginLeft: faceOverlap(28) }}><DogAvatar url={d.dogs?.photo_url} size={28} border={2} /></View>)}
            </View>
            {isLeader ? (
              <Pressable onPress={() => run(setGroup.mutateAsync({ familyId: g.family_id, on: false }))} accessibilityLabel={t("group.removeGroup")} hitSlop={8} style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center" }}>
                <Text weight={800} color="muted">✕</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}
    </BentoCard>
  ) : null;

  const membersBlock = (
    <View ref={setMembersEl} collapsable={false}><BentoCard index={0} tone="squad" title={t("group.members")} right={
      <View style={{ flexDirection: "row", gap: 8 }}>
        {isLeader ? <RoundButton tone="periwinkle" label={t("bd.addMine")} onPress={() => setBuddiesOpen(true)} /> : null}
        <RoundButton tone="squad" icon="ui-invite" label={t("group.inviteBtn")} onPress={() => setInviteOpen(true)} />
      </View>
    } style={{ paddingVertical: 8 }}>
        {trip.trip_members.map((m, i) => <MemberRow key={m.user_id} m={m} i={i} />)}
    </BentoCard></View>
  );

  const dogsBlock = (
    <BentoCard index={1} tone="apricot" title={t("group.dogs")} right={<RoundButton tone="butter" label={t("dogs.addMine")} onPress={() => setDogsOpen(true)} />}>
      {trip.trip_dogs.map((td) => {
        const dog = td.dogs;
        if (!dog) return null;
        const mine = dog.owner_id === userId;
        const owner = dog.families?.name || dog.profiles?.display_name || "?"; // the family's name, the owner's only when the family is not visible
        return (
          <PressScale key={td.dog_id} onPress={mine ? () => setEditDog(dog.id) : undefined} accessibilityLabel={dog.name} style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 52 }}>
            <DogAvatar url={dog.photo_url} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text weight={800}>{dog.name}</Text>
              <Meta>{t("group.theirDog", { name: owner })}</Meta>
            </View>
            {mine || isLeader ? (
              <Pressable onPress={() => run(removeDog.mutateAsync({ tripId: trip.id, dogId: dog.id }))} accessibilityLabel={t("group.removeDog")} hitSlop={8} style={{ width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" }}>
                <Text weight={800} color="muted">✕</Text>
              </Pressable>
            ) : null}
          </PressScale>
        );
      })}
    </BentoCard>
  );

  // archive / delete / leave sit at the very bottom; each one asks before it does anything
  const dangerBlock = (
    <View style={{ marginTop: 40, gap: 10 }}>
      {isLeader ? (
        <>
          {trip.status !== "completed" ? <Button label={t("group.archive")} variant="ghost" block onPress={() => setConfirm("archive")} /> : null}
          <Pressable
            onPress={() => setConfirm("delete")}
            accessibilityRole="button"
            style={{ minHeight: 48, borderRadius: 24, backgroundColor: th.danger, alignItems: "center", justifyContent: "center" }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text weight={800} style={{ color: "#fff" }}>
                {t("group.delete")}
              </Text>
            </View>
          </Pressable>
        </>
      ) : (
        <Button label={t("group.leave")} variant="danger" block onPress={() => setConfirm("leave")} />
      )}
    </View>
  );

  return (
    <View style={{ flex: 1, minWidth: 0 }}>
      <DogEditSheet dogId={editDog} onClose={() => setEditDog(null)} />
      <TabBody max={1100}>
        {wide ? (
          // desktop: one centered column, the same width as the other pages
          <View style={{ width: "100%", maxWidth: 560, alignSelf: "center", gap: BENTO_GAP }}>
            {membersBlock}
            {dogsBlock}
            {groupsBlock}
            {dangerBlock}
          </View>
        ) : (
          <View style={{ gap: BENTO_GAP, marginTop: 16 }}>
            {membersBlock}
            {dogsBlock}
            {groupsBlock}
            {dangerBlock}
          </View>
        )}
        <Sheet visible={groupsOpen} onClose={() => setGroupsOpen(false)}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: BENTO_GAP }}>
            {free.map((g) => (
              <BentoAction key={g.id} icon={<Icon name={g.kind === "family" ? "nav-family" : "nav-circle"} size={48} />} label={g.name} onPress={() => { setGroupsOpen(false); run(setGroup.mutateAsync({ familyId: g.id, on: true })); }} />
            ))}
          </View>
        </Sheet>
        <AddDogsSheet visible={dogsOpen} onClose={() => setDogsOpen(false)} trip={trip} />
        <AddBuddiesSheet visible={buddiesOpen} onClose={() => setBuddiesOpen(false)} trip={trip} />
        <InviteSheet visible={inviteOpen} onClose={() => setInviteOpen(false)} trip={trip} isLeader={isLeader} />

        <ConfirmSheet
          visible={confirm !== null}
          title={confirm === "delete" ? t("delete.title") : confirm === "archive" ? t("archive.title") : t("leave.title")}
          body={
            confirm === "delete"
              ? t("delete.body", { name: trip.name })
              : confirm === "archive"
                ? t("archive.body")
                : t("leave.body")
          }
          confirmLabel={
            confirm === "delete" ? t("group.delete") : confirm === "archive" ? t("group.archive") : t("leave.yes")
          }
          danger
          busy={leave.isPending || del.isPending}
          onConfirm={doConfirm}
          onClose={() => setConfirm(null)}
        />
      </TabBody>
    </View>
  );
}
