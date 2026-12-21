import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StackScreenProps } from '@react-navigation/stack';
import { AuthStackParamList, cca2ToFlagEmoji, QuizQuestion } from '../types';
import { buildQuizQuestions, getOfflineFullCountries } from '../lib/countryData';
import { INTRO, starterCountry, track } from '../lib/retention';
import { starterCopy } from '../lib/starterCopy';
import { t } from '../lib/i18n';
import WorldMapView from '../components/WorldMapView';

const easy = ['JP', 'BR', 'FR', 'US', 'GB'];
type Run = {
  questions: QuizQuestion[];
  index: number;
  score: number;
  claimed?: boolean;
  second?: number;
  picked?: number;
};

export default function StarterScreen({ navigation }: StackScreenProps<AuthStackParamList, 'Starter'>) {
  const [countries] = useState(getOfflineFullCountries);
  const [run, setRun] = useState<Run>();
  const busy = useRef(false);
  const copy = starterCopy();

  function save(next: Run) {
    if (busy.current) return;
    busy.current = true;
    setRun(next);
    void AsyncStorage.setItem(INTRO, JSON.stringify(next))
      .catch(() => {})
      .finally(() => {
        busy.current = false;
      });
  }

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(INTRO)
      .catch(() => null)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          try {
            const saved = JSON.parse(raw);
            if (
              [5, 10].includes(saved.questions?.length) &&
              Number.isInteger(saved.index) &&
              saved.index >= 0 &&
              saved.index <= saved.questions.length
            ) {
              setRun(saved);
              return;
            }
          } catch {}
        }
        const questions = buildQuizQuestions(countries, 5, {
          pick: (pool) => easy.map((code) => pool.find((c) => c.cca2 === code)!),
          distract: (correct, pool) =>
            pool
              .filter((c) => easy.includes(c.cca2) && c !== correct)
              .sort(() => Math.random() - 0.5)
              .slice(0, 3),
        });
        save({ questions, index: 0, score: 0 });
        track('quiz_start', { mode: 'intro', round: 1 });
      });
    return () => {
      active = false;
    };
  }, [countries]);

  if (!run) return <View style={s.page} />;
  const q = run.questions[run.index];
  const second = run.second !== undefined;
  const meta = second ? { round: 2, mode: 'flag' } : { round: 1, mode: 'intro' };
  const code = starterCountry(run.score);
  const name = countries.find((c) => c.cca2 === code)?.name;
  const action = (label: string, onPress: () => void) => (
    <TouchableOpacity accessibilityRole="button" style={s.action} onPress={onPress}>
      <Text style={s.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={s.page}>
      <ScrollView contentContainerStyle={s.body}>
        <TouchableOpacity
          accessibilityRole="button"
          style={s.login}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={s.link}>{t('login.signIn')}</Text>
        </TouchableOpacity>
        {q ? (
          <>
            <Text style={s.label}>
              {t('quiz.flag')} · {run.index + 1} / {run.questions.length}
            </Text>
            <View style={s.track}>
              <View style={[s.fill, { width: `${((run.index + 1) * 100) / run.questions.length}%` }]} />
            </View>
            <Text style={s.title}>{t('flagQuiz.whichCountry')}</Text>
            <Text style={s.flag}>{cca2ToFlagEmoji(q.country.cca2)}</Text>
            {q.options.map((country, i) => (
              <TouchableOpacity
                key={country.cca2}
                accessibilityRole="button"
                disabled={run.picked !== undefined}
                style={[
                  s.choice,
                  run.picked !== undefined &&
                    (i === q.correctIndex ? s.correct : run.picked === i && s.wrong),
                ]}
                onPress={() => {
                  if (busy.current) return;
                  if (run.index === 0) track('first_answer', meta);
                  save({ ...run, picked: i });
                }}
              >
                <Text style={s.option}>
                  {run.picked !== undefined && i === q.correctIndex ? '✓  ' : ''}
                  {country.name}
                </Text>
              </TouchableOpacity>
            ))}
            {run.picked !== undefined &&
              action(t('onboarding.next'), () => {
                if (busy.current) return;
                const score = (run.second ?? run.score) + Number(run.picked === q.correctIndex);
                const index = run.index + 1;
                save({ ...run, index, picked: undefined, ...(second ? { second: score } : { score }) });
                if (index === run.questions.length) {
                  track('quiz_finish', { ...meta, score, total: index });
                  if (second) track('auth_prompt');
                }
              })}
          </>
        ) : (
          <>
            <Text style={s.label}>
              {run.second ?? run.score} / {run.questions.length}
            </Text>
            <Text style={s.title}>{second ? copy.save : copy.conquest}</Text>
            <WorldMapView
              offline
              key={String(run.claimed)}
              ownedCountries={run.claimed ? [code] : []}
              height={215}
              focusCountry={code}
              zoomToFocusCountry={!!run.claimed}
              interactive={false}
            />
            <Text style={s.title}>
              {run.claimed ? '✓  ' : ''}{cca2ToFlagEmoji(code)} {name}
            </Text>
            <Text style={s.label}>
              +{100 + 5 * (run.second ?? 0)} XP ·{' '}
              {second ? '🪙 +' + 10 * run.second! : t('home.level', { n: 2 })}
            </Text>
            {!run.claimed ? (
              action(copy.claim, () => {
                if (busy.current) return;
                save({ ...run, claimed: true });
                track('country_conquered', { country: code, round: 1 });
              })
            ) : !second ? (
              action(copy.again, () => {
                if (busy.current) return;
                save({ ...run, questions: buildQuizQuestions(countries, 10), index: 0, second: 0 });
                track('quiz_start', { round: 2, mode: 'flag' });
              })
            ) : (
              <>
                <Text style={s.option}>{copy.account}</Text>
                <Text style={s.label}>🎁 {copy.day2}</Text>
                {action(t('signup.signUp'), () => navigation.navigate('SignUp'))}
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#0a0a1a' },
  body: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 22,
    gap: 12,
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
  },
  login: { alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center' },
  link: { color: '#9dcaff', fontWeight: '700', fontSize: 16 },
  label: { color: '#ffd75d', fontSize: 17, fontWeight: '800', textAlign: 'center' },
  track: { height: 6, borderRadius: 6, backgroundColor: '#262640' },
  fill: { height: 6, borderRadius: 6, backgroundColor: '#ffd75d' },
  title: { color: 'white', fontSize: 26, fontWeight: '900', textAlign: 'center', marginTop: 8 },
  flag: { fontSize: 100, textAlign: 'center' },
  choice: {
    borderWidth: 1,
    borderColor: '#454565',
    borderRadius: 16,
    padding: 15,
    backgroundColor: '#1c1c35',
  },
  correct: { backgroundColor: '#105744', borderColor: '#50e6ba' },
  wrong: { backgroundColor: '#602d40', borderColor: '#ff8e9a' },
  option: { textAlign: 'center', color: 'white', fontWeight: '700', fontSize: 18 },
  action: { marginTop: 8, backgroundColor: '#ffd75d', padding: 17, borderRadius: 16 },
  actionLabel: { fontSize: 18, fontWeight: '900', color: '#181528', textAlign: 'center' },
});
