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
function mail(p,pre){return (pre||'')+String(p).replace(/\D/g,'').replace(/^(963|0+)/,'')+'@'+(pre?'driver.':'')+'khedni.app'}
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
