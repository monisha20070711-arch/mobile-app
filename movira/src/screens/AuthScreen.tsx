import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PrimaryButton, ScreenContainer } from '../components';
import { APP_ICON } from '../constants/imageRegistry';
import { APP_INFO, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Auth'>;

export function AuthScreen({ navigation }: Props) {
  const { colors, signIn, signUp, continueAsGuest } = useAppState();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const [forgotVisible, setForgotVisible] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  const validate = () => {
    if (mode === 'signup' && name.trim().length < 2) {
      return 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters.';
    }
    return '';
  };

  const handleSubmit = async () => {
    const validationError = validate();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setErrorMsg('');
    setLoading(true);
    const res =
      mode === 'login'
        ? await signIn(email, password)
        : await signUp(name, email, password);
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'Authentication failed. Please try again.');
      return;
    }
    navigation.replace('MainTabs');
  };

  const handleGuest = () => {
    continueAsGuest();
    navigation.replace('MainTabs');
  };

  const handleForgotSubmit = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail.trim())) {
      setResetMessage('Please enter a valid email address.');
      return;
    }
    setResetMessage(
      `Reset link prepared for ${resetEmail.trim().toLowerCase()}. Check your inbox!`
    );
  };

  const fillDemoUser = () => {
    setMode('login');
    setEmail('aarav@movira.app');
    setPassword('movira123');
    setErrorMsg('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.flexOne}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScreenContainer scrollable>
      <View style={styles.brandHeader}>
        <Image source={APP_ICON} style={styles.logo} />
        <Text style={[styles.brand, { color: colors.primary }]}>{APP_INFO.name}</Text>
        <Text style={[styles.tagline, { color: colors.textSecondary }]}>
          {APP_INFO.tagline}
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={[styles.modeSwitch, { backgroundColor: colors.surfaceAlt }]}>
          <Pressable
            onPress={() => {
              setMode('login');
              setErrorMsg('');
            }}
            style={[
              styles.modeBtn,
              mode === 'login' && { backgroundColor: colors.surface },
            ]}
          >
            <Text
              style={[
                styles.modeText,
                { color: mode === 'login' ? colors.primary : colors.textSecondary },
              ]}
            >
              Sign In
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setMode('signup');
              setErrorMsg('');
            }}
            style={[
              styles.modeBtn,
              mode === 'signup' && { backgroundColor: colors.surface },
            ]}
          >
            <Text
              style={[
                styles.modeText,
                { color: mode === 'signup' ? colors.primary : colors.textSecondary },
              ]}
            >
              Sign Up
            </Text>
          </Pressable>
        </View>

        {mode === 'signup' ? (
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Full Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Ananya Rao"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
            />
          </View>
        ) : null}

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Email Address</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.textPrimary,
              },
            ]}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Password</Text>
          <View
            style={[
              styles.passwordWrap,
              { backgroundColor: colors.background, borderColor: colors.border },
            ]}
          >
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Minimum 6 characters"
              placeholderTextColor={colors.textMuted}
              secureTextEntry={!showPassword}
              style={[styles.passwordInput, { color: colors.textPrimary }]}
            />
            <Pressable
              onPress={() => setShowPassword((prev) => !prev)}
              hitSlop={10}
              accessibilityLabel="Toggle password visibility"
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={colors.textSecondary}
              />
            </Pressable>
          </View>
        </View>

        {mode === 'login' ? (
          <View style={styles.helperRow}>
            <Pressable onPress={fillDemoUser}>
              <Text style={[styles.linkText, { color: colors.secondary }]}>
                Use Demo Account
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setResetEmail(email);
                setResetMessage('');
                setForgotVisible(true);
              }}
            >
              <Text style={[styles.linkText, { color: colors.primary }]}>
                Forgot Password?
              </Text>
            </Pressable>
          </View>
        ) : null}

        {errorMsg ? (
          <View style={[styles.errorBox, { backgroundColor: colors.errorLight }]}>
            <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
            <Text style={[styles.errorText, { color: colors.error }]}>{errorMsg}</Text>
          </View>
        ) : null}

        <PrimaryButton
          label={
            loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In to MOVIRA'
              : 'Create MOVIRA Account'
          }
          onPress={handleSubmit}
          disabled={loading}
        />

        <PrimaryButton
          label="Continue as Guest"
          variant="outline"
          onPress={handleGuest}
        />
      </View>

      <Modal
        visible={forgotVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setForgotVisible(false)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Reset Password
            </Text>
            <Text style={[styles.modalDesc, { color: colors.textSecondary }]}>
              Enter your registered email to receive password reset instructions.
            </Text>
            <TextInput
              value={resetEmail}
              onChangeText={setResetEmail}
              placeholder="you@example.com"
              placeholderTextColor={colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
            />
            {resetMessage ? (
              <Text style={[styles.resetNotice, { color: colors.success }]}>
                {resetMessage}
              </Text>
            ) : null}
            <View style={styles.modalActions}>
              <PrimaryButton
                label="Close"
                variant="outline"
                onPress={() => setForgotVisible(false)}
                style={styles.modalBtn}
              />
              <PrimaryButton
                label="Send Link"
                onPress={handleForgotSubmit}
                style={styles.modalBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  brandHeader: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  logo: {
    width: 68,
    height: 68,
    borderRadius: RADII.lg,
    marginBottom: SPACING.sm,
  },
  brand: {
    ...TYPOGRAPHY.hero,
    letterSpacing: 3,
  },
  tagline: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
  },
  card: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.lg,
    gap: SPACING.md,
    ...SHADOWS.card,
  },
  modeSwitch: {
    flexDirection: 'row',
    borderRadius: RADII.md,
    padding: 4,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADII.sm + 2,
    alignItems: 'center',
  },
  modeText: {
    ...TYPOGRAPHY.h3,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
    ...TYPOGRAPHY.body,
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: SPACING.sm + 4,
    ...TYPOGRAPHY.body,
  },
  helperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  linkText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.sm + 2,
    borderRadius: RADII.sm,
  },
  errorText: {
    ...TYPOGRAPHY.caption,
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  modalTitle: {
    ...TYPOGRAPHY.h1,
  },
  modalDesc: {
    ...TYPOGRAPHY.body,
  },
  resetNotice: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  modalBtn: {
    flex: 1,
  },
});
