import {beginFreshSignupTest} from '../lib/freshSignupTest';
import React, {useMemo, useState} from 'react';
import {Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {createStackNavigator, StackScreenProps} from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthStackParamList, RootStackParamList} from '../types';
import {ReplayAccount, useAuth} from '../context/AuthContext';
import {replayEvents, starterCountry, tourKey, track} from '../lib/retention';
import {previewExperience, useExperiencePreview, challengeVisible} from '../lib/experiencePreview';
import {cfg} from '../lib/gameConfig';
import {DailyQuestsState} from '../lib/dailyQuests';
import StarterScreen, {Replay} from './StarterScreen';
import OnboardingScreen from './OnboardingScreen';
import LoginScreen from './LoginScreen';
import SignUpScreen from './SignUpScreen';
import WelcomeChest from '../components/WelcomeChest';
import DailyQuestsCard from '../components/DailyQuestsCard';
import DailyRewardModal from '../components/DailyRewardModal';
import {supabase} from '../lib/supabase';
import StreakFx from '../components/StreakFx';
import HeatStreakBadge from '../components/HeatStreakBadge';
import {playDingStreak} from '../lib/audio';
import {testWelcome} from '../lib/welcomeReminder';

const Stack = createStackNavigator<AuthStackParamList>();
type Page = 'menu'|'account'|'profile'|'rewards'|'missions'|'events'|'streak';
const labels:Record<Page,string>={menu:'First-time experience',account:'Guest replay',profile:'Create profile',rewards:'Welcome week',missions:'Daily missions',events:'Local event log',streak:'Answer streak'};
function Button({title,run,active=false}:{title:string;run:()=>void;active?:boolean}){
 return <TouchableOpacity accessibilityRole="button" style={[s.button,active && s.active]} onPress={run}>
   <Text style={s.buttonText}>{title}</Text>
 </TouchableOpacity>;
}
function Missions(){
 const [mode,setMode]=useState(1);
 const [request,setRequest]=useState(0);
 const [claimed,setClaimed]=useState(false);
 const [reset,setReset]=useState(0);
 const preview=useMemo<DailyQuestsState>(()=>({
   server_date:'demo',resets_in:3600,band:1,chest_bonus_pct:0,
   quests:([1,2,3] as const).map(slot=>({
    slot,tier:slot===1?'easy':slot===2?'medium':'hard',metric:'correct',code:'preview'+slot,
    target:10*slot,progress:mode===0?4:30,claimed:slot===2 && (claimed || mode===2),
    reward_gold:slot===1?100:slot===2?0:200,reward_maps:slot===1?2:0,reward_xp:0,
    pct:null,mode:null,min_pct:null,min_q:null,arg:null,
   })),
 }),[mode,claimed]);
 return <>
   <Text style={s.note}>Tap a state again to reset every mission. Open the Medium chest or claim the Hard payout.</Text>
   <View style={s.row}>{['In progress','Ready','Chest opened'].map((title,i)=><Button key={title} title={title} active={mode===i} run={()=>{setMode(i);setRequest(0);setClaimed(false);setReset(n=>n+1)}}/>)}</View>
   <DailyQuestsCard key={reset} preview={preview} onOpenChest={()=>setRequest(n=>n+1)} onOpenConquerorChest={()=>{}}/>
   <DailyRewardModal key={'chest'+reset} openRequest={request} demoAvailable={mode===1} onClaimed={()=>setClaimed(true)}/>
 </>;
}

// Replays the streak effect without playing a quiz (also handy for recording promo clips).
function StreakDemo(){
 const [combo,setCombo]=useState(0);
 const [auto,setAuto]=useState(false);
 const go=(n:number)=>{setCombo(n); if(n) setTimeout(()=>void playDingStreak(n),0);};
 React.useEffect(()=>{
   if(!auto) return;
   if(combo>=30){setAuto(false);return;}
   const id=setTimeout(()=>go(combo+1),1200);
   return ()=>clearTimeout(id);
 },[auto,combo]);
 return <View style={{flex:1}}>
   <View style={{alignItems:'flex-end',paddingRight:40,height:40}}><HeatStreakBadge combo={combo}/></View>
   <View style={[s.body,{flex:1,justifyContent:'flex-end'}]}>
     <Text style={s.title}>{combo+' in a row'}</Text>
     <View style={s.row}><Button title="Correct" run={()=>go(combo+1)}/><Button title="Wrong" run={()=>{setAuto(false);go(0);}}/><Button title="Auto 1 to 30" active={auto} run={()=>{go(0);setAuto(true);}}/></View>
     <View style={s.row}>{[3,6,9,12,15,18,21,24,27,30].map(n=><Button key={n} title={'Jump to '+n} run={()=>{setAuto(false);setCombo(0);setTimeout(()=>go(n),60);}}/>)}</View>
   </View>
   <StreakFx combo={combo} active/>
 </View>;
}

