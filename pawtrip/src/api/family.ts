import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/auth/AuthProvider';
import { supabase } from '@/lib/supabase';

export type FamilyMember = { userId: string; name: string; avatar: string | null; handle: string; interests: string[]; role: 'admin' | 'member'; status: 'pending' | 'accepted' };
export type FamilyInvite = { familyId: string; familyName: string; kind: GroupKind; inviterName: string };
export type GroupKind = 'family' | 'squad';
/** A family (only one per person, members share and edit each other's dogs) or a squad (any number, for going out together). */
export type Squad = { id: string; name: string; kind: GroupKind; isAdmin: boolean; members: FamilyMember[] };
export type FamilyState = {
  /** the squad shown now (the one asked for, else the first), if any */
  family: { id: string; name: string; kind: GroupKind } | null;
  /** its members (accepted first, then open invitations) */
  members: FamilyMember[];
  isAdmin: boolean;
  /** every group I belong to (accepted): my family first, then the squads */
  squads: Squad[];
  /** my one family, if any */
  home: Squad | null;
  /** everyone in any of my squads (accepted, not me), each person once */
  mates: FamilyMember[];
  /** invitations waiting for my answer */
  invites: FamilyInvite[];
};

/** My squads (a person can be in several), their members (and open invitations) and the invitations sent to me. `id` picks the squad to show. */
export function useFamily(id?: string | null) {
  const { userId } = useAuth();
  return useQuery({
    queryKey: ['family', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data: rows, error } = await supabase.from('family_members').select('*').order('created_at');
      if (error) throw error;
      const [{ data: fams, error: e1 }, { data: profs, error: e2 }] = rows.length
        ? await Promise.all([
            supabase.from('families').select('id, name, kind').in('id', [...new Set(rows.map((r) => r.family_id))]),
            supabase.from('profiles').select('id, display_name, avatar_url, handle, interests').in('id', [...new Set(rows.flatMap((r) => [r.user_id, r.invited_by].filter((x): x is string => !!x)))]),
          ])
        : [{ data: [], error: null }, { data: [], error: null }];
      if (e1) throw e1;
      if (e2) throw e2;
      const prof = new Map((profs ?? []).map((p) => [p.id, p]));
      const fam = new Map((fams ?? []).map((f) => [f.id, f]));
      const member = (r: (typeof rows)[number]): FamilyMember => ({ userId: r.user_id, name: prof.get(r.user_id)?.display_name ?? '?', avatar: prof.get(r.user_id)?.avatar_url ?? null, handle: prof.get(r.user_id)?.handle ?? '', interests: prof.get(r.user_id)?.interests ?? [], role: r.role as FamilyMember['role'], status: r.status as FamilyMember['status'] });
      const invites = rows
        .filter((r) => r.user_id === userId && r.status === 'pending')
        .map((r) => ({ familyId: r.family_id, familyName: fam.get(r.family_id)?.name ?? '', kind: (fam.get(r.family_id)?.kind ?? 'squad') as GroupKind, inviterName: prof.get(r.invited_by ?? '')?.display_name ?? '?' }));
      const mineRows = rows.filter((r) => r.user_id === userId && r.status === 'accepted');
      const squads: Squad[] = mineRows.map((m) => ({
        id: m.family_id,
        name: fam.get(m.family_id)?.name ?? '',
        kind: (fam.get(m.family_id)?.kind ?? 'squad') as GroupKind,
        isAdmin: m.role === 'admin',
        members: rows.filter((r) => r.family_id === m.family_id).map(member).sort((a, b) => Number(a.status === 'pending') - Number(b.status === 'pending')),
      }));
      squads.sort((a, b) => Number(b.kind === 'family') - Number(a.kind === 'family'));
      const mates: FamilyMember[] = [];
      for (const sq of squads) for (const m of sq.members) if (m.status === 'accepted' && m.userId !== userId && !mates.some((x) => x.userId === m.userId)) mates.push(m);
      return { squads, mates, invites };
    },
    select: (d): FamilyState => {
      const cur = d.squads.find((x) => x.id === id) ?? d.squads[0] ?? null;
      return { family: cur ? { id: cur.id, name: cur.name, kind: cur.kind } : null, members: cur?.members ?? [], isAdmin: cur?.isAdmin ?? false, squads: d.squads, home: d.squads.find((x) => x.kind === 'family') ?? null, mates: d.mates, invites: d.invites };
    },
  });
}

