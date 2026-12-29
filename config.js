// ===== عدّل هون: بيانات Firebase (من لوحة Firebase ← إعدادات المشروع) =====
const firebaseConfig = {
  apiKey: "AIzaSyBlyhMLILhHlVybtb8yDwd3odLI3ay3nR0",
  authDomain: "khedni-eb849.firebaseapp.com",
  projectId: "khedni-eb849",
  storageBucket: "khedni-eb849.firebasestorage.app",
  messagingSenderId: "413010727772",
  appId: "1:413010727772:web:4c603f0c972f95097ce799"
};
// ===== التسعيرة =====
const PRICING = { base: 0, perKm: 200, vip: 1.1, round: 10, currency: "ل.س" };  // الكيلومتر 200، وVIP زيادة 10%
// ===== OneSignal (الإشعارات): ضع الـ App ID هنا =====
const ONESIGNAL_APP_ID = "0c34677f-9471-499d-aff7-cf0ea2a59f36";
// ===== رقم واتساب الإدارة (بدون +) =====
const ADMIN_WHATSAPP = "963934845767";
const fbApp = window.APP ? firebase.initializeApp(firebaseConfig, window.APP) : firebase.initializeApp(firebaseConfig);
const db = fbApp.firestore();
const auth = fbApp.auth();
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mail(p,pre,g){return (pre||'')+String(p).replace(/\D/g,'').replace(/^(963|0+)/,'')+(g?'_'+g:'')+'@'+(pre?'driver.':'')+'khedni.app'}
const phoneKey=(p,pre)=>(pre||'')+String(p).replace(/\D/g,'').replace(/^(963|0+)/,'');
// رقم "جيل" الحساب: الإدارة بترفعه لما الزبون ينسى كلمة السر، فيسجّل حساباً جديداً بنفس الرقم
async function mailFor(p,pre){let g=0;try{const s=await db.collection('phones').doc(phoneKey(p,pre)).get();if(s.exists)g=s.data().gen||0}catch(e){}return mail(p,pre,g)}
const STATUS = {new:"بانتظار سائق",accepted:"السائق بالطريق إليك",arrived:"السائق وصل",done:"انتهت الرحلة",cancelled:"ملغاة"};
function km(a,b){const R=6371,r=x=>x*Math.PI/180,dLa=r(b.lat-a.lat),dLo=r(b.lng-a.lng);
const h=Math.sin(dLa/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(h))*1.3}
const CITIES={'دمشق':[33.5138,36.2765],'ريف دمشق':[33.5716,36.4012],'حلب':[36.2021,37.1343],'حمص':[34.7324,36.7137],'حماة':[35.1318,36.7578],'اللاذقية':[35.5317,35.7921],'طرطوس':[34.8890,35.8866],'إدلب':[35.9306,36.6339],'دير الزور':[35.3359,40.1408],'الرقة':[35.9528,39.0079],'الحسكة':[36.5024,40.7477],'درعا':[32.6189,36.1021],'السويداء':[32.7090,36.5695],'القنيطرة':[33.1260,35.8240]};  // المحافظات السورية الـ14
// نصف أبعاد خريطة كل مدينة بالدرجات [خط العرض، خط الطول] حول مركزها. عدّلها إذا بدك توسّع أو تضيّق مدينة.
const CITY_R={'دمشق':[0.16,0.17],'ريف دمشق':[0.25,0.30],'حلب':[0.12,0.15],'حمص':[0.10,0.12],'حماة':[0.08,0.09],'اللاذقية':[0.09,0.10],'طرطوس':[0.08,0.08],'إدلب':[0.07,0.08],'دير الزور':[0.08,0.09],'الرقة':[0.08,0.09],'الحسكة':[0.07,0.08],'درعا':[0.07,0.08],'السويداء':[0.06,0.07],'القنيطرة':[0.06,0.07]};
const BOUNDS=[0.5].concat(Array.from({length:100},(_,i)=>i+1));
let PT=null;
function price(d){if(PT&&PT.table&&PT.table.length===BOUNDS.length){for(let i=0;i<BOUNDS.length;i++)if(d<=BOUNDS[i])return PT.table[i];return PT.table[BOUNDS.length-1]+(d-100)*PRICING.perKm}
 return PRICING.base+d*PRICING.perKm}
