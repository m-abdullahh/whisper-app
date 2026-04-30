import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AnimatedScreen } from './src/components/ui';
import {
  ChatScreen,
  CommitmentScreen,
  EncounterScreen,
  OnboardingScreen,
  ProfileSetupScreen,
  SettingsSheet,
  SignUpScreen,
  SplashScreen,
  VoidScreen,
} from './src/screens';
import { useWhisperApp } from './src/state/useWhisperApp';
import { theme } from './src/theme';

export default function App() {
  const { hydrated, state, actions } = useWhisperApp();
  const [settingsOpen, setSettingsOpen] = useState(false);

  if (!hydrated) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, backgroundColor: theme.colors.background, alignItems: 'center', justifyContent: 'center' }}>
          <StatusBar style="light" />
          <ActivityIndicator color={theme.colors.accent} />
        </View>
      </SafeAreaProvider>
    );
  }

  let content: React.ReactNode;

  switch (state.authStep) {
    case 'SPLASH':
      content = (
        <AnimatedScreen screenKey="SPLASH">
          <SplashScreen onContinue={actions.continueFromSplash} />
        </AnimatedScreen>
      );
      break;
    case 'ONBOARDING':
      content = (
        <AnimatedScreen screenKey={`ONBOARDING-${state.onboardingIndex}`}>
          <OnboardingScreen
            index={state.onboardingIndex}
            onNext={actions.nextOnboarding}
            onPrevious={actions.previousOnboarding}
            onSkip={actions.skipOnboarding}
          />
        </AnimatedScreen>
      );
      break;
    case 'SIGN_UP':
      content = (
        <AnimatedScreen screenKey="SIGN_UP">
          <SignUpScreen initialEmail={state.session?.email ?? ''} onSubmit={actions.submitAuth} />
        </AnimatedScreen>
      );
      break;
    case 'COMMITMENT':
      content = (
        <AnimatedScreen screenKey="COMMITMENT">
          <CommitmentScreen onContinue={actions.acceptCommitment} />
        </AnimatedScreen>
      );
      break;
    case 'PROFILE':
      content = (
        <AnimatedScreen screenKey="PROFILE">
          <ProfileSetupScreen profile={state.session?.profile ?? { age: '', profession: '', intent: 'Open to anything', tags: ['Books', 'Travel', 'Music'] }} onChange={actions.updateProfile} onContinue={actions.finishProfile} />
        </AnimatedScreen>
      );
      break;
    default:
      content =
        state.appState === 'VOID' ? (
          <AnimatedScreen screenKey="VOID">
            <VoidScreen onOpenSettings={() => setSettingsOpen(true)} onAdvance={() => void actions.createEncounter()} />
          </AnimatedScreen>
        ) : state.appState === 'ENCOUNTER' ? (
          <AnimatedScreen screenKey="ENCOUNTER">
            <EncounterScreen onOpenSettings={() => setSettingsOpen(true)} onAdvance={actions.openEncounterChat} onBack={() => actions.setAppState('VOID')} />
          </AnimatedScreen>
        ) : (
          <AnimatedScreen screenKey="CHAT">
            <ChatScreen messages={state.messages} onOpenSettings={() => setSettingsOpen(true)} onBack={actions.returnToEncounter} onSend={actions.sendMessage} />
          </AnimatedScreen>
        );
      break;
  }

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <StatusBar style="light" />
        {content}
        <SettingsSheet
          visible={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          onLogout={() => {
            setSettingsOpen(false);
            void actions.logout();
          }}
          onReset={() => {
            setSettingsOpen(false);
            void actions.resetAll();
          }}
        />
      </View>
    </SafeAreaProvider>
  );
}
