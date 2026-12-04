import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/auth/AuthProvider';
import { supabase } from '@/lib/supabase';

import { useFamily } from './family';
import type { Dog, DogInsert } from './types';

type DogFields = Omit<DogInsert, 'owner_id' | 'id'>;
type DogSaveInput = (DogFields & { id?: undefined }) | (Partial<DogFields> & { id: string });

export { DOG_SCALES, type DogScale } from '@/constants/options';

/** The dogs of my family (everyone in it may edit them), then the dogs added to squads I am in. */
export function useMyDogs() {
  const { userId } = useAuth();
  return useQuery({
    queryKey: ['dogs', userId],
    enabled: !!userId,
    queryFn: async (): Promise<Dog[]> => {
      const { data: mine, error: e0 } = await supabase.from('family_members').select('family_id, is_family').eq('user_id', userId!).eq('status', 'accepted');
      if (e0) throw e0;
      const ids = (mine ?? []).map((m) => m.family_id);
      const home = new Set((mine ?? []).filter((m) => m.is_family).map((m) => m.family_id));
      const { data: added, error: e1 } = ids.length ? await supabase.from('squad_dogs').select('dog_id').in('family_id', ids) : { data: [], error: null };
      if (e1) throw e1;
      const dogIds = [...new Set((added ?? []).map((r) => r.dog_id))];
      const clauses = [`owner_id.eq.${userId}`, ...(ids.length ? [`family_id.in.(${ids.join(',')})`] : []), ...(dogIds.length ? [`id.in.(${dogIds.join(',')})`] : [])];
      const { data, error } = await supabase.from('dogs').select('*').or(clauses.join(',')).order('created_at');
      if (error) throw error;
      const mineFirst = (d: Dog) => d.owner_id === userId || (!!d.family_id && home.has(d.family_id));
      return [...data.filter(mineFirst), ...data.filter((d) => !mineFirst(d))];
    },
  });
}

/** The dogs added to one squad. */
export function useSquadDogs(squadId: string | null | undefined) {
  return useQuery({
    queryKey: ['dogs', 'squad', squadId],
    enabled: !!squadId,
    queryFn: async (): Promise<Dog[]> => {
      const { data: rows, error: e0 } = await supabase.from('squad_dogs').select('dog_id').eq('family_id', squadId!);
      if (e0) throw e0;
      if (!rows.length) return [];
      const { data, error } = await supabase.from('dogs').select('*').in('id', rows.map((r) => r.dog_id)).order('created_at');
      if (error) throw error;
      return data;
    },
  });
}

/** Put one of my family's dogs into a squad, or take it out. */
export function useSetSquadDog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ squadId, dogId, on }: { squadId: string; dogId: string; on: boolean }) => {
      const { error } = await supabase.rpc('set_squad_dog', { p_squad: squadId, p_dog: dogId, p_on: on });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dogs'] }),
  });
}

export function useDog(id: string | undefined) {
  return useQuery({
    queryKey: ['dog', id],
    enabled: !!id && id !== 'new',
    queryFn: async (): Promise<Dog> => {
      const { data, error } = await supabase.from('dogs').select('*').eq('id', id!).single();
      if (error) throw error;
      return data;
    },
  });
}

export function useSaveDog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: DogSaveInput): Promise<Dog> => {
      const q = id
        ? supabase.from('dogs').update(body).eq('id', id)
        : supabase.from('dogs').insert(body as DogFields);
      const { data, error } = await q.select('*').single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['buddies'] });
      qc.invalidateQueries({ queryKey: ['dogs'] });
      qc.invalidateQueries({ queryKey: ['dog'] });
      qc.invalidateQueries({ queryKey: ['trip'] });
      qc.invalidateQueries({ queryKey: ['trips'] });
    },
  });
}

export function useDeleteDog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('dogs').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['buddies'] });
      qc.invalidateQueries({ queryKey: ['dogs'] });
      qc.invalidateQueries({ queryKey: ['trip'] });
      qc.invalidateQueries({ queryKey: ['trips'] });
    },
  });
}

/** What I may do with a dog: edit it when it is mine or in my family; remove it when it is mine or I am my family's admin. */
export function useDogRights(dog: Pick<Dog, 'owner_id' | 'family_id'>) {
  const { userId } = useAuth();
  const fam = useFamily();
  const home = fam.data?.home ?? null;
  const inFamily = !!dog.family_id && home?.id === dog.family_id;
  const mine = !dog.owner_id || dog.owner_id === userId;
  return { canEdit: mine || inFamily, canDelete: mine || (inFamily && !!home?.isAdmin) };
}

/** The dogs of one group: a family's own dogs, or the dogs added to a squad. */
export function useGroupDogs() {
  const { userId } = useAuth();
  const dogs = useMyDogs();
  const rows = useQuery({
    queryKey: ['dogs', 'squad-rows', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from('squad_dogs').select('family_id, dog_id');
      if (error) throw error;
      return data;
    },
  });
  return (group: { id: string; kind: 'family' | 'squad' }): Dog[] => {
    const all = dogs.data ?? [];
    if (group.kind === 'family') return all.filter((d) => d.family_id === group.id);
    const ids = new Set((rows.data ?? []).filter((r) => r.family_id === group.id).map((r) => r.dog_id));
    return all.filter((d) => ids.has(d.id));
  };
}
