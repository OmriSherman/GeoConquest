import {FRESH_SIGNUP_TEST} from '../lib/freshSignupTest';
import { previewExperience, useExperiencePreview } from '../lib/experiencePreview';
import { listenForTestTap } from '../lib/welcomeReminder';
import { AppState } from 'react-native';
import { REGISTERED, INTRO, track } from '../lib/retention';
import StarterScreen from '../screens/StarterScreen';
import StarterTour from '../components/StarterTour';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonActions, createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useEvents } from '../lib/events';
import { useAuth } from '../context/AuthContext';
import { runQuizTabGuard } from '../lib/quizTabGuard';
import { PENDING_WEB_REWARD_KEY, redeemPendingWebReward, webRewardCodeFromUrl } from '../lib/webReward';
import {
  RootStackParamList,
  AuthStackParamList,
  MainTabParamList,
  QuizStackParamList,
} from '../types';

// ─── Screen imports ───────────────────────────────────────────────────────────

import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import PassportScreen from '../screens/PassportScreen';
import QuizMenuScreen from '../screens/QuizMenuScreen';
import FlagQuizScreen from '../screens/FlagQuizScreen';
import ShapeQuizScreen from '../screens/ShapeQuizScreen';
import BordersQuizScreen from '../screens/BordersQuizScreen';
import CapitalsQuizScreen from '../screens/CapitalsQuizScreen';
import TrailQuizScreen from '../screens/TrailQuizScreen';
import MillionaireQuizScreen from '../screens/MillionaireQuizScreen';
import NightmareQuizScreen from '../screens/NightmareQuizScreen';
import DarkScrollScreen from '../screens/DarkScrollScreen';
import GauntletScreen from '../screens/GauntletScreen';
import BorderDrawQuizScreen from '../screens/BorderDrawQuizScreen';
import CompassQuizScreen from '../screens/CompassQuizScreen';
import RemixQuizScreen from '../screens/RemixQuizScreen';
import DailyChallengeScreen from '../screens/DailyChallengeScreen';
import PigmentHuntScreen from '../screens/PigmentHuntScreen';
import QuizResultsScreen from '../screens/QuizResultsScreen';
import ShopScreen from '../screens/ShopScreen';
import GoldShopScreen from '../screens/GoldShopScreen';
import StoreHost from '../components/StoreHost';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import PremiumScreen from '../screens/PremiumScreen';
import MythicChestScreen from '../screens/MythicChestScreen';
import QuestToastBanner from '../components/QuestToastBanner';
import { WeeklyWinnersGate } from '../components/WeeklyWinnersModal';
import { useWeeklyAnnouncement } from '../lib/weeklyChallenge';
import { useGame } from '../context/GameContext';
import { t } from '../lib/i18n';
import SettingsScreen from '../screens/SettingsScreen';

// ─── Stack / Tab creators ─────────────────────────────────────────────────────

const navigationRef = createNavigationContainerRef<any>();

const RootStack = createStackNavigator<RootStackParamList>();
const AuthStack = createStackNavigator<AuthStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();
const QuizStack = createStackNavigator<QuizStackParamList>();

// ─── Tab Icons ────────────────────────────────────────────────────────────────

function TabIcon({ source, focused }: { source: any; focused: boolean }) {
  return <Image source={source} style={{ width: 28, height: 28, opacity: focused ? 1 : 0.45 }} resizeMode="contain" />;
}

// ─── Auth flow ────────────────────────────────────────────────────────────────

function AuthNavigator() {
  const [initial, setInitial] = useState<'Login'|'Starter'>();
  useEffect(() => {
    Promise.all([AsyncStorage.getItem(REGISTERED), __DEV__ ? AsyncStorage.getItem(FRESH_SIGNUP_TEST) : Promise.resolve(null)]).then(([known,fresh]) => setInitial(fresh || !known ? 'Starter' : 'Login')).catch(() => setInitial('Login'));
  }, []);
  if (!initial) return <ActivityIndicator/>;
  return (
    <AuthStack.Navigator initialRouteName={initial} screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Starter" component={StarterScreen} />
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="SignUp" component={SignUpScreen} />
    </AuthStack.Navigator>
  );
}

// ─── Quiz stack ───────────────────────────────────────────────────────────────

