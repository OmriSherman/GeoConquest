import React, {useEffect,useRef,useState} from 'react';
import {Animated,AppState,Easing,Image,StyleSheet,Text,TouchableOpacity,View,useWindowDimensions} from 'react-native';
import {useIsFocused} from '@react-navigation/native';
import {getLocale,t} from '../lib/i18n';
import {starterCopy} from '../lib/starterCopy';
import {cca2ToFlagEmoji,Country} from '../types';
import {track} from '../lib/retention';

const words = {
 en:['Grow your empire','Win gold in quizzes and spend it on new countries.','Open daily chests','Complete the Medium mission to unlock your chest.','Join weekly challenges','See how you rank against other players.','Continue your conquest','Sign up to keep {country} and earn a free chest tomorrow.','See what’s next'],
 es:['Amplía tu imperio','Gana oro en concursos y compra nuevos países.','Abre cofres diarios','Completa la misión media para abrir tu cofre.','Compite cada semana','Compara tu posición con otros jugadores.','Continúa tu conquista','Regístrate para conservar {country} y recibir un cofre gratis mañana.','Ver qué sigue'],
 fr:['Agrandis ton empire','Gagne de l’or aux quiz pour acheter des pays.','Ouvre des coffres quotidiens','Termine la mission moyenne pour débloquer ton coffre.','Relève les défis de la semaine','Compare ton classement à celui des autres joueurs.','Poursuis ta conquête','Inscris-toi pour garder ton premier pays ({country}) et recevoir un coffre gratuit demain.','Voir la suite'],
 hi:['अपना साम्राज्य बढ़ाएँ','क्विज़ में सोना जीतें और नए देश खरीदें।','रोज़ चेस्ट खोलें','चेस्ट पाने के लिए मध्यम मिशन पूरा करें।','साप्ताहिक चुनौतियाँ खेलें','दूसरों के मुकाबले अपनी रैंक देखें।','अपनी विजय जारी रखें','{country} को सहेजने और कल मुफ़्त चेस्ट पाने के लिए खाता बनाएँ।','आगे देखें'],
 'zh-Hans':['扩展帝国','答题赢金币，购买更多国家。','每天开宝箱','完成中等任务即可解锁每日宝箱。','参加每周挑战','看看你在其他玩家中的排名。','继续征服','注册账号，保留{country}，明天还能免费领宝箱。','看看接下来有什么'],
 he:['הרחיבו את האימפריה','צברו זהב בחידונים וקנו מדינות נוספות.','פתחו תיבות בכל יום','השלימו את המשימה הבינונית כדי לפתוח את התיבה היומית.','השתתפו באתגרים שבועיים','גלו מה הדירוג שלכם מול שחקנים אחרים.','המשיכו בכיבוש','הירשמו כדי לשמור על {country} ולקבל מחר תיבה בחינם.','מה מחכה לכם'],
 ar:['وسّع إمبراطوريتك','اربح الذهب في الاختبارات واشترِ دولًا جديدة.','افتح صناديق يومية','أكمل المهمة المتوسطة لفتح صندوقك اليومي.','شارك في التحديات الأسبوعية','قارن ترتيبك باللاعبين الآخرين.','واصل الفتح','سجّل للاحتفاظ بدولة {country} والحصول على صندوق مجاني غدًا.','اكتشف المزيد'],
};
export const previewWords=()=>words[getLocale() as keyof typeof words] ?? words.en;
const art=[require('../../assets/avatars/globe.png'),require('../../assets/avatars/silver_closed.png'),require('../../assets/avatars/trophy.png'),require('../../assets/avatars/castle.png')];
const colors=['#54d9c3','#8ac5ff','#ffd75d','#ffd75d'];
export default function ConquestPreview({country,reduced,finished,onFinish,onSignup}:{
 country:Country; reduced:boolean; finished:boolean; onFinish:()=>void; onSignup:()=>void;
}) {
 const [index,setIndex]=useState(0);
 const step=finished?3:index;
 const focused=useIsFocused();
 const [active,setActive]=useState(AppState.currentState==='active');
 const progress=useRef(new Animated.Value(0)).current;
 const {height}=useWindowDimensions();
 const size=Math.min(230,height*.27);
 const copy=previewWords();
 const finish=useRef(onFinish);
 finish.current=onFinish;
 useEffect(()=>{
   const sub=AppState.addEventListener('change',s=>setActive(s==='active'));
   return ()=>sub.remove();
 },[]);
 useEffect(()=>{
   if(finished) track('auth_prompt');
   else if(step===0) track('onboarding_step',{step:'conquest_preview'});
 },[step,finished]);
 useEffect(()=>{
   if(!focused || !active) return;
   progress.setValue(reduced?1:0);
   const anim=Animated.timing(progress,{toValue:1,duration:reduced?0:finished?650:3300,easing:Easing.linear,useNativeDriver:true});
   anim.start();
   const timer=finished || reduced ? undefined : setTimeout(()=>{
     if(step===2) finish.current(); else setIndex(step+1);
   },3300);
   return ()=>{clearTimeout(timer);anim.stop();};
 },[active,focused,step,reduced,finished,progress]);
 const opacity=progress.interpolate({inputRange:[0,.12,.93,1],outputRange:[0,1,1,finished||reduced?1:0]});
 const zoom=progress.interpolate({inputRange:[0,.16,.3,1],outputRange:[.78,1.04,1,finished?1:1.07]});
 return <View style={s.scene}>
   <View style={s.steps}>{art.map((_,i)=><View key={i} style={[s.segment,i<=step && {backgroundColor:colors[step]}]}/>)}</View>
   <Animated.View style={[s.stage,{opacity}]}>
     <Animated.View style={[s.orbit,{width:size,height:size,borderColor:colors[step]+'66',backgroundColor:colors[step]+'11',transform:[{scale:zoom}]}]}>
       <Animated.Image source={art[step]} resizeMode="contain" style={{width:'78%',height:'78%',opacity:step===1?progress.interpolate({inputRange:[.35,.48],outputRange:[1,0],extrapolate:'clamp'}):1}}/>
       {step===0 && [-1,1].map(side=><Animated.Image key={side} source={require('../../assets/avatars/gold_coin.png')} style={{position:'absolute',width:36,height:36,transform:[{translateX:side*size*.4},{translateY:progress.interpolate({inputRange:[0,1],outputRange:[side*42+25,side*42-25]})}]}}/>)}
       {step===1 && <Animated.Image source={require('../../assets/avatars/silver_open.png')} resizeMode="contain" style={{position:'absolute',width:'78%',height:'78%',opacity:progress.interpolate({inputRange:[.35,.48],outputRange:[0,1],extrapolate:'clamp'})}}/>}
       {finished && <Text style={s.flag}>{cca2ToFlagEmoji(country.cca2)}</Text>}
     </Animated.View>
     <Text accessibilityLiveRegion="polite" style={[s.title,{color:colors[step]}]}>{copy[step*2]}</Text>
     <Text style={s.detail}>{copy[step*2+1].replace('{country}',country.name)}</Text>
   </Animated.View>
   <TouchableOpacity accessibilityRole="button" style={[s.button,finished && s.primary]} onPress={finished?onSignup:()=>step===2?onFinish():setIndex(step+1)}>
     <Text style={[s.label,finished && {color:'#171327'}]}>{finished?t('signup.signUp'):t('onboarding.next')}</Text>
   </TouchableOpacity>
   {!finished && <TouchableOpacity accessibilityRole="button" style={s.skip} onPress={onFinish}><Text style={s.skipText}>{starterCopy().skip}</Text></TouchableOpacity>}
 </View>;
}
const s=StyleSheet.create({
 scene:{gap:10},stage:{alignItems:'center',paddingVertical:18,gap:16},orbit:{alignItems:'center',justifyContent:'center',borderRadius:150,borderWidth:1.5},
 steps:{flexDirection:'row',gap:6},segment:{flex:1,height:4,borderRadius:3,backgroundColor:'#303049'},
 flag:{position:'absolute',bottom:-9,fontSize:40},title:{fontSize:26,textAlign:'center',fontWeight:'900',marginTop:8},
 detail:{fontSize:18,color:'#dedff1',lineHeight:25,textAlign:'center',minHeight:76},
 button:{padding:16,borderRadius:16,backgroundColor:'#242640'},primary:{backgroundColor:'#ffd75d'},
 label:{textAlign:'center',fontWeight:'800',fontSize:18,color:'#fff'},skip:{minHeight:44,justifyContent:'center'},skipText:{color:'#b3bed8',textAlign:'center',fontSize:16},
});
