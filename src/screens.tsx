import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandMark, PrimaryButton, SecondaryButton, TopChrome } from './components/ui';
import { encounterTags, intentCards, interestTags, onboardingSlides, settingsSections, theme } from './theme';
import { IntentOption, Message, UserProfile } from './types';
import { AuthMode } from './services/auth';

export function SplashScreen({ onContinue }: { onContinue: () => void }) {
  return (
    <SafeAreaView style={styles.centeredScreen}>
      <Pressable onPress={onContinue} style={styles.splashTouchable}>
        <BrandMark />
        <Text style={styles.splashTitle}>Whisper</Text>
        <Text style={styles.splashTagline}>one person. one day. gone forever.</Text>
      </Pressable>
    </SafeAreaView>
  );
}

export function OnboardingScreen({
  index,
  onNext,
  onPrevious,
  onSkip,
}: {
  index: number;
  onNext: () => void;
  onPrevious: () => void;
  onSkip: () => void;
}) {
  const slide = onboardingSlides[index];
  const insets = useSafeAreaInsets();
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gestureState) =>
          Math.abs(gestureState.dx) > 18 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy),
        onPanResponderRelease: (_event, gestureState) => {
          if (gestureState.dx < -50) {
            onNext();
            return;
          }

          if (gestureState.dx > 50 && index > 0) {
            onPrevious();
          }
        },
      }),
    [index, onNext, onPrevious]
  );

  return (
    <SafeAreaView edges={[]} style={styles.screen}>
      <View
        style={[
          styles.onboardingFrame,
          {
            paddingTop: Math.max(insets.top, 16),
            paddingBottom: Math.max(insets.bottom, 20),
          },
        ]}
        {...panResponder.panHandlers}
      >
        <View style={styles.onboardingHeader}>
          <Text style={styles.microText}>
            {index + 1} of {onboardingSlides.length}
          </Text>
          {'allowSkip' in slide && slide.allowSkip ? (
            <Pressable onPress={onSkip}>
              <Text style={styles.linkText}>Skip</Text>
            </Pressable>
          ) : (
            <View />
          )}
        </View>
        <View style={styles.onboardingBody}>
          <Text style={styles.onboardingHeadline}>{slide.title[0]}</Text>
          <Text style={styles.onboardingHeadline}>{slide.title[1]}</Text>
          <Text style={styles.onboardingCopy}>{slide.body}</Text>
        </View>
        <View style={styles.onboardingFooter}>
          <View style={styles.progressDots}>
            {onboardingSlides.map((_, dotIndex) => (
              <View key={String(dotIndex)} style={[styles.progressDot, dotIndex === index && styles.progressDotActive]} />
            ))}
          </View>
          <Pressable onPress={onNext} style={styles.arrowButton}>
            <Text style={styles.arrowButtonText}>{index === onboardingSlides.length - 1 ? 'Begin' : '>'}</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

export function SignUpScreen({
  initialEmail,
  onSubmit,
}: {
  initialEmail: string;
  onSubmit: (email: string, password: string, mode: AuthMode) => Promise<{ error: string | null }>;
}) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<AuthMode>('sign-up');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setLoading(true);
    setError(null);
    const result = await onSubmit(email, password, mode);
    setError(result.error);
    setLoading(false);
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.authScroll,
          {
            paddingTop: 24,
            paddingBottom: 24,
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.authBlock}>
          <Text style={styles.authHeadline}>{mode === 'sign-up' ? 'Create your account' : 'Welcome back'}</Text>
          <View style={styles.stack}>
            <SecondaryButton label="Continue with Google" onPress={() => undefined} />
            <SecondaryButton label="Continue with Email" onPress={() => undefined} />
          </View>
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.microText}>or</Text>
            <View style={styles.dividerLine} />
          </View>
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="your@email.com"
            placeholderTextColor={theme.colors.mutedText}
            style={styles.inputField}
            value={email}
          />
          <TextInput
            onChangeText={setPassword}
            placeholder="password"
            placeholderTextColor={theme.colors.mutedText}
            secureTextEntry
            style={styles.inputField}
            value={password}
          />
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <PrimaryButton
            disabled={loading || !email.trim() || password.trim().length < 6}
            label={loading ? 'Please wait...' : mode === 'sign-up' ? 'Create account' : 'Sign in'}
            onPress={submit}
          />
        </View>
        <Pressable onPress={() => setMode((current) => (current === 'sign-up' ? 'sign-in' : 'sign-up'))}>
          <Text style={styles.legalText}>
            {mode === 'sign-up' ? 'Already have an account? Sign in' : "Don't have an account? Create one"}
          </Text>
        </Pressable>
        <Text style={styles.legalMicro}>By continuing you agree to Terms & Privacy</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

