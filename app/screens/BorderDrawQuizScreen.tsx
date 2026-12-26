import { useStartWithMap } from '../lib/useStartWithMap';
import { shuffledCopy } from '../lib/shuffle';
import { track } from '../lib/retention';
import EventStartNote from '../components/EventStartNote';
import ExpeditionPicker from '../components/ExpeditionPicker';
import { XpIcon } from '../components/XpIcon';
import QuizLockPanel, { useQuizLock } from '../components/QuizLockPanel';
import { useStampDrop } from '../lib/useStampDrop';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { G, Path as SvgPath } from 'react-native-svg';
import { geoBounds, geoMercator, geoPath } from 'd3-geo';
import { mesh } from 'topojson-client';
import { StackNavigationProp } from '@react-navigation/stack';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { QuizStackParamList, Country, cca2ToFlagEmoji } from '../types';
import { fetchCountries, getCca3ToCca2Map } from '../lib/countryData';
import { hasCountryShape, A2_TO_NUM, ANTIMERIDIAN_ROTATION, getMeshFeatureForNumericId } from '../components/CountryShapeView';
import { useGame } from '../context/GameContext';
import { useAuth } from '../context/AuthContext';
import { DEV_MODE } from '../lib/devMode';
import { t, useLocale } from '../lib/i18n';
import { filterQuizCountries } from '../lib/quizCountryFilters';
import { playCompassBullseye, playCompassClose, playDing, playWrong } from '../lib/audio';
import AvatarDisplay from '../components/AvatarDisplay';
import QuitConfirmModal from '../components/QuitConfirmModal';
import { cfg, serverRewardsFor } from '../lib/gameConfig';

const IMG_GOLD_COIN = require('../../assets/avatars/gold_coin.png');
const IMG_GOLD_MEDAL = require('../../assets/avatars/gold_medal.png');
const IMG_SILVER_MEDAL = require('../../assets/avatars/silver_medal.png');
const IMG_BRONZE_MEDAL = require('../../assets/avatars/bronze_medal.png');
const IMG_BORDER = require('../../assets/avatars/map_maker.png');
const IMG_SKULL = require('../../assets/avatars/skull.png');

import worldAtlas from '../assets/map/countries-50m.json';
import { addQuizTabGuard } from '../lib/quizTabGuard';

// ─── Constants ────────────────────────────────────────────────────────────────

const CANVAS_HEIGHT = 300;
const MIN_AREA = 5_000;    // km² — skip micro-states and very small countries
const MAX_AREA_RATIO = 25; // skip pairs where one country is vastly larger than the other

type Rating = 'perfect' | 'great' | 'good' | 'close' | 'miss';

