import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';

import { starterMessages } from '../theme';
import { fetchProfile, upsertProfile } from '../services/profile';
import { getCurrentSession, signInWithEmail, signOutCurrentUser, signUpWithEmail, subscribeToAuthChanges } from '../services/auth';
import {
  createDemoEncounter,
  fetchActiveEncounter,
  fetchMessages,
  sendEncounterMessage,
  subscribeToEncounter,
  subscribeToMessages,
  updateEncounterStage,
} from '../services/encounters';
import { AppState, PersistedAppState, UserProfile } from '../types';

const STORAGE_KEY = 'whisper.app.state.v1';

const defaultProfile: UserProfile = {
  age: '',
  profession: '',
  intent: 'Open to anything',
  tags: ['Books', 'Travel', 'Music'],
};

const defaultState: PersistedAppState = {
  authStep: 'SPLASH',
  onboardingIndex: 0,
  session: null,
  appState: 'VOID',
  activeEncounter: null,
  messages: [...starterMessages],
};

export function useWhisperApp() {
  const [state, setState] = useState<PersistedAppState>(defaultState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          setState(JSON.parse(raw) as PersistedAppState);
        }

        const session = await getCurrentSession();
        if (session?.user) {
          const profileResult = await fetchProfile(session.user.id);
          const encounterResult = await fetchActiveEncounter(session.user.id);
          const messageResult = encounterResult.encounter
            ? await fetchMessages(encounterResult.encounter.id)
            : { messages: [], error: null };
          setState((current) => ({
            ...current,
            authStep: 'READY',
            session: {
              email: session.user.email ?? current.session?.email ?? '',
              commitmentAccepted: true,
              profile: profileResult.profile ?? current.session?.profile ?? defaultProfile,
            },
            activeEncounter: encounterResult.encounter,
            appState: encounterResult.encounter
              ? encounterResult.encounter.stage === 'chatting'
                ? 'CHAT'
                : 'ENCOUNTER'
              : 'VOID',
            messages: encounterResult.encounter
              ? messageResult.messages
              : current.messages,
          }));
        }
      } finally {
        setHydrated(true);
      }
    };

    void load();
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [hydrated, state]);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((session) => {
      if (!session?.user) {
        setState((current) => ({
          ...defaultState,
          authStep: 'SIGN_UP',
          onboardingIndex: current.onboardingIndex,
        }));
        return;
      }

      setState((current) => ({
        ...current,
        session: {
          email: session.user.email ?? current.session?.email ?? '',
          commitmentAccepted: current.session?.commitmentAccepted ?? false,
          profile: current.session?.profile ?? defaultProfile,
        },
      }));
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    const encounterId = state.activeEncounter?.id;
    if (!encounterId) {
      return;
    }

    const unsubscribeEncounter = subscribeToEncounter(encounterId, (encounter) => {
      setState((current) => ({
        ...current,
        activeEncounter: encounter,
        appState: encounter.stage === 'chatting' ? 'CHAT' : 'ENCOUNTER',
      }));
    });

    const unsubscribeMessages = subscribeToMessages(encounterId, async () => {
      const nextMessages = await fetchMessages(encounterId);
      setState((current) => ({
        ...current,
        messages: nextMessages.messages,
      }));
    });

    return () => {
      unsubscribeEncounter();
      unsubscribeMessages();
    };
  }, [state.activeEncounter?.id]);

  const actions = useMemo(
    () => ({
      continueFromSplash() {
        setState((current) => ({ ...current, authStep: 'ONBOARDING' }));
      },
      nextOnboarding() {
        setState((current) => {
          const nextIndex = current.onboardingIndex + 1;
          if (nextIndex >= 4) {
            return { ...current, authStep: 'SIGN_UP' };
          }

          return { ...current, onboardingIndex: nextIndex, authStep: 'ONBOARDING' };
        });
      },
      previousOnboarding() {
        setState((current) => {
          const previousIndex = Math.max(0, current.onboardingIndex - 1);
          return { ...current, onboardingIndex: previousIndex, authStep: 'ONBOARDING' };
        });
      },
      skipOnboarding() {
        setState((current) => ({ ...current, authStep: 'SIGN_UP' }));
      },
      async submitAuth(email: string, password: string, mode: 'sign-in' | 'sign-up') {
        if (mode === 'sign-in') {
          const result = await signInWithEmail(email, password);
          if (result.error) {
            return { error: result.error };
          }

          setState((current) => ({
            ...current,
            authStep: 'COMMITMENT',
            session: {
              email,
              profile: current.session?.profile ?? defaultProfile,
              commitmentAccepted: false,
            },
          }));

          return { error: null };
        }

        const result = await signUpWithEmail(email, password);
        if (result.error) {
          return { error: result.error };
        }

        if (result.needsEmailVerification) {
          return { error: 'Account created. Verify your email, then sign in.' };
        }

        setState((current) => ({
          ...current,
          authStep: 'COMMITMENT',
          session: {
            email,
            profile: current.session?.profile ?? defaultProfile,
            commitmentAccepted: false,
          },
        }));

        return { error: null };
      },
      acceptCommitment() {
        setState((current) => ({
          ...current,
          authStep: 'PROFILE',
          session: current.session
            ? { ...current.session, commitmentAccepted: true }
            : {
                email: '',
                profile: defaultProfile,
                commitmentAccepted: true,
              },
        }));
      },
      updateProfile(profile: Partial<UserProfile>) {
        setState((current) => ({
          ...current,
          session: {
            email: current.session?.email ?? '',
            commitmentAccepted: current.session?.commitmentAccepted ?? true,
            profile: {
              ...(current.session?.profile ?? defaultProfile),
              ...profile,
            },
          },
        }));
      },
      async finishProfile() {
        const session = await getCurrentSession();
        if (session?.user && state.session) {
          const result = await upsertProfile(session.user.id, state.session.email, state.session.profile);
          if (result.error) {
            return { error: result.error };
          }
        }

        setState((current) => ({ ...current, authStep: 'READY' }));
        return { error: null };
      },
      async createEncounter() {
        const session = await getCurrentSession();
        if (!session?.user) {
          return { error: 'Sign in again to create an encounter.' };
        }

        const existing = await fetchActiveEncounter(session.user.id);
        const existingEncounter = existing.encounter;
        if (existingEncounter) {
          setState((current) => ({
            ...current,
            activeEncounter: existingEncounter,
            appState: existingEncounter.stage === 'chatting' ? 'CHAT' : 'ENCOUNTER',
          }));
          return { error: null };
        }

        const created = await createDemoEncounter(session.user.id);
        if (created.error || !created.encounter) {
          return { error: created.error ?? 'Unable to create encounter.' };
        }

        setState((current) => ({
          ...current,
          activeEncounter: created.encounter,
          appState: 'ENCOUNTER',
          messages: [],
        }));
        return { error: null };
      },
      async openEncounterChat() {
        if (!state.activeEncounter) {
          return { error: 'No encounter found.' };
        }

        const stageResult = await updateEncounterStage(state.activeEncounter.id, 'chatting');
        if (stageResult.error) {
          return { error: stageResult.error };
        }

        const messageResult = await fetchMessages(state.activeEncounter.id);
        setState((current) => ({
          ...current,
          activeEncounter: current.activeEncounter
            ? { ...current.activeEncounter, stage: 'chatting' }
            : current.activeEncounter,
          appState: 'CHAT',
          messages: messageResult.messages.length ? messageResult.messages : current.messages,
        }));
        return { error: null };
      },
      async returnToEncounter() {
        if (!state.activeEncounter) {
          return;
        }

        const stageResult = await updateEncounterStage(state.activeEncounter.id, 'prechat');
        if (stageResult.error) {
          return;
        }

        setState((current) => ({
          ...current,
          activeEncounter: current.activeEncounter
            ? { ...current.activeEncounter, stage: 'prechat' }
            : current.activeEncounter,
          appState: 'ENCOUNTER',
        }));
      },
      setAppState(appState: AppState) {
        setState((current) => ({ ...current, appState }));
      },
      async sendMessage(text: string) {
        const trimmed = text.trim();
        if (!trimmed) {
          return { error: null };
        }

        const session = await getCurrentSession();
        if (session?.user && state.activeEncounter) {
          const result = await sendEncounterMessage(session.user.id, state.activeEncounter.id, trimmed);
          if (result.error) {
            return { error: result.error };
          }

          const nextMessages = await fetchMessages(state.activeEncounter.id);
          setState((current) => ({
            ...current,
            messages: nextMessages.messages,
          }));
          return { error: null };
        }

        setState((current) => ({
          ...current,
          messages: [
            ...current.messages,
            { id: `m-${Date.now()}`, author: 'me', text: trimmed },
            {
              id: `r-${Date.now() + 1}`,
              author: 'them',
              text: 'That feels worth hearing more about.',
            },
          ],
        }));
        return { error: null };
      },
      async resetAll() {
        await signOutCurrentUser();
        setState(defaultState);
        await AsyncStorage.removeItem(STORAGE_KEY);
      },
      async logout() {
        await signOutCurrentUser();
        setState((current) => ({
          ...defaultState,
          authStep: 'SIGN_UP',
          onboardingIndex: current.onboardingIndex,
        }));
        await AsyncStorage.removeItem(STORAGE_KEY);
      },
    }),
    [state.activeEncounter, state.session]
  );

  return { hydrated, state, actions };
}