function useFamilyMutation<V>(fn: (v: V) => Promise<void>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      // sharing dogs changes with membership
      for (const key of ['family', 'dogs', 'dog', 'buddies']) qc.invalidateQueries({ queryKey: [key] });
    },
  });
}

/** Create a family or a squad; resolves to its id. */
export function useCreateFamily() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, kind }: { name: string; kind: GroupKind }): Promise<string> => {
      const { data, error } = await supabase.rpc('create_squad', { p_name: name, p_kind: kind });
      if (error) throw error;
      return data as unknown as string;
    },
    onSuccess: () => { for (const key of ['family', 'dogs', 'dog', 'buddies']) qc.invalidateQueries({ queryKey: [key] }); },
  });
}

export const useRenameFamily = () =>
  useFamilyMutation(async ({ familyId, name }: { familyId: string; name: string }) => {
    const { error } = await supabase.rpc('rename_family', { p_family: familyId, p_name: name });
    if (error) throw error;
  });

export const useInviteToFamily = () =>
  useFamilyMutation(async ({ familyId, userId }: { familyId: string; userId: string }) => {
    const { error } = await supabase.rpc('invite_to_family', { p_family: familyId, p_user: userId });
    if (error) throw error;
  });

export const useRespondFamilyInvite = () =>
  useFamilyMutation(async ({ familyId, accept }: { familyId: string; accept: boolean }) => {
    const { error } = await supabase.rpc('respond_family_invite', { p_family: familyId, p_accept: accept });
    if (error) throw error;
  });

export const useRemoveFamilyMember = () =>
  useFamilyMutation(async ({ familyId, userId }: { familyId: string; userId: string }) => {
    const { error } = await supabase.rpc('remove_family_member', { p_family: familyId, p_user: userId });
    if (error) throw error;
  });

export const useLeaveFamily = () =>
  useFamilyMutation(async (familyId: string) => {
    const { error } = await supabase.rpc('leave_family', { p_family: familyId });
    if (error) throw error;
  });

export type FamilyPreview = { name: string; kind: GroupKind; leaves_family: boolean; moves_dogs: boolean; members: number; expired: boolean; already_in_family: boolean };

/** Look a family up by its invite code before joining; null when no family has that code. */
export async function peekFamily(code: string): Promise<FamilyPreview | null> {
  const { data, error } = await supabase.rpc('peek_family', { p_code: code });
  if (error) throw error;
  return (data as unknown as FamilyPreview | null) ?? null;
}

export const useJoinFamily = () =>
  useFamilyMutation(async (code: string) => {
    const { error } = await supabase.rpc('join_family', { p_code: code });
    if (error) throw error;
  });

/** Admin: a brand-new code (valid one hour); every call replaces the previous one. */
export function useRotateFamilyCode() {
  return useMutation({
    mutationFn: async (familyId: string): Promise<{ code: string; expires: string }> => {
      const { data, error } = await supabase.rpc('rotate_family_code', { p_family: familyId });
      if (error) throw error;
      return data as unknown as { code: string; expires: string };
    },
  });
}

/** Admin: close the family for everyone (dogs and trips stay). */
export const useDisbandFamily = () =>
  useFamilyMutation(async (familyId: string) => {
    const { error } = await supabase.rpc('disband_family', { p_family: familyId });
    if (error) throw error;
  });