export function CommitmentScreen({ onContinue }: { onContinue: () => void }) {
  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <View
        style={[
          styles.commitmentScreen,
          {
            paddingTop: 24,
            paddingBottom: 24,
          },
        ]}
      >
        <Text style={styles.commitmentLabel}>BEFORE YOU WHISPER</Text>
        <View style={styles.commitmentCopyBlock}>
          <Text style={styles.commitmentLine}>Be kind.</Text>
        <Text style={styles.commitmentLine}>Be honest.</Text>
        <Text style={styles.commitmentLine}>Be real.</Text>
        </View>
        <View style={styles.commitmentDivider} />
        <View style={styles.commitmentActionGroup}>
          <PrimaryButton label="I'm in." onPress={onContinue} />
          <Text style={styles.footnoteText}>A space for real people.</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

export function ProfileSetupScreen({
  profile,
  onChange,
  onContinue,
}: {
  profile: UserProfile;
  onChange: (next: Partial<UserProfile>) => void;
  onContinue: () => Promise<{ error: string | null }>;
}) {
  const insets = useSafeAreaInsets();
  const canContinue = profile.age.trim().length > 0 && profile.tags.length >= 3;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleTag = (tag: string) => {
    if (profile.tags.includes(tag)) {
      onChange({ tags: profile.tags.filter((item) => item !== tag) });
      return;
    }

    if (profile.tags.length >= 5) {
      return;
    }

    onChange({ tags: [...profile.tags, tag] });
  };

  const save = async () => {
    setLoading(true);
    setError(null);
    const result = await onContinue();
    setError(result.error);
    setLoading(false);
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.profileScroll,
          {
            paddingTop: 0,
            paddingBottom: Math.max(insets.bottom, 24) + 104,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileHeader}>
          <Pressable style={styles.backArrow}>
            <Text style={styles.backArrowText}>{'<'}</Text>
          </Pressable>
          <Text style={styles.profileTitle}>Set up your profile</Text>
          <View style={styles.backArrow} />
        </View>
        <Text style={styles.profileSubLabel}>Never shown to anyone. Helps us find your best match.</Text>
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>ABOUT</Text>
          <View style={styles.stack}>
            <TextInput keyboardType="number-pad" onChangeText={(age) => onChange({ age })} placeholder="Age" placeholderTextColor={theme.colors.mutedText} style={styles.inputField} value={profile.age} />
            <TextInput onChangeText={(profession) => onChange({ profession })} placeholder="Profession" placeholderTextColor={theme.colors.mutedText} style={styles.inputField} value={profile.profession} />
          </View>
        </View>
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>YOUR INTERESTS</Text>
          <View style={styles.tagWrap}>
            {interestTags.map((tag) => {
              const selected = profile.tags.includes(tag);
              return (
                <Pressable key={tag} onPress={() => toggleTag(tag)} style={[styles.interestTag, selected && styles.interestTagSelected]}>
                  <Text style={[styles.interestTagText, selected && styles.interestTagTextSelected]}>{tag}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.microText}>Pick up to 5</Text>
        </View>
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>WHAT ARE YOU HERE FOR?</Text>
          <View style={styles.stack}>
            {intentCards.map((card) => {
              const selected = profile.intent === card.title;
              return (
                <Pressable key={card.title} onPress={() => onChange({ intent: card.title as IntentOption })} style={[styles.intentCard, selected && styles.intentCardSelected]}>
                  <Text style={styles.intentTitle}>{card.title}</Text>
                  <Text style={styles.intentBody}>{card.body}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
      <View style={[styles.stickyFooter, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <PrimaryButton disabled={loading || !canContinue} label={loading ? 'Saving...' : 'Save & continue'} onPress={save} />
        <Text style={styles.legalText}>Skip for now</Text>
      </View>
    </SafeAreaView>
  );
}

export function VoidScreen({ onOpenSettings, onAdvance }: { onOpenSettings: () => void; onAdvance: () => void }) {
  const insets = useSafeAreaInsets();
  const pulseOpacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseOpacity, { toValue: 0.7, duration: 1600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseOpacity, { toValue: 0.28, duration: 1600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseOpacity]);

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <TopChrome onOpenSettings={onOpenSettings} />
      <View style={styles.voidBody}>
        <Animated.View style={[styles.pulseRing, { opacity: pulseOpacity }]} />
        <Text style={styles.voidHeadline}>The world is full of strangers.</Text>
        <Text style={styles.voidSubhead}>Waiting for yours...</Text>
        <Text style={styles.metaText}>Next encounter in 6h 22m</Text>
      </View>
      <View style={[styles.bottomMetaBlock, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Text style={styles.footnoteText}>2,847 people are in conversations right now.</Text>
        <SecondaryButton label="Preview paired state" onPress={onAdvance} />
      </View>
    </SafeAreaView>
  );
}

export function EncounterScreen({
  onOpenSettings,
  onAdvance,
  onBack,
}: {
  onOpenSettings: () => void;
  onAdvance: () => Promise<{ error: string | null }>;
  onBack: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openChat = async () => {
    setLoading(true);
    setError(null);
    const result = await onAdvance();
    setError(result.error);
    setLoading(false);
  };

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <TopChrome timer="14h left" onOpenSettings={onOpenSettings} />
      <View style={[styles.centeredContent, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.card}>
          <BrandMark size={40} />
          <Text style={styles.encounterName}>Quiet Storm</Text>
          <Text style={styles.metaTextCenter}>also from Lahore</Text>
          <View style={styles.divider} />
          <Text style={styles.inlineLabel}>Both into:</Text>
          <View style={styles.tagRow}>
            {encounterTags.map((tag) => (
              <View key={tag} style={styles.selectedTag}>
                <Text style={styles.selectedTagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <PrimaryButton label={loading ? 'Opening...' : 'Start the conversation'} onPress={openChat} disabled={loading} />
        <Pressable onPress={onBack}>
          <Text style={styles.linkText}>I'd rather wait a bit</Text>
        </Pressable>
        <Text style={styles.footnoteText}>We've got a few conversation starters inside.</Text>
      </View>
    </SafeAreaView>
  );
}

export function ChatScreen({
  messages,
  onOpenSettings,
  onBack,
  onSend,
}: {
  messages: Message[];
  onOpenSettings: () => void;
  onBack: () => Promise<void>;
  onSend: (text: string) => Promise<{ error: string | null }>;
}) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const result = await onSend(draft);
    if (!result.error) {
      setDraft('');
      setError(null);
      return;
    }
    setError(result.error);
  };

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <TopChrome title="Quiet Storm" timer="11h left" onOpenSettings={onOpenSettings} />
      <View style={styles.banner}>
        <Text style={styles.bannerText}>This conversation disappears at midnight. No pressure.</Text>
      </View>
      <ScrollView contentContainerStyle={styles.chatScrollContent} showsVerticalScrollIndicator={false} style={styles.chatScroll}>
        <View style={styles.pillRow}>
          <View style={styles.outlinePill}>
            <Text style={styles.outlinePillText}>What's been on your mind lately?</Text>
          </View>
          <View style={styles.outlinePill}>
            <Text style={styles.outlinePillText}>Describe your ideal Sunday.</Text>
          </View>
        </View>
        {messages.map((message) => (
          <View key={message.id} style={[styles.messageRow, message.author === 'me' ? styles.messageRowMe : styles.messageRowThem]}>
            <View style={[styles.messageBubble, message.author === 'me' ? styles.messageBubbleMe : styles.messageBubbleThem]}>
              <Text style={styles.messageText}>{message.text}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Pressable onPress={() => void onBack()} style={styles.backChip}>
          <Text style={styles.backChipText}>Back</Text>
        </Pressable>
        <TextInput placeholder="say something..." placeholderTextColor={theme.colors.mutedText} style={styles.input} value={draft} onChangeText={setDraft} onSubmitEditing={() => void submit()} />
        <Pressable style={styles.sendButton} onPress={() => void submit()}>
          <Text style={styles.sendButtonText}>{'>'}</Text>
        </Pressable>
      </View>
      {error ? <Text style={styles.chatError}>{error}</Text> : null}
    </SafeAreaView>
  );
}

export function SettingsSheet({
  visible,
  onClose,
  onLogout,
  onReset,
}: {
  visible: boolean;
  onClose: () => void;
  onLogout: () => void;
  onReset: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible={visible}>
      <View style={styles.modalScrim}>
        <Pressable onPress={onClose} style={StyleSheet.absoluteFill} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={styles.sheetHandle} />
          <View style={styles.settingsHeader}>
            <Text style={styles.settingsTitle}>Settings</Text>
            <Pressable onPress={onClose}>
              <Text style={styles.linkText}>Done</Text>
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.identityCard}>
              <BrandMark size={48} />
              <View style={styles.identityTextBlock}>
                <Text style={styles.metaText}>You are...</Text>
                <Text style={styles.identityName}>Blue Ember</Text>
                <Text style={styles.metaText}>Member since April 2026</Text>
              </View>
            </View>
            {settingsSections.map((section) => (
              <View key={section.title} style={styles.settingsSection}>
                <Text style={styles.settingsSectionTitle}>{section.title}</Text>
                {section.rows.map((row) => (
                  <View key={row.label} style={styles.settingsRow}>
                    <Text style={styles.settingsLabel}>{row.label}</Text>
                    <Text style={styles.settingsValue}>{row.value}</Text>
                  </View>
                ))}
              </View>
            ))}
            <Pressable style={styles.settingsRow} onPress={onReset}>
              <Text style={styles.deleteText}>Reset app data</Text>
            </Pressable>
            <Pressable style={styles.settingsRow} onPress={onLogout}>
              <Text style={styles.settingsLabel}>Log out</Text>
            </Pressable>
            <Pressable style={styles.deleteRow}>
              <Text style={styles.deleteText}>Delete account</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  centeredScreen: { flex: 1, backgroundColor: '#0F0F0F', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  splashTouchable: { alignItems: 'center' },
  splashTitle: { color: theme.colors.text, fontSize: 36, fontWeight: '700' },
  splashTagline: { color: '#5C5C5C', fontSize: 14, marginTop: 10, letterSpacing: 0.5, textAlign: 'center' },
  onboardingFrame: { flex: 1, paddingHorizontal: 32, paddingTop: 24, paddingBottom: 40 },
  onboardingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  onboardingBody: { flex: 1, justifyContent: 'center' },
  onboardingHeadline: { color: theme.colors.text, fontSize: 34, fontWeight: '700', lineHeight: 40 },
  onboardingCopy: { color: '#A0A0A0', fontSize: 16, lineHeight: 26, marginTop: 16, maxWidth: 320 },
  onboardingFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressDots: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progressDot: { width: 6, height: 6, borderRadius: 999, backgroundColor: '#2E2E2E' },
  progressDotActive: { width: 28, backgroundColor: theme.colors.accent },
  arrowButton: { minWidth: 52, minHeight: 52, borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  arrowButtonText: { color: theme.colors.text, fontSize: 16, fontWeight: '600' },
  authScroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 32 },
  authBlock: { gap: 12 },
  authHeadline: { color: theme.colors.text, fontSize: 26, fontWeight: '700', marginBottom: 12 },
  errorText: { color: theme.colors.danger, fontSize: 13, lineHeight: 18 },
  stack: { gap: 12 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 4 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#2E2E2E' },
  microText: { color: '#5C5C5C', fontSize: 12 },
  inputField: { minHeight: 52, borderRadius: theme.radius.sm, borderWidth: 1, borderColor: '#2E2E2E', backgroundColor: theme.colors.surface, color: theme.colors.text, fontSize: 15, paddingHorizontal: 16 },
  legalText: { color: '#5C5C5C', fontSize: 13, textAlign: 'center', marginTop: 24 },
  legalMicro: { color: '#5C5C5C', fontSize: 11, textAlign: 'center', marginTop: 12 },
  commitmentScreen: { flex: 1, justifyContent: 'center', paddingHorizontal: 32 },
  commitmentLabel: { color: '#5C5C5C', fontSize: 11, fontWeight: '500', letterSpacing: 1.5, textAlign: 'center', marginBottom: 32 },
  commitmentCopyBlock: { gap: 12, marginBottom: 32 },
  commitmentLine: { color: theme.colors.text, fontSize: 32, fontWeight: '700', lineHeight: 40 },
  commitmentDivider: { height: 1, backgroundColor: '#2E2E2E', marginBottom: 24 },
  commitmentActionGroup: { gap: 10 },
  footnoteText: { color: theme.colors.secondaryText, fontSize: 12, textAlign: 'center' },
  profileScroll: { paddingBottom: 140 },
  profileHeader: { minHeight: 56, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#2E2E2E', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backArrow: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  backArrowText: { color: '#A0A0A0', fontSize: 18 },
  profileTitle: { color: theme.colors.text, fontSize: 17, fontWeight: '600' },
  profileSubLabel: { color: '#5C5C5C', fontSize: 13, paddingHorizontal: 24, paddingTop: 16 },
  sectionBlock: { paddingHorizontal: 24, marginTop: 24 },
  sectionLabel: { color: '#5C5C5C', fontSize: 11, fontWeight: '500', letterSpacing: 1, marginBottom: 12 },
  tagWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  interestTag: { borderRadius: theme.radius.pill, borderWidth: 1, borderColor: '#2E2E2E', backgroundColor: theme.colors.surface, paddingHorizontal: 14, paddingVertical: 8 },
  interestTagSelected: { backgroundColor: '#3D1520', borderColor: theme.colors.accent },
  interestTagText: { color: '#A0A0A0', fontSize: 13, fontWeight: '500' },
  interestTagTextSelected: { color: theme.colors.accent },
  intentCard: { backgroundColor: theme.colors.surface, borderRadius: theme.radius.md, borderWidth: 1, borderColor: '#2E2E2E', padding: 16 },
  intentCardSelected: { backgroundColor: theme.colors.elevated, borderLeftWidth: 2, borderLeftColor: theme.colors.accent },
  intentTitle: { color: theme.colors.text, fontSize: 15, fontWeight: '600' },
  intentBody: { color: '#A0A0A0', fontSize: 13, lineHeight: 18, marginTop: 4 },
  stickyFooter: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 24, borderTopWidth: 1, borderTopColor: '#2E2E2E', backgroundColor: '#0F0F0F' },
  voidBody: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  pulseRing: { width: 160, height: 160, borderRadius: 999, borderWidth: 1.5, borderColor: theme.colors.accent, opacity: 0.35, marginBottom: 28 },
  voidHeadline: { color: theme.colors.text, fontSize: 20, fontWeight: '600', textAlign: 'center' },
  voidSubhead: { color: theme.colors.secondaryText, fontSize: 15, marginTop: 10, textAlign: 'center' },
  metaText: { color: theme.colors.secondaryText, fontSize: 13 },
  bottomMetaBlock: { paddingHorizontal: 20, paddingBottom: 24, gap: 16 },
  centeredContent: { flex: 1, justifyContent: 'center', paddingHorizontal: 20, gap: 16 },
  card: { backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, borderWidth: 1, borderColor: theme.colors.border, padding: 24, gap: 12, alignItems: 'center' },
  encounterName: { color: theme.colors.text, fontSize: 24, fontWeight: '600', textAlign: 'center' },
  metaTextCenter: { color: theme.colors.secondaryText, fontSize: 13, textAlign: 'center' },
  divider: { height: 1, width: '100%', backgroundColor: theme.colors.border, marginVertical: 4 },
  inlineLabel: { color: theme.colors.secondaryText, fontSize: 12, alignSelf: 'flex-start' },
  tagRow: { width: '100%', flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  selectedTag: { borderRadius: theme.radius.pill, borderWidth: 1, borderColor: theme.colors.accent, backgroundColor: theme.colors.elevated, paddingHorizontal: 12, paddingVertical: 8 },
  selectedTagText: { color: theme.colors.accent, fontSize: 12, fontWeight: '500' },
  linkText: { color: theme.colors.secondaryText, fontSize: 14, textAlign: 'center' },
  banner: { paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: theme.colors.border, backgroundColor: theme.colors.surface },
  bannerText: { color: theme.colors.secondaryText, fontSize: 13 },
  chatScroll: { flex: 1 },
  chatScrollContent: { paddingHorizontal: 20, paddingVertical: 16, gap: 12 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  outlinePill: { borderWidth: 1.5, borderColor: theme.colors.border, borderRadius: theme.radius.pill, paddingHorizontal: 12, paddingVertical: 8 },
  outlinePillText: { color: theme.colors.secondaryText, fontSize: 13 },
  messageRow: { width: '100%' },
  messageRowMe: { alignItems: 'flex-end' },
  messageRowThem: { alignItems: 'flex-start' },
  messageBubble: { maxWidth: '72%', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12 },
  messageBubbleMe: { backgroundColor: theme.colors.userBubble, borderBottomRightRadius: 4 },
  messageBubbleThem: { backgroundColor: theme.colors.elevated, borderBottomLeftRadius: 4 },
  messageText: { color: theme.colors.text, fontSize: 15, lineHeight: 23 },
  inputBar: { borderTopWidth: 1, borderTopColor: theme.colors.border, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20, flexDirection: 'row', alignItems: 'center', gap: 8 },
  backChip: { borderRadius: theme.radius.pill, borderWidth: 1, borderColor: theme.colors.border, minHeight: 44, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  backChipText: { color: theme.colors.secondaryText, fontSize: 13 },
  input: { flex: 1, minHeight: 44, borderRadius: theme.radius.pill, backgroundColor: theme.colors.surface, paddingHorizontal: 16, color: theme.colors.text, fontSize: 15 },
  sendButton: { width: 40, height: 40, borderRadius: 999, backgroundColor: theme.colors.accent, alignItems: 'center', justifyContent: 'center' },
  sendButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  modalScrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'flex-end' },
  sheet: { maxHeight: '85%', backgroundColor: theme.colors.background, borderTopLeftRadius: theme.radius.xl, borderTopRightRadius: theme.radius.xl, borderTopWidth: 1, borderTopColor: theme.colors.border, paddingHorizontal: 20, paddingTop: 12 },
  sheetHandle: { width: 36, height: 4, borderRadius: 999, backgroundColor: theme.colors.border, alignSelf: 'center', marginBottom: 16 },
  settingsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  settingsTitle: { color: theme.colors.text, fontSize: 17, fontWeight: '600' },
  identityCard: { backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, borderWidth: 1, borderColor: theme.colors.border, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  identityTextBlock: { gap: 4 },
  identityName: { color: theme.colors.text, fontSize: 17, fontWeight: '600' },
  settingsSection: { marginTop: 24 },
  settingsSectionTitle: { color: theme.colors.secondaryText, fontSize: 12, fontWeight: '500', marginBottom: 8 },
  settingsRow: { minHeight: 52, borderBottomWidth: 1, borderBottomColor: '#2C2C2E', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  settingsLabel: { color: theme.colors.text, fontSize: 15 },
  settingsValue: { color: theme.colors.secondaryText, fontSize: 13 },
  deleteRow: { minHeight: 52, justifyContent: 'center', marginTop: 32, marginBottom: 24 },
  deleteText: { color: theme.colors.danger, fontSize: 15 },
  chatError: { color: theme.colors.danger, fontSize: 12, paddingHorizontal: 20, paddingBottom: 12 },
});
