import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { playChestBurst, playChestRumble, playVictory } from '../lib/audio';
import { MYTHIC_DUST_IMAGE, MythicReward, rewardImage } from '../lib/mythicChest';
import { t } from '../lib/i18n';
import TopFallConfetti from './TopFallConfetti';

const CHARGE = 1480;
const END = 2100;
const stars = Array.from({length: 32}, (_, i) => ({
  angle: i * 2.39996, distance: .45 + (i % 7) * .056, size: 3 + i % 5,
  color: ['#FFF2AC', '#C4A3FF', '#FFD440', '#8FFAFF'][i % 4],
}));
const frame = (v: Animated.Value, inputRange: number[], outputRange: number[]) =>
  v.interpolate({inputRange, outputRange, extrapolate: 'clamp'});

// A compass rose echoes the gold star on the lock. Rotate the whole texture
// on the native thread instead of redrawing individual rays every frame.
const Corona = React.memo(function Corona({size}: {size:number}) {
  return <Svg width={size} height={size} viewBox="0 0 400 400">
    <Defs>
      <RadialGradient id="nebula" cx="50%" cy="50%" r="50%">
        <Stop offset="0" stopColor="#FFFFE2"/>
        <Stop offset=".16" stopColor="#FFCE63" stopOpacity=".96"/>
        <Stop offset=".37" stopColor="#C369FF" stopOpacity=".72"/>
        <Stop offset=".7" stopColor="#6130BA" stopOpacity=".38"/>
        <Stop offset="1" stopColor="#361275" stopOpacity="0"/>
      </RadialGradient>
    </Defs>
    <Circle cx="200" cy="200" r="200" fill="url(#nebula)"/>
    <G fill="#FFF0BB">
      {Array.from({length:24},(_,i)=><Path key={i} rotation={i*15} origin="200,200"
        d={i%3 ? 'M200 200 L193 75 L206 75 Z' : 'M200 200 L188 103 L200 12 L212 103 Z'}
        opacity={i%3 ? .09 : .23}/>)}
    </G>
    <Circle cx="200" cy="200" r="105" fill="none" stroke="#FFE3A2" strokeOpacity=".5" strokeWidth=".6"/>
    <Circle cx="200" cy="200" r="110" fill="none" stroke="#FFF1B6" strokeDasharray="1 5" strokeWidth="3"/>
  </Svg>;
});

function PrizeName({reward, label, reduced}: {reward:MythicReward; label:(reward:MythicReward)=>string; reduced:boolean}) {
  const count = !reduced && (reward.kind === 'gold' || reward.kind === 'xp');
  const [amount, setAmount] = useState(count ? 0 : reward.quantity);
  useEffect(() => {
    if (!count) return;
    const start = Date.now();
    const id = setInterval(() => {
      const p = Math.min(1, (Date.now()-start)/700);
      setAmount(Math.round(reward.quantity * (1 - (1-p)**3)));
      if (p === 1) clearInterval(id);
    }, 32);
    return () => clearInterval(id);
  }, [count, reward.quantity]);
  return <Text style={s.name} numberOfLines={2} adjustsFontSizeToFit accessibilityLabel={label(reward)}>
    {label({...reward,quantity:amount})}
  </Text>;
}

interface Props {
  reward: MythicReward | null;
  label: (reward: MythicReward) => string;
  dust: boolean;
  reduced: boolean;
  close: () => void;
}

