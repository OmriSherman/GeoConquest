const React = require(require.resolve('react', { paths: [require.resolve('react-test-renderer')] })),
  { act, create } = require('react-test-renderer'),
  fs = require('fs'),
  path = require('path'),
  assert = require('assert/strict');
const ts = require(path.resolve('node_modules/typescript'));
global.IS_REACT_ACT_ENVIRONMENT = true;
const data = new Map(),
  events = [],
  nav = [];
const storage = {
  multiSet: async (a) => a.forEach(([k, v]) => data.set(k, v)),
  removeItem: async (k) => data.delete(k),
  getItem: async (k) => data.get(k),
  setItem: async (k, v) => data.set(k, v),
};
let locale = 'en';
const mock = {
  react: React,
  '../lib/events':{useEvents:()=>[],saleFor:()=>undefined,salePrice:n=>n},
  'react-native-svg':{__esModule:true,default:'Svg',Circle:'Circle',Defs:'Defs',RadialGradient:'Gradient',Stop:'Stop'},
  'expo-haptics':{notificationAsync:async()=>{},NotificationFeedbackType:{}},
  '../components/ConquestMap': {__esModule:true,default:'Conquest',CAPTURE_MS:1},
  '../components/CountryShapeView':'Shape',
  '../components/AnswerButton':'Button',
  '../components/TopFallConfetti':'Burst',
  '../components/EarningsStrip':'Strip',
  '../lib/audio':{playXpGain:()=>{},playGoldGain:()=>{},playDingStreak:()=>{},playSuccess:()=>{}},
  'react-native': {
    StyleSheet: { create: (o) => o },
    Text: 'Text',
    useWindowDimensions:()=>({width:360,height:720}),
    Image:Object.assign(()=>null,{prefetch:async()=>true}),
    AccessibilityInfo:{isReduceMotionEnabled:async()=>false,addEventListener:()=>({remove(){}})},
    Animated:{loop:()=>({start(){},stop(){}}),sequence:()=>({}),multiply:()=>1,View:'Animated',Value:class {stopAnimation(){} setValue(){} interpolate(){return 1}},spring:()=>({start(){}}),timing:()=>({start(){}})},
    TouchableOpacity: 'Button',
    View: 'View',
    ScrollView: 'ScrollView',
    Platform: { OS: 'android' },
  },
  'react-native-safe-area-context': { SafeAreaView: 'Safe' },
  '@react-native-async-storage/async-storage': storage,
  'expo-constants': {},
  'expo-crypto': require('crypto'),
  './supabase': {
    supabase: {
      from: () => ({
        insert: (row) => {
          events.push(row);
          return { error: null };
        },
      }),
    },
  },
  './i18n': { getLocale: () => locale, useLocale: () => locale, t: (k) => k },
  '../components/WorldMapView': 'Map',
  '../types': { getCountryPrice:area=>Math.ceil(area*.01), cca2ToFlagEmoji: (s) => s },
};
function load(f) {
  const file = path.resolve('app', f),
    out = {};
  const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {
      jsx: ts.JsxEmit.React,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2021,
      esModuleInterop: true,
    },
  }).outputText;
  new Function('exports', 'require', js)(out, (k) => mock[k] || require(path.resolve(path.dirname(file), k)));
  return out;
}
mock['./countryExclusions'] = load('lib/countryExclusions.ts');
mock['./shuffle'] = mock['../lib/shuffle'] = load('lib/shuffle.ts');
mock['../lib/countryData'] = load('lib/countryData.ts');
mock['../lib/i18n'] = mock['./i18n'];
mock['../lib/locales/firstExperience']=load('lib/locales/firstExperience.ts');
mock['../lib/starterCopy'] = load('lib/starterCopy.ts');
const lib = (mock['../lib/retention'] = load('lib/retention.ts'));
mock['@react-navigation/native']={useIsFocused:()=>true};
mock['react-native'].AppState={currentState:'active',addEventListener:()=>({remove(){}})};
mock['react-native'].Easing={linear:x=>x};
Object.assign(mock['react-native'].Animated,{Image:'AnimatedImage',timing:()=>({start(){},stop(){}})});
mock['./ConquestMap']=mock['../components/ConquestMap'];
mock['./TopFallConfetti']='Burst';
Object.assign(mock['../lib/audio'],{playChestRumble(){},playChestBurst(){}});
Object.assign(mock['expo-haptics'],{impactAsync:async()=>{},ImpactFeedbackStyle:{Heavy:'heavy'}});
for(const name of ['flags','shape','building','gold_bag','galaxy','crown','globe','legendary_closed','legendary_open','silver_closed','silver_open','trophy','castle','gold_coin']) mock['../../assets/avatars/'+name+'.png']=name;
mock['../components/ConquestPreview']=load('components/ConquestPreview.tsx');
const Screen = load('screens/StarterScreen.tsx').default;
(async () => {
  let root;
  const mount = (replay) =>
    act(async () => {
      root = create(React.createElement(Screen, { replay, navigation: { navigate: (n) => nav.push(n) } }));
    });
  const click = async (i = -1) =>
    act(async () => {
      root.root.findAllByType('Button').at(i).props.onPress();
    });
  const run = () => JSON.parse(data.get(lib.INTRO));
  lib.track('app_open', { signed_in: false });
  await mount();
  for (let round of [5]) {
    for (let i = 0; i < round; i++) {
      const q = run().questions[i];
      assert.equal(new Set(q.options.map((c) => c.cca2)).size, 4);
      await click(1 + q.correctIndex);
      if (i === 2) {
        await act(() => root.unmount());
        await mount();
        assert.equal(run().picked, q.correctIndex);
      }
      await click();
    }
    if (round === 5) {
      assert.equal(run().score, 5);
      assert.equal(root.root.findByType('Conquest').props.scene,0);
      assert.equal(root.root.findByType('Conquest').props.country.cca2,'EG');
      assert.equal(run().claimed,true);
    }
  }
  assert.equal(run().scene,'preview');
  await click(0);
  assert.ok(!JSON.stringify(root.toJSON()).includes('Libya'));
  assert.ok(JSON.stringify(root.toJSON()).includes('+10'));
  await click(0);
  const offer = JSON.stringify(root.toJSON());
  assert.ok(!offer.includes('+10'));
  assert.ok(offer.includes('Libya') && offer.includes('17,596') && offer.includes('Not enough gold'));
  for(let i=1;i<4;i++) await click(0);
  assert.equal(run().scene,'save');
  assert.ok(JSON.stringify(root.toJSON()).includes('Egypt'));
  assert.equal(run().second,undefined);
  await act(() => root.unmount());
  await mount();
  await click(0);
  assert.deepEqual(nav, ['SignUp']);
  await lib.bindStarter('u');
  assert.deepEqual(JSON.parse(data.get(lib.starterKey('u'))), { score: 5, second: 0 });
  assert.deepEqual(
    events.map((e) => e.event),
    [
      'first_open',
      'app_open',
      'quiz_start',
      'first_answer',
      'quiz_finish',
      'country_conquered',
      'onboarding_step',
      'auth_prompt',
      'auth_prompt',
    ],
  );
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(lib.starterCountry), ['PL', 'PL', 'JP', 'ES', 'TR', 'EG']);
  global.__DEV__ = true;
  const saved = JSON.stringify([...data]);
  const uploads = events.length;
  for (const score of [0, 1, 2, 3, 4, 5, 0]) {
    await act(() => root.unmount());
    await mount({start:'country',score});
    assert.equal(root.root.findByType('Conquest').props.country.cca2,lib.starterCountry(score));
    const id=root.root.findByType('Conquest').props.country.ccn3;
    assert.ok(require('../../app/assets/map/conquest.json').countries[id].d);
    await click(1);
    assert.equal(root.root.findAllByType('Button').length,2);
  }
  await act(() => root.unmount());
  await mount({start:'save',score:2});
  await click(1);
  assert.equal(nav.at(-1),'Login');
  assert.equal(JSON.stringify([...data]), saved);
  assert.equal(events.length,uploads);
  assert.equal(lib.replayEvents.filter(e=>e.includes('conquest_preview')).length,7);
  await act(() => root.unmount());
  await mount({start:'preview', score:2});
  for (const caption of ['Japan is yours.', 'Earn gold with correct answers.', 'Play more quizzes', '10+ quiz modes.', 'A free chest waits tomorrow.', 'Keep Japan and claim more rewards.']) {
    assert.ok(JSON.stringify(root.toJSON()).includes(caption),caption);
    if(caption.startsWith('A free chest')) assert.ok(JSON.stringify(root.toJSON()).includes('legendary_closed'));
    if(caption.startsWith('Keep Japan')) {
      assert.ok(JSON.stringify(root.toJSON()).includes('legendary_open'));
      assert.equal(root.root.findAllByType('Conquest').length,0);
    }
    await act(async()=>{await new Promise(resolve=>setTimeout(resolve,3050))});
  }
  assert.equal(root.root.findAllByType('Button').length,2);
  assert.equal(JSON.stringify([...data]),saved);
  assert.equal(events.length,uploads);
  mock['@react-navigation/native']={useFocusEffect:fn=>React.useEffect(fn,[fn])};
  mock['./TopFallConfetti']='Burst';
  Object.assign(mock['../lib/audio'],{playChestBurst(){},playChestRumble(){}});
  Object.assign(mock['expo-haptics'],{impactAsync:async()=>{},ImpactFeedbackStyle:{}});
  Object.assign(mock['react-native'].Animated,{Image:'Image',sequence:()=>({start:done=>done()})});
  mock['../context/AuthContext']={useAuth:()=>({user:null})};
  mock['../context/GameContext']={useGame:()=>({})};
  mock['../lib/supabase']={supabase:{rpc:()=>assert.fail('Unexpected RPC')}};
  mock['../lib/welcomeReminder']={};
  mock['../lib/dailyChest']={CHEST_TIERS:[{},{},{open:1,closed:2}]};
  mock['../context/AuthContext']={useAuth:()=>({user:{id:'tour-test'}})};
  mock['../lib/welcomeReminder']={listenWelcome:()=>()=>{}};
  for(const mood of ['happy','win','urgent']) mock['../../assets/mascots/captain_compass_'+mood+'.png']=mood;
  let restartTour, tourFocus;
  mock['../lib/tourControl']={setTourFocus:v=>{tourFocus=v},listenTourStart:fn=>{restartTour=fn;return ()=>{}}};
  mock['./DailyRewardModal']=({tourFooter})=>React.createElement('ChestTour',{},tourFooter);
  mock['../lib/audio'].playTick=()=>{};
  const Tour=load('components/StarterTour.tsx').default;
  for (locale of ['en','es','fr','hi','zh-Hans','he','ar']) {
    const localized = mock['../lib/locales/firstExperience'].firstExperience[locale];
    const egypt = mock['../lib/countryData'].getOfflineFullCountries().find(c=>c.cca2==='EG');
    await act(()=>root.unmount());
    await mount({start:'preview',score:5});
    await click(0);
    await click(0);
    assert.ok(JSON.stringify(root.toJSON()).includes(localized.shortfall));
    await click(1);
    assert.ok(JSON.stringify(root.toJSON()).includes(localized.invite.replace('{country}',egypt.name)));
    data.set(lib.tourKey('tour-test'),'0');
    const visited=[];
    await act(()=>root.unmount());
    await act(async()=>{root=create(React.createElement(Tour,{bottom:60,navigate:(name,params)=>visited.push([name,params])}))});
    for(let step=0;step<12;step++) {
      assert.equal(root.root.findAllByType('ChestTour').length,step===5?1:0);
      assert.equal(tourFocus,step===10?'qualification':'general');
      if(step===0) assert.ok(!JSON.stringify(root.toJSON()).includes("I'm Captain Compass"));
      assert.ok(JSON.stringify(root.toJSON()).includes(localized.slides[step][0]));
      if(locale==='en' && step===4) assert.ok(JSON.stringify(root.toJSON()).includes('two chests per day'));
      if(locale==='en' && step===8) assert.ok(JSON.stringify(root.toJSON()).includes('exclusive to Conqueror'));

      assert.equal(root.root.findAllByType('Button').length,step===0?2:step===11?1:3);
      await click();
    }
    assert.deepEqual(visited.map(x=>x[0]),['Passport','Passport','Passport','Passport','Quizzes','Quizzes','Quizzes','Shop','Shop','Leaderboard','Leaderboard','Passport','Quizzes']);
    assert.deepEqual(visited[0][1],{tab:'main'});
    assert.deepEqual(visited[2][1],{tab:'quests'});
    assert.deepEqual(visited[3][1],{tab:'collection'});
    assert.deepEqual(visited[4][1],{screen:'QuizMenu',params:{tourSection:'missions'}});
    assert.deepEqual(visited[6][1],{screen:'QuizMenu',params:{tourSection:'locks'}});
    assert.deepEqual(visited[7][1],{initialTab:'countries'});
    assert.deepEqual(visited.at(-1),['Quizzes',{screen:'FlagQuiz',params:{mode:'standard'}}]);
    assert.equal(data.has(lib.tourKey('tour-test')),false);
    assert.equal(root.toJSON(),null);
    assert.equal(tourFocus,null);
  }
  locale='en';
  data.set(lib.tourKey('tour-test'),'4');
  const resumed=[];
  await act(()=>root.unmount());
  await act(async()=>{root=create(React.createElement(Tour,{bottom:60,navigate:(name,params)=>resumed.push([name,params])}))});
  assert.equal(resumed[0][1].params.tourSection,'missions');
  await click(1); // Back to Collection.
  assert.deepEqual(resumed.at(-1),['Passport',{tab:'collection'}]);
  await click(0); // Request skip.
  assert.ok(JSON.stringify(root.toJSON()).includes('Sure?'));
  await click(1); // Keep going.
  assert.equal(data.get(lib.tourKey('tour-test')),'3');
  await click(0);
  await click(0); // Confirm skip.
  assert.equal(root.toJSON(),null);
  assert.equal(data.has(lib.tourKey('tour-test')),false);
  await act(async()=>restartTour());
  assert.ok(JSON.stringify(root.toJSON()).includes('Your conquest begins.'));
  await click(0);
  await click(0);
  assert.equal(root.toJSON(),null);
  mock['../context/AuthContext']={useAuth:()=>({user:null})};
  const Chest=load('components/WelcomeChest.tsx').default;
  for(const day of [1,2,2,3,4,5,6,7]){
    await act(()=>root.unmount());
    await act(async()=>{root=create(React.createElement(Chest,{preview:{day,streak:day,claimed:false}}))});
    await click();
    if(day>1) await act(async()=>{await new Promise(resolve=>setTimeout(resolve,1000))});
    if(day>1) assert.ok(JSON.stringify(root.toJSON()).includes('+'+[0,0,500,100,150,200,250,500][day]));
  }
  assert.equal(JSON.stringify([...data]), saved);
  assert.equal(events.length, uploads);
  const {challengeVisible}=load('lib/experiencePreview.ts');
  assert.equal(challengeVisible(9,false,10),false);
  assert.equal(challengeVisible(10,false,10),true);
  assert.equal(challengeVisible(1,true,10),true);
  console.log('Guest flow, reward previews, challenge gate, event order and replay isolation passed');
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
