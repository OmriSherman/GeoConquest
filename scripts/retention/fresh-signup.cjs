const assert=require('node:assert/strict'),fs=require('fs'),ts=require('../../node_modules/typescript');
global.__DEV__=true;
const original=new Map([['intro','guest-progress'],['registered','1'],['account-cache','owned-all'],['pending-mutations','unsynced'],['starter/original','pending-reward']]);
const data=new Map(original);
let fail=false,calls=0;
const mocks={
 '@react-native-async-storage/async-storage':{getItem:async k=>data.get(k)??null,setItem:async(k,v)=>data.set(k,v),removeItem:async k=>data.delete(k)},
 './retention':{INTRO:'intro'},
 './supabase':{supabase:{auth:{signOut:async options=>{assert.deepEqual(options,{scope:'local'});calls++;return {error:fail?new Error('offline'):null};}}}},
};
const out={};
new Function('exports','require',ts.transpileModule(fs.readFileSync('app/lib/freshSignupTest.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText)(out,k=>mocks[k]);
(async()=>{
 await out.beginFreshSignupTest('original');
 assert.equal(data.has('intro'),false);
 for(const [key,value] of original) if(key!=='intro') assert.equal(data.get(key),value);
 assert.ok(data.has(out.FRESH_SIGNUP_TEST));
 assert.equal(JSON.parse(data.get('@geo/dev/pre-signup-test/original')).intro,'guest-progress');
 data.set('intro','new-progress');
 const marker=data.get(out.FRESH_SIGNUP_TEST);
 fail=true;
 await assert.rejects(out.beginFreshSignupTest('test'));
 assert.equal(data.get('intro'),'new-progress');
 assert.equal(data.get(out.FRESH_SIGNUP_TEST),marker);
 global.__DEV__=false;
 await assert.rejects(out.beginFreshSignupTest('original'),/Developer/);
 assert.equal(calls,2);
 console.log('Fresh signup reset preserves account data, backs up guest progress, uses local sign-out and restores on failure.');
})().catch(e=>{console.error(e);process.exitCode=1});