const RATING_GOLD: Record<Rating, number> = { perfect: 100, great: 75, good: 50, close: 25, miss: 0 };
const RATING_COLOR: Record<Rating, string> = { perfect: '#FFD700', great: '#FFA500', good: '#B0C4DE', close: '#CD7F32', miss: '#f44336' };
const RATING_IMG: Record<Rating, any> = { perfect: require('../../assets/avatars/trophy.png'), great: IMG_GOLD_MEDAL, good: IMG_SILVER_MEDAL, close: IMG_BRONZE_MEDAL, miss: IMG_SKULL };
function getRatingLabel(r: Rating) {
  const key = r === 'perfect' ? 'ratingPerfect' : r === 'great' ? 'ratingGreat' : r === 'good' ? 'ratingGood' : r === 'close' ? 'ratingClose' : 'ratingMiss';
  return t(`drawQuiz.${key}` as any);
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface DrawPair { countryA: Country; countryB: Country; }

type Props = { navigation: StackNavigationProp<QuizStackParamList, 'BorderDrawQuiz'>; };

// ─── Geo helpers ──────────────────────────────────────────────────────────────

// topojson hands back one line per arc, so join lines that share an endpoint to
// count the separate pieces of a border (e.g. USA-Canada: Alaska + mainland).
function countBorderParts(lines: number[][][]): number {
  const parent = lines.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const owner = new Map<string, number>();
  lines.forEach((line, i) => {
    for (const pt of [line[0], line[line.length - 1]]) {
      const key = pt.join(',');
      const other = owner.get(key);
      if (other === undefined) owner.set(key, i);
      else parent[find(i)] = find(other);
    }
  });
  return new Set(lines.map((_, i) => find(i))).size;
}

// Keep only shared-border lines that touch the mainland outlines (drops e.g. the
// France-Brazil border, which lies in French Guiana).
function mainlandBorderLines(lines: number[][][], featA: any, featB: any): number[][][] {
  const boxes = [featA, featB].map((ft) => geoBounds(ft));
  const near = (pt: number[], [[x0, y0], [x1, y1]]: number[][]) => (x0 <= x1 ? pt[0] >= x0 - 1 && pt[0] <= x1 + 1 : pt[0] >= x0 - 1 || pt[0] <= x1 + 1) && pt[1] >= y0 - 1 && pt[1] <= y1 + 1;
  return lines.filter((line) => boxes.every((box) => line.some((pt) => near(pt, box))));
}

function buildCombinedData(cca2A: string, cca2B: string, cw: number, ch: number) {
  const numA = A2_TO_NUM[cca2A];
  const numB = A2_TO_NUM[cca2B];
  if (!numA || !numB) return null;

  const featA = getMeshFeatureForNumericId(numA);
  const featB = getMeshFeatureForNumericId(numB);
  if (!featA || !featB) return null;


  const combined = { type: 'FeatureCollection', features: [featA, featB] };
  const padding = 24;
  const projection = geoMercator().rotate([ANTIMERIDIAN_ROTATION[numA] ?? ANTIMERIDIAN_ROTATION[numB] ?? 0, 0]).fitExtent(
    [[padding, padding], [cw - padding, ch - padding]],
    combined as any,
  );
  const pathGen = geoPath().projection(projection);

  const topo = worldAtlas as any;
  const sharedGeo = mesh(topo, topo.objects.countries, (a: any, b: any) => {
    const aId = String(a.id);
    const bId = String(b.id);
    return (aId === numA && bId === numB) || (aId === numB && bId === numA);
  });

  const borderPoints: [number, number][] = [];
  const rawLines = sharedGeo as any;
  const allLines: number[][][] = rawLines?.type === 'LineString' ? [rawLines.coordinates]
    : rawLines?.type === 'MultiLineString' ? rawLines.coordinates : [];
  const borderLines = mainlandBorderLines(allLines, featA, featB);
  const sharedGeoAny = { type: 'MultiLineString', coordinates: borderLines };
  for (const line of borderLines) {
    for (const c of line) {
      const pt = projection(c as [number, number]);
      if (pt) borderPoints.push(pt as [number, number]);
    }
  }

  return {
    pathA: pathGen(featA) ?? '',
    pathB: pathGen(featB) ?? '',
    borderSvgPath: borderPoints.length ? (pathGen(sharedGeoAny as any) ?? null) : null,
    borderPoints,
    borderParts: borderLines.length ? countBorderParts(borderLines) : 0,
  };
}

const TIER_ORDER: Rating[] = ['perfect', 'great', 'good', 'close', 'miss'];

function scoreStroke(userPts: [number, number][], borderPts: [number, number][], diagonal: number): Rating {
  if (userPts.length < 3 || borderPts.length === 0) return 'miss';

  const averageMinDistance = (fromPts: [number, number][], toPts: [number, number][]) => {
    let total = 0;
    for (const [fx, fy] of fromPts) {
      let minD = Infinity;
      for (const [tx, ty] of toPts) {
        const d = Math.sqrt((fx - tx) ** 2 + (fy - ty) ** 2);
        if (d < minD) minD = d;
      }
      total += minD;
    }
    return total / fromPts.length;
  };

  // Accuracy: average min-distance from each user point to the border.
  let totalDist = 0;
  for (const [ux, uy] of userPts) {
    let minD = Infinity;
    for (const [bx, by] of borderPts) {
      const d = Math.sqrt((ux - bx) ** 2 + (uy - by) ** 2);
      if (d < minD) minD = d;
    }
    totalDist += minD;
  }
  const norm = (totalDist / userPts.length) / diagonal;
  const borderNorm = averageMinDistance(borderPts, userPts) / diagonal;

  // Coverage: fraction of border points "touched" by the stroke
  const coverageThreshold = diagonal * 0.045;
  let covered = 0;
  for (const [bx, by] of borderPts) {
    let minD = Infinity;
    for (const [ux, uy] of userPts) {
      const d = Math.sqrt((ux - bx) ** 2 + (uy - by) ** 2);
      if (d < minD) minD = d;
    }
    if (minD < coverageThreshold) covered++;
  }
  const coverageRatio = covered / borderPts.length;

  // Base tier from accuracy
  let idx: number;
  if (norm < 0.01) idx = 0;        // perfect
  else if (norm < 0.022) idx = 1;  // great
  else if (norm < 0.045) idx = 2;  // good
  else if (norm < 0.075) idx = 3;  // close
  else return 'miss';

  // Penalise short strokes and sloppy coverage.
  if (borderNorm > 0.08) return 'miss';
  if (borderNorm > 0.055 || coverageRatio < 0.55) idx = Math.min(idx + 2, TIER_ORDER.length - 1);
  else if (borderNorm > 0.035 || coverageRatio < 0.80) idx = Math.min(idx + 1, TIER_ORDER.length - 1);

  return TIER_ORDER[idx];
}

function ptsToPath(pts: [number, number][]): string {
  if (pts.length < 2) return '';
  return `M${pts[0][0]},${pts[0][1]}` + pts.slice(1).map(([x, y]) => `L${x},${y}`).join('');
}

// ─── Pair builder ─────────────────────────────────────────────────────────────

async function buildPairs(count: number): Promise<DrawPair[]> {
  const countries = filterQuizCountries(await fetchCountries());
  const cca3Map = getCca3ToCca2Map();
  const topo = worldAtlas as any;
  const pairs: DrawPair[] = [];
  const used = new Set<string>();

  const shuffled = shuffledCopy(countries);
  for (const country of shuffled) {
    if (pairs.length >= count) break;
    if (!country.borders?.length || !hasCountryShape(country.cca2)) continue;
    if ((country.area ?? 0) < MIN_AREA) continue;
    const numA = A2_TO_NUM[country.cca2];
    if (!numA) continue;

    const neighborCca3s = shuffledCopy([...country.borders]);
    for (const nCca3 of neighborCca3s) {
      const nCca2 = cca3Map[nCca3];
      if (!nCca2 || !hasCountryShape(nCca2)) continue;
      const numB = A2_TO_NUM[nCca2];
      if (!numB) continue;

      const neighbor = countries.find((c) => c.cca2 === nCca2);
      if (!neighbor || (neighbor.area ?? 0) < MIN_AREA) continue;
      const areaA = country.area ?? 1;
      const areaB = neighbor.area ?? 1;
      if (Math.max(areaA, areaB) / Math.min(areaA, areaB) > MAX_AREA_RATIO) continue;

      const key = [numA, numB].sort().join('-');
      if (used.has(key)) continue;

      const shared = mesh(topo, topo.objects.countries, (a: any, b: any) => {
        const aId = String(a.id);
        const bId = String(b.id);
        return (aId === numA && bId === numB) || (aId === numB && bId === numA);
      });
      if (!shared?.coordinates?.length) continue;
      const sharedLines = shared.coordinates as unknown as number[][][];
      if (!mainlandBorderLines(sharedLines, getMeshFeatureForNumericId(numA), getMeshFeatureForNumericId(numB)).length) continue;

      used.add(key);
      pairs.push({ countryA: country, countryB: neighbor });
      break;
    }
  }
  return pairs;
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function BorderDrawQuizScreen({ navigation }: Props) {
  const lock = useQuizLock('BorderDrawQuiz');
  // Subscribe to locale changes so the ready screen and quiz labels update immediately.
  useLocale();
  const { addGold } = useGame();
  const { profile, unlockedItems, loading, effectiveMaxTurns } = useAuth();
  const startWithMap = useStartWithMap();
  const ROUND_COUNT = effectiveMaxTurns; // set on the start screen (Expedition picker), fixed once the run starts
  const quizStartRef = useRef(0);
  const stamps = useStampDrop((ms) => { quizStartRef.current += ms; });

  const [phase, setPhase] = useState<'loading' | 'error' | 'ready' | 'quiz'>('loading');
  const [pairs, setPairs] = useState<DrawPair[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [rating, setRating] = useState<Rating | null>(null);
  const [strokes, setStrokes] = useState<[number, number][][]>([]);
  const [paused, setPaused] = useState(false);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [canvasWidth, setCanvasWidth] = useState(320);
  const [canvasHeight, setCanvasHeight] = useState(CANVAS_HEIGHT);
  const [totalGold, setTotalGold] = useState(0);
  const [totalXP, setTotalXP] = useState(0);
  const ratingCountsRef = useRef<Record<string, number>>({ perfect: 0, great: 0, good: 0, close: 0, miss: 0 });
  const [goldRatings, setGoldRatings] = useState(0); // questions rated top-3 tier
  const ratingScale = useRef(new Animated.Value(0)).current;
  const allowLeaveRef = useRef(false);
  const onConfirmQuitRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (loading || phase === 'quiz') return; // locked players stay: the start screen shows the lock panel
    setPhase('loading');
    buildPairs(ROUND_COUNT)
      .then((p) => {
        if (p.length < ROUND_COUNT) {
          setPhase('error');
        } else {
          setPairs(p);
          setPhase('ready');
        }
      })
      .catch(() => setPhase('error'));
  }, [loading, ROUND_COUNT]); // eslint-disable-line react-hooks/exhaustive-deps

  useFocusEffect(
    React.useCallback(() => {
      const parent = navigation.getParent();
      if (!parent) return;
      const unsubscribe = addQuizTabGuard((e) => {
        if (phase !== 'quiz') return;
        e.preventDefault();
        const tappedTab = e.tabName; // go there after confirming
        onConfirmQuitRef.current = () => {
          allowLeaveRef.current = true;
          navigation.popToTop();
          if (tappedTab && tappedTab !== 'Quizzes') (parent as any).navigate(tappedTab);
        };
        setShowQuitModal(true);
      });
      return unsubscribe;
    }, [navigation, phase])
  );

  useEffect(() => {
    const unsub = navigation.addListener('beforeRemove', (e) => {
      if (allowLeaveRef.current || phase !== 'quiz') return;
      e.preventDefault();
      onConfirmQuitRef.current = () => {
        allowLeaveRef.current = true;
        navigation.dispatch(e.data.action);
      };
      setShowQuitModal(true);
    });
    return unsub;
  }, [navigation, phase]);

  // Pen on: one finger draws. Pen off (or after submit): one finger pans. Two fingers always pinch-zoom.
  const [penOn, setPenOn] = useState(true);
  const penOnRef = useRef(true);
  penOnRef.current = penOn;
  const submittedRef = useRef(false);
  submittedRef.current = submitted;
  const sizeRef = useRef({ w: 320, h: CANVAS_HEIGHT });
  sizeRef.current = { w: canvasWidth, h: canvasHeight };
  const viewRef = useRef({ s: 1, tx: 0, ty: 0 });
  const [view, setView] = useState(viewRef.current);
  const geoCache = useRef<{ key: string; data: ReturnType<typeof buildCombinedData> } | null>(null);
  const gest = useRef({ n: 0, ox: 0, oy: 0, lastX: 0, lastY: 0, startDist: 1, startS: 1, pivotX: 0, pivotY: 0, drawing: false }).current;

  function applyView(s: number, tx: number, ty: number) {
    const { w, h } = sizeRef.current;
    const sc = Math.min(8, Math.max(1, s));
    const v = { s: sc, tx: Math.min(0, Math.max(w - w * sc, tx)), ty: Math.min(0, Math.max(h - h * sc, ty)) };
    viewRef.current = v;
    setView(v);
  }

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const ne = evt.nativeEvent;
        gest.ox = ne.pageX - ne.locationX;
        gest.oy = ne.pageY - ne.locationY;
        gest.lastX = ne.pageX;
        gest.lastY = ne.pageY;
        gest.n = 1;
        gest.drawing = false;
        if (penOnRef.current && !submittedRef.current && ne.touches.length < 2) {
          const { s: sc, tx, ty } = viewRef.current;
          gest.drawing = true;
          setStrokes((all) => [...all, [[(ne.locationX - tx) / sc, (ne.locationY - ty) / sc]]]);
        }
      },
      onPanResponderMove: (evt) => {
        const ts = evt.nativeEvent.touches;
        const v = viewRef.current;
        if (ts.length >= 2) {
          const dist = Math.hypot(ts[0].pageX - ts[1].pageX, ts[0].pageY - ts[1].pageY) || 1;
          const cx = (ts[0].pageX + ts[1].pageX) / 2 - gest.ox;
          const cy = (ts[0].pageY + ts[1].pageY) / 2 - gest.oy;
          if (gest.n !== 2) {
            // a second finger landed: drop a stray dot the first finger may have started
            if (gest.drawing) setStrokes((all) => (all.length && all[all.length - 1].length < 8 ? all.slice(0, -1) : all));
            gest.drawing = false;
            gest.n = 2;
            gest.startDist = dist;
            gest.startS = v.s;
            gest.pivotX = (cx - v.tx) / v.s;
            gest.pivotY = (cy - v.ty) / v.s;
            return;
          }
          const sc = Math.min(8, Math.max(1, gest.startS * (dist / gest.startDist)));
          applyView(sc, cx - gest.pivotX * sc, cy - gest.pivotY * sc);
          return;
        }
        const x = ts[0].pageX;
        const y = ts[0].pageY;
        if (gest.n === 2) { // one finger left after a pinch: re-baseline, don't draw until a new touch
          gest.n = 1;
          gest.lastX = x;
          gest.lastY = y;
          return;
        }
        if (gest.drawing) {
          const px = (x - gest.ox - v.tx) / v.s;
          const py = (y - gest.oy - v.ty) / v.s;
          setStrokes((all) => all.length ? [...all.slice(0, -1), [...all[all.length - 1], [px, py]]] : all);
        } else if (!penOnRef.current || submittedRef.current) {
          applyView(v.s, v.tx + (x - gest.lastX), v.ty + (y - gest.lastY));
        }
        gest.lastX = x;
        gest.lastY = y;
      },
      onPanResponderRelease: () => { gest.n = 0; gest.drawing = false; },
      onPanResponderTerminate: () => { gest.n = 0; gest.drawing = false; },
    })
  ).current;

  function handleSubmit() {
    if (submitted) return;
    const pair = pairs[qIndex];
    const data = buildCombinedData(pair.countryA.cca2, pair.countryB.cca2, canvasWidth, canvasHeight);
    const diagonal = Math.sqrt(canvasWidth ** 2 + canvasHeight ** 2);
    const r = data ? scoreStroke(strokes.flat(), data.borderPoints, diagonal) : 'miss';
    const gold = RATING_GOLD[r];

    const xp = Math.round(gold / 2);
    setRating(r);
    setSubmitted(true);
    setTotalGold((g) => g + gold);
    setTotalXP((x) => x + xp);
    if (r === 'perfect' || r === 'great' || r === 'good') setGoldRatings((n) => n + 1);
    if (r !== 'miss') stamps.onCorrect(pair.countryA.cca2);
    ratingCountsRef.current[r] = (ratingCountsRef.current[r] ?? 0) + 1;
    if (!serverRewardsFor('draw')) addGold(gold);

    Haptics.impactAsync(r === 'miss' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Heavy);
    // Same accuracy sounds as the Compass quiz: bullseye for perfect, soft note for close
    if (r === 'miss') playWrong();
    else if (r === 'perfect') playCompassBullseye();
    else if (r === 'close') playCompassClose();
    else playDing();

    Animated.spring(ratingScale, { toValue: 1, useNativeDriver: true, bounciness: 14 }).start();
  }

  function handleNext() {
    const nextIndex = qIndex + 1;
    if (nextIndex >= ROUND_COUNT) {
      allowLeaveRef.current = true;
      navigation.replace('QuizResults', {
        score: goldRatings,
        total: ROUND_COUNT,
        goldEarned: totalGold,
        quizType: 'draw',
        xpOverride: totalXP,
        serverExtra: { ...ratingCountsRef.current },
        elapsedSeconds: Math.floor((Date.now() - quizStartRef.current) / 1000),
      });
      return;
    }
    ratingScale.setValue(0);
    setQIndex(nextIndex);
    setSubmitted(false);
    setRating(null);
    setStrokes([]);
    applyView(1, 0, 0);
  }

  function confirmQuit() {
    setShowQuitModal(false);
    onConfirmQuitRef.current?.();
    onConfirmQuitRef.current = null;
  }

  function quitFromPause() {
    allowLeaveRef.current = true;
    navigation.goBack();
  }

  if (phase === 'loading') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={styles.loadingText}>{t('drawQuiz.loading')}</Text>
      </View>
    );
  }

  if (phase === 'error') {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{t('drawQuiz.error')}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>{t('quizCommon.goBack')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (phase === 'ready') {
    return (
      <View style={styles.readyContainer}>
        <Image source={IMG_BORDER} style={styles.readyIcon} resizeMode="contain" />
        <Text style={styles.readyTitle}>{t('drawQuiz.title')}</Text>
        <Text style={styles.readySubtitle}>{t('drawQuiz.subtitle')}</Text>
        <EventStartNote quiz="draw" />
        {/* Rewards per drawing by rating (server pays draw.gold.*, XP is half), same table as the Compass start screen */}
        <View style={styles.tiers}>
          {TIER_ORDER.map((r) => (
            <View key={r} style={styles.tierRow}>
              <Image source={RATING_IMG[r]} style={{ width: 22, height: 22 }} resizeMode="contain" />
              <Text style={[styles.tierLabel, { color: RATING_COLOR[r] }]} numberOfLines={1}>{getRatingLabel(r)}</Text>
              <View style={styles.tierCell}>
                <Image source={IMG_GOLD_COIN} style={{ width: 16, height: 16 }} resizeMode="contain" />
                <Text style={styles.tierGold}>{cfg(`draw.gold.${r}`, RATING_GOLD[r])}</Text>
              </View>
              <View style={styles.tierCell}>
                <XpIcon size={12} />
                <Text style={styles.tierXp}>{Math.round(cfg(`draw.gold.${r}`, RATING_GOLD[r]) / 2)}</Text>
              </View>
            </View>
          ))}
        </View>
        {!lock.locked && <ExpeditionPicker />}
        {lock.locked ? <QuizLockPanel lock={lock} /> : (
        <TouchableOpacity style={styles.readyBtn} onPress={() => startWithMap(() => { quizStartRef.current = Date.now(); track('quiz_start', { mode: 'draw' }); setPhase('quiz'); })}>
          <Text style={styles.readyBtnText}>{t('quizCommon.letsGo')}</Text>
        </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 20 }}>
          <Text style={styles.goBackText}>{t('quizCommon.goBack')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ─── Quiz phase ─────────────────────────────────────────────────────────────
  const pair = pairs[qIndex];
  const geoKey = `${qIndex}|${canvasWidth}|${canvasHeight}`;
  if (geoCache.current?.key !== geoKey) geoCache.current = { key: geoKey, data: buildCombinedData(pair.countryA.cca2, pair.countryB.cca2, canvasWidth, canvasHeight) };
  const geoData = geoCache.current.data;
  const userStrokePath = strokes.map(ptsToPath).join(' ');
  const pointCount = strokes.reduce((n, st) => n + st.length, 0);

  return (
    <View style={styles.container}>
      {stamps.overlay}
      {paused && (
        <View style={[StyleSheet.absoluteFill, styles.pauseOverlay]}>
          <Image source={require('../../assets/avatars/stop_it.png')} style={styles.pauseStopIt} resizeMode="contain" />
          <Text style={styles.pauseTitle}>{t('quizCommon.paused')}</Text>
          <TouchableOpacity onPress={() => setPaused(false)} style={styles.resumeBtn}>
            <Text style={styles.resumeText}>{t('quizCommon.resume')}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={quitFromPause} style={{ marginTop: 16 }}>
            <Text style={{ color: '#f44336', fontWeight: 'bold' }}>{t('quizCommon.quit')}</Text>
          </TouchableOpacity>
        </View>
      )}
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.progress}>{qIndex + 1} / {ROUND_COUNT}</Text>
        <View style={styles.progressBarWrapper}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${(qIndex / ROUND_COUNT) * 100}%` as any }]} />
          </View>
          {profile?.avatar_emoji ? (
            <View style={[styles.progressAvatarWrap, { left: `${(qIndex / ROUND_COUNT) * 100}%` as any }]}>
              <AvatarDisplay avatarId={profile.avatar_emoji} avatarFlag={profile.avatar_flag ?? undefined} size={22} isConqueror={profile.is_conquerer ?? false} />
            </View>
          ) : null}
        </View>
        <View style={styles.goldRow}>
          <Image source={IMG_GOLD_COIN} style={styles.goldIcon} resizeMode="contain" />
        <Text style={styles.goldText}>{totalGold}</Text>
        <TouchableOpacity onPress={() => !submitted && setPaused(true)} style={[styles.pauseBtn, submitted && { opacity: 0.35 }]} disabled={submitted} accessibilityRole="button" accessibilityLabel={t('quizCommon.paused')}>
          <View style={styles.pauseIconBar} />
          <View style={styles.pauseIconBar} />
        </TouchableOpacity>
      </View>
      </View>

      {/* Country labels */}
      <View style={styles.countriesRow}>
        <View style={styles.countryCard}>
          <Text style={styles.countryFlag}>{cca2ToFlagEmoji(pair.countryA.cca2)}</Text>
          <Text style={styles.countryName} numberOfLines={2}>{pair.countryA.name}</Text>
        </View>
        <View style={styles.dividerCol}>
          <View style={styles.dividerLine} />
          <Image source={IMG_BORDER} style={styles.vsIcon} resizeMode="contain" />
          <View style={styles.dividerLine} />
        </View>
        <View style={styles.countryCard}>
          <Text style={styles.countryFlag}>{cca2ToFlagEmoji(pair.countryB.cca2)}</Text>
          <Text style={styles.countryName} numberOfLines={2}>{pair.countryB.name}</Text>
        </View>
      </View>

      <Text style={styles.prompt}>
        {submitted ? t('drawQuiz.revealPrompt') : t('drawQuiz.drawPrompt')}
      </Text>
      {!submitted && geoData && geoData.borderParts > 1 ? (
        <Text style={styles.partsHint}>{t('drawQuiz.borderParts', { n: geoData.borderParts })}</Text>
      ) : null}

      {/* Canvas */}
      <View
        style={styles.canvasWrapper}
        onLayout={(e) => {
          setCanvasWidth(e.nativeEvent.layout.width);
          setCanvasHeight(e.nativeEvent.layout.height);
        }}
      >
        <Svg width={canvasWidth} height={canvasHeight}>
          <G transform={`translate(${view.tx},${view.ty}) scale(${view.s})`}>
            {geoData?.pathA && geoData?.pathB ? (
              <SvgPath d={`${geoData.pathA} ${geoData.pathB}`} fill="#FFD700" stroke="none" fillRule="nonzero" />
            ) : null}
            {/* User stroke */}
            {userStrokePath ? (
              <SvgPath
                d={userStrokePath}
                stroke={submitted ? '#FF7043' : '#fff'}
                strokeWidth={3 / view.s}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            ) : null}
            {/* Revealed border */}
            {submitted && geoData?.borderSvgPath ? (
              <SvgPath
                d={geoData.borderSvgPath}
                stroke="#4CAF50"
                strokeWidth={3.5 / view.s}
                strokeDasharray={`${8 / view.s},${5 / view.s}`}
                strokeLinecap="round"
                fill="none"
              />
            ) : null}
          </G>
        </Svg>

        {/* Touch layer: draws, pans or pinch-zooms (also after submit, to inspect the result) */}
        <View style={StyleSheet.absoluteFill} {...panResponder.panHandlers} />

        {/* Result floats over the top of the map */}
        {submitted && rating ? (
          <Animated.View pointerEvents="none" style={[styles.ratingBadge, { transform: [{ scale: ratingScale }] }]}>
            <Image source={RATING_IMG[rating]} style={styles.ratingIcon} resizeMode="contain" />
            <Text style={[styles.ratingText, { color: RATING_COLOR[rating] }]}>
              {getRatingLabel(rating)}
            </Text>
            <View style={styles.ratingGoldRow}>
              <Text style={styles.ratingGold}>+{RATING_GOLD[rating]}</Text>
              <Image source={IMG_GOLD_COIN} style={styles.ratingGoldIcon} resizeMode="contain" />
            </View>
          </Animated.View>
        ) : null}

        {/* Corner controls */}
        {!submitted && (
          <TouchableOpacity
            style={[styles.penBtn, styles.penBtnOn]}
            onPress={() => setPenOn((v) => !v)}
            accessibilityRole="switch"
            accessibilityState={{ checked: penOn }}
            accessibilityLabel={t('a11y.pen')}
          >
            <Text style={styles.penBtnText}>{penOn ? '✏️' : '✋'}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Action buttons */}
      <View style={styles.actions}>
        {!submitted ? (
          <>
            <TouchableOpacity
              style={[styles.clearBtn, pointCount === 0 && { opacity: 0.3 }]}
              onPress={() => setStrokes([])}
              disabled={pointCount === 0}
            >
              <Text style={styles.clearBtnText}>{t('drawQuiz.clear')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.submitBtn, pointCount < 3 && { opacity: 0.4 }]}
              onPress={handleSubmit}
              disabled={pointCount < 3}
            >
              <Text style={styles.submitBtnText}>{t('drawQuiz.submit')}</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={styles.nextBtn} onPress={() => stamps.afterStamp(handleNext, true)}>
            <Text style={styles.nextBtnText}>
              {qIndex + 1 >= ROUND_COUNT ? t('drawQuiz.seeResults') : t('drawQuiz.next')}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      <QuitConfirmModal
        visible={showQuitModal}
        onStay={() => { setShowQuitModal(false); onConfirmQuitRef.current = null; }}
        onQuit={confirmQuit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a1a' },
  centered: { flex: 1, backgroundColor: '#0a0a1a', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  loadingText: { color: '#aaa', fontSize: 16 },
  errorText: { color: '#f44336', fontSize: 15, textAlign: 'center' },

  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8, gap: 10 },
  progress: { color: '#aaa', fontSize: 14, fontWeight: '600' },
  progressBarWrapper: { flex: 1, height: 22, justifyContent: 'center' },
  progressTrack: { height: 4, backgroundColor: '#1a1a2e', borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#FFD700', borderRadius: 2 },
  progressAvatarWrap: { position: 'absolute', top: 0, marginLeft: -11 },
  goldRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  goldIcon: { width: 18, height: 18 },
  goldText: { color: '#FFD700', fontWeight: 'bold', fontSize: 14 },
  pauseBtn: { flexDirection: 'row', gap: 3, alignItems: 'center', padding: 6 },
  pauseIconBar: { width: 4, height: 14, backgroundColor: '#FFD700', borderRadius: 2 },
  pauseOverlay: { backgroundColor: '#0a0a1a', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  pauseStopIt: { width: 140, height: 140, marginBottom: 12 },
  pauseTitle: { color: '#FFD700', fontSize: 32, fontWeight: 'bold', letterSpacing: 4, marginBottom: 20, marginTop: 20 },
  resumeBtn: { backgroundColor: '#FFD700', paddingHorizontal: 42, paddingVertical: 14, borderRadius: 14 },
  resumeText: { color: '#0a0a1a', fontSize: 16, fontWeight: 'bold' },

  countriesRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 6, gap: 8 },
  countryCard: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 4, paddingHorizontal: 6, backgroundColor: '#111128', borderRadius: 12, borderWidth: 1, borderColor: '#2a2a4e' },
  countryFlag: { fontSize: 22 },
  countryName: { color: '#fff', fontSize: 12, fontWeight: '600', textAlign: 'center' },
  dividerCol: { alignItems: 'center', gap: 4 },
  dividerLine: { width: 1, height: 10, backgroundColor: '#2a2a4e' },
  vsIcon: { width: 20, height: 20 },

  prompt: { color: '#888', fontSize: 14, textAlign: 'center', marginBottom: 6, paddingHorizontal: 20 },

  canvasWrapper: {
    marginHorizontal: 16,
    flex: 1,
    minHeight: 160,
    maxHeight: 340,
    backgroundColor: '#111128',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2a2a4e',
    overflow: 'hidden',
  },

  penBtn: { position: 'absolute', top: 8, right: 8, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(17,17,40,0.85)', borderWidth: 1, borderColor: '#2a2a4e', alignItems: 'center', justifyContent: 'center' },
  penBtnOn: { borderColor: '#FFD700', backgroundColor: 'rgba(60,50,10,0.9)' },
  penBtnText: { fontSize: 18, color: '#fff' },

  ratingBadge: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(17,17,40,0.92)',
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#2a2a4e',
    zIndex: 5,
  },
  ratingIcon: { width: 28, height: 28 },
  ratingText: { fontSize: 20, fontWeight: 'bold' },
  ratingGoldRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingGold: { color: '#FFD700', fontSize: 14, fontWeight: '600' },
  ratingGoldIcon: { width: 16, height: 16 },

  legend: { flexDirection: 'row', justifyContent: 'center', gap: 20, paddingTop: 8 },
  legendItem: { color: '#666', fontSize: 12 },

  actions: { flexDirection: 'row', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 14, gap: 12 },
  partsHint: { color: '#FFA500', fontSize: 13, fontWeight: '600', textAlign: 'center', marginTop: -6, marginBottom: 10, paddingHorizontal: 20 },
  clearBtn: { flex: 1, borderWidth: 1, borderColor: '#333', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  clearBtnText: { color: '#888', fontWeight: 'bold', fontSize: 15 },
  submitBtn: { flex: 2, backgroundColor: '#FFD700', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  submitBtnText: { color: '#0a0a1a', fontWeight: 'bold', fontSize: 15 },
  nextBtn: { flex: 1, backgroundColor: '#FFD700', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  nextBtnText: { color: '#0a0a1a', fontWeight: 'bold', fontSize: 16 },

  backBtn: { borderWidth: 1, borderColor: '#FFD700', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 12 },
  backBtnText: { color: '#FFD700', fontWeight: 'bold' },

  readyContainer: { flex: 1, backgroundColor: '#0a0a1a', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  readyIcon: { width: 64, height: 64, marginBottom: 16 },
  readyTitle: { color: '#FFD700', fontSize: 28, fontWeight: 'bold', letterSpacing: 3, marginBottom: 12 },
  readySubtitle: { color: '#888', fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 18 },
  tiers: { alignSelf: 'stretch', backgroundColor: '#13132a', borderRadius: 14, borderWidth: 1, borderColor: '#2a2a4e', paddingVertical: 6, paddingHorizontal: 12, marginBottom: 18 },
  tierRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 5, gap: 10 },
  tierLabel: { flex: 1, fontSize: 14, fontWeight: '700' },
  tierCell: { width: 60, flexDirection: 'row', alignItems: 'center', gap: 4 },
  tierGold: { color: '#FFD700', fontSize: 14, fontWeight: 'bold' },
  tierXp: { color: '#b995ef', fontSize: 14, fontWeight: 'bold' },
  readyBtn: { backgroundColor: '#FFD700', paddingHorizontal: 40, paddingVertical: 15, borderRadius: 14 },
  readyBtnText: { color: '#0a0a1a', fontSize: 16, fontWeight: 'bold', letterSpacing: 1.5 },
  goBackText: { color: '#555', fontSize: 14 },
});
