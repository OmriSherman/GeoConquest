import {useTourFocus} from '../lib/tourControl';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { t } from '../lib/i18n';
import WeeklyChallengeTab from '../components/WeeklyChallengeTab';
import WeeklyWinnersModal from '../components/WeeklyWinnersModal';
import { markWeeklySeen, setAnnouncement, useWeeklyAnnouncement } from '../lib/weeklyChallenge';

// Challenges tab (was Leaderboard). The all-time board and the pre-Weekly-Challenge XP board were removed;
// WeeklyChallengeTab loads itself and shows its own loading / error states.
export default function LeaderboardScreen() {
  const tourFocus=useTourFocus();
  const { user } = useAuth();
  const announcement = useWeeklyAnnouncement(); // unseen last-week results: shown as soon as the tab is opened
  const closeAnnouncement = () => { if (announcement && user?.id) void markWeeklySeen(user.id, announcement.week_start); setAnnouncement(null); };
  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.title}>{t('tabs.challenges')}</Text></View>
      <WeeklyChallengeTab />
      {!tourFocus && announcement && <WeeklyWinnersModal visible results={announcement} onClose={closeAnnouncement} onPlay={closeAnnouncement} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a1a' },
  header: { padding: 12, paddingTop: 56 },
  title: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
});
