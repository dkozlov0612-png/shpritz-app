// Вход клиента: почта с паролем или Google. Данные лежат в users/{uid}, читает их только сам клиент
import {FS} from './store.js';
let cfg=null,a=null;try{a=JSON.parse(localStorage.shpritzUser||'null')}catch{}
export const user=()=>a;
const keep=()=>{try{a?localStorage.shpritzUser=JSON.stringify(a):delete localStorage.shpritzUser}catch{}};
const conf=async()=>{if(cfg)return cfg;const r=await fetch('/__/firebase/init.json');const j=await r.json();if(!j.apiKey)throw Error('Не получилось. Попробуйте позже.');return cfg=j};
const ER={EMAIL_NOT_FOUND:'Неверная почта или пароль.',INVALID_PASSWORD:'Неверная почта или пароль.',INVALID_LOGIN_CREDENTIALS:'Неверная почта или пароль.',INVALID_EMAIL:'Проверьте адрес почты.',EMAIL_EXISTS:'Такая почта уже есть. Нажмите «Войти».',WEAK_PASSWORD:'Пароль слишком простой.',TOO_MANY_ATTEMPTS_TRY_LATER:'Слишком много попыток. Подождите несколько минут.',CREDENTIAL_TOO_OLD_LOGIN_AGAIN:'Войдите заново и повторите.'};
const idp=async(m,b)=>{const c=await conf(),r=await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${m}?key=${c.apiKey}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}),j=await r.json().catch(()=>({}));if(!r.ok)throw Error(ER[(j.error?.message||'').split(' ')[0]]||'Не получилось. Попробуйте позже.');return j};
const set=j=>{a={uid:j.localId,mail:j.email,id:j.idToken,rt:j.refreshToken,exp:Date.now()+j.expiresIn*1e3};keep()};
// короткий логин admin это почта admin@shpritz.lv; права всё равно проверяет база
export const isAdminLogin=l=>/^(admin|админ)$/i.test(l.trim());
const mailOf=l=>isAdminLogin(l)?'admin@shpritz.lv':l.trim();
export const mailIn=async(login,password,fresh)=>{const email=mailOf(login);if(!/^\S+@\S+\.\S+$/.test(email)||fresh&&/@shpritz\.lv$/i.test(email))throw Error('Проверьте адрес почты.');await enter(email,password,fresh)};
const enter=async(email,password,fresh)=>set(await idp(fresh?'signUp':'signInWithPassword',{email,password,returnSecureToken:true}));
export const isAdmin=async()=>{const r=await fetch(FS+'/admins/'+a.uid,{headers:{authorization:'Bearer '+await token()}});return r.ok};
export const resetPw=email=>idp('sendOobCode',{requestType:'PASSWORD_RESET',email});
let sdk=null;
// загружаем заранее: iPhone открывает окно Google только сразу по нажатию
export const prepGoogle=()=>sdk??=(async()=>{const V='https://www.gstatic.com/firebasejs/10.12.2/',[{initializeApp},m]=await Promise.all([import(V+'firebase-app.js'),import(V+'firebase-auth.js')]),au=m.getAuth(initializeApp(await conf()));au.languageCode=document.documentElement.lang;return{m,au}})().then(x=>sdk=x).catch(()=>{sdk=null});
export const googleReady=()=>!!sdk?.au;
export const googleIn=async()=>{const{m,au}=sdk;let r;try{r=await m.signInWithPopup(au,new m.GoogleAuthProvider())}catch(e){if(/closed|cancelled/.test(e.code||''))return false;throw Error(/blocked/.test(e.code||'')?'Телефон не дал открыть окно Google. Попробуйте в Safari или войдите по почте.':'Google не ответил. Попробуйте ещё раз или войдите по почте.')}
 a={uid:r.user.uid,mail:r.user.email,id:await r.user.getIdToken(),rt:r.user.refreshToken,exp:Date.now()+33e5};keep();return true};
export const signOut=()=>{a=null;keep();try{delete localStorage.shpritzAdmin;delete localStorage.shpritzMode}catch{}};
const token=async()=>{if(!a)throw Error('out');if(a.exp>Date.now()+6e4)return a.id;const r=await fetch('https://securetoken.googleapis.com/v1/token?key='+(await conf()).apiKey,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:a.rt})});if(!r.ok){if(r.status===400)signOut();throw Error('out')}const j=await r.json();a={...a,id:j.id_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1e3};keep();return a.id};
const doc=async(method,body)=>{const r=await fetch(FS+'/users/'+a.uid,{method,keepalive:method==='PATCH'&&JSON.stringify(body).length<6e4,headers:{authorization:'Bearer '+await token(),'content-type':'application/json'},body:body&&JSON.stringify(body)});if(r.status===404)return null;if(!r.ok)throw Error('db '+r.status);return r.json()};
export const pull=async()=>{const d=await doc('GET');return d?.fields?.j?{at:+d.fields.at.integerValue,data:JSON.parse(d.fields.j.stringValue)}:null};
export const push=(data,at)=>doc('PATCH',{fields:{j:{stringValue:JSON.stringify(data)},at:{integerValue:String(at)}}});
export const remove=async()=>{await doc('DELETE');await idp('delete',{idToken:await token()});signOut()};
