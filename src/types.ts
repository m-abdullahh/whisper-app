export type AppState = 'VOID' | 'ENCOUNTER' | 'CHAT';

export type AuthStep =
  | 'SPLASH'
  | 'ONBOARDING'
  | 'SIGN_UP'
  | 'COMMITMENT'
  | 'PROFILE'
  | 'READY';

export type IntentOption = 'Conversation' | 'Friendship' | 'Open to anything';

export type Message = {
  id: string;
  author: 'me' | 'them';
  text: string;
};

export type EncounterStage = 'prechat' | 'chatting';

export type Encounter = {
  id: string;
  poeticName: string;
  city: string;
  sharedInterests: string[];
  stage: EncounterStage;
};

export type UserProfile = {
  age: string;
  profession: string;
  intent: IntentOption;
  tags: string[];
};

export type Session = {
  email: string;
  profile: UserProfile;
  commitmentAccepted: boolean;
};

export type PersistedAppState = {
  authStep: AuthStep;
  onboardingIndex: number;
  session: Session | null;
  appState: AppState;
  activeEncounter: Encounter | null;
  messages: Message[];
};

export type ActionResult = {
  error: string | null;
};