export default function ExperienceLab({navigation,route}:StackScreenProps<RootStackParamList,'ExperienceLab'>){
 const {user,needsUsername}=useAuth();
 const current=useExperiencePreview();
 const freshBusy=React.useRef(false);
 const [page,setPage]=useState<Page>('menu');
 const [replay,setReplay]=useState<Replay>({score:5,start:'intro'});
 const [cycle,setCycle]=useState(0);
 const [day,setDay]=useState(2);
 const [claimed,setClaimed]=useState(false);
 const [miss,setMiss]=useState(false);
 const [level,setLevel]=useState(current?.level ?? 2);
 const [conqueror,setConqueror]=useState(current?.conqueror ?? false);
 const [free,setFree]=useState(current?.mapsFree ?? true);
 React.useEffect(()=>{if (route.params?.testTap) reward(2);},[route.params?.testTap]);
 if (!__DEV__) return null;
 function start(start:Replay['start'],score=5) {
   setReplay({start,score});setCycle(c=>c+1);setPage('account');
   if(start==='intro'){track('first_open');track('app_open',{signed_in:false});}
 }
 function reward(d:number) {setDay(d);setClaimed(false);setMiss(false);setCycle(c=>c+1);setPage('rewards');}
 async function viewTabs(tour:boolean) {
   if (!user || needsUsername) return;
   if(tour) await AsyncStorage.setItem(tourKey(user.id),'0');
   previewExperience({level,mapsFree:free,conqueror});
   navigation.reset({index:0,routes:[{name:'Main'}]});
 }
 function freshSignup() {
   Alert.alert('Start a real sign-up test?',
     'This signs you out on this device. Your existing account, countries, purchases and local account data are preserved. Use a NEW email or account, answer all five questions correctly to earn Egypt, then finish sign-up. Sign back into your original account afterward.',
     [{text:'Cancel',style:'cancel'},{text:'Start fresh test',onPress:async()=>{
       if(freshBusy.current) return;
       freshBusy.current=true;
       try {
         await beginFreshSignupTest(user?.id);
         previewExperience(null);
         navigation.reset({index:0,routes:[{name:'Auth'}]});
       } catch(error) {
         Alert.alert('Could not start test',String((error as any)?.message ?? error));
       } finally {freshBusy.current=false;}
     }}]);
 }
 async function checkSavedCountry() {
   if (!user) return;
   try {
     const {data, error} = await supabase.rpc('starter_reward');
     if (error) throw error;
     if (!data?.country) {
       Alert.alert('No saved starter country', 'Complete the five-question introduction and real sign-up. Simulated replays do not award countries.');
       return;
     }
     const owned = await supabase.from('owned_countries').select('country_code').eq('user_id',user.id);
     if (owned.error) throw owned.error;
     const saved=owned.data?.some(row=>row.country_code===data.country);
     Alert.alert(saved ? 'Country saved on server' : 'Country ownership missing',
       data.country + (saved ? ' is saved on the server. Total owned countries: '+owned.data!.length+'. Replaying the walkthrough will keep them.' : ' has a starter reward record but no owned-country record.'));
   } catch (error) {
     Alert.alert('Could not verify country', error instanceof Error ? error.message : String((error as any)?.message ?? error));
   }
 }
 async function notify(cancel=false) {
   try {Alert.alert(await testWelcome(cancel));}
   catch(error){Alert.alert('Reminder unavailable',String(error));}
 }
 const auth=page==='account'||page==='profile';
 return <SafeAreaView style={s.root} edges={['top','left','right']}>
   <View style={s.header}>
     <Button title={page==='menu'?'Close':'Menu'} run={()=>page==='menu'?navigation.goBack():setPage('menu')}/>
     <Text style={[s.title,{flex:1}]}>{labels[page]}</Text>
     {page!=='menu' && <Button title="Reset" run={()=>{setCycle(c=>c+1); if(page==='events')replayEvents.length=0}}/>}
   </View>
   {auth && <Text style={s.notice}>DEV · Simulated account. Use dummy details.</Text>}
   <ReplayAccount onSignUp={()=>setPage('profile')} onSaved={()=>{track('auth_completed');reward(1);}}>
     {page==='account' ? <Stack.Navigator key={cycle} screenOptions={{headerShown:false}}>
       <Stack.Screen name="Starter">{props=><StarterScreen {...props} replay={replay}/>}</Stack.Screen>
       <Stack.Screen name="Login">{props=><LoginScreen {...props} preview/>}</Stack.Screen>
       <Stack.Screen name="SignUp" component={SignUpScreen}/>
     </Stack.Navigator> : page==='profile' ? <OnboardingScreen key={cycle} preview/> : page==='streak' ? <StreakDemo key={cycle}/> :
     <ScrollView contentContainerStyle={s.body}>
       {page==='menu' && <>
         <Text style={s.note}>Repeat any step without changing your login, guest save or rewards. Events stay on this device.</Text>
         <Button title="Start fresh sign-up test" run={freshSignup}/>
         <Text style={s.note}>Real account test · Answer 5/5 for Egypt, then register a new account. Use Check saved starter country after sign-up. The buttons below are simulations.</Text>
         <Button title="Play from question 1"  active run={()=>start('intro')}/>
         <Text style={s.title}>Jump to the first conquest</Text>
         <View style={s.row}>{[0,1,2,3,4,5].map(n=><Button key={n} title={n+'/5 · '+starterCountry(n)} run={()=>start('country',n)}/>)}</View>
         <View style={s.row}><Button title="Cutscene" run={()=>start('preview')}/><Button title="Sign-up prompt" run={()=>start('save')}/><Button title="Avatar & profile" run={()=>setPage('profile')}/></View>
         <Text style={s.title}>Rewards and reminders</Text>
         <View style={s.row}><Button title="Day 1–7" run={()=>reward(1)}/><Button title="Free chest" run={()=>reward(2)}/><Button title="Daily missions" run={()=>setPage('missions')}/></View>
         <View style={s.row}><Button title="Real reminder in 10s" run={()=>notify()}/><Button title="Cancel test" run={()=>notify(true)}/></View>
         <Button title="Answer streak effect" run={()=>setPage('streak')}/>
         <Button title="View local events" run={()=>setPage('events')}/>
         <Text style={s.title}>Live tabs · signed-in players</Text>
         <Text style={s.note}>Preview gates on the actual tabs. Regular gameplay and purchases there still use your account. Use End preview to restore developer defaults.</Text>
         <View style={s.row}>{[1,2,3,9,10].map(n=><Button key={n} title={'Lv '+n} run={()=>setLevel(n)} active={level===n}/>)}</View>
         <View style={s.row}><Button title={free?'First 24h':'After 24h'} active={free} run={()=>setFree(!free)}/><Button title={conqueror?'Conqueror':'Free player'} active={conqueror} run={()=>setConqueror(!conqueror)}/></View>
         <Text style={s.note}>Daily Challenge {challengeVisible(level,conqueror,cfg('dc.unlock_level'))?'visible':'hidden'} · Maps {free||conqueror?'unlimited':'metered'}</Text>
         {user && !needsUsername ? <View style={s.row}><Button title="Preview Passport" run={()=>viewTabs(false)}/><Button title="Replay full tour" run={()=>viewTabs(true)}/></View>:<Text style={s.note}>Sign in outside the replay to explore the live tabs.</Text>}
         {user && !needsUsername && <Button title="Check saved starter country" run={checkSavedCountry}/>}
         <Text style={s.note}>Repeat the walkthrough through Settings → First-time experience → Replay full tour. Each replay starts at Passport.</Text>
         {current && <Button title="End preview" run={()=>previewExperience(null)}/>}
       </>}
       {page==='missions' && <Missions key={cycle}/>}
       {page==='rewards' && <>
         <Text style={s.note}>Pick a play day. The reminder toggle here is simulated. Use the real reminder button in the menu for Android delivery.</Text>
         <View style={s.row}>{[1,2,3,4,5,6,7].map(n=><Button key={n} title={'Day '+n} active={day===n} run={()=>reward(n)}/>)}</View>
         {day>1 && <View style={s.row}><Button title="Already claimed" active={claimed} run={()=>setClaimed(!claimed)}/><Button title="Missed a day" active={miss} run={()=>setMiss(!miss)}/></View>}
         <WelcomeChest key={[cycle,day,claimed,miss].join('-')} preview={{day,streak:miss?1:day,claimed}}/>
         <Button title="Daily missions" run={()=>setPage('missions')}/>
         {user && !needsUsername && <Button title="Replay full tour" run={()=>viewTabs(true)}/>}
         <Button title="Start another run" run={()=>start('intro')}/>
       </>}
       {page==='events' && <><Text style={s.note}>Newest first · Reset clears the list</Text>{replayEvents.map((line,i)=><Text key={i} style={s.event}>{line}</Text>)}</>}
     </ScrollView>}
   </ReplayAccount>
 </SafeAreaView>;
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:'#0a0a1a'},header:{flexDirection:'row',alignItems:'center',padding:10,gap:12},
 body:{padding:16,gap:14,paddingBottom:60},title:{fontWeight:'800',fontSize:17,color:'white'},
 notice:{color:'#ffdc73',textAlign:'center',paddingVertical:4},note:{color:'#b9c0df',lineHeight:21},
 row:{flexDirection:'row',flexWrap:'wrap',gap:8},button:{paddingHorizontal:13,paddingVertical:12,minHeight:44,backgroundColor:'#242843',borderRadius:12,justifyContent:'center'},
 active:{backgroundColor:'#14645a'},buttonText:{textAlign:'center',fontSize:15,fontWeight:'700',color:'white'},
 event:{color:'#7cf6df',fontFamily:'monospace'},
});
