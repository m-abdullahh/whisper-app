import { supabase, type SupabaseSession } from '../lib/supabase';

export type AuthMode = 'sign-in' | 'sign-up';

export async function signInWithEmail(email: string, password: string) {
  if (!supabase) {
    return { session: null as SupabaseSession | null, error: null as string | null };
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return {
    session: data.session,
    error: error?.message ?? null,
  };
}

export async function signUpWithEmail(email: string, password: string) {
  if (!supabase) {
    return { session: null as SupabaseSession | null, error: null as string | null, needsEmailVerification: false };
  }

  const { data, error } = await supabase.auth.signUp({ email, password });
  return {
    session: data.session,
    error: error?.message ?? null,
    needsEmailVerification: !data.session,
  };
}

export async function getCurrentSession() {
  if (!supabase) {
    return null;
  }

  const { data } = await supabase.auth.getSession();
  return data.session;
}

export function subscribeToAuthChanges(callback: (session: SupabaseSession | null) => void) {
  if (!supabase) {
    return () => undefined;
  }

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });

  return () => subscription.unsubscribe();
}

export async function signOutCurrentUser() {
  if (!supabase) {
    return;
  }

  await supabase.auth.signOut();
}
