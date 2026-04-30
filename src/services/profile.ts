import { supabase } from '../lib/supabase';
import { UserProfile } from '../types';

type ProfileRow = UserProfile & {
  id: string;
  email: string;
};

export async function fetchProfile(userId: string) {
  if (!supabase) {
    return { profile: null as UserProfile | null, error: null as string | null };
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('age, profession, intent, tags')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    return { profile: null, error: error.message };
  }

  if (!data) {
    return { profile: null, error: null };
  }

  return {
    profile: {
      age: data.age ?? '',
      profession: data.profession ?? '',
      intent: (data.intent as UserProfile['intent']) ?? 'Open to anything',
      tags: data.tags ?? [],
    },
    error: null,
  };
}

export async function upsertProfile(userId: string, email: string, profile: UserProfile) {
  if (!supabase) {
    return { error: null as string | null };
  }

  const payload: ProfileRow = {
    id: userId,
    email,
    age: profile.age,
    profession: profile.profession,
    intent: profile.intent,
    tags: profile.tags,
  };

  const { error } = await supabase.from('profiles').upsert(payload);
  return { error: error?.message ?? null };
}