export default function MythicReveal({reward, label, dust, reduced, close}:Props) {
  const {width,height} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const size = Math.floor(Math.min(width*.92, 420, Math.max(214,(height-insets.top-insets.bottom-260)/1.12)));
  const charge = useRef(new Animated.Value(reduced ? CHARGE : 0)).current;
  const burst = useRef(new Animated.Value(reduced ? END : 0)).current;
  const orbit = useRef(new Animated.Value(0)).current;
  const [charged,setCharged] = useState(reduced);
  const [landed,setLanded] = useState(false);
  const [done,setDone] = useState(false);

  useEffect(() => {
    if (reduced) { charge.setValue(CHARGE); setCharged(true); return; }
    void playChestRumble();
    const build = Animated.timing(charge,{toValue:CHARGE,duration:CHARGE,easing:Easing.linear,useNativeDriver:true});
    const spin = Animated.loop(Animated.timing(orbit,{toValue:1,duration:24000,easing:Easing.linear,useNativeDriver:true}));
    const ticks = [460,870,1110,1290].map((delay,i)=>setTimeout(()=>{
      void Haptics.impactAsync(i<2 ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium).catch(()=>{});
    },delay));
    spin.start();
    build.start(({finished})=>{ if(finished) setCharged(true); });
    return ()=>{ build.stop(); spin.stop(); ticks.forEach(clearTimeout); };
  },[charge,orbit,reduced]);

  // Never show a prize until the server has confirmed the claim.
  useEffect(() => {
    if (!reward || !charged) return;
    const announce = () => AccessibilityInfo.announceForAccessibility(t('mythicChest.accessibility.rewardReceived',{reward:label(reward)}));
    if (reduced) {
      burst.setValue(END); setLanded(true); setDone(true); void playVictory(); announce();
      return;
    }
    const animation = Animated.timing(burst,{toValue:END,duration:END,easing:Easing.linear,useNativeDriver:true});
    animation.start();
    void playChestBurst(true);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(()=>{});
    const land = setTimeout(()=>{
      setLanded(true);
      void playVictory();
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(()=>{});
    },650);
    const finish = setTimeout(()=>{setDone(true);announce();},1400);
    return ()=>{animation.stop();clearTimeout(land);clearTimeout(finish);};
  },[reward,charged,reduced,burst,label]);

  const released = !!reward && charged;
  const rise = frame(burst,[0,120,510,730,940],[0,-.03*size,-.48*size,-.4*size,-.425*size]);
  const button = done ? close : undefined;
  const hover = frame(orbit, Array.from({length:17},(_,i)=>i/16),Array.from({length:17},(_,i)=>i%2?-7:0));
  return <Modal visible statusBarTranslucent animationType={reduced?'none':'fade'} onRequestClose={()=>button?.()}>
    <View style={s.sky} accessibilityViewIsModal>
      {stars.map(({size:r,color},i)=><View key={i} style={{position:'absolute',left:`${i*37%100}%`,top:`${i*61%100}%`,width:r/2,height:r/2,borderRadius:5,backgroundColor:color,opacity:.42}}/>)}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[s.content,{paddingTop:insets.top+Math.max(16,size*.12),paddingBottom:insets.bottom+16}]}>
        <View pointerEvents="none" style={[s.scene,{width:size,height:size*1.12}]}>
          <Animated.View renderToHardwareTextureAndroid style={[s.center,{opacity:frame(charge,[0,1200],[.3,1]),transform:[
            {translateY:rise},{scale:frame(charge,[0,1150,CHARGE],[.46,.86,.62])},
            {scale:frame(burst,[0,260,750],[1,2.15,1.48])},{rotate:orbit.interpolate({inputRange:[0,1],outputRange:['0deg','360deg']})}
          ]}]}>
            <Corona size={size*1.65}/>
          </Animated.View>
          {!reduced && [0,160].map(delay=><Animated.View key={delay} style={[s.ring,{width:size,height:size,borderRadius:size,
            opacity:frame(burst,[delay,delay+90,delay+720],[0,.9,0]),transform:[{scale:frame(burst,[delay,delay+720],[.08,1.7])}]}]}/>)}
          <Animated.View style={[s.center,{width:size,height:size,transform:[
            {translateY:frame(charge,[0,460,1100,1320,CHARGE],[size*.16,0,-size*.06,-size*.07,0])},
            {translateY:frame(burst,[0,140,430,780],[0,12,-6,0])},
            {scale:frame(charge,[0,470,680,1280,CHARGE],[.48,1.06,.96,1.13,.91])},
            {scale:frame(burst,[0,160,430,720],[1,1.31,.86,.94])},
            {rotate:charge.interpolate({inputRange:[0,600,760,870,970,1050,1120,1180,1240,1290,1340,1400,CHARGE],
              outputRange:['0deg','0deg','-3deg','3deg','-4deg','4deg','-5deg','5deg','-6deg','6deg','-4deg','2deg','0deg']})},
          ]}]}>
            <Animated.Image source={require('../../assets/avatars/mythic_closed.png')} resizeMode="contain"
              style={{position:'absolute',width:size*.82,height:size*.82,opacity:frame(burst,[0,80],[1,0])}}/>
            <Animated.Image source={require('../../assets/avatars/mythic_open.png')} resizeMode="contain"
              style={{position:'absolute',width:size*.82,height:size*.89,opacity:frame(burst,[0,80],[0,1])}}/>
          </Animated.View>
          <Animated.View style={[s.center,{bottom:'44%',opacity:frame(burst,[0,130,500,1080],[0,1,.75,.28]),transform:[{scaleY:frame(burst,[0,270,650],[.1,1.16,1])}]}]}>
            <Svg width={size*.68} height={size*.51} viewBox="0 0 200 150">
              <Defs>
                <LinearGradient id="column" x1="0%" y1="100%" x2="0%" y2="0%">
                  <Stop offset="0" stopColor="#FFF7C4"/>
                  <Stop offset=".38" stopColor="#FFDB80" stopOpacity=".65"/>
                  <Stop offset="1" stopColor="#F7BDFF" stopOpacity="0"/>
                </LinearGradient>
              </Defs>
              <Path d="M0 0 H200 L119 150 H81 Z" fill="url(#column)" opacity=".62"/>
              <Path d="M54 0 H146 L107 150 H93 Z" fill="url(#column)"/>
            </Svg>
          </Animated.View>
          {!reduced && stars.map(({angle,distance,size:r,color},i)=>{
            const dx=Math.cos(angle)*size*distance, dy=Math.sin(angle)*size*distance;
            const end=1050+i%6*165;
            return <Animated.View key={i} style={{position:'absolute',width:r,height:r,borderRadius:i%2?r:1,backgroundColor:color,
              opacity:released ? frame(burst,[0,140,end*.6,end],[0,1,.95,0]) : frame(charge,[i*16,i*16+240,1300,CHARGE],[0,1,.8,0]),
              transform:[
                {translateX:released ? frame(burst,[0,330,end],[0,dx*.76,dx]) : frame(charge,[0,CHARGE],[dx,0])},
                {translateY:released ? frame(burst,[0,330,750,end],[0,dy*.76-40,dy-22,dy+size*.54]) : frame(charge,[0,CHARGE],[dy,0])},
                {rotate:'45deg'},
              ]}}/>;
          })}
          {released && !reduced && <TopFallConfetti/>}
          {reward && <Animated.View style={[s.center,{opacity:frame(burst,[110,245],[0,1]),transform:[{translateY:Animated.add(rise,hover)},{scale:frame(burst,[0,115,500,710,940],[.02,.05,1.19,.94,1])}]}]}>
            <Image source={rewardImage(reward)} resizeMode="contain" style={{width:size*.43,height:size*.43}}/>
          </Animated.View>}
        </View>
        <View style={s.footer}>
          {!landed && <Text style={[s.kicker,{position:'absolute',top:56}]}>{t('mythicChest.opening')}</Text>}
          <Animated.View pointerEvents={done?'auto':'none'} accessibilityElementsHidden={!done} importantForAccessibility={done?'auto':'no-hide-descendants'}
            style={{width:'100%',alignItems:'center',opacity:frame(burst,[650,930],[0,1]),transform:[{translateY:frame(burst,[650,930,1100],[28,-3,0])}]}}>
            <View style={s.plaque}>
              <Text style={s.kicker}>✦  {t('mythicChest.rewardUnlocked')}  ✦</Text>
              {landed && reward ? <PrizeName reward={reward} label={label} reduced={reduced}/> : <View style={{height:49}}/>}
              <Text style={s.note}>{t(reward?.kind==='xp'?'mythicChest.rewardAppliedXp':reward?.kind.includes('potion')?'mythicChest.rewardPotionStored':'mythicChest.rewardAdded')}</Text>
              {dust && <View style={s.dust}><Image source={MYTHIC_DUST_IMAGE} style={{width:26,height:26}}/><Text style={s.dustText}>{t('mythicChest.dustAward')}</Text></View>}
            </View>
            <Animated.View style={{width:'100%',opacity:frame(burst,[1160,1400],[0,1])}}>
              <TouchableOpacity accessibilityRole="button" disabled={!done} onPress={button} style={s.confirm}>
                <Text style={s.confirmText}>{t('common.ok')}</Text>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </View>
      </ScrollView>
      {!reduced && <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:'#FFF3C4',opacity:frame(burst,[0,75,360],[0,.67,0])}]}/>}
    </View>
  </Modal>;
}