const rnd=x=>Math.round(x/PRICING.round)*PRICING.round;

// ===== نوافذ التنبيه والتأكيد بتصميم خدني (بدل نوافذ المتصفح) =====
(function(){
 let el=null,q=Promise.resolve();
 function build(){if(el)return;const st=document.createElement('style');st.textContent=`
 .uim{position:fixed;inset:0;background:rgba(20,20,20,.45);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);z-index:100000;display:none;align-items:center;justify-content:center;padding:22px;opacity:0;transition:opacity .15s}
 .uim.on{opacity:1}
 .uib{background:#fff;border-radius:22px;padding:22px 20px 16px;width:100%;max-width:360px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.25);transform:scale(.92);transition:transform .15s;font-family:Cairo,sans-serif;direction:rtl;color:#1f1f1f;box-sizing:border-box}
 .uim.on .uib{transform:scale(1)}
 .uii{width:54px;height:54px;border-radius:50%;background:#fff1e3;color:#ff7a00;font-size:30px;font-weight:700;display:flex;align-items:center;justify-content:center;margin:0 auto 10px;line-height:1}
 .uii.d{background:#ffebee;color:#e53935}
 .uit{font-size:16px;line-height:1.8;white-space:pre-line;margin-bottom:14px;word-break:break-word}
 .uiw{width:100%;box-sizing:border-box;border:0;background:#f2f2f2;border-radius:12px;padding:12px;font:inherit;margin:0 0 12px;text-align:right;color:#1f1f1f;-webkit-user-select:text;user-select:text}
 .uibt{display:flex;gap:8px}.uibt button{flex:1;width:auto;border:0;border-radius:14px;padding:13px;margin:0;font:inherit;font-weight:700;font-size:16px;cursor:pointer}
 .uiok{background:#ff7a00;color:#fff}.uino{background:#eee;color:#555}.uid{background:#e53935;color:#fff}`;
 document.head.appendChild(st);
 el=document.createElement('div');el.className='uim';
 el.innerHTML='<div class="uib"><div class="uii"></div><div class="uit"></div><input class="uiw" style="display:none"><div class="uibt"></div></div>';
 document.body.appendChild(el)}
 function run(o){return new Promise(res=>{build();
  const ic=el.querySelector('.uii'),tx=el.querySelector('.uit'),inp=el.querySelector('.uiw'),bt=el.querySelector('.uibt');
  ic.textContent=o.icon||'!';ic.className='uii'+(o.danger?' d':'');tx.textContent=o.text;
  inp.style.display=o.input?'block':'none';inp.value=o.def||'';inp.placeholder=o.ph||'';bt.innerHTML='';
  const done=v=>{document.removeEventListener('keydown',key);el.classList.remove('on');setTimeout(()=>{el.style.display='none';res(v)},150)};
  const val=()=>o.input?inp.value.trim():true;
  const mk=(t,c,f)=>{const b=document.createElement('button');b.type='button';b.className=c;b.textContent=t;b.onclick=f;bt.appendChild(b);return b};
  const ok=mk(o.ok||'حسناً',o.danger?'uid':'uiok',()=>done(val()));
  if(o.no)mk(o.no,'uino',()=>done(o.input?null:false));
  const key=e=>{if(e.key=='Enter')ok.click();else if(e.key=='Escape')done(o.input?null:(o.no?false:true))};
  document.addEventListener('keydown',key);
  el.style.display='flex';requestAnimationFrame(()=>{el.classList.add('on');if(o.input)inp.focus()})})}
 const show=o=>{q=q.then(()=>run(o));return q};
 window.alert=m=>{show({text:String(m),icon:'!',ok:'حسناً'})};
 window.uiConfirm=(m,ok,danger)=>show({text:String(m),icon:'؟',ok:ok||'تأكيد',no:'إلغاء',danger:!!danger});
 window.uiPrompt=(m,def,ph)=>show({text:String(m),icon:'✎',input:true,def:def||'',ph:ph||'',ok:'حفظ',no:'إلغاء'});
})();