function QuizNavigator() {
  return (
    <QuizStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#0a0a1a' },
        headerTintColor: '#FFD700',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <QuizStack.Screen
        name="QuizMenu"
        component={QuizMenuScreen}
        options={{ headerShown: false }}
      />
      <QuizStack.Screen
        name="FlagQuiz"
        component={FlagQuizScreen}
        options={{ title: t('nav.flagQuiz') }}
      />
      <QuizStack.Screen
        name="ShapeQuiz"
        component={ShapeQuizScreen}
        options={{ title: t('nav.shapeQuiz') }}
      />
      <QuizStack.Screen
        name="BordersQuiz"
        component={BordersQuizScreen}
        options={{ title: t('nav.bordersQuiz') }}
      />
      <QuizStack.Screen
        name="CapitalsQuiz"
        component={CapitalsQuizScreen}
        options={{ title: t('nav.capitalsQuiz') }}
      />
      <QuizStack.Screen
        name="TrailQuiz"
        component={TrailQuizScreen}
        options={{ title: t('nav.trailQuiz') }}
      />
      <QuizStack.Screen
        name="MillionaireQuiz"
        component={MillionaireQuizScreen}
        options={{ title: t('nav.millionaireQuiz') }}
      />
      <QuizStack.Screen
        name="NightmareQuiz"
        component={NightmareQuizScreen}
        options={{ title: t('nav.nightmareMode') }}
      />
      <QuizStack.Screen
        name="DarkScroll"
        component={DarkScrollScreen}
        options={{ title: t('nav.darkScroll') }}
      />
      <QuizStack.Screen
        name="Gauntlet"
        component={GauntletScreen}
        options={{ headerShown: false }}
      />
      <QuizStack.Screen
        name="BorderDrawQuiz"
        component={BorderDrawQuizScreen}
        options={{ title: t('nav.drawBorder') }}
      />
      <QuizStack.Screen
        name="CompassQuiz"
        component={CompassQuizScreen}
        options={{ title: t('compass.title') }}
      />
      <QuizStack.Screen
        name="RemixQuiz"
        component={RemixQuizScreen}
        options={{ title: t('quiz.remix') }}
      />
      <QuizStack.Screen
        name="PigmentHunt"
        component={PigmentHuntScreen}
        options={{ headerShown: false }}
      />
      <QuizStack.Screen
        name="QuizResults"
        component={QuizResultsScreen}
        options={{ title: t('nav.results'), headerLeft: () => null }}
      />
    </QuizStack.Navigator>
  );
}

// ─── Main tabs ────────────────────────────────────────────────────────────────

function MainNavigator() {
  const demo = useExperiencePreview();

  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 20);
  const tabBarStyle = {
    backgroundColor: '#0a0a1a',
    borderTopColor: '#1a1a2e',
    height: 64 + bottomPadding,
    paddingBottom: bottomPadding,
    paddingTop: 6,
  };
  const saleDot = useEvents().some(e => e.kind === 'sale');   // Feature 10: a shop sale is on
  const weeklyDot = !!useWeeklyAnnouncement();   // unseen Weekly Challenge results: red dot on the Leaderboard tab
  return (
    <>
    <MainTab.Navigator
      screenListeners={({ route }) => ({ tabPress: (e) => runQuizTabGuard(e, route.name) })}
      screenOptions={{
        headerShown: false,
        tabBarStyle,
        tabBarActiveTintColor: '#FFD700',
        tabBarInactiveTintColor: '#555',
        tabBarLabelStyle: { fontSize: 12 },
      }}
    >
      <MainTab.Screen
        name="Passport"
        component={PassportScreen}
        options={{
          tabBarLabel: t('tabs.passport'),
          tabBarIcon: ({ focused }) => <TabIcon source={require('../../assets/avatars/castle.png')} focused={focused} />,
        }}
      />
      <MainTab.Screen
        name="Quizzes"
        component={QuizNavigator}
        options={{
          tabBarLabel: t('tabs.quizzes'),
          tabBarIcon: ({ focused }) => <TabIcon source={require('../../assets/avatars/open_scroll.png')} focused={focused} />,
        }}
      />
      <MainTab.Screen
        name="Shop"
        component={ShopScreen}
        options={{
          tabBarLabel: t('tabs.shop'),
          tabBarIcon: ({ focused }) => (
            <View>
              <TabIcon source={require('../../assets/avatars/cart.png')} focused={focused} />
              {saleDot && <View style={{ position: 'absolute', top: -2, right: -5, width: 11, height: 11, borderRadius: 6, backgroundColor: '#ff3b30', borderWidth: 1.5, borderColor: '#0a0a1a' }} />}
            </View>
          ),
        }}
      />
      <MainTab.Screen
        name="Leaderboard"
        component={LeaderboardScreen}
        options={{
          tabBarLabel: t('tabs.challenges'),
          tabBarIcon: ({ focused }) => (
            <View>
              <TabIcon source={require('../../assets/avatars/trophy.png')} focused={focused} />
              {weeklyDot && <View style={{ position: 'absolute', top: -2, right: -5, width: 11, height: 11, borderRadius: 6, backgroundColor: '#ff3b30', borderWidth: 1.5, borderColor: '#0a0a1a' }} />}
            </View>
          ),
        }}
      />
    </MainTab.Navigator>
    {__DEV__ && demo && <TouchableOpacity onPress={() => previewExperience(null)}
      style={{position:'absolute',right:8,top:insets.top+2,backgroundColor:'#145450',borderRadius:10,padding:10}}>
      <Text style={{color:'white'}}>Lv {demo.level} · End preview</Text>
    </TouchableOpacity>}
    <StarterTour bottom={tabBarStyle.height} navigate={(screen, params) => {
      navigationRef.dispatch(CommonActions.navigate({name:'Main',params:{screen,params}}));
    }}/>
    </>
  );
}



