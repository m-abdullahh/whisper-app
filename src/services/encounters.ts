import { supabase } from '../lib/supabase';
import { defaultEncounter } from '../theme';
import { Encounter, EncounterStage, Message } from '../types';

function mapEncounter(row: {
  id: string;
  poetic_name: string;
  city: string;
  shared_interests: string[];
  stage: string;
}): Encounter {
  return {
    id: row.id,
    poeticName: row.poetic_name,
    city: row.city,
    sharedInterests: row.shared_interests ?? [],
    stage: row.stage as EncounterStage,
  };
}

export async function fetchActiveEncounter(userId: string) {
  if (!supabase) {
    return { encounter: null as Encounter | null, error: null as string | null };
  }

  const { data, error } = await supabase
    .from('encounters')
    .select('id, poetic_name, city, shared_interests, stage')
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return { encounter: null, error: error.message };
  }

  return { encounter: data ? mapEncounter(data) : null, error: null };
}

export async function createDemoEncounter(userId: string) {
  if (!supabase) {
    return { encounter: null as Encounter | null, error: null as string | null };
  }

  const payload = {
    user_id: userId,
    poetic_name: defaultEncounter.poeticName,
    city: defaultEncounter.city,
    shared_interests: [...defaultEncounter.sharedInterests],
    status: 'active',
    stage: 'prechat',
  };

  const { data, error } = await supabase
    .from('encounters')
    .insert(payload)
    .select('id, poetic_name, city, shared_interests, stage')
    .single();

  if (error) {
    return { encounter: null, error: error.message };
  }

  return { encounter: mapEncounter(data), error: null };
}

export async function updateEncounterStage(encounterId: string, stage: EncounterStage) {
  if (!supabase) {
    return { error: null as string | null };
  }

  const { error } = await supabase.from('encounters').update({ stage }).eq('id', encounterId);
  return { error: error?.message ?? null };
}

export async function fetchMessages(encounterId: string) {
  if (!supabase) {
    return { messages: [] as Message[], error: null as string | null };
  }

  const { data, error } = await supabase
    .from('messages')
    .select('id, sender, body')
    .eq('encounter_id', encounterId)
    .order('created_at', { ascending: true });

  if (error) {
    return { messages: [], error: error.message };
  }

  return {
    messages: (data ?? []).map((row) => ({
      id: row.id,
      author: row.sender as Message['author'],
      text: row.body,
    })),
    error: null,
  };
}

export async function sendEncounterMessage(userId: string, encounterId: string, text: string) {
  if (!supabase) {
    return { error: null as string | null };
  }

  const { error } = await supabase.from('messages').insert({
    encounter_id: encounterId,
    user_id: userId,
    sender: 'me',
    body: text,
  });

  if (error) {
    return { error: error.message };
  }

  const autoReply = await supabase.from('messages').insert({
    encounter_id: encounterId,
    user_id: userId,
    sender: 'them',
    body: 'That feels worth hearing more about.',
  });

  return { error: autoReply.error?.message ?? null };
}

export function subscribeToEncounter(encounterId: string, callback: (encounter: Encounter) => void) {
  const client = supabase;
  if (!client) {
    return () => undefined;
  }

  const channel = client
    .channel(`encounter-${encounterId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'encounters',
        filter: `id=eq.${encounterId}`,
      },
      (payload) => {
        if (payload.new) {
          callback(
            mapEncounter(
              payload.new as {
                id: string;
                poetic_name: string;
                city: string;
                shared_interests: string[];
                stage: string;
              }
            )
          );
        }
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

export function subscribeToMessages(encounterId: string, callback: () => void) {
  const client = supabase;
  if (!client) {
    return () => undefined;
  }

  const channel = client
    .channel(`messages-${encounterId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `encounter_id=eq.${encounterId}`,
      },
      () => {
        callback();
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}
