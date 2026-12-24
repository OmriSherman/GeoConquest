const React = require(require.resolve('react',{paths:[require.resolve('react-test-renderer')]}));
const {act,create}=require('react-test-renderer');
const ts=require('../../node_modules/typescript'),fs=require('fs'),assert=require('node:assert/strict');
global.IS_REACT_ACT_ENVIRONMENT=true;
const ids=['taj-mahal','christ-redeemer','angkor-wat','ha-long-bay','great-wall','machu-picchu','petra','colosseum','great-pyramid','victoria-falls'];
const wonders=ids.map(id=>({id,name:id}));
const state=Object.fromEntries(ids.map(id=>[id,{completed:true,colors:1023,pigments:0}]));
const mocks={
 react:React,
 'react-native':{StyleSheet:{create:x=>x},PanResponder:{create:x=>({panHandlers:x})},I18nManager:{isRTL:false},Dimensions:{get:()=>({width:360})},View:'View',Text:'Text',ScrollView:'Scroll',TouchableOpacity:'Button',Image:'Image',Animated:{}},
 '@expo/vector-icons':{Ionicons:'Icon'},
 '@react-navigation/native':{useFocusEffect:fn=>React.useEffect(fn,[fn])},
 '../context/AuthContext':{useAuth:()=>({user:{id:'test'},profile:{xp:0}})},
 '../context/GameContext':{useGame:()=>({ownedCountries:[]})},
 '../context/AlertContext':{},
 '../lib/gameConfig':{cfg:(_key,fallback)=>fallback},
 '../lib/xpSystem':{getLevelInfo:()=>({level:1})},
 '../lib/i18n':{t:k=>k,useLocale:()=>{}},
 '../lib/audio':{},'../lib/wondersData':{},
 '../lib/wonders':{ORDERED_WONDERS:wonders,fetchMyWonders:async()=>state,activeWonder:()=>null},
};
const out={};
const js=ts.transpileModule(fs.readFileSync('app/components/WondersView.tsx','utf8'),{compilerOptions:{jsx:ts.JsxEmit.React,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;
new Function('exports','require',js)(out,k=>k.endsWith('.png')?k:mocks[k]);
(async()=>{
 let root;
 await act(async()=>{root=create(React.createElement(out.WonderCarousel,{map:React.createElement('Empire')}))});
 assert.equal(root.root.findAllByType('Button').length,13);
 for(let repeat=0;repeat<2;repeat++){
  for(let i=0;i<=10;i++){
   await act(async()=>root.root.findAllByType('Button')[i+1].props.onPress());
   assert.equal(root.root.findAllByType('Button')[i+1].props.accessibilityState.selected,true);
   const map=root.root.findByType('Empire').parent;
   assert.equal(map.props.style.display,i===0?'flex':'none');
  }
 }
 await act(async()=>root.root.findAllByType('Button')[1].props.onPress());
 assert.equal(root.root.findByType('Empire').parent.props.style.display,'flex');
 const buttons=()=>root.root.findAllByType('Button');
 assert.equal(buttons()[0].props.disabled,true);
 await act(async()=>buttons().at(-1).props.onPress());
 assert.equal(buttons()[2].props.accessibilityState.selected,true);
 const swipe=()=>root.root.findAllByType('View').find(v=>v.props.onPanResponderRelease).props;
 assert.equal(swipe().onMoveShouldSetPanResponderCapture(null,{dx:60,dy:2,numberActiveTouches:1}),true);
 assert.equal(swipe().onMoveShouldSetPanResponderCapture(null,{dx:2,dy:60,numberActiveTouches:1}),false);
 await act(async()=>swipe().onPanResponderRelease(null,{dx:-70}));
 assert.equal(buttons()[3].props.accessibilityState.selected,true);
 await act(async()=>swipe().onPanResponderRelease(null,{dx:70}));
 assert.equal(buttons()[2].props.accessibilityState.selected,true);
 await act(()=>root.unmount());
 console.log('All ten completed Wonders and empire navigable twice below current unlock threshold');
})().catch(e=>{console.error(e);process.exitCode=1});
