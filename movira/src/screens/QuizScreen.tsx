import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge, PrimaryButton, ScreenContainer } from '../components';
import { RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Quiz'>;

export function QuizScreen({ navigation }: Props) {
  const { colors, quizQuestions, saveQuizResult, quizResults } = useAppState();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = quizQuestions[currentIdx];
  const total = quizQuestions.length;

  const handleSelect = (optionIdx: number) => {
    if (!question || selectedOption !== null) return;
    setSelectedOption(optionIdx);
    if (optionIdx === question.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= total) {
      setFinished(true);
      saveQuizResult(score, total);
    } else {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  const handleRetake = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  const percentage = Math.round((score / Math.max(total, 1)) * 100);

  return (
    <ScreenContainer scrollable>
      <View style={styles.topHeader}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Folk Dance Quiz
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Test your cultural knowledge
          </Text>
        </View>
      </View>

      {finished ? (
        <View
          style={[
            styles.resultCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.trophyWrap, { backgroundColor: colors.accentLight }]}>
            <Ionicons name="trophy" size={44} color={colors.accent} />
          </View>
          <Badge
            label={percentage >= 75 ? 'Quiz Maestro!' : 'Keep Exploring!'}
            backgroundColor={percentage >= 75 ? colors.successLight : colors.primaryLight}
            textColor={percentage >= 75 ? colors.success : colors.primary}
          />
          <Text style={[styles.scoreHero, { color: colors.textPrimary }]}>
            {score} / {total} ({percentage}%)
          </Text>
          <Text style={[styles.resultDesc, { color: colors.textSecondary }]}>
            {percentage >= 75
              ? 'Remarkable! You know the instruments, origins, and traditions of world folk dances.'
              : 'Great effort! Explore a few more dance stories and try again to beat your best score.'}
          </Text>

          <View style={styles.resultActions}>
            <PrimaryButton label="Retake Quiz" onPress={handleRetake} />
            <PrimaryButton
              label="Back to Profile"
              variant="outline"
              onPress={() => navigation.goBack()}
            />
          </View>

          {quizResults.length > 0 ? (
            <View style={[styles.historyBox, { borderTopColor: colors.border }]}>
              <Text style={[styles.historyTitle, { color: colors.textPrimary }]}>
                Recent Attempts
              </Text>
              {quizResults.slice(0, 4).map((r) => (
                <View key={r.id} style={styles.historyRow}>
                  <Text style={[styles.historyText, { color: colors.textSecondary }]}>
                    {new Date(r.createdAt).toLocaleDateString()}
                  </Text>
                  <Text style={[styles.historyScore, { color: colors.primary }]}>
                    {r.score}/{r.total} ({r.percentage}%)
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ) : !question ? (
        <View
          style={[
            styles.resultCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.resultDesc, { color: colors.textSecondary }]}>
            No quiz questions available right now.
          </Text>
          <PrimaryButton label="Go Back" onPress={() => navigation.goBack()} />
        </View>
      ) : (
        <View
          style={[
            styles.quizCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.progressHeader}>
            <Badge label={`Question ${currentIdx + 1} of ${total}`} />
            <Text style={[styles.liveScore, { color: colors.secondary }]}>
              Score: {score}
            </Text>
          </View>

          <View style={[styles.progressTrack, { backgroundColor: colors.surfaceAlt }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${((currentIdx + 1) / total) * 100}%`,
                  backgroundColor: colors.primary,
                },
              ]}
            />
          </View>

          <Text style={[styles.questionText, { color: colors.textPrimary }]}>
            {question.question}
          </Text>

          <View style={styles.optionsWrap}>
            {question.options.map((opt, idx) => {
              const answered = selectedOption !== null;
              const isSelected = selectedOption === idx;
              const isCorrect = idx === question.correctIndex;

              let bg = colors.background;
              let border = colors.border;
              let textColor = colors.textPrimary;

              if (answered) {
                if (isCorrect) {
                  bg = colors.successLight;
                  border = colors.success;
                  textColor = colors.success;
                } else if (isSelected && !isCorrect) {
                  bg = colors.errorLight;
                  border = colors.error;
                  textColor = colors.error;
                }
              }

              return (
                <Pressable
                  key={idx}
                  onPress={() => handleSelect(idx)}
                  disabled={answered}
                  style={[
                    styles.optionBtn,
                    { backgroundColor: bg, borderColor: border },
                  ]}
                >
                  <Text style={[styles.optionLabel, { color: textColor }]}>{opt}</Text>
                  {answered && isCorrect ? (
                    <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                  ) : null}
                  {answered && isSelected && !isCorrect ? (
                    <Ionicons name="close-circle" size={20} color={colors.error} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          {selectedOption !== null ? (
            <View
              style={[
                styles.explanationBox,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.expTitle, { color: colors.secondary }]}>
                {selectedOption === question.correctIndex
                  ? 'Correct! Cultural Note'
                  : 'Good Try! Cultural Note'}
              </Text>
              <Text style={[styles.expText, { color: colors.textPrimary }]}>
                {question.explanation}
              </Text>
              <PrimaryButton
                label={currentIdx + 1 >= total ? 'View Final Results' : 'Next Question'}
                onPress={handleNext}
              />
            </View>
          ) : null}
        </View>
      )}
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
  headerText: {
    flex: 1,
  },
  title: {
    ...TYPOGRAPHY.h1,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
  },
  quizCard: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.lg,
    gap: SPACING.md,
    ...SHADOWS.card,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  liveScore: {
    ...TYPOGRAPHY.h3,
  },
  progressTrack: {
    height: 7,
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADII.full,
  },
  questionText: {
    ...TYPOGRAPHY.h2,
    marginTop: SPACING.xs,
  },
  optionsWrap: {
    gap: SPACING.sm,
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderRadius: RADII.md,
    padding: SPACING.md,
  },
  optionLabel: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    flex: 1,
  },
  explanationBox: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  expTitle: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  expText: {
    ...TYPOGRAPHY.body,
  },
  resultCard: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.md,
    ...SHADOWS.card,
  },
  trophyWrap: {
    width: 84,
    height: 84,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreHero: {
    ...TYPOGRAPHY.hero,
  },
  resultDesc: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
  },
  resultActions: {
    width: '100%',
    gap: SPACING.sm,
  },
  historyBox: {
    width: '100%',
    borderTopWidth: 1,
    paddingTop: SPACING.md,
    marginTop: SPACING.sm,
    gap: SPACING.xs,
  },
  historyTitle: {
    ...TYPOGRAPHY.h3,
    marginBottom: 4,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  historyText: {
    ...TYPOGRAPHY.caption,
  },
  historyScore: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
});
