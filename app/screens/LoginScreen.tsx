import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import { t, getLocale } from '../lib/i18n';
import {accountError, firstExperience} from '../lib/locales/firstExperience';
import * as AppleAuthentication from 'expo-apple-authentication';
import { supabase } from '../lib/supabase';
import { AuthStackParamList } from '../types';

type Props = {
  navigation: StackNavigationProp<AuthStackParamList, 'Login'>;
};

export default function LoginScreen({ navigation, preview }: Props & {preview?:boolean}) {
  const { signIn, signInWithGoogle, signInWithApple } = useAuth();
  const bgSource = require('../../assets/login screen bg.gif');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [appleLoading, setAppleLoading] = useState(false);
  const [appleAvailable, setAppleAvailable] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  useEffect(() => {
    const resolved = Image.resolveAssetSource(bgSource);
    if (resolved?.uri) Image.prefetch(resolved.uri).catch(() => {});
    if (Platform.OS === 'ios') {
      AppleAuthentication.isAvailableAsync().then(setAppleAvailable).catch(() => {});
    }
  }, []);

  async function handleSignIn() {
    if (!email || !password) {
      Alert.alert(t('login.error'), t('login.fillFields'));
      return;
    }
    setLoading(true);
    try {
      await signIn(email.trim(), password);
    } catch (err: any) {
      Alert.alert(t('login.signInFailed'), accountError(getLocale(),err));
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    if (!forgotEmail.trim()) {
      Alert.alert(t('login.error'), t('login.enterEmail'));
      return;
    }
    if (__DEV__ && preview) { setForgotSent(true); return; }
    setForgotLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail.trim(), {
        redirectTo: 'geoconquest://reset-password',
      });
      if (error) throw error;
      setForgotSent(true);
    } catch (err: any) {
      Alert.alert(t('login.error'), accountError(getLocale(),err));
    } finally {
      setForgotLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      Alert.alert(t('login.googleFailed'), accountError(getLocale(),err));
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleAppleSignIn() {
    setAppleLoading(true);
    try {
      await signInWithApple();
    } catch (err: any) {
      if ((err as any).code !== 'ERR_REQUEST_CANCELED') {
        Alert.alert(t('login.appleFailed'), accountError(getLocale(),err));
      }
    } finally {
      setAppleLoading(false);
    }
  }

  return (
    <ImageBackground
      source={bgSource}
      style={styles.container}
      resizeMode="cover"
    >
      {/* Dark overlay to keep text readable */}
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.inner}>
            {__DEV__ && !preview && <TouchableOpacity style={{padding:12}} onPress={() => navigation.getParent()?.navigate('ExperienceLab')}>
              <Text style={{color:'#2ae8c8',textAlign:'center'}}>DEV · Replay first-time experience</Text>
            </TouchableOpacity>}
            {/* Hero text — floats over the animated map */}
            <View style={styles.heroSection}>
              <Text style={styles.title}>GeoConquest</Text>
              <Text style={styles.subtitle}>{t('login.tagline')}</Text>
            </View>

            {/* Form card */}
            <View style={styles.formCard}>
              {/* Apple Sign In — iOS only, shown first as an equivalent primary option */}
              {appleAvailable && (
                <AppleAuthentication.AppleAuthenticationButton
                  buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
                  buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
                  cornerRadius={12}
                  style={{ width: '100%', height: 50 }}
                  onPress={handleAppleSignIn}
                />
              )}

              {/* Google button */}
              <TouchableOpacity
                style={[styles.googleButton, googleLoading && styles.buttonDisabled]}
                onPress={handleGoogleSignIn}
                disabled={googleLoading}
                activeOpacity={0.85}
              >
                <Text style={styles.googleIcon}>G</Text>
                <Text style={styles.googleButtonText}>
                  {googleLoading ? t('login.connecting') : t('login.continueWithGoogle')}
                </Text>
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>{t('login.or')}</Text>
                <View style={styles.dividerLine} />
              </View>

              <TextInput
                style={styles.input}
                placeholder={t('login.email')}
                placeholderTextColor="#555"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <TextInput
                style={styles.input}
                placeholder={t('login.password')}
                placeholderTextColor="#555"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />

              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleSignIn}
                disabled={loading}
              >
                <Text style={styles.buttonText}>{loading ? t('login.signingIn') : t('login.signIn')}</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setForgotSent(false); setForgotEmail(email); setShowForgot(true); }}>
                <Text style={styles.forgotLink}>{t('login.forgotPassword')}</Text>
              </TouchableOpacity>
            </View>

            {/* Forgot Password Modal */}
            <Modal visible={showForgot} transparent animationType="fade" onRequestClose={() => setShowForgot(false)}>
              <View style={styles.modalOverlay}>
                <View style={styles.modalCard}>
                  {forgotSent ? (
                    <>
                      <Text style={styles.modalTitle}>{t('login.emailSentTitle')}</Text>
                      <Text style={styles.modalMessage}>{t('login.emailSentBody')}</Text>
                      <TouchableOpacity style={styles.modalButton} onPress={() => setShowForgot(false)}>
                        <Text style={styles.modalButtonText}>{t('login.done')}</Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <>
                      <Text style={styles.modalTitle}>{t('login.forgotPasswordTitle')}</Text>
                      <Text style={styles.modalMessage}>{t('login.forgotPasswordBody')}</Text>
                      <TextInput
                        style={styles.input}
                        placeholder={t('login.email')}
                        placeholderTextColor="#555"
                        value={forgotEmail}
                        onChangeText={setForgotEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                      />
                      <TouchableOpacity
                        style={[styles.modalButton, forgotLoading && styles.buttonDisabled]}
                        onPress={handleForgotPassword}
                        disabled={forgotLoading}
                      >
                        <Text style={styles.modalButtonText}>{forgotLoading ? t('login.sending') : t('login.sendResetLink')}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setShowForgot(false)}>
                        <Text style={styles.modalCancel}>{t('login.cancel')}</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              </View>
            </Modal>

            <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
              <Text style={styles.link}>{t('login.noAccount')}</Text>
            </TouchableOpacity>

            <View style={styles.poweredByRow}>
              <Text style={styles.poweredByText}>{firstExperience[getLocale()].credit}</Text>
              <Image source={require('../../assets/bbg_logo.png')} style={styles.poweredByLogo} resizeMode="contain" />
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5,5,18,0.62)',
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 20,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 44,
    fontWeight: 'bold',
    color: '#FFD700',
    textAlign: 'center',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    marginBottom: 6,
  },
  subtitle: {
    color: '#ccc',
    textAlign: 'center',
    fontSize: 14,
    letterSpacing: 0.3,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  formCard: {
    backgroundColor: 'rgba(10,10,26,0.82)',
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.15)',
    gap: 14,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(30,30,60,0.9)',
    borderRadius: 12,
    paddingVertical: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: '#3a3a5e',
  },
  googleIcon: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  googleButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#2a2a4e',
  },
  dividerText: {
    color: '#555',
    fontSize: 13,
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
    shadowColor: '#FFD700',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#0a0a1a', fontWeight: 'bold', fontSize: 16 },
  link: {
    color: '#FFD700',
    textAlign: 'center',
    fontSize: 14,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  forgotLink: {
    color: '#888',
    textAlign: 'center',
    fontSize: 13,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  modalCard: {
    backgroundColor: '#0e0e1f',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFD700',
    paddingHorizontal: 24,
    paddingVertical: 28,
    width: '100%',
    gap: 14,
  },
  modalTitle: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modalMessage: {
    color: '#aaa',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  modalButton: {
    backgroundColor: '#FFD700',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#0a0a1a',
    fontWeight: 'bold',
    fontSize: 15,
  },
  modalCancel: {
    color: '#666',
    textAlign: 'center',
    fontSize: 13,
  },
  poweredByRow: {
    marginTop: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    opacity: 0.92,
  },
  poweredByText: {
    color: '#9aa0c2',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  poweredByLogo: {
    width: 22,
    height: 22,
  },
});
