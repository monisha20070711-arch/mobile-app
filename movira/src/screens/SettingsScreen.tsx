import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Badge, PrimaryButton, ScreenContainer } from '../components';
import { APP_INFO, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { LANGUAGE_LABELS } from '../i18n/translations';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export function SettingsScreen({ navigation }: Props) {
  const {
    colors,
    t,
    themeMode,
    toggleTheme,
    language,
    setLanguage,
    notificationsEnabled,
    toggleNotifications,
    backendOnline,
    refreshFromBackend,
    apiBaseUrl,
    setApiBaseUrl,
    dances,
    youtubeCache,
    youtubeApiKey,
    setYoutubeApiKey,
    syncAllDanceVideos,
    isSyncingYouTube,
    logout,
  } = useAppState();

  const [infoModal, setInfoModal] = useState<'help' | 'about' | 'privacy' | null>(null);
  const [urlInput, setUrlInput] = useState(apiBaseUrl);
  const [ytKeyInput, setYtKeyInput] = useState(youtubeApiKey);
  const [syncMessage, setSyncMessage] = useState('');
  const [ytMessage, setYtMessage] = useState('');

  const handleSyncCheck = async () => {
    setApiBaseUrl(urlInput.trim());
    const ok = await refreshFromBackend();
    setSyncMessage(
      ok
        ? 'Connected to MOVIRA backend API!'
        : 'Backend unreachable — offline sample mode active.'
    );
  };

  const handleYouTubeSync = async () => {
    setYoutubeApiKey(ytKeyInput);
    const synced = await syncAllDanceVideos(true);
    setYtMessage(`Synced YouTube tutorials for ${synced} / ${dances.length} dances.`);
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out of MOVIRA?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => {
          logout();
          navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
        },
      },
    ]);
  };

  return (
    <ScreenContainer scrollable>
      <View style={styles.topHeader}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t.settings.title}</Text>
      </View>

      {/* Appearance */}
      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
        {t.settings.appearance.toUpperCase()}
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.switchRow}>
          <View style={styles.rowIconWrap}>
            <Ionicons
              name={themeMode === 'dark' ? 'moon' : 'sunny'}
              size={20}
              color={colors.primary}
            />
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
              {t.settings.darkMode}
            </Text>
          </View>
          <Switch
            value={themeMode === 'dark'}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </View>
      </View>

      {/* Multilingual Support */}
      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
        {t.settings.language.toUpperCase()}
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.langWrap}>
          {LANGUAGE_LABELS.map((item) => {
            const active = language === item.code;
            return (
              <Pressable
                key={item.code}
                onPress={() => setLanguage(item.code)}
                style={[
                  styles.langBtn,
                  {
                    backgroundColor: active ? colors.primary : colors.background,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.langText,
                    { color: active ? colors.white : colors.textPrimary },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Notifications */}
      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
        {t.settings.notifications.toUpperCase()}
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.switchRow}>
          <View style={styles.rowIconWrap}>
            <Ionicons name="notifications-outline" size={20} color={colors.primary} />
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
              {t.settings.dailyReminders}
            </Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={toggleNotifications}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </View>
      </View>

      {/* Backend Integration */}
      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
        BACKEND & OFFLINE SYNC
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border, gap: SPACING.sm },
        ]}
      >
        <View style={styles.switchRow}>
          <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>API Status</Text>
          <Badge
            label={backendOnline ? 'Online (Express + DB)' : 'Offline Sample Mode'}
            backgroundColor={backendOnline ? colors.successLight : colors.accentLight}
            textColor={backendOnline ? colors.success : colors.warning}
          />
        </View>
        <TextInput
          value={urlInput}
          onChangeText={setUrlInput}
          placeholder="http://10.0.2.2:5000/api"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          style={[
            styles.urlInput,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
              color: colors.textPrimary,
            },
          ]}
        />
        {syncMessage ? (
          <Text style={[styles.syncMsg, { color: colors.secondary }]}>{syncMessage}</Text>
        ) : null}
        <PrimaryButton label="Test & Sync Backend" variant="outline" onPress={handleSyncCheck} />
      </View>

      {/* YouTube Data API & Video Cache */}
      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
        YOUTUBE DATA API & VIDEO CACHE
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border, gap: SPACING.sm },
        ]}
      >
        <View style={styles.switchRow}>
          <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Cached Dances</Text>
          <Badge
            label={`${Object.keys(youtubeCache).length} / ${dances.length} Ready`}
            backgroundColor={colors.successLight}
            textColor={colors.success}
          />
        </View>
        <TextInput
          value={ytKeyInput}
          onChangeText={setYtKeyInput}
          placeholder="Optional YouTube Data API v3 Key"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          secureTextEntry
          style={[
            styles.urlInput,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
              color: colors.textPrimary,
            },
          ]}
        />
        {ytMessage ? (
          <Text style={[styles.syncMsg, { color: colors.secondary }]}>{ytMessage}</Text>
        ) : null}
        <PrimaryButton
          label={
            isSyncingYouTube
              ? 'Scanning All Dances...'
              : 'Scan & Cache All Dance Videos'
          }
          variant="outline"
          disabled={isSyncingYouTube}
          onPress={handleYouTubeSync}
        />
      </View>

      {/* Information & Support */}
      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
        INFORMATION
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border, gap: SPACING.sm },
        ]}
      >
        <Pressable onPress={() => setInfoModal('help')} style={styles.infoRow}>
          <Ionicons name="help-circle-outline" size={20} color={colors.primary} />
          <Text style={[styles.rowTitle, { color: colors.textPrimary, flex: 1 }]}>
            {t.settings.help}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <Pressable onPress={() => setInfoModal('about')} style={styles.infoRow}>
          <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
          <Text style={[styles.rowTitle, { color: colors.textPrimary, flex: 1 }]}>
            {t.settings.about}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <Pressable onPress={() => setInfoModal('privacy')} style={styles.infoRow}>
          <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
          <Text style={[styles.rowTitle, { color: colors.textPrimary, flex: 1 }]}>
            {t.settings.privacy}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>
      </View>

      <View style={styles.logoutWrap}>
        <PrimaryButton label={t.settings.logout} variant="secondary" onPress={handleLogout} />
      </View>

      <Modal
        visible={Boolean(infoModal)}
        transparent
        animationType="fade"
        onRequestClose={() => setInfoModal(null)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              {infoModal === 'help'
                ? t.settings.help
                : infoModal === 'about'
                ? `${APP_INFO.name} v${APP_INFO.version}`
                : t.settings.privacy}
            </Text>
            <Text style={[styles.modalBody, { color: colors.textSecondary }]}>
              {infoModal === 'help'
                ? 'Browse Indian & international folk dances in Explore, tap any card for cultural details and video demos, mark steps complete in Learn, and save favourites offline.'
                : infoModal === 'about'
                ? `${APP_INFO.name} — "${APP_INFO.tagline}" celebrates regional folk dance heritage from India and across the globe through interactive lessons, curated galleries, and quizzes.`
                : 'Your saved dances, lesson progress, theme, and language preferences are stored securely on-device with AsyncStorage and optionally synced to your MOVIRA backend.'}
            </Text>
            <PrimaryButton label="Close" onPress={() => setInfoModal(null)} />
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...TYPOGRAPHY.h1,
  },
  sectionLabel: {
    ...TYPOGRAPHY.label,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs + 2,
  },
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowIconWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  rowTitle: {
    ...TYPOGRAPHY.h3,
  },
  langWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  langBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  langText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  urlInput: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    ...TYPOGRAPHY.caption,
  },
  syncMsg: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: 4,
  },
  divider: {
    height: 1,
  },
  logoutWrap: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.xl,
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
  modalBody: {
    ...TYPOGRAPHY.body,
  },
});