export default function AppNavigator() {
  const { session, loading, needsUsername, profile, refreshProfile } = useAuth();
  const { questToast, questHighlightId, clearQuestToast } = useGame();

  useEffect(() => { if (__DEV__ && !session) previewExperience(null); }, [session?.user.id]);
  useEffect(() => {
    if (!__DEV__ || loading) return;
    return listenForTestTap(() => {
      if (navigationRef.isReady()) navigationRef.navigate('ExperienceLab',{testTap:Date.now()});
    });
  },[loading]);
  const launched = React.useRef(false);
  useEffect(() => {
    if (loading) return;
    const opened = () => track('app_open', {signed_in: !!session});
    if (!launched.current) { launched.current = true; opened(); }
    if (session && !needsUsername && profile?.id === session.user.id && profile.has_onboarded) {
      if (__DEV__) void AsyncStorage.removeItem(FRESH_SIGNUP_TEST).catch(() => {});
      void AsyncStorage.setItem(REGISTERED,'1').then(() => AsyncStorage.removeItem(INTRO)).catch(() => {});
    }
    const sub = AppState.addEventListener('change', state => { if (state === 'active') opened(); });
    return () => sub.remove();
  }, [loading, session?.user.id, needsUsername, profile?.id, profile?.has_onboarded]);

  const [showResetModal, setShowResetModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  // Report this build's version once per launch/sign-in, so update adoption is visible server-side.
  const userId = session?.user?.id;
  useEffect(() => {
    if (!userId || needsUsername) return;
    void supabase.rpc('report_app_version', { p_version: Constants.expoConfig?.version ?? 'unknown', p_platform: Platform.OS }).then(() => {}, () => {});
  }, [userId, needsUsername]);

  const [webRewardTick, setWebRewardTick] = useState(0);
  // Website reward: redeem a code saved from geoconquest://reward once the player is signed in with a profile.
  useEffect(() => {
    if (!session || needsUsername) return;
    void redeemPendingWebReward().then(res => {
      if (!res) return;
      if (res.ok) void refreshProfile();
      Alert.alert(res.title, res.message);
    });
  }, [session, needsUsername, webRewardTick]);

  useEffect(() => {
    async function handleUrl(url: string) {
      const rewardCode = webRewardCodeFromUrl(url);
      if (rewardCode) {
        await AsyncStorage.setItem(PENDING_WEB_REWARD_KEY, rewardCode);
        setWebRewardTick(n => n + 1);
        return;
      }
      if (url.includes('reset-password')) {
        // The reset link must become a real session before updateUser can work
        // (detectSessionInUrl is off), so only open the modal once it has.
        let sessionError: { message?: string } | null = null;
        const codeMatch = url.match(/[?&]code=([^&]+)/);
        const hashParams = new URLSearchParams(url.split('#')[1] ?? '');
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        if (codeMatch?.[1]) {
          ({ error: sessionError } = await supabase.auth.exchangeCodeForSession(decodeURIComponent(codeMatch[1])));
        } else if (accessToken && refreshToken) {
          ({ error: sessionError } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken }));
        } else if (hashParams.get('error_description')) {
          sessionError = { message: hashParams.get('error_description')!.replace(/\+/g, ' ') };
        } else {
          return;
        }
        if (sessionError) {
          Alert.alert(t('common.error'), sessionError.message ?? t('nav.passwordFailed'));
          return;
        }
        setShowResetModal(true);
        return;
      }
      const match = url.match(/[?&]code=([^&]+)/);
      if (match?.[1]) {
        await AsyncStorage.setItem('@pending_referral_code', decodeURIComponent(match[1]));
      }
    }
    Linking.getInitialURL().then(url => { if (url) handleUrl(url); });
    const sub = Linking.addEventListener('url', ({ url }) => handleUrl(url));
    return () => sub.remove();
  }, []);

  async function handlePasswordReset() {
    if (!newPassword || newPassword !== confirmPassword) {
      Alert.alert(t('common.error'), t('nav.passwordMismatch'));
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert(t('common.error'), t('nav.passwordShort'));
      return;
    }
    setResetLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setShowResetModal(false);
      setNewPassword('');
      setConfirmPassword('');
      Alert.alert('✓', t('nav.passwordSuccess'));
    } catch (err: any) {
      Alert.alert(t('common.error'), err.message ?? t('nav.passwordFailed'));
    } finally {
      setResetLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0a0a1a' }}>
        <ActivityIndicator size="large" color="#FFD700" />
      </View>
    );
  }

  return (
    <>
      <NavigationContainer ref={navigationRef}>
        <View style={{ flex: 1 }}>
          <RootStack.Navigator screenOptions={{ headerShown: false }}>
            {!session ? (
              <RootStack.Screen name="Auth" component={AuthNavigator} />
            ) : needsUsername ? (
              <RootStack.Screen name="ChooseUsername" component={OnboardingScreen} />
            ) : (
              <>
                <RootStack.Screen name="Main" component={MainNavigator} />
                <RootStack.Screen name="Settings" component={SettingsScreen} />
                <RootStack.Screen
                  name="Premium"
                  component={PremiumScreen}
                  options={{ presentation: 'modal', headerShown: false }}
                />
                <RootStack.Screen
                  name="DailyChallenge"
                  component={DailyChallengeScreen}
                  options={{ headerShown: false }}
                />
                <RootStack.Screen
                  name="MythicChest"
                  component={MythicChestScreen}
                  options={{ presentation: 'modal', headerShown: false }}
                />
              </>
            )}
            {__DEV__ && <RootStack.Screen name="ExperienceLab" getComponent={() => require('../screens/ExperienceLab').default} />}
          </RootStack.Navigator>
          {session && !needsUsername && (
            <QuestToastBanner
              message={questToast}
              highlightId={questHighlightId}
              onDismiss={clearQuestToast}
              onNavigateToQuests={(hid) => {
                if (navigationRef.isReady()) {
                  navigationRef.dispatch(
                    CommonActions.navigate({
                      name: 'Passport',
                      params: hid ? { tab: 'quests', highlightId: hid } : { tab: 'quests' },
                    })
                  );
                }
              }}
            />
          )}
          {session && !needsUsername && (
            <WeeklyWinnersGate />
          )}
          {session && !needsUsername && <StoreHost />}
        </View>
      </NavigationContainer>

      <Modal visible={showResetModal} transparent animationType="fade" onRequestClose={() => {}}>
        <KeyboardAvoidingView style={resetStyles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={resetStyles.card}>
            <Text style={resetStyles.title}>{t('nav.setPassword')}</Text>
            <Text style={resetStyles.message}>{t('nav.setPasswordMsg')}</Text>
            <TextInput
              style={resetStyles.input}
              placeholder={t('nav.newPassword')}
              placeholderTextColor="#555"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
              autoFocus
            />
            <TextInput
              style={resetStyles.input}
              placeholder={t('nav.confirmPassword')}
              placeholderTextColor="#555"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />
            <TouchableOpacity
              style={[resetStyles.button, resetLoading && { opacity: 0.6 }]}
              onPress={handlePasswordReset}
              disabled={resetLoading}
            >
              <Text style={resetStyles.buttonText}>{resetLoading ? t('nav.saving') : t('nav.savePassword')}</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const resetStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  card: {
    backgroundColor: '#0e0e1f',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFD700',
    paddingHorizontal: 24,
    paddingVertical: 28,
    width: '100%',
    gap: 14,
  },
  title: {
    color: '#FFD700',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  message: {
    color: '#aaa',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  input: {
    backgroundColor: 'rgba(20,20,45,0.9)',
    color: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#2a2a4e',
  },
  button: {
    backgroundColor: '#FFD700',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
  },
  buttonText: {
    color: '#0a0a1a',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
