import { Ionicons } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Badge,
  DanceVideoSection,
  PrimaryButton,
  ScreenContainer,
} from '../components';
import { RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { DifficultyLevel } from '../types/dance';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Learn'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function LearnScreen({ route, navigation }: Props) {
  const {
    colors,
    t,
    lessons,
    dances,
    completedStepIds,
    completedLessonIds,
    toggleStepCompleted,
    markLessonCompleted,
    isItemSaved,
    toggleSavedItem,
  } = useAppState();

  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel | 'All'>('All');
  const [expandedLessonId, setExpandedLessonId] = useState<string>(lessons[0]?.id || '');

  useEffect(() => {
    const targetDanceId = route.params?.danceId;
    if (targetDanceId) {
      const match = lessons.find((l) => l.danceId === targetDanceId);
      if (match) {
        setSelectedLevel('All');
        setExpandedLessonId(match.id);
      }
    }
  }, [route.params?.danceId, lessons]);

  const totalSteps = useMemo(
    () => lessons.reduce((sum, lesson) => sum + lesson.steps.length, 0),
    [lessons]
  );
  const progressPercent = totalSteps
    ? Math.round((completedStepIds.length / totalSteps) * 100)
    : 0;

  const filteredLessons = useMemo(
    () =>
      selectedLevel === 'All'
        ? lessons
        : lessons.filter((l) => l.level === selectedLevel),
    [lessons, selectedLevel]
  );

  return (
    <ScreenContainer scrollable>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t.learn.title}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {t.learn.subtitle}
        </Text>
      </View>

      {/* Progress Tracker Card */}
      <View
        style={[
          styles.progressCard,
          { backgroundColor: colors.secondary, borderColor: colors.border },
        ]}
      >
        <View style={styles.progressTop}>
          <Text style={[styles.progressLabel, { color: colors.white }]}>
            {t.learn.overallProgress}
          </Text>
          <Text style={[styles.progressPct, { color: colors.accent }]}>
            {progressPercent}%
          </Text>
        </View>
        <View style={[styles.track, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
          <View
            style={[
              styles.fill,
              { width: `${progressPercent}%`, backgroundColor: colors.accent },
            ]}
          />
        </View>
        <Text style={[styles.progressSub, { color: colors.white }]}>
          {completedStepIds.length} / {totalSteps} {t.learn.stepsCompleted} ·{' '}
          {completedLessonIds.length} lessons completed
        </Text>
      </View>

      {/* Level Tabs */}
      <View style={[styles.levelTabs, { backgroundColor: colors.surfaceAlt }]}>
        {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => {
          const active = selectedLevel === lvl;
          return (
            <Pressable
              key={lvl}
              onPress={() => setSelectedLevel(lvl)}
              style={[
                styles.levelBtn,
                active && { backgroundColor: colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.levelText,
                  { color: active ? colors.white : colors.textSecondary },
                ]}
              >
                {lvl}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Tutorials List */}
      {filteredLessons.map((lesson) => {
        const expanded = expandedLessonId === lesson.id;
        const lessonDone = completedLessonIds.includes(lesson.id);
        const lessonSaved = isItemSaved(lesson.id, 'lesson');
        const dance = dances.find((d) => d.id === lesson.danceId);

        return (
          <View
            key={lesson.id}
            style={[
              styles.lessonCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Pressable
              onPress={() => setExpandedLessonId(expanded ? '' : lesson.id)}
              style={styles.lessonHeader}
            >
              <View style={styles.lessonInfo}>
                <View style={styles.lessonBadgeRow}>
                  <Badge label={lesson.level} />
                  {lessonDone ? (
                    <Badge
                      label={t.learn.completed}
                      backgroundColor={colors.successLight}
                      textColor={colors.success}
                    />
                  ) : null}
                </View>
                <Text style={[styles.lessonTitle, { color: colors.textPrimary }]}>
                  {lesson.title}
                </Text>
                <Text style={[styles.lessonDesc, { color: colors.textSecondary }]}>
                  {lesson.description}
                </Text>
              </View>

              <View style={styles.lessonActionsCol}>
                <Pressable
                  onPress={() => toggleSavedItem(lesson.id, 'lesson')}
                  hitSlop={10}
                >
                  <Ionicons
                    name={lessonSaved ? 'bookmark' : 'bookmark-outline'}
                    size={20}
                    color={lessonSaved ? colors.primary : colors.textMuted}
                  />
                </Pressable>
                <Ionicons
                  name={expanded ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={colors.textMuted}
                />
              </View>
            </Pressable>

            {expanded ? (
              <View style={styles.expandedBody}>
                {dance ? (
                  <DanceVideoSection
                    dance={dance}
                    initialCategory={
                      lesson.level === 'Advanced'
                        ? 'Advanced'
                        : 'Beginner Tutorial'
                    }
                    heading={`${lesson.danceName} Lesson Videos`}
                  />
                ) : null}

                <Text style={[styles.stepsHeading, { color: colors.textPrimary }]}>
                  Step-by-Step Breakdown
                </Text>

                {lesson.steps.map((step) => {
                  const done = completedStepIds.includes(step.id);
                  return (
                    <Pressable
                      key={step.id}
                      onPress={() =>
                        toggleStepCompleted(lesson.id, lesson.danceId, step.id)
                      }
                      style={[
                        styles.stepBox,
                        {
                          backgroundColor: done ? colors.successLight : colors.background,
                          borderColor: done ? colors.success : colors.border,
                        },
                      ]}
                    >
                      <View style={styles.stepTop}>
                        <Ionicons
                          name={done ? 'checkmark-circle' : 'ellipse-outline'}
                          size={22}
                          color={done ? colors.success : colors.primary}
                        />
                        <View style={styles.stepTitleCol}>
                          <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>
                            Step {step.stepNumber}: {step.title}
                          </Text>
                          <Text style={[styles.rhythmCue, { color: colors.primary }]}>
                            Rhythm: {step.rhythmCue} · {step.durationSeconds}s
                          </Text>
                        </View>
                      </View>
                      <Text style={[styles.stepInstruction, { color: colors.textSecondary }]}>
                        {step.instruction}
                      </Text>
                      <Text style={[styles.stepTip, { color: colors.textMuted }]}>
                        Tip: {step.tip}
                      </Text>
                    </Pressable>
                  );
                })}

                <View style={styles.lessonFooterBtns}>
                  <PrimaryButton
                    label={lessonDone ? 'Completed ✓' : t.learn.markComplete}
                    variant={lessonDone ? 'secondary' : 'primary'}
                    onPress={() => markLessonCompleted(lesson.id, lesson.danceId)}
                  />
                  <PrimaryButton
                    label={`View ${lesson.danceName} Cultural Story`}
                    variant="outline"
                    onPress={() =>
                      navigation.navigate('DanceDetail', { danceId: lesson.danceId })
                    }
                  />
                </View>
              </View>
            ) : null}
          </View>
        );
      })}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: SPACING.md,
    marginBottom: SPACING.md,
    gap: 4,
  },
  title: {
    ...TYPOGRAPHY.h1,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
  },
  progressCard: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.lg,
    gap: SPACING.sm,
    ...SHADOWS.card,
  },
  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    ...TYPOGRAPHY.h3,
  },
  progressPct: {
    ...TYPOGRAPHY.h1,
  },
  track: {
    height: 9,
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADII.full,
  },
  progressSub: {
    ...TYPOGRAPHY.caption,
    opacity: 0.9,
  },
  levelTabs: {
    flexDirection: 'row',
    borderRadius: RADII.md,
    padding: 4,
    marginVertical: SPACING.md,
  },
  levelBtn: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.sm + 2,
    alignItems: 'center',
  },
  levelText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  lessonCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  lessonHeader: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  lessonInfo: {
    flex: 1,
    gap: 6,
  },
  lessonBadgeRow: {
    flexDirection: 'row',
    gap: SPACING.xs + 2,
  },
  lessonTitle: {
    ...TYPOGRAPHY.h2,
  },
  lessonDesc: {
    ...TYPOGRAPHY.body,
  },
  lessonActionsCol: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingLeft: 4,
  },
  expandedBody: {
    marginTop: SPACING.md,
    gap: SPACING.md,
  },
  stepsHeading: {
    ...TYPOGRAPHY.h3,
    marginTop: 4,
  },
  stepBox: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
    gap: SPACING.xs + 2,
  },
  stepTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  stepTitleCol: {
    flex: 1,
  },
  stepTitle: {
    ...TYPOGRAPHY.h3,
  },
  rhythmCue: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  stepInstruction: {
    ...TYPOGRAPHY.body,
  },
  stepTip: {
    ...TYPOGRAPHY.caption,
    fontStyle: 'italic',
  },
  lessonFooterBtns: {
    gap: SPACING.sm,
  },
});
