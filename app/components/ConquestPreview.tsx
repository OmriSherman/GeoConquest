import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  AppState,
  Easing,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { useIsFocused } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { getLocale, t } from '../lib/i18n';
import { starterCopy } from '../lib/starterCopy';
import {firstExperience} from '../lib/locales/firstExperience';
import {getOfflineFullCountries} from '../lib/countryData';
import {salePrice, saleFor, useEvents} from '../lib/events';
import { Country, cca2ToFlagEmoji, getCountryPrice } from '../types';
import { track } from '../lib/retention';
import { playSuccess, playGoldGain, playChestBurst, playChestRumble } from '../lib/audio';
import ConquestMap, { CAPTURE_MS } from './ConquestMap';
import TopFallConfetti from './TopFallConfetti';

const StableMap = React.memo(ConquestMap);
const words = {
  en: [
    'Conquered!',
    '{country} is yours.',
    'Earn gold with correct answers.',
    'Play more quizzes to buy your next country.',
    '10+ quiz modes. Weekly leaderboards.',
    'A free chest waits tomorrow.',
    'I already have an account',
  ],
  es: [
    '¡Conquistado!',
    '{country} te pertenece.',
    'Gana oro con cada acierto.',
    'Juega más para comprar tu próximo país.',
    'Más de 10 modos. Clasificaciones semanales.',
    'Mañana te espera un cofre gratis.',
    'Ya tengo una cuenta',
  ],
  fr: [
    'Conquête !',
    '{country} fait partie de ton empire.',
    'Chaque bonne réponse rapporte de l’or.',
    'Fais plus de quiz pour acheter ton prochain pays.',
    'Plus de 10 modes. Classements hebdomadaires.',
    'Un coffre gratuit t’attend demain.',
    'J’ai déjà un compte',
  ],
  hi: [
    'विजय!',
    '{country} अब आपका है।',
    'सही जवाब देकर सोना जीतें।',
    'अगला देश खरीदने के लिए और क्विज़ खेलें।',
    '10+ क्विज़ मोड। साप्ताहिक रैंकिंग।',
    'कल मुफ़्त चेस्ट आपका इंतज़ार कर रहा है।',
    'मेरा खाता पहले से है',
  ],
  'zh-Hans': [
    '征服成功！',
    '{country}属于你了。',
    '答对问题，赢取金币。',
    '多玩几轮测验，攒够金币购买下一个国家。',
    '10 多种答题模式，每周排行榜。',
    '明天有免费宝箱等你。',
    '我已有账号',
  ],
  he: [
    'נכבשה!',
    '{country} בידיים שלכם.',
    'ענו נכון וצברו זהב.',
    'שחקו בעוד חידונים כדי לקנות את המדינה הבאה.',
    'יותר מ־10 סוגי חידונים. דירוגים שבועיים.',
    'מחר מחכה לכם תיבה בחינם.',
    'כבר יש לי חשבון',
  ],
  ar: [
    'تم الفتح!',
    '{country} أصبحت لك.',
    'أجب بشكل صحيح لتربح الذهب.',
    'العب المزيد من الاختبارات لشراء دولتك التالية.',
    'أكثر من 10 أنماط. ترتيب أسبوعي.',
    'صندوق مجاني ينتظرك غدًا.',
    'لديّ حساب بالفعل',
  ],
};
const coin = require('../../assets/avatars/gold_coin.png');
const chest = require('../../assets/avatars/legendary_closed.png');
const opened = require('../../assets/avatars/legendary_open.png');
const cards = [
  ['flag', require('../../assets/avatars/flags.png'), '#74c7ff'],
  ['shape', require('../../assets/avatars/shape.png'), '#6ce4ac'],
  ['capitals', require('../../assets/avatars/building.png'), '#ffc859'],
  ['millionaire', require('../../assets/avatars/gold_bag.png'), '#ff9761'],
  ['gauntlet', require('../../assets/avatars/galaxy.png'), '#bc9bff'],
] as const;
function tween(v: Animated.Value, inputRange: number[], outputRange: number[]) {
  return v.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
}
function Fan({ v, width }: { v: Animated.Value; width: number }) {
  return (
    <>
      <Animated.Image
        source={require('../../assets/avatars/crown.png')}
        style={{
          width: 135,
          height: 135,
          top: 0,
          position: 'absolute',
          transform: [{ scale: tween(v, [0, 0.22, 1], [0.4, 1, 1.06]) }],
        }}
        resizeMode="contain"
      />
      {cards.map(([mode, icon, color], i) => {
        const a = 0.05 + i * 0.065;
        const dx = (i - 2) * width * 0.169;
        return (
          <Animated.View
            key={mode}
            style={[
              s.card,
              {
                width: width * 0.235,
                borderColor: color,
                opacity: tween(v, [a, a + 0.09], [0, 1]),
                transform: [
                  { translateX: tween(v, [a, a + 0.2, a + 0.28], [0, dx * 1.06, dx]) },
                  { translateY: tween(v, [a, a + 0.25], [85, 22 + Math.abs(i - 2) * 13]) },
                  {
                    rotate: v.interpolate({
                      inputRange: [a, a + 0.24],
                      outputRange: ['0deg', (i - 2) * 10 + 'deg'],
                      extrapolate: 'clamp',
                    }),
                  },
                ],
              },
            ]}
          >
            <Image source={icon} style={{ width: '70%', height: 62 }} resizeMode="contain" />
            <Text numberOfLines={2} adjustsFontSizeToFit style={[s.cardLabel, { color }]}>
              {t('quiz.' + mode)}
            </Text>
          </Animated.View>
        );
      })}
    </>
  );
}
function Offer({country,v}: {country: Country; v: Animated.Value}) {
  const events = useEvents();
  const locale = getLocale();
  const next = React.useMemo(() => {
    const neighbor: Record<string,string> = {EG:'LY', PL:'DE', JP:'KR', ES:'PT', TR:'BG'};
    return getOfflineFullCountries().find(c => c.cca2 === neighbor[country.cca2])!;
  }, [country.cca2,locale]);
  const price = salePrice(getCountryPrice(next.area), saleFor(events, 'country:' + next.cca2));
  const formatted = price.toLocaleString(locale);
  return (
      <Animated.View style={[s.price, {opacity:tween(v,[.32,.45],[0,1]), transform:[{translateY:tween(v,[.32,.45],[14,0])}]}]}>
        <View style={{flexDirection:'row',alignItems:'center',gap:6}}>
          <Text style={s.priceName} numberOfLines={1} adjustsFontSizeToFit>{cca2ToFlagEmoji(next.cca2)} {next.name}</Text>
          <Image source={coin} style={s.coin}/>
          <Text style={s.number}>{formatted}</Text>
        </View>
        <Text style={s.shortfall}>{firstExperience[locale].shortfall}</Text>
      </Animated.View>
  );
}

