import { Ionicons } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Badge, PrimaryButton, ScreenContainer } from '../components';
import { RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { ACHIEVEMENT_CATALOG } from '../data/sampleDances';
import { MainTabParamList, RootStackParamList } from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function ProfileScreen({ navigation }: Props) {
  const {
    colors,
    t,
    user,
    updateProfile,
    lessons,
    completedLessonIds,
    savedDanceIds,
    savedLessonIds,
    savedGalleryIds,
    quizResults,
    earnedAchievementIds,
  } = useAppState();

  const [editVisible, setEditVisible] = useState(false);
  const [nameDraft, setNameDraft] = useState(user?.name || '');
  const [bioDraft, setBioDraft] = useState(user?.bio || '');

  const totalSaved =
    savedDanceIds.length + savedLessonIds.length + savedGalleryIds.length;
  const bestQuiz = quizResults.length
    ? Math.max(...quizResults.map((r) => r.percentage))
    : 0;
  const lessonProgressPct = Math.round(
    (completedLessonIds.length / Math.max(lessons.length, 1)) * 100
  );

  const openEditor = () => {
    setNameDraft(user?.name || '');
    setBioDraft(user?.bio || '');
    setEditVisible(true);
  };

  const handleSaveProfile = () => {
    updateProfile({ name: nameDraft, bio: bioDraft });
    setEditVisible(false);
  };

  return (
    <ScreenContainer scrollable>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t.profile.title}</Text>
        <Pressable
          onPress={() => navigation.navigate('Settings')}
          style={[styles.settingsBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          accessibilityLabel="Open Settings"
        >
          <Ionicons name="settings-outline" size={20} color={colors.textPrimary} />
        </Pressable>
      </View>

      {/* Profile Hero Card */}
      <View
        style={[
          styles.profileCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={[styles.avatarInitial, { color: colors.white }]}>
            {(user?.name || 'M').charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={[styles.userName, { color: colors.textPrimary }]}>
            {user?.name || 'Folk Explorer'}
          </Text>
          <Text style={[styles.userEmail, { color: colors.textMuted }]}>
            {user?.email || 'guest@movira.app'}
          </Text>
          <Text style={[styles.userBio, { color: colors.textSecondary }]}>
            {user?.bio || 'Exploring living folk dance traditions.'}
          </Text>
        </View>
        <PrimaryButton
          label={t.profile.editProfile}
          variant="outline"
          onPress={openEditor}
        />
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View
          style={[
            styles.statCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.statVal, { color: colors.primary }]}>
            {completedLessonIds.length}/{lessons.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            {t.profile.lessonsDone}
          </Text>
        </View>
        <View
          style={[
            styles.statCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.statVal, { color: colors.secondary }]}>{totalSaved}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            {t.profile.savedItems}
          </Text>
        </View>
        <View
          style={[
            styles.statCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.statVal, { color: colors.warning }]}>{bestQuiz}%</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            {t.profile.bestQuiz}
          </Text>
        </View>
      </View>

      {/* Learning Progress Bar */}
      <View
        style={[
          styles.progressCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.progressRow}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Learning Progress
          </Text>
          <Text style={[styles.pctText, { color: colors.primary }]}>
            {lessonProgressPct}%
          </Text>
        </View>
        <View style={[styles.track, { backgroundColor: colors.surfaceAlt }]}>
          <View
            style={[
              styles.fill,
              { width: `${lessonProgressPct}%`, backgroundColor: colors.primary },
            ]}
          />
        </View>
      </View>

      {/* Achievements */}
      <Text style={[styles.blockHeading, { color: colors.textPrimary }]}>
        {t.profile.achievements} ({earnedAchievementIds.length}/{ACHIEVEMENT_CATALOG.length})
      </Text>
      {ACHIEVEMENT_CATALOG.map((ach) => {
        const unlocked = earnedAchievementIds.includes(ach.id);
        return (
          <View
            key={ach.id}
            style={[
              styles.achRow,
              {
                backgroundColor: colors.surface,
                borderColor: unlocked ? colors.accent : colors.border,
                opacity: unlocked ? 1 : 0.58,
              },
            ]}
          >
            <View
              style={[
                styles.achIcon,
                { backgroundColor: unlocked ? colors.accentLight : colors.surfaceAlt },
              ]}
            >
              <Ionicons
                name={ach.icon as keyof typeof Ionicons.glyphMap}
                size={20}
                color={unlocked ? colors.warning : colors.textMuted}
              />
            </View>
            <View style={styles.achText}>
              <Text style={[styles.achTitle, { color: colors.textPrimary }]}>
                {ach.title}
              </Text>
              <Text style={[styles.achDesc, { color: colors.textSecondary }]}>
                {ach.description}
              </Text>
            </View>
            <Badge
              label={unlocked ? 'Earned' : 'Locked'}
              backgroundColor={unlocked ? colors.successLight : colors.surfaceAlt}
              textColor={unlocked ? colors.success : colors.textMuted}
            />
          </View>
        );
      })}

      {/* Quick Actions */}
      <View style={styles.menuList}>
        <MenuRow
          icon="trophy-outline"
          label={t.profile.takeQuiz}
          onPress={() => navigation.navigate('Quiz')}
        />
        <MenuRow
          icon="images-outline"
          label={t.profile.openGallery}
          onPress={() => navigation.navigate('Gallery')}
        />
        <MenuRow
          icon="settings-outline"
          label={t.profile.openSettings}
          onPress={() => navigation.navigate('Settings')}
        />
      </View>

      {/* Edit Profile Modal */}
      <Modal
        visible={editVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEditVisible(false)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              {t.profile.editProfile}
            </Text>
            <TextInput
              value={nameDraft}
              onChangeText={setNameDraft}
              placeholder="Your Name"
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
            <TextInput
              value={bioDraft}
              onChangeText={setBioDraft}
              placeholder="Short bio about your dance interests"
              placeholderTextColor={colors.textMuted}
              multiline
              style={[
                styles.input,
                styles.bioInput,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
            />
            <View style={styles.modalBtns}>
              <PrimaryButton
                label="Cancel"
                variant="outline"
                onPress={() => setEditVisible(false)}
                style={styles.modalBtn}
              />
              <PrimaryButton
                label="Save"
                onPress={handleSaveProfile}
                style={styles.modalBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

function MenuRow({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useAppState();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.menuRow,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h1,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.lg,
    gap: SPACING.md,
    ...SHADOWS.card,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 28,
    fontWeight: '800',
  },
  userInfo: {
    gap: 4,
  },
  userName: {
    ...TYPOGRAPHY.h1,
  },
  userEmail: {
    ...TYPOGRAPHY.caption,
  },
  userBio: {
    ...TYPOGRAPHY.body,
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  statCard: {
    flex: 1,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    alignItems: 'center',
    gap: 2,
  },
  statVal: {
    ...TYPOGRAPHY.h2,
  },
  statLabel: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
  },
  progressCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
  },
  pctText: {
    ...TYPOGRAPHY.h3,
  },
  track: {
    height: 8,
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADII.full,
  },
  blockHeading: {
    ...TYPOGRAPHY.h2,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  achRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  achIcon: {
    width: 42,
    height: 42,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achText: {
    flex: 1,
    gap: 2,
  },
  achTitle: {
    ...TYPOGRAPHY.h3,
  },
  achDesc: {
    ...TYPOGRAPHY.caption,
  },
  menuList: {
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  menuLabel: {
    ...TYPOGRAPHY.h3,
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
  input: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
    ...TYPOGRAPHY.body,
  },
  bioInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  modalBtns: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  modalBtn: {
    flex: 1,
  },
});