const s=StyleSheet.create({
  sky:{flex:1,backgroundColor:'#09061C'},
  content:{flexGrow:1,alignItems:'center',justifyContent:'center',paddingHorizontal:20},
  scene:{alignItems:'center',justifyContent:'center'},
  center:{position:'absolute',alignItems:'center',justifyContent:'center'},
  ring:{position:'absolute',borderWidth:2,borderColor:'#FFF2A9'},
  footer:{width:'100%',maxWidth:420,minHeight:224,alignItems:'center'},
  plaque:{width:'100%',alignItems:'center',padding:17,borderRadius:23,backgroundColor:'#1A1037',borderWidth:1.5,borderColor:'#BD89FF'},
  kicker:{fontSize:13,color:'#FFDF75',fontWeight:'900',letterSpacing:1.4,textAlign:'center'},
  name:{fontSize:31,lineHeight:39,fontWeight:'900',textAlign:'center',color:'#FFF8DD',fontVariant:['tabular-nums'],marginVertical:5},
  note:{fontSize:14,textAlign:'center',color:'#E1D7F9'},
  dust:{flexDirection:'row',alignItems:'center',gap:7,marginTop:9},
  dustText:{fontSize:14,fontWeight:'800',color:'#E1BDFF',flexShrink:1},
  confirm:{alignItems:'center',marginTop:16,paddingVertical:15,borderRadius:16,backgroundColor:'#FFD700',borderBottomWidth:4,borderBottomColor:'#B87809'},
  confirmText:{color:'#271348',fontSize:17,fontWeight:'900'},
});