const Coins = React.memo(function Coins({
  v,
  width,
  country,
  height,
}: {
  v: Animated.Value;
  width: number;
  height: number;
  country: Country;
}) {
  const x = width * 0.3;
  return (
    <>
      <Animated.View
        style={[
          s.pill,
          {
            bottom: 12,
            borderColor: '#59efbb',
            transform: [{ scale: tween(v, [0, 0.12, 0.2], [0.6, 1.1, 1]) }],
          },
        ]}
      >
        <Text style={{ color: '#59efbb', fontWeight: '900', fontSize: 17 }}>
          ✓ {cca2ToFlagEmoji(country.cca2)} {country.name} +10
        </Text>
      </Animated.View>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = 0.14 + i * 0.07;
        return (
          <Animated.Image
            key={i}
            source={coin}
            style={[
              s.coin,
              {
                position: 'absolute',
                opacity: tween(v, [a, a + 0.03, a + 0.32, a + 0.34], [0, 1, 1, 0]),
                transform: [
                  { translateX: tween(v, [a, a + 0.16, a + 0.34], [0, -40 + i * 12, x - 18]) },
                  { translateY: tween(v, [a, a + 0.18, a + 0.34], [height / 2 - 34, -48, 32 - height / 2]) },
                  { scale: tween(v, [a, a + 0.16, a + 0.34], [0.5, 1.35, 0.7]) },
                ],
              },
            ]}
          />
        );
      })}
    </>
  );
});
function ChestLight({ reward, burst, width }: {
  reward: Animated.Value; burst: boolean; width: number;
}) {
  const sparks = React.useMemo(() => new Animated.Value(burst ? 0 : 1), [burst]);
  useEffect(() => {
    if (!burst) return;
    Animated.timing(sparks, {
      toValue: 1, duration: 1450, easing: Easing.linear, useNativeDriver: true,
    }).start();
    return () => sparks.stopAnimation();
  }, [sparks, burst]);

  const size = Math.min(width * 1.45, 560);
  return <View pointerEvents="none" style={[StyleSheet.absoluteFillObject, s.stage]}>
    <Animated.View style={{
      opacity: tween(reward, [0, .22, 1], [.35, 1, .72]),
      transform: [{ scale: tween(reward, [0, .32, 1], [.45, 1.18, 1]) }],
    }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="chestLight" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#fff9bc"/>
            <Stop offset=".22" stopColor="#ffcf40" stopOpacity={.88}/>
            <Stop offset=".55" stopColor="#ff9f14" stopOpacity={.32}/>
            <Stop offset="1" stopColor="#ff8800" stopOpacity={0}/>
          </RadialGradient>
        </Defs>
        <Circle cx={50} cy={50} r={50} fill="url(#chestLight)"/>
      </Svg>
    </Animated.View>
    {burst && Array.from({length: 42}, (_, i) => {
      const angle = (i * 2.4) % (2 * Math.PI);
      const radius = (.32 + (i % 7) * .045) * width;
      const start = (i % 6) * .035;
      const end = .68 + (i % 5) * .075;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius - 90;
      const color = ['#fff9c0', '#FFD700', '#ffb132'][i % 3];
      return <Animated.View key={i} style={{
        position: 'absolute', opacity: tween(sparks,[start,start+.07,end-.23,end],[0,1,1,0]),
        transform: [
          {translateX:tween(sparks,[start,start+.3,end],[0,x*.82,x])},
          {translateY:tween(sparks,[start,start+.3,end],[0,y*.82-38,y+48])},
          {scale:tween(sparks,[start,start+.12,end],[.2,1.2,.25])},
        ],
      }}>
        {i % 4 === 0 ? <Text style={{color,fontSize:19}}>✦</Text> :
          <View style={{backgroundColor:color,width:5,height:5,borderRadius:3}}/>}
      </Animated.View>;
    })}
  </View>;
}

function Tomorrow({ v }: { v: Animated.Value }) {
  return (
    <>
      <Animated.Image
        source={chest}
        resizeMode="contain"
        style={{
          width: 185,
          height: 175,
          transform: [
            {
              rotate: v.interpolate({
                inputRange: [0, 0.1, 0.16, 0.22, 0.28, 0.34, 0.4, 0.46, 0.52, 0.58, 1],
                outputRange: [
                  '0deg',
                  '0deg',
                  '-6deg',
                  '6deg',
                  '-8deg',
                  '8deg',
                  '-6deg',
                  '6deg',
                  '-4deg',
                  '0deg',
                  '0deg',
                ],
              }),
            },
            { scale: tween(v, [0, 0.5, 0.6, 1], [0.92, 1, 1.12, 1]) },
          ],
        }}
      />
    </>
  );
}

export default function ConquestPreview({
  country,
  reduced,
  finished,
  onFinish,
  onSignup,
  onLogin,
}: {
  country: Country;
  reduced: boolean;
  finished: boolean;
  onFinish: () => void;
  onSignup: () => void;
  onLogin: () => void;
}) {
  const [index, setIndex] = useState(0);
  const step = finished ? 5 : index;
  const focused = useIsFocused();
  const [active, setActive] = useState(AppState.currentState !== 'background');
  const [celebrate, setCelebrate] = useState(false);
  const [count, setCount] = useState(0);
  const { width, height } = useWindowDimensions();
  const compact = height < 700;
  const stageHeight = height < 630 ? 230 : 285;
  const reveal = finished && index === 4 && !reduced;
  const reward = React.useMemo(() => new Animated.Value(reveal ? 0 : 1), [reveal]);
  useEffect(() => {
    if (!reveal) return;
    void playChestBurst(true);
    Animated.timing(reward, { toValue: 1, duration: 680, easing: Easing.linear, useNativeDriver: true }).start();
    return () => reward.stopAnimation();
  }, [reward, reveal]);
  const w = Math.min(460, width - 36);
  const v = React.useMemo(() => new Animated.Value(reduced ? 1 : 0), [step, reduced]);
  const locale = getLocale();
  const copy = words[locale];
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!finished || reduced || !focused || !active) return;
    const loop = Animated.loop(Animated.sequence([1,0].map(toValue =>
      Animated.timing(pulse,{toValue,duration:1100,useNativeDriver:true,isInteraction:false}))));
    loop.start();
    return () => {loop.stop();pulse.setValue(0);};
  }, [finished, reduced, focused, active, pulse]);
  const finish = useRef(onFinish);
  finish.current = onFinish;
  const advance = () => (step === 4 ? finish.current() : setIndex(step + 1));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActive(s === 'active'));
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (finished) track('auth_prompt');
    else if (step === 0) track('onboarding_step', { step: 'conquest_preview' });
  }, [step, finished]);
  useEffect(() => {
    if (!active || !focused || finished) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));
    if (step === 0)
      later(
        () => {
          setCelebrate(true);
          void playSuccess();
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
        },
        reduced ? 0 : CAPTURE_MS,
      );
    if (step === 1) {
      later(
        () => {
          void playGoldGain();
        },
        reduced ? 0 : 1400,
      );
      for (let i = 1; i <= 5; i++) later(() => setCount(i * 2), reduced ? 0 : 1230 + i * 210);
    }
    if (step === 4)
      later(() => {
        void playChestRumble();
      }, 300);
    if (!reduced) {
      v.setValue(0);
      Animated.timing(v, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start();
    }
    later(advance, 3000);
    return () => {
      timers.forEach(clearTimeout);
      v.stopAnimation();
    };
  }, [step, focused, active, finished, v, reduced]);
  const stage = (
    <View style={[s.stage, { width: w, height: stageHeight }]}>
      {step < 3 && (
        <View style={{ width: '100%' }}>
          <StableMap country={country} scene={step} reduce={reduced} height={stageHeight} />
        </View>
      )}
      {step === 0 && (
        <Animated.View
          style={[
            s.stamp,
            {
              opacity: tween(v, [0.34, 0.38], [0, 1]),
              transform: [{ rotate: '-9deg' }, { scale: tween(v, [0.34, 0.4, 0.46], [2, 0.88, 1]) }],
            },
          ]}
        >
          <Text style={s.stampText}>{copy[0]}</Text>
        </Animated.View>
      )}
      {(step === 1 || step === 2) && (
      <View style={[s.pill, { transform: [{ translateX: w * .3 }], top: 10 }]}>
        <Image source={coin} style={s.coin} />
        <Text style={s.number}>{step === 2 || reduced ? 10 : count}</Text>
      </View>
      )}
      {step === 1 && <Coins height={stageHeight} v={v} width={w} country={country} />}
      {step === 2 && <Offer country={country} v={v} />}
      {step === 3 && <Fan v={v} width={w} />}
      {step === 4 && <Tomorrow v={v} />}

    </View>
  );
  const headline = (
    <Text accessibilityLiveRegion="polite" style={[s.title, { fontSize: height < 660 ? 23 : 28 }]}>
      {(finished ? firstExperience[locale].invite : copy[step + 1]).replace('{country}', country.name)}
    </Text>
  );
  return (
    <SafeAreaView style={s.page}>
      {finished ? (
        <View style={[s.content, {gap: compact ? 8 : 14}]}>
          <ChestLight reward={reward} burst={reveal} width={w}/>
          <Animated.View style={[s.invite, {width:w, opacity:tween(reward,[.08,.45],[0,1]), transform:[
            {translateY:tween(reward,[0,.7,1],[130,-5,0])},
            {scale:Animated.multiply(tween(reward,[0,.72,1],[.45,1.03,1]),tween(pulse,[0,1],[1,1.025]))},
          ]}]}>
          {headline}
          <TouchableOpacity accessibilityRole="button" style={s.primary} onPress={onSignup}>
            <Text style={s.label}>{t('signup.signUp')}</Text>
          </TouchableOpacity>
          </Animated.View>
          <Animated.Image source={opened} resizeMode="contain" style={{
            width:compact?175:220,height:compact?150:190,
            transform:[{translateY:tween(reward,[0,.7,1],[compact?-90:-110,4,0])},
              {scale:tween(reward,[0,.2,.65,1],[1.05,1.26,.96,1])}],
          }}/>
          <TouchableOpacity accessibilityRole="button" style={s.link} onPress={onLogin}>
            <Text style={s.linkText}>{copy[6]}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={copy[step + 1].replace('{country}', country.name)}
            accessibilityHint={t('onboarding.next')}
            activeOpacity={1}
            style={s.content}
            onPress={advance}
          >
            <View style={s.steps}>
              {[0, 1, 2, 3, 4].map((i) => (
                <View key={i} style={s.rail}>
                  {i <= step && (
                    <Animated.View
                      style={[
                        s.gold,
                        { transform: [{ translateX: i < step ? 0 : tween(v, [0, 1], [-w / 5, 0]) }] },
                      ]}
                    />
                  )}
                </View>
              ))}
            </View>
            {stage}
            {headline}
            <Text style={s.hint}>{t('quizCommon.tapToContinue')}</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" style={s.skip} onPress={onFinish}>
            <Text style={s.linkText}>{starterCopy().skip}</Text>
          </TouchableOpacity>
          {step === 0 && celebrate && !reduced && <TopFallConfetti />}
        </>
      )}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#0a0a1a' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, gap: 20 },
  steps: {
    position: 'absolute',
    top: 16,
    height: 5,
    width: '100%',
    maxWidth: 460,
    flexDirection: 'row',
    gap: 5,
  },
  rail: { flex: 1, height: 5, maxHeight: 5, borderRadius: 4, overflow: 'hidden', backgroundColor: '#30324a' },
  gold: { ...StyleSheet.absoluteFillObject, backgroundColor: '#ffda60' },
  stage: { alignItems: 'center', justifyContent: 'center' },
  title: { textAlign: 'center', fontWeight: '900', color: '#fff', maxWidth: 460 },
  stamp: {
    position: 'absolute',
    bottom: 28,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: '#78ffca',
    backgroundColor: '#0a302bee',
    padding: 8,
  },
  stampText: {
    color: '#78ffca',
    textTransform: 'uppercase',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 1.6,
  },
  price: {position:'absolute',bottom:8,maxWidth:'96%',paddingHorizontal:16,paddingVertical:7,alignItems:'center',gap:2,backgroundColor:'#14192f',borderColor:'#ffcd65',borderWidth:1.5,borderRadius:16},
  priceName:{flexShrink:1,color:'white',fontWeight:'800',fontSize:17},
  shortfall:{color:'#ffaaa2',fontSize:14,fontWeight:'700',textAlign:'center'},
  pill: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#14192f',
    borderRadius: 24,
    borderColor: '#ffd75d',
    borderWidth: 2,
    paddingHorizontal: 14,
    height: 44,
  },
  coin: { width: 25, height: 25 },
  number: { color: '#ffdb62', fontSize: 19, fontWeight: '900' },
  card: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#202540',
    borderWidth: 2,
    borderRadius: 12,
    height: 122,
    gap: 5,
  },
  cardLabel: { fontSize: 12, textAlign: 'center', fontWeight: '800', paddingHorizontal: 3 },
  invite: { alignItems:'center', gap:12, padding:14, borderRadius:20, borderWidth:2, borderColor:'#FFD700', backgroundColor:'#201b36' },
  hint: { color: '#a3a9cb', fontSize: 15 },
  primary: { backgroundColor: '#FFD700', padding: 17, borderRadius: 16, width: '100%', maxWidth: 460 },
  label: { textAlign: 'center', fontSize: 18, fontWeight: '900', color: '#171327' },
  link: { padding: 14 },
  linkText: { fontSize: 16, fontWeight: '700', color: '#a9d4ff' },
  skip: { position: 'absolute', right: 14, bottom: 32, padding: 16 },
});
