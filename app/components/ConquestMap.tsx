import React, {memo, useEffect, useMemo} from 'react';
import {StyleSheet, View} from 'react-native';
import Svg, {Circle, Defs, G, LinearGradient, Path, Rect, Stop} from 'react-native-svg';
import Animated, {Easing, cancelAnimation, useAnimatedProps, useSharedValue, withTiming} from 'react-native-reanimated';
import {getMapFeatures} from '../lib/mapData';
import type {Country} from '../types';

const Layer = Animated.createAnimatedComponent(G);
const Ring = Animated.createAnimatedComponent(Circle);
export const CAPTURE_MS = 1050;
const Land = memo(function Land() {
  return <G fill="#243855" stroke="#536989" strokeWidth={0.16} strokeLinejoin="round">
    {getMapFeatures().map((f,i)=> f.d && <Path key={i} d={f.d}/>)}
  </G>;
});

function phase(time:number,start:number,length:number) {
  'worklet';
  return Math.min(1,Math.max(0,(time-start)/length));
}

// A single UI-thread clock keeps the flag fixed to its capital throughout the flight.
export default function ConquestMap({country,claimed,reduce,height}:{
  country:Country; claimed:boolean; reduce:boolean; height:number;
}) {
  const feature=useMemo(()=>getMapFeatures().find(f=>String(f.rawFeature.id)===country.ccn3),[country.ccn3]);
  const [[left,top],[right,bottom]]=feature?.focusBounds ?? [[0,0],[800,600]];
  const cx=(left+right)/2, cy=(top+bottom)/2;
  const [px,py]=feature?.starterPin ?? [cx,cy];
  const zoom=Math.min(22,420/Math.max(1,right-left),315/Math.max(1,bottom-top));
  const clock=useSharedValue(claimed ? 1800 : 0);
  useEffect(()=>{
    if (!claimed || reduce || clock.value === 1800) clock.value=claimed?1800:0;
    else clock.value=withTiming(1800,{duration:1800,easing:Easing.linear});
    return ()=>cancelAnimation(clock);
  },[claimed,reduce,clock]);
  const camera=useAnimatedProps(()=>{
    const p=phase(clock.value,0,1150);
    const travel=p*p*(3-2*p);
    const z=Math.pow(zoom,travel);
    return {opacity:1,matrix:[z,0,0,z,400+(cx-400)*(1-travel)-cx*z,300+(cy-300)*(1-travel)-cy*z]};
  });
  const fill=useAnimatedProps(()=>({opacity:phase(clock.value,680,420)}));
  const locator=useAnimatedProps(()=>({opacity:1-phase(clock.value,0,230)}));
  const marker=useAnimatedProps(()=>{
    const p=phase(clock.value,865,410);
    const scale=(1-Math.pow(1-p,3)+0.15*Math.sin(Math.PI*p))/zoom;
    return {opacity:Math.min(1,p*6),matrix:[scale,0,0,scale,px,py-60*(1-p)*(1-p)/zoom]};
  });
  const wave=useAnimatedProps(()=>{
    const p=phase(clock.value,CAPTURE_MS,720);
    return {r:(10+210*p)/zoom,opacity:(1-p)*phase(clock.value,CAPTURE_MS,70)};
  });
  return <View style={[styles.frame,{height}]}>
    <Svg width="100%" height="100%" viewBox="0 0 800 600">
      <Defs>
        <LinearGradient id="territory" x1="0%" x2="80%" y1="0%" y2="100%">
          <Stop offset="0" stopColor="#fff7ab"/><Stop offset="1" stopColor="#ffab33"/>
        </LinearGradient>
      </Defs>
      <Layer animatedProps={camera}>
        <Land/>
        {feature?.d && <>
          <Path d={feature.d} fill="#8f713d" stroke="#ffda72" strokeWidth={0.4}/>
          <Layer animatedProps={fill}>
            <Path d={feature.d} fill="url(#territory)" stroke="#fff3bd" strokeWidth={2/zoom}/>
          </Layer>
          <Layer animatedProps={locator}>
            <Circle cx={px} cy={py} r={32} fill="#ffcf55" fillOpacity={0.18} stroke="#ffdb73" strokeWidth={3}/>
            <Circle cx={px} cy={py} r={9} fill="#ffdf75" stroke="#121933" strokeWidth={3}/>
          </Layer>
          <Ring cx={px} cy={py} stroke="#fff2af" strokeWidth={5/zoom} fill="none" animatedProps={wave}/>
          <Layer animatedProps={marker}>
            <Circle r={14} fill="#13203d" stroke="#fff" strokeWidth={5}/>
            <Rect x={-4} y={-109} width={8} height={108} rx={4} fill="#122240"/>
            <Path d="M0 -103 L77 -103 L56 -78 L77 -53 L0 -53 Z" fill="#24dbb6" stroke="#13203d" strokeWidth={6} strokeLinejoin="round"/>
            <Path d="M14 -79 l10 10 17 -19" fill="none" stroke="#112940" strokeWidth={7} strokeLinecap="round"/>
          </Layer>
        </>}
      </Layer>
    </Svg>
  </View>;
}
const styles=StyleSheet.create({frame:{overflow:'hidden',borderRadius:24,borderWidth:1,borderColor:'#334867',backgroundColor:'#101e34'}});
