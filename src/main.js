import './style.css';
import { loadState, saveState, persist } from './store.js';
import { makeAI, aiError } from './ai.js';
import { lookupBarcode, hasDetector, detect } from './food.js';
import { loadKatalog, searchKatalog } from './katalog.js';
import { LENGTHS, WORK, REST, READY, build, kcalFor, unlockSound, beep, keepAwake } from './schnell.js';
import { CATALOG, categoryOf } from './zutaten.js';

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
const parse=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const monday=d=>addD(d,-((d.getDay()+6)%7));
const wdi=d=>(d.getDay()+6)%7;
const WD=['Mo','Di','Mi','Do','Fr','Sa','So'];
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
function isoWeek(d){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return[t.getUTCFullYear(),Math.ceil(((t-y)/864e5+1)/7)]}
let TODAY=iso(new Date());
const num=n=>Math.round(+n||0).toLocaleString('de-DE');
const eur=n=>(+n||0).toFixed(2).replace('.',',')+' €';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const cap=v=>v?v[0].toUpperCase()+v.slice(1):v;
const obj=props=>({type:'object',properties:props,required:Object.keys(props),additionalProperties:false});
const N_=()=>({type:'number'}),S_=()=>({type:'string'});

/* ---------- Stammdaten ---------- */
const EQUIP=[['kh','Kurzhanteln'],['matte','Yogamatte'],['band','Flexbänder'],['stuhl','Stuhl']];
const WORKOUTS={
 A:{n:'Ganzkörper A',min:35,kcal:240,ex:[['Goblet Squat','3 × 12','kh'],['Liegestütze','3 × 8–12','matte'],['Rumänisches Kreuzheben','3 × 12','kh'],['Einarmiges Rudern, Hand auf dem Stuhl','3 × 12 je Seite','kh stuhl'],['Band Pull-Aparts','3 × 15','band'],['Plank','3 × 45 s','matte']]},
 B:{n:'Ganzkörper B',min:35,kcal:240,ex:[['Bulgarian Split Squat am Stuhl','3 × 10 je Seite','stuhl kh'],['Schulterdrücken stehend','3 × 10','kh'],['Hip Thrust, Rücken am Stuhl','3 × 12','stuhl kh'],['Dips am Stuhl','3 × 10','stuhl'],['Monster Walk mit Band','3 × 12 Schritte je Seite','band'],['Dead Bug','3 × 10 je Seite','matte']]},
 M:{n:'Mobility',min:15,kcal:60,ex:[['Katze-Kuh','2 × 10','matte'],["World's Greatest Stretch",'2 × 5 je Seite','matte'],['Hüftbeuger-Dehnung im Kniestand','2 × 45 s','matte'],['Schulterkreisen mit Band','2 × 12','band']]}};
const WP_CYCLE=['A','B','M',null];
const STARTER=[
 {id:'curry',n:'Linsen-Curry mit Reis',k:640,t:'35 min',p:28,c:92,f:16,tags:['vegan','Meal-Prep'],ing:[['Rote Linsen','Nudeln, Reis & Getreide'],['Kokosmilch light','Vorrat & Konserven'],['Tomaten (Dose)','Vorrat & Konserven'],['Spinat','Obst & Gemüse'],['Ingwer','Obst & Gemüse'],['Reis','Nudeln, Reis & Getreide']],steps:[]},
 {id:'shak',n:'Shakshuka mit Feta',k:480,t:'25 min',p:26,c:30,f:28,tags:['vegetarisch','eine Pfanne'],ing:[['Eier','Milch & Käse'],['Paprika rot','Obst & Gemüse'],['Tomaten (Dose)','Vorrat & Konserven'],['Feta','Milch & Käse'],['Fladenbrot','Brot & Backwaren']],steps:[]},
 {id:'bowl',n:'Hähnchen-Bowl mit Süßkartoffel',k:610,t:'30 min',p:45,c:58,f:18,tags:['proteinreich'],ing:[['Hähnchenbrust','Fleisch, Fisch & Tofu'],['Süßkartoffel','Obst & Gemüse'],['Brokkoli','Obst & Gemüse'],['Joghurt','Milch & Käse'],['Sesam','Vorrat & Konserven']],steps:[]},
 {id:'oats',n:'Overnight Oats mit Beeren',k:420,t:'5 min',p:18,c:62,f:11,tags:['Frühstück'],ing:[['Haferflocken','Nudeln, Reis & Getreide'],['Skyr','Milch & Käse'],['Beeren (TK)','Tiefkühl']],steps:[]}];
const CATS={'Obst & Gemüse':'#2e9e4f','Brot & Backwaren':'#b07a3c','Milch & Käse':'#2f7de1','Fleisch, Fisch & Tofu':'#e0453a','Tiefkühl':'#2aa5c0','Nudeln, Reis & Getreide':'#c27c0e','Vorrat & Konserven':'#e8780c','Gewürze & Öle':'#8e5b3c','Snacks & Süßes':'#e03a6f','Getränke':'#5856d6','Haushalt & Drogerie':'#7d7d83','Sonstiges':'#7d7d83'};
const PLACE={'Obst & Gemüse':'Obst & Gemüse','Brot & Backwaren':'Vorratsschrank','Milch & Käse':'Kühlschrank','Fleisch, Fisch & Tofu':'Kühlschrank','Tiefkühl':'Tiefkühler','Nudeln, Reis & Getreide':'Vorratsschrank','Vorrat & Konserven':'Vorratsschrank','Gewürze & Öle':'Gewürzregal','Snacks & Süßes':'Vorratsschrank','Getränke':'Getränke','Haushalt & Drogerie':'Haushalt','Sonstiges':'Vorratsschrank'};
const PLACES=['Kühlschrank','Obst & Gemüse','Tiefkühler','Vorratsschrank','Gewürzregal','Getränke','Haushalt'];
const CATKEYS=Object.keys(CATS);
function catOf(n,fb){return categoryOf(n)||(CATS[fb]?fb:'Sonstiges')}

const ACT={sitzend:1.25,leicht:1.4,aktiv:1.55},ADJ={abnehmen:-400,halten:0,aufbauen:250};
const ACTN={sitzend:'Sitzend (Büro)',leicht:'Leicht aktiv',aktiv:'Viel auf den Beinen'},GOALN={abnehmen:'Fett verlieren',halten:'Gewicht halten',aufbauen:'Muskeln aufbauen'};
const CATN={gen:'Allgemein',fit:'Fitness',food:'Ernährung',learn:'Lernen'};
const REPN={none:'Nie',daily:'Täglich',weekly:'Wöchentlich',monthly:'Monatlich'};
const CHECK='<svg viewBox="0 0 14 14"><path d="M3 7.5l2.6 2.6L11 4.2"/></svg>';

/* ---------- Zustand ---------- */
const blankPage=()=>({h:1000,strokes:[],imgs:[],texts:[]});
function fresh(){return{v:3,tab:'kal',mode:'tag',sel:TODAY,tool:'hand',lastDraw:'pen',color:'ink',paper:'dots',
 pages:{},food:{days:{}},fsub:'plan',meals:{},planOff:0,q:'',rsub:'',list:[],inv:[],saved:[],recipes:JSON.parse(JSON.stringify(STARTER)),
 equip:{kh:1,matte:1,band:1,stuhl:1},wp:['A','M','B','M','A',null,'M'],done:[],items:[],checks:{},ai:null,
 quick:{log:[],turn:0,gear:0,mute:0,easy:{}},
 me:{w:75,h:180,a:27,sex:'m',act:'sitzend',goal:'halten',demo:1},
 set:{kh:'',theme:'system',key:''}}}
function migrate(s){if(!s||typeof s!=='object'||s.v!==3)return null;const f=fresh();
 for(const k of Object.keys(f))if(s[k]===undefined)s[k]=f[k];
 s.set={...f.set,...s.set};s.quick={...f.quick,...s.quick};s.food.days=s.food.days||{};s.saved.forEach(x=>{if(x.st==='busy')x.st=''});return s}
let S=fresh(),AI=null,aiBusy={},armed=null;
let cam=null,wk=null,qk=null,qkT=null,timer=null,copied=false,add=null,fe=null,ri=null,zi=null;
let kat={all:null,busy:false,err:false,q:'',src:'',tag:'',n:24};
let saveT=null;
function save(){clearTimeout(saveT);saveT=setTimeout(flush,400)}
function flush(){clearTimeout(saveT);saveT=null;return saveState(S).catch(e=>{console.error(e);toast('Speichern fehlgeschlagen. Speicher voll?')})}
function setAI(){AI=makeAI((S.set.key||'').trim())}

/* ---------- KI ---------- */
const profileTxt=()=>{const m=S.me;return `${m.sex==='w'?'weiblich':'männlich'}, ${m.a} Jahre, ${m.h} cm, ${m.w} kg, Alltag: ${ACTN[m.act]}, Ziel: ${GOALN[m.goal]}`};
const equipTxt=()=>EQUIP.filter(([k])=>S.equip[k]).map(([k,n])=>k==='kh'&&S.set.kh?`${n} (${S.set.kh})`:n).join(', ')||'keine';
const planTxt=()=>S.wp.map((w,i)=>WD[i]+': '+(w?WORKOUTS[w].n+' ('+WORKOUTS[w].min+' min)':'Pause')).join('; ')+'. Wiederkehrende Fitness-Ziele: '+(S.items.filter(it=>it.type==='todo'&&it.cat==='fit').map(it=>it.t+' ('+(repTxt(it)||'einmalig')+')').join(', ')||'keine');
function needs(){const m=S.me,bmr=10*m.w+6.25*m.h-5*m.a+(m.sex==='w'?-161:5),kcal=Math.round((bmr*ACT[m.act]+ADJ[m.goal])/10)*10;
 if(S.ai)return{...S.ai,src:'KI'};const p=Math.round(m.w*(m.goal==='aufbauen'?2:1.8)),f=Math.round(kcal*.27/9);return{kcal,p,f,c:Math.round((kcal-p*4-f*9)/4),fiber:30,water:Math.round(m.w*.035*10)/10,src:'Formel'}}
async function aiEstimate(it){
 const r=await AI.json(`Du schätzt Energieverbrauch für eine Fitness-App. Person: ${profileTxt()}. Aktivität: "${it.t}". Ausrüstung zu Hause: ${equipTxt()}. Schätze den zusätzlichen Kalorienverbrauch für EINE Durchführung, realistisch und eher konservativ. "hinweis": höchstens 12 Wörter auf Deutsch, z. B. welche Muskeln.`,
  {schema:obj({kcal:N_(),minuten:N_(),hinweis:S_()})});
 return{kcal:Math.max(0,Math.round(+r.kcal||0)),hint:String(r.hinweis||'').slice(0,120)}}
async function aiNeeds(){const r=await AI.json(`Du bist Ernährungsberater in einer persönlichen Planner-App. Person: ${profileTxt()}. Trainingsplan pro Woche: ${planTxt()}. Berechne den täglichen Grundbedarf an einem trainingsfreien Tag inklusive Zielanpassung (Training wird an Trainingstagen separat dazugerechnet). "warum": höchstens 40 Wörter Deutsch. "tipps": 3 kurze konkrete Tipps auf Deutsch.`,
  {effort:'medium',schema:obj({kcal:N_(),protein_g:N_(),kh_g:N_(),fett_g:N_(),ballaststoffe_g:N_(),wasser_l:N_(),warum:S_(),tipps:{type:'array',items:S_()}})});
 return{kcal:Math.round(+r.kcal),p:Math.round(+r.protein_g),c:Math.round(+r.kh_g),f:Math.round(+r.fett_g),fiber:Math.round(+r.ballaststoffe_g),water:+r.wasser_l,why:String(r.warum||''),tips:(r.tipps||[]).slice(0,3).map(String)}}
async function aiFood(txt){const r=await AI.json(`Schätze die Nährwerte für diese Mahlzeit, so wie die Person sie beschreibt: "${txt}". Nimm übliche deutsche Portionsgrößen an, wenn nichts angegeben ist. "name": kurzer deutscher Name der Mahlzeit. "annahme": höchstens 12 Wörter, welche Menge du angenommen hast.`,
  {schema:obj({name:S_(),kcal:N_(),protein_g:N_(),kh_g:N_(),fett_g:N_(),annahme:S_()})});
 return{n:String(r.name||txt).slice(0,60),k:Math.round(+r.kcal||0),p:Math.round(+r.protein_g||0),c:Math.round(+r.kh_g||0),f:Math.round(+r.fett_g||0),hint:String(r.annahme||'')}}
async function aiBon(blob){const r=await AI.json(`Lies diesen Kassenbon. Liste nur Lebensmittel und Haushaltsartikel, keine Pfand-, Rabatt- oder Summenzeilen. Nutze kurze deutsche Alltagsnamen ohne Marke (z. B. "Skyr", "Paprika rot", "Hähnchenbrust"). "menge": Stückzahl. "preis": Gesamtpreis der Zeile in Euro.`,
  {images:[blob],effort:'medium',schema:obj({artikel:{type:'array',items:obj({name:S_(),menge:N_(),preis:N_()})}})});
 return(r.artikel||[]).map(x=>[String(x.name||'').slice(0,40),Math.max(1,Math.round(+x.menge||1)),+x.preis||0]).filter(x=>x[0])}
async function aiEan(blob){const r=await AI.json('Auf dem Foto ist ein Barcode (EAN/UPC). Lies die Ziffern darunter ab. Wenn du keinen Barcode erkennst, gib einen leeren String zurück.',{images:[blob],schema:obj({ean:S_()})});
 return String(r.ean||'').replace(/\D/g,'')}
/* Rezepte aus geteilten Links, Texten und Screenshots */
const URL_RE=/https?:\/\/[^\s<>"'„“]+/i;
function hostOf(u){try{return new URL(u).hostname.replace(/^www\.|^m\.|^vm\.|^vt\./g,'')}catch(e){return ''}}
function srcName(u){const h=hostOf(u);return /instagram/.test(h)?'Instagram':/tiktok/.test(h)?'TikTok':/youtu/.test(h)?'YouTube':/facebook|fb\.watch/.test(h)?'Facebook':/pinterest|pin\.it/.test(h)?'Pinterest':h}
const isSocial=u=>/^(Instagram|TikTok|YouTube|Facebook|Pinterest)$/.test(srcName(u));
// Zusätzliche Adressen, unter denen die Beschreibung (Caption) eines Reels oder Videos ohne Login lesbar ist.
function captionUrls(u){const h=hostOf(u),out=[];
 if(/tiktok\.com/.test(h))out.push('https://www.tiktok.com/oembed?url='+encodeURIComponent(u));
 if(/instagram\.com/.test(h)){const m=u.match(/instagram\.com\/(?:[^/?#]+\/)?(?:p|reels?|tv)\/([\w-]+)/);if(m)out.push(`https://www.instagram.com/p/${m[1]}/embed/captioned/`)}
 if(/youtu/.test(h))out.push('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent(u));
 return out}
const dataToBlob=d=>fetch(d).then(r=>r.blob());
async function aiRecipe(x){const url=(x.url||'').trim(),text=(x.text||'').trim(),imgs=x.imgs||[];
 const parts=[];
 if(url){parts.push(`Link (${srcName(url)}): ${url}\nLade ihn mit dem web_fetch-Tool.`);
  const cu=captionUrls(url);if(cu.length)parts.push(`Das ist ein Social-Media-Beitrag. Die Seite selbst ist oft hinter einem Login. Lies dann die Beschreibung (Caption) über diese Adresse${cu.length>1?'n':''}:\n${cu.join('\n')}`)}
 if(text)parts.push(`Mitgeteilter Text:\n"""\n${text.slice(0,12000)}\n"""`);
 if(imgs.length)parts.push(`Angehängt: ${imgs.length} Screenshot${imgs.length>1?'s':''} (z. B. aus dem Video, der Beschreibung oder einer Website). Lies das Rezept auch daraus.`);
 const r=await AI.json(`Jemand hat Food-Content in seiner Rezept-App gespeichert und möchte daraus ein Rezept.\n\n${parts.join('\n\n')}
Gib das Rezept auf Deutsch zurück. Nährwerte und Kalorien pro Portion schätzen, falls nicht angegeben. "zeit" z. B. "30 min". "tags": 1 bis 3 kurze Schlagworte. Zutaten mit kurzen deutschen Alltagsnamen ohne Marke, "menge" z. B. "200 g", Kategorie aus der Liste. "schritte": kurze Arbeitsschritte.
Stehen im Beitrag nur Zutaten ohne Mengen oder ohne Schritte, ergänze übliche Mengen und Schritte und schreib das in "hinweis" (höchstens 12 Wörter, sonst leer). Erfinde aber kein Gericht: Wenn du den Inhalt des Beitrags nicht lesen konntest oder kein Gericht erkennbar ist, setze "ok" auf false.`,
  {web:!!url,images:await Promise.all(imgs.map(dataToBlob)),effort:'medium',maxTokens:8000,schema:obj({ok:{type:'boolean'},name:S_(),portionen:N_(),kcal_portion:N_(),protein_g:N_(),kh_g:N_(),fett_g:N_(),zeit:S_(),tags:{type:'array',items:S_()},
   zutaten:{type:'array',items:obj({name:S_(),menge:S_(),kategorie:{type:'string',enum:CATKEYS}})},schritte:{type:'array',items:S_()},hinweis:S_()})});
 if(!r.ok||!r.name)return null;
 return{id:uid(),n:r.name.slice(0,60),k:Math.round(+r.kcal_portion||0),t:r.zeit||'',p:Math.round(+r.protein_g||0),c:Math.round(+r.kh_g||0),f:Math.round(+r.fett_g||0),tags:(r.tags||[]).slice(0,3),
  ing:(r.zutaten||[]).map(z=>[z.name,z.kategorie,z.menge]),steps:r.schritte||[],url,src:url?srcName(url):'',note:r.hinweis||''}}
// Etwas Geteiltes (Link, Text, Bilder) in "Gemerkt" ablegen und, wenn ein Schlüssel da ist, gleich ein Rezept daraus machen.
async function addShared(d){let title=String(d.title||'').trim(),text=String(d.text||'').trim(),url=String(d.url||'').trim();
 if(!url){const m=(text.match(URL_RE)||title.match(URL_RE));if(m)url=m[0].replace(/[).,;!?]+$/,'')}
 if(url){text=text.split(url).join(' ').trim();title=title.split(url).join(' ').trim()}
 if(title&&text.includes(title))title='';
 const imgs=[];for(const b of (d.imgs||[]).slice(0,4)){try{imgs.push((await loadImage(b,1200)).toDataURL('image/jpeg',.7))}catch(e){}}
 if(!url&&!text&&!title&&!imgs.length){toast('Da war nichts drin');return null}
 if(url&&(S.saved.some(x=>x.url===url)||S.recipes.some(r=>r.url===url))){toast('Hast du schon gespeichert');S.tab='food';S.fsub='rezepte';S.rsub='';render();return null}
 const it={id:uid(),url,title:title.slice(0,120),text:text.slice(0,12000),imgs,d:TODAY,st:''};
 upd(()=>{S.saved.unshift(it);S.tab='food';S.fsub='rezepte';S.rsub=''});
 setTimeout(()=>{const el=$('gemerkt');el&&el.scrollIntoView({block:'start'})},60);
 if(AI)runSaved(it.id);else toast('Gemerkt. Mit API-Schlüssel macht die KI ein Rezept daraus.');
 return it}
function runSaved(id){const it=S.saved.find(x=>x.id===id);if(!it||!AI||it.st==='busy')return;it.st='busy';it.err='';render();
 aiRecipe(it).then(r=>{const x=S.saved.find(x=>x.id===id);if(!x)return;
  if(!r){x.st='err';x.err=x.imgs.length||x.text?'Kein Rezept erkannt. Füg mehr Text oder Screenshots hinzu.':'Den Beitrag konnte die KI nicht lesen. Füg die Beschreibung oder Screenshots hinzu.';save();return}
  S.recipes.unshift(r);S.saved=S.saved.filter(y=>y.id!==id);save();toast(r.n+' gespeichert')})
 .catch(e=>{const x=S.saved.find(x=>x.id===id);if(x){x.st='err';x.err=aiError(e);save()}})
 .finally(()=>{const x=S.saved.find(x=>x.id===id);if(x&&x.st==='busy')x.st='';render()})}
async function pasteShared(){let t='';try{t=await navigator.clipboard.readText()}catch(e){}
 if(!t.trim()){ri={src:'',imgs:[]};sheet();toast('Zwischenablage leer. Füg den Link hier ein.');return}
 addShared({text:t})}
async function takeShare(){const p=new URLSearchParams(location.search);let d=null;
 try{if(p.has('shared')&&'caches' in window){const c=await caches.open('lockin-share'),u=n=>new URL(n,document.baseURI).href,r=await c.match(u('shared.json'));
   if(r){const j=await r.json(),imgs=[];for(let i=0;i<(j.n||0);i++){const x=await c.match(u('shared-'+i));if(x)imgs.push(await x.blob())}d={...j,imgs}}
   await caches.delete('lockin-share')}
  else if(p.has('url')||p.has('text')||p.has('title'))d={title:p.get('title')||'',text:p.get('text')||'',url:p.get('url')||''};
 }catch(e){console.warn(e)}
 if(p.has('shared')||d)history.replaceState(null,'',location.pathname);
 if(d)await addShared(d)}
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
function runEstimate(id){const it=S.items.find(x=>x.id===id);if(!it||!AI)return;aiBusy[id]=1;render();
 aiEstimate(it).then(r=>{const x=S.items.find(x=>x.id===id);if(x&&r){x.kcal=r.kcal;x.ai=r.hint;save();toast(`KI: ${x.t} ≈ ${r.kcal} kcal`)}}).catch(e=>toast(aiError(e))).finally(()=>{delete aiBusy[id];render()})}

/* ---------- Helfer ---------- */
const inInv=n=>S.inv.some(x=>x.n.toLowerCase()===n.toLowerCase());
function invAdd(n,q){q=q||1;const x=S.inv.find(x=>x.n.toLowerCase()===n.toLowerCase());if(x){x.q+=q;x.d=TODAY}else S.inv.push({n,q,d:TODAY})}
function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>t.hidden=true,2800)}
function addItem(n,c){n=n.trim();if(!n)return;const ex=S.list.find(x=>x[0].toLowerCase()===n.toLowerCase());if(ex){ex[2]=0;return}S.list.unshift([n,catOf(n,c),0])}
const logOf=ds=>S.food.days[ds]||[];
function logAdd(e){(S.food.days[TODAY]||(S.food.days[TODAY]=[])).push({id:uid(),n:e.n,k:+e.k||0,p:+e.p||0,c:+e.c||0,f:+e.f||0})}
const recipe=id=>S.recipes.find(r=>r.id===id)||(kat.all||[]).find(r=>r.id===id);
function occurs(it,ds){if(ds<it.date)return false;if(it.rep==='daily')return true;if(it.rep==='weekly')return(it.days||[]).includes(wdi(parse(ds)));if(it.rep==='monthly')return parse(ds).getDate()===parse(it.date).getDate();return ds===it.date}
const repTxt=it=>it.rep==='weekly'?(it.days||[]).map(i=>WD[i]).join(', '):it.rep==='none'?'':REPN[it.rep].toLowerCase();
function burn(ds){let b=S.items.filter(it=>it.type==='todo'&&it.cat==='fit'&&+it.kcal&&(S.checks[it.id]||[]).includes(ds)).reduce((a,it)=>a+ +it.kcal,0);const w=S.wp[wdi(parse(ds))];if(w&&S.done.includes(ds))b+=WORKOUTS[w].kcal;return b+S.quick.log.filter(q=>q.d===ds).reduce((a,q)=>a+q.kcal,0)}
const trained=ds=>S.done.includes(ds)||S.quick.log.some(q=>q.d===ds);
function todoRows(ds,filter){const tds=S.items.filter(it=>it.type==='todo'&&occurs(it,ds)&&(!filter||filter(it)));
 return tds.map(it=>{const on=(S.checks[it.id]||[]).includes(ds),r=repTxt(it);return `<div class="row ${on?'on done':''}"><button class="check" data-act="todo" data-id="${it.id}" data-d="${ds}" aria-label="abhaken">${CHECK}</button><span class="label" data-act="edit" data-id="${it.id}">${esc(it.t)}<small>${[CATN[it.cat],r].filter(Boolean).join(' · ')}</small></span>${aiBusy[it.id]?'<span class="meta">✦ schätzt…</span>':it.cat==='fit'&&+it.kcal?`<span class="meta">${+it.kcal} kcal</span>`:''}</div>`}).join('')}
function events(ds){const i=wdi(parse(ds)),out=[];
 const w=S.wp[i];if(w)out.push(['',WORKOUTS[w].n+(S.done.includes(ds)?' ✓':''),'var(--green)']);
 S.quick.log.filter(q=>q.d===ds).forEach(q=>out.push(['',`Schnelltraining ${q.min} min ✓`,'var(--green)']));
 const r=recipe(S.meals[ds]);if(r)out.push(['','Essen: '+r.n,'var(--yfill)']);
 S.items.filter(it=>it.type!=='todo'&&occurs(it,ds)).forEach(it=>out.push([it.time,(it.type==='reminder'?'Erinnerung: ':'')+it.t,it.type==='reminder'?'var(--red)':'var(--blue)',it.id]));
 return out.sort((a,b)=>a[0].localeCompare(b[0]))}
const dots=ds=>`<span class="dots">${events(ds).slice(0,3).map(e=>`<i style="--c:${e[2]}"></i>`).join('')}</span>`;
const armBtn=(key,label,confirm,extra='')=>`<button class="link" style="color:var(--red)" data-act="arm" data-k="${esc(key)}" ${extra}>${armed===key?confirm:label}</button>`;

/* ---------- Kalender ---------- */
function pageKey(){const d=parse(S.sel);return S.mode==='tag'?S.sel:S.mode==='woche'?`W${isoWeek(d).join('-')}`:S.mode==='monat'?S.sel.slice(0,7):S.sel.slice(0,4)}
function getPage(){const k=pageKey();return S.pages[k]||(S.pages[k]=blankPage())}
function kalender(){
 const d=parse(S.sel);let title,sub,cal='';
 if(S.mode==='tag'){title=d.toLocaleDateString('de-DE',{weekday:'long'});sub=d.toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'});
  const m=monday(d);cal=`<div class="strip">${[...Array(7)].map((_,i)=>{const x=iso(addD(m,i));return `<button class="day ${x===TODAY?'today':''} ${x===S.sel?'sel':''}" data-act="pick" data-d="${x}"><small>${WD[i]}</small><b>${addD(m,i).getDate()}</b>${dots(x)}</button>`}).join('')}</div>`;
  const ev=events(S.sel);cal+=`<div class="list" style="margin-top:10px">${ev.length?ev.map(e=>`<div class="row ev" style="--c:${e[2]}" ${e[3]?`data-act="edit" data-id="${e[3]}"`:''}><time>${e[0]||'ganzt.'}</time><span class="bar"></span><span>${esc(e[1])}</span></div>`).join(''):'<div class="row"><span class="sub">Keine Termine. Ein freier Tag.</span></div>'}</div>`;
  const tr=todoRows(S.sel);cal+=`<h2>Zu erledigen</h2><div class="list">${tr||'<div class="row"><span class="sub">Nichts geplant. Mit + legst du ein Todo oder Ziel an.</span></div>'}</div>`}
 else if(S.mode==='woche'){const[y,w]=isoWeek(d),m=monday(d);title=`KW ${w}`;sub=`${m.getDate()}. ${MON[m.getMonth()]} bis ${addD(m,6).getDate()}. ${MON[addD(m,6).getMonth()]} ${y}`;
  cal=`<div class="list" style="margin-top:10px">${[...Array(7)].map((_,i)=>{const x=addD(m,i),xs=iso(x);return `<div class="row weekrow ${xs===TODAY?'today':''}" data-act="open" data-d="${xs}"><div class="d">${WD[i]}<b>${x.getDate()}</b></div><div class="evs">${events(xs).map(e=>`<span class="chip" style="--c:${e[2]}"><i></i>${e[0]} ${esc(e[1])}</span>`).join('')||'<span class="sub" style="margin:0">frei</span>'}</div></div>`}).join('')}</div>`}
 else if(S.mode==='monat'){title=MON[d.getMonth()];sub=String(d.getFullYear());cal=`<div class="month">${monthGrid(d)}</div>`}
 else{title=String(d.getFullYear());sub='Jahresübersicht';
  cal=`<div class="year">${MON.map((mn,mi)=>{const f=new Date(d.getFullYear(),mi,1),off=wdi(f),n=new Date(d.getFullYear(),mi+1,0).getDate();
   return `<button class="mini" data-act="openm" data-d="${iso(f)}"><h4>${mn.slice(0,3)}</h4><div class="g">${'<span></span>'.repeat(off)}${[...Array(n)].map((_,i)=>{const xs=iso(new Date(d.getFullYear(),mi,i+1));const pg=S.pages[xs];return `<span class="${xs===TODAY?'t':''} ${pg&&(pg.strokes.length||pg.texts.length||pg.imgs.length)?'has':''}">${i+1}</span>`}).join('')}</div></button>`}).join('')}</div>`}
 const pg=getPage(),T=S.tool;
 const tool=(id,svg,lab)=>`<button class="tool" data-act="tool" data-t="${id}" aria-pressed="${T===id}" aria-label="${lab}"><svg viewBox="0 0 24 24">${svg}</svg></button>`;
 const pageName={tag:'Tagesseite',woche:'Wochenseite',monat:'Monatsseite',jahr:'Jahresseite'}[S.mode];
 return `<div class="head"><div><h1>${esc(title)}</h1><p class="sub">${esc(sub)}</p></div><div class="nav"><button class="icon" data-act="step" data-n="-1" aria-label="zurück">‹</button><button class="btn sm" data-act="today">Heute</button><button class="icon" data-act="step" data-n="1" aria-label="weiter">›</button></div></div>
 <div class="seg">${[['tag','Tag'],['woche','Woche'],['monat','Monat'],['jahr','Jahr']].map(([m,n])=>`<button data-act="mode" data-m="${m}" aria-pressed="${S.mode===m}">${n}</button>`).join('')}</div>
 ${cal}
 <div class="tools">${tool('hand','<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-4.8-2.4L3.7 14a1.5 1.5 0 0 1 2.3-1.9L8 14"/>','Scrollen')}${tool('pen','<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M13.5 6.5l4 4"/>','Stift')}${tool('hl','<path d="M9 15l-3 5h6l1-2"/><path d="M8 15l8-11 4 3-8 11z"/>','Marker')}${tool('erase','<path d="M7 20h12"/><path d="M4.5 15.5l9-9 5 5-6.5 6.5H8z"/>','Radierer')}${tool('text','<path d="M5 6V4h14v2M12 4v16M9 20h6"/>','Text')}
 <span class="sp"></span>${['ink','blue','red'].map(c=>`<button class="sw" style="--c:var(--${c})" data-act="color" data-c="${c}" aria-pressed="${S.color===c}" aria-label="Farbe"></button>`).join('')}</div>
 <div class="pg p-${S.paper} ${T==='hand'?'hand':T==='text'?'text':'draw'}" id="pg"><svg id="cv" viewBox="0 0 400 ${pg.h}"></svg><div class="ov" id="ov"></div></div>
 <p class="pghint">${pageName} · wächst beim Scrollen weiter. Mit Apple Pencil zeichnest du auch im Scroll-Modus. Fotos löschst du im Radierer-Modus durch Antippen.</p>`;
}
function monthGrid(d){const f=new Date(d.getFullYear(),d.getMonth(),1),st=monday(f);let h=WD.map(w=>`<span class="wd">${w}</span>`).join('');
 const weeks=Math.ceil((wdi(f)+new Date(d.getFullYear(),d.getMonth()+1,0).getDate())/7);
 for(let i=0;i<weeks*7;i++){const x=addD(st,i),xs=iso(x);h+=`<button class="day ${x.getMonth()!==d.getMonth()?'out':''} ${xs===TODAY?'today':''} ${xs===S.sel?'sel':''}" data-act="open" data-d="${xs}"><b>${x.getDate()}</b>${dots(xs)}</button>`}
 return `<div class="mgrid">${h}</div>`}

const COL={ink:'var(--ink)',blue:'var(--blue)',red:'var(--red)',hl:'var(--yfill)'};
function pathD(p){if(p.length<2)return `M${p[0][0]} ${p[0][1]}l.1 .1`;let d=`M${p[0][0]} ${p[0][1]}`;for(let i=1;i<p.length-1;i++){const mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;d+=`Q${p[i][0]} ${p[i][1]} ${mx.toFixed(1)} ${my.toFixed(1)}`}const l=p[p.length-1];return d+`L${l[0]} ${l[1]}`}
const strokeEl=s=>`<path d="${pathD(s.pts)}" fill="none" stroke="${COL[s.c]}" stroke-width="${s.w}" stroke-linecap="round" stroke-linejoin="round" ${s.c==='hl'?'opacity=".45"':''}/>`;
function drawPage(){const pg=getPage(),cv=$('cv');if(!cv)return;cv.setAttribute('viewBox',`0 0 400 ${pg.h}`);cv.style.aspectRatio=`400 / ${pg.h}`;cv.innerHTML=pg.strokes.map(strokeEl).join('');
 $('ov').innerHTML=pg.imgs.map((m,i)=>`<img src="${esc(m.src)}" alt="Foto" data-img="${i}" style="left:${m.x/4}%;top:${m.y/pg.h*100}%;width:${m.w/4}%;${S.tool==='erase'?'pointer-events:auto;cursor:pointer;outline:2px dashed var(--red)':''}">`).join('')+pg.texts.map((t,i)=>`<div class="tx" contenteditable="${S.tool==='text'}" data-i="${i}" style="left:${t.x/4}%;top:${t.y/pg.h*100}%">${esc(t.t)}</div>`).join('')}
function grow(n){const pg=getPage();if(pg.h>30000)return;pg.h+=n||600;drawPage();save()}
function bindPage(){const cv=$('cv');if(!cv)return;drawPage();let cur=null,el=null;
 const pt=e=>{const r=cv.getBoundingClientRect(),s=400/r.width;return[+((e.clientX-r.left)*s).toFixed(1),+((e.clientY-r.top)*s).toFixed(1)]};
 const erase=p=>{const pg=getPage(),n=pg.strokes.length;pg.strokes=pg.strokes.filter(s=>!s.pts.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<12));if(pg.strokes.length!==n)drawPage()};
 cv.addEventListener('pointerdown',e=>{let t=S.tool;if(t==='hand'){if(e.pointerType!=='pen')return;t=S.lastDraw||'pen'}
  const p=pt(e),pg=getPage();
  if(t==='text'){pg.texts.push({x:p[0],y:p[1]-10,t:''});drawPage();const n=$('ov').querySelector(`[data-i="${pg.texts.length-1}"]`);n&&n.focus();e.preventDefault();return}
  cv.setPointerCapture(e.pointerId);e.preventDefault();
  if(t==='erase'){cur={erase:1};erase(p);return}
  cur={c:t==='hl'?'hl':S.color,w:t==='hl'?14:2.4,pts:[p]};
  cv.insertAdjacentHTML('beforeend',strokeEl(cur));el=cv.lastElementChild});
 cv.addEventListener('pointermove',e=>{if(!cur)return;const p=pt(e);if(cur.erase){erase(p);return}const l=cur.pts[cur.pts.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])<1.5)return;cur.pts.push(p);el.setAttribute('d',pathD(cur.pts))});
 const end=()=>{if(!cur)return;const pg=getPage();if(!cur.erase){pg.strokes.push(cur);if(Math.max(...cur.pts.map(q=>q[1]))>pg.h-250){cur=null;grow();return}}cur=null;save()};
 cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 $('ov').addEventListener('input',e=>{const i=e.target.dataset.i;if(i!=null){getPage().texts[+i].t=e.target.innerText;save()}});
 $('ov').addEventListener('focusout',e=>{const i=e.target.dataset.i;if(i!=null&&!e.target.innerText.trim()){getPage().texts.splice(+i,1);save();drawPage()}});
 $('ov').addEventListener('click',e=>{const i=e.target.dataset&&e.target.dataset.img;if(i!=null&&S.tool==='erase'){getPage().imgs.splice(+i,1);save();drawPage();toast('Foto entfernt')}});
}
addEventListener('scroll',()=>{const pg=$('pg');if(S.tab==='kal'&&pg&&pg.getBoundingClientRect().bottom<innerHeight+300)grow()},{passive:true});

/* ---------- Ernährung ---------- */
function catTiles(q){q=(q||'').trim().toLowerCase();const onList=new Set(S.list.filter(x=>!x[2]).map(x=>x[0].toLowerCase()));
 const tile=(n,c)=>`<button class="tile ctl ${onList.has(n.toLowerCase())?'in':''}" style="--c:${CATS[c]}" data-act="catt" data-n="${esc(n)}"><b>${esc(n[0])}</b>${esc(n)}</button>`;
 if(q){const hits=Object.entries(CATALOG).flatMap(([c,a])=>a.filter(n=>n.toLowerCase().includes(q)).map(n=>tile(n,c)));const exact=Object.values(CATALOG).flat().some(n=>n.toLowerCase()===q);
  return `<div class="tiles sm">${hits.join('')}${exact?'':`<button class="tile ctl new" data-act="catt" data-n="${esc(cap(q))}"><b>+</b>${esc(q)}</button>`}</div>`}
 return Object.entries(CATALOG).map(([c,a])=>`<details class="catd"><summary><i style="background:${CATS[c]}"></i>${c}<span class="meta">${a.length}</span></summary><div class="tiles sm">${a.map(n=>tile(n,c)).join('')}</div></details>`).join('')}
function savedCard(x){const busy=x.st==='busy',head=x.title||(x.text?x.text.split('\n')[0]:'')||(x.url?(isSocial(x.url)?srcName(x.url)+'-Beitrag':hostOf(x.url)):'Screenshots');
 return `<div class="card saved"><h3>${esc(head.slice(0,80))}</h3><span class="meta">${esc([x.url?srcName(x.url):'',parse(x.d).toLocaleDateString('de-DE',{day:'numeric',month:'short'})].filter(Boolean).join(' · '))}</span>
 ${x.text&&x.text.split('\n')[0]!==head?`<span class="snip">${esc(x.text.slice(0,160))}</span>`:''}
 ${x.imgs.length?`<div class="thumbs">${x.imgs.map(m=>`<img src="${m}" alt="Screenshot">`).join('')}</div>`:''}
 ${busy?'<span class="meta">✦ KI liest den Beitrag…</span>':x.err?`<span class="meta" style="color:var(--red)">${esc(x.err)}</span>`:''}
 <div class="acts" style="margin-top:4px">${AI?`<button class="btn sm primary" data-act="sgo" data-id="${x.id}" ${busy?'disabled':''}>✦ Rezept daraus</button>`:''}<button class="btn sm" data-act="sedit" data-id="${x.id}">Ergänzen</button>${x.url?`<a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener">Öffnen ›</a>`:''}${armBtn('s:'+x.id,'Löschen','Wirklich löschen?')}</div></div>`}
function recipeCard(r){const k=r.id.startsWith('k:'),mine=S.recipes.some(x=>x.url&&x.url===r.url);
 return `<div class="card">${k?`<a class="ksrc" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.src)} ↗</a>`:''}<h3>${esc(r.n)}</h3><span class="meta">${[r.k?(r.est?'ca. ':'')+r.k+' kcal':'',r.t,`E ${r.p} / K ${r.c} / F ${r.f} g`,r.port?(r.port===1?'1 Portion':`${r.port} Portionen, Werte pro Portion`):''].filter(Boolean).join(' · ')}</span><span style="font-size:15px">${r.ing.map(x=>inInv(x[0])?esc(x[0]):`<b>${esc(x[0])}</b>`).join(', ')}</span><span class="meta">Im Vorrat: ${r.ing.filter(x=>inInv(x[0])).length} von ${r.ing.length} Zutaten</span><div>${(r.tags||[]).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>
   ${r.note?`<span class="meta">✦ ${esc(r.note)}</span>`:''}
   ${r.steps&&r.steps.length?`<details class="steps"><summary>Zubereitung</summary><ol>${r.ing.some(x=>x[2])?`<li class="zt">${r.ing.map(x=>esc((x[2]?x[2]+' ':'')+x[0])).join(', ')}</li>`:''}${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${r.url?`<a href="${esc(r.url)}" target="_blank" rel="noopener">Original${r.src?' auf '+esc(r.src):''} öffnen ›</a>`:''}</details>`:r.url?`<a class="meta" href="${esc(r.url)}" target="_blank" rel="noopener">Original${r.src?' auf '+esc(r.src):''} öffnen ›</a>`:''}
   <div class="acts" style="margin-top:4px">${k?`<button class="btn sm primary" data-act="kadd" data-r="${esc(r.id)}" ${mine?'disabled':''}>${mine?'Im Rezeptbuch':'+ Rezeptbuch'}</button><button class="btn sm" data-act="zut" data-r="${esc(r.id)}">Zutaten</button>`:`<button class="btn sm primary" data-act="zut" data-r="${r.id}">Zutaten</button><button class="btn sm" data-act="ate" data-r="${r.id}">Gegessen</button>${armBtn('r:'+r.id,'Löschen','Wirklich löschen?')}`}</div></div>`}
/* Katalog: mitgelieferte Rezepte, werden erst beim Öffnen geladen */
function openKatalog(){if(kat.all||kat.busy)return;kat.busy=true;kat.err=false;
 loadKatalog(catOf).then(a=>{kat.all=a}).catch(e=>{console.warn(e);kat.err=true}).finally(()=>{kat.busy=false;if(S.tab==='food'&&S.fsub==='rezepte')render()})}
const KTAGS=['Hähnchen','Rind','Schwein','Lamm','Fisch','Vegetarisch','Vegan','Nudeln','Reis','Suppe','Salat','Beilage','Frühstück','Sauce','Snack','Backen','Dessert','Getränk','Schnell'];
function katResults(){if(!kat.all)return `<p class="note" style="margin-left:4px">${kat.err?'Der Katalog konnte nicht geladen werden. <button class="link" data-act="kload">Nochmal</button>':'Katalog wird geladen…'}</p>`;
 const hits=searchKatalog(kat.all,kat);
 return `<p class="note" style="margin:8px 4px 10px">${num(hits.length)} ${hits.length===1?'Rezept':'Rezepte'}</p><div class="recipes">${hits.slice(0,kat.n).map(recipeCard).join('')}</div>${hits.length>kat.n?`<div class="acts"><button class="btn" data-act="kmore">Mehr anzeigen</button></div>`:''}`}
function katalogView(){openKatalog();const srcs=kat.all?[...new Set(kat.all.map(r=>r.src))].sort():[];
 const pill=(on,act,v,n)=>`<button class="pill" data-act="${act}" data-v="${esc(v)}" aria-pressed="${on}">${esc(n)}</button>`;
 return `<div class="search" style="margin-top:12px"><input type="search" id="kq" value="${esc(kat.q)}" placeholder="Gericht oder Zutat, z. B. Tofu Chili" aria-label="Katalog durchsuchen" autocomplete="off"></div>
 <div class="pills" id="ksrcs">${pill(!kat.src,'ksrc','','Alle Quellen')}${srcs.map(x=>pill(kat.src===x,'ksrc',x,x)).join('')}</div>
 <div class="pills" id="ktags">${pill(!kat.tag,'ktag','','Alles')}${KTAGS.map(x=>pill(kat.tag===x,'ktag',x,x)).join('')}</div>
 <div id="kres">${katResults()}</div>`}
function ernaehrung(){
 const log=logOf(TODAY),eaten=log.reduce((a,f)=>a+f.k,0),bu=burn(TODAY),N=needs(),goal=N.kcal+bu;
 const head=`<div class="head"><div><h1>Ernährung</h1><p class="sub">Planen, einkaufen, essen</p></div></div>
 <div class="qa"><button data-act="cam" data-m="barcode"><svg viewBox="0 0 24 24"><path d="M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3M7 8v8M10 8v8M13 8v8M16 8v8"/></svg>Barcode scannen</button><button data-act="cam" data-m="bon"><svg viewBox="0 0 24 24"><path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>Kassenbon scannen</button></div>
 <div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><h3>Heute gegessen</h3><span class="meta">${eaten<=goal?`noch ${num(goal-eaten)} kcal`:`${num(eaten-goal)} kcal drüber`}</span></div>
 ${(()=>{const scale=goal/N.kcal,sumM=k=>log.reduce((a,f)=>a+(+f[k]||0),0);return [['Kalorien',eaten,goal,'kcal','var(--yfill)'],['Eiweiß',sumM('p'),Math.round(N.p*scale),'g','var(--green)'],['Kohlenhydrate',sumM('c'),Math.round(N.c*scale),'g','var(--blue)'],['Fett',sumM('f'),Math.round(N.f*scale),'g','var(--orange)']].map(([n,v,t,u,c],k)=>`<div class="mrow${k?'':' main'}"><div class="mtop"><span>${n}</span><span class="meta"><b style="color:${v>t*1.1?'var(--red)':'var(--ink)'}">${num(v)}</b> / ${num(t)} ${u}</span></div><div class="prog" style="--c:${c}"><i style="width:${Math.min(100,v/Math.max(1,t)*100)}%"></i></div></div>`).join('')})()}
 ${bu?`<p class="sub" style="margin:2px 0 4px">Ziele inkl. ${num(bu)} kcal Bewegung heute</p>`:''}
 ${log.length?`<div class="flog">${log.map(f=>`<div class="frow"><span>${esc(f.n)}<small>${num(f.k)} kcal · E ${num(f.p)} · K ${num(f.c)} · F ${num(f.f)} g</small></span><button class="x" data-act="fdel" data-id="${f.id}" aria-label="${esc(f.n)} entfernen">×</button></div>`).join('')}</div>`:'<p class="sub" style="margin:4px 0 0">Noch nichts eingetragen.</p>'}
 <div class="acts"><button class="btn primary" data-act="fnew">+ Essen eintragen</button></div></div>
 <div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><h3>Dein Tagesbedarf</h3><span class="meta">${N.src==='KI'?'von der KI':'berechnet aus Profil'}</span></div>
 <div class="macros">${[['kcal',num(N.kcal),''],['Eiweiß',N.p,'g'],['Kohlenh.',N.c,'g'],['Fett',N.f,'g'],['Ballastst.',N.fiber,'g'],['Wasser',String(N.water).replace('.',','),'l']].map(x=>`<div><b>${x[1]}<small>${x[2]}</small></b><span>${x[0]}</span></div>`).join('')}</div>
 ${S.ai&&S.ai.why?`<p class="sub">${esc(S.ai.why)}</p>${S.ai.tips.length?`<ul class="tips">${S.ai.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}`:''}
 <div class="acts">${AI?`<button class="btn primary" data-act="aineeds" ${aiBusy.needs?'disabled':''}>${aiBusy.needs?'KI rechnet…':'✦ Mit KI berechnen'}</button>`:''}${S.ai?'<button class="btn" data-act="aireset">Zur Formel zurück</button>':''}<button class="btn" data-act="tab" data-t="set">Profil</button></div>
 ${AI?'':'<p class="note" style="margin:8px 0 0">Für KI-Funktionen trag in den Einstellungen deinen Claude API-Schlüssel ein.</p>'}${S.me.demo?'<p class="note" style="margin:6px 0 0">Profil hat noch Beispielwerte. Trag in den Einstellungen deine ein.</p>':''}</div>
 <div class="seg">${[['plan','Planen'],['rezepte','Rezepte'],['liste','Einkauf'],['vorrat','Vorrat']].map(([s,n])=>`<button data-act="fsub" data-s="${s}" aria-pressed="${S.fsub===s}">${n}</button>`).join('')}</div>`;
 let body='';
 if(S.fsub==='plan'){const m=addD(monday(new Date()),7*S.planOff),q=encodeURIComponent(S.q||'');
  const wkName=S.planOff===0?'diese Woche':S.planOff===1?'nächste Woche':`KW ${isoWeek(m)[1]}`;
  body=`<div class="lhead"><h2 style="margin:0">Essen ${wkName}</h2><span class="nav"><button class="icon" data-act="pw" data-n="-1" aria-label="Woche zurück">‹</button><button class="icon" data-act="pw" data-n="1" aria-label="Woche weiter">›</button></span></div>
  <div class="list plan">${WD.map((w,i)=>{const ds=iso(addD(m,i));return `<div class="row ${ds===TODAY?'today':''}"><span class="wdn">${w} ${addD(m,i).getDate()}.</span><select data-plan="${ds}" aria-label="Rezept für ${w}"><option value="">Noch offen</option>${S.recipes.map(r=>`<option value="${r.id}" ${S.meals[ds]===r.id?'selected':''}>${esc(r.n)}</option>`).join('')}</select></div>`}).join('')}</div>
  <div style="margin-top:10px"><button class="btn" data-act="planlist">Fehlende Zutaten der Woche auf die Liste</button></div>
`}
 else if(S.fsub==='rezepte'){const q=encodeURIComponent(S.q||'');
  body=`<div class="seg sub">${[['','Meine Rezepte'],['kat','Katalog']].map(([v,n])=>`<button data-act="rsub" data-s="${v}" aria-pressed="${(S.rsub||'')===v}">${n}</button>`).join('')}</div>`+(S.rsub==='kat'?katalogView():`<div class="lhead" id="gemerkt"><h2 style="margin:0">Gemerkt</h2><span class="nav"><button class="btn sm" data-act="paste">Link einfügen</button><button class="btn sm" data-act="rnew">+ Neu</button></span></div>
  ${S.saved.length?`<div class="recipes">${S.saved.map(savedCard).join('')}</div>`:`<p class="note" style="margin-left:4px">${IOS?'Reel, TikTok oder Rezeptseite gefunden? Dort auf Teilen → <b>Link kopieren</b>, dann hier auf <b>Link einfügen</b>. Screenshots gehen über + Neu.':'Reel, TikTok oder Rezeptseite gefunden? Dort auf Teilen → <b>Lockin</b>. Es landet hier, und die KI macht ein Rezept daraus.'}</p>`}
  <div class="lhead"><h2 style="margin:0">Rezeptbuch</h2><span class="meta">${S.recipes.length} Rezepte</span></div>
  <div class="recipes">${S.recipes.map(recipeCard).join('')}</div>
  <h2 style="margin-top:14px">Ideen finden</h2><form class="search" data-form="q"><input type="text" id="q" value="${esc(S.q||'')}" placeholder="z. B. Gnocchi, Curry, Meal-Prep" aria-label="Rezeptidee"><button class="btn sm">Suchen</button></form>
  <div class="srcs"><a class="btn" href="https://www.recipetineats.com/?s=${q}" target="_blank" rel="noopener">RecipeTin Eats ›</a><a class="btn" href="https://www.chefkoch.de/rs/s0/${q}/Rezepte.html" target="_blank" rel="noopener">Chefkoch ›</a><a class="btn" href="https://www.bonappetit.com/search?q=${q}" target="_blank" rel="noopener">Bon Appétit ›</a></div>
`)}
 else if(S.fsub==='liste'){const open=S.list.map((x,i)=>[x,i]).filter(([x])=>!x[2]),got=S.list.map((x,i)=>[x,i]).filter(([x])=>x[2]).slice(0,12);
  const order=Object.keys(CATS);open.sort((p,q)=>order.indexOf(catOf(p[0][0],p[0][1]))-order.indexOf(catOf(q[0][0],q[0][1])));
  const tile=([x,i])=>`<button class="tile ${x[2]?'got':''}" style="--c:${CATS[catOf(x[0],x[1])]}" data-act="buy" data-i="${i}"><b>${esc(x[0][0])}</b>${esc(x[0])}</button>`;
  body=`<div class="lhead"><h2 style="margin:0">Einkaufsliste</h2><span class="meta">${open.length} Artikel</span></div>
  ${open.length?`<div class="tiles">${open.map(tile).join('')}</div><p class="note" style="margin-left:4px">Antippen, wenn es im Wagen liegt. Es wandert dann in deinen Vorrat.</p>`:'<p class="sub" style="margin:8px 4px">Die Liste ist leer.</p>'}
  ${got.length?`<div class="cat">Zuletzt gekauft</div><div class="tiles sm">${got.map(tile).join('')}</div>`:''}
  <h2>Hinzufügen</h2><form class="search" data-form="item"><input type="text" id="item" placeholder="Artikel suchen, z. B. Feta" aria-label="Artikel suchen" autocomplete="off"><button class="btn sm">Hinzufügen</button></form>
  <div id="catres" style="margin-top:10px">${catTiles('')}</div>
  <div class="card" style="margin-top:20px"><h3>An Bring! übergeben</h3><p class="sub">Kopiert die offene Liste, eine Zeile pro Artikel. In Bring! einfügen, dann legt Bring! alles einzeln an.</p><div class="acts"><button class="btn primary" data-act="copy">${copied?'Kopiert':'Liste kopieren'}</button></div></div>`}
 else{const now=new Date();
  const groups=PLACES.map(pl=>[pl,S.inv.map((x,i)=>[x,i]).filter(([x])=>PLACE[catOf(x.n)]===pl).sort((p,q)=>p[0].n.localeCompare(q[0].n))]).filter(g=>g[1].length);
  body=`<form class="search" data-form="inv" style="margin-top:12px"><input type="text" id="invadd" placeholder="Etwas in den Vorrat legen" aria-label="Vorrat hinzufügen"><button class="btn sm">Hinzufügen</button></form>
  <p class="note" style="margin-left:4px">${S.inv.length?`${S.inv.length} Sachen in deiner Küche. Wird etwas leer, landet es automatisch auf der Einkaufsliste.`:'Noch leer. Scann einen Kassenbon oder hak gekaufte Sachen auf der Einkaufsliste ab.'}</p>
  ${groups.map(([pl,its])=>`<h2>${pl}</h2><div class="list">${its.map(([x,i])=>{const age=Math.round((now-parse(x.d))/864e5),fresh=['Kühlschrank','Obst & Gemüse'].includes(pl);return `<div class="row"><span class="label">${esc(x.n)}<small>${age<1?'heute gekauft':`seit ${age} ${age===1?'Tag':'Tagen'}`}${fresh&&age>=7?' <span class="badge warn">bald verbrauchen</span>':''}</small></span><span class="stp"><button data-act="q" data-i="${i}" data-n="-1" aria-label="weniger">−</button><b>${x.q}</b><button data-act="q" data-i="${i}" data-n="1" aria-label="mehr">+</button></span></div>`}).join('')}</div>`).join('')}`}
 return head+body;
}

/* ---------- Fitness ---------- */
function fitness(){
 const t=new Date(),i=wdi(t),w=S.wp[i],m=monday(t);
 const monthDone=S.done.filter(d=>d.slice(0,7)===TODAY.slice(0,7)).length+S.quick.log.filter(q=>q.d.slice(0,7)===TODAY.slice(0,7)).length;
 let streak=0;for(let k=0;k<120;k++){const d=addD(t,-k);if(trained(iso(d)))streak++;else if(k>0&&S.wp[wdi(d)])break}
 const quickToday=S.quick.log.filter(q=>q.d===TODAY).reduce((a,q)=>a+q.min,0);
 const W=w?WORKOUTS[w]:null;
 const exRow=(e,j)=>{const need=e[2].split(' '),miss=need.filter(n=>!S.equip[n]);return `<div class="row ex ${miss.length?'off':''}"><span class="n">${j+1}</span><span>${esc(e[0])}<small>${need.map(n=>EQUIP.find(q=>q[0]===n)[1]).join(' · ')}${miss.length?' · fehlt gerade':''}</small></span><span class="meta">${esc(e[1])}</span></div>`};
 return `<div class="head"><div><h1>Fitness</h1><p class="sub">Bodyweight zu Hause</p></div></div>
 <div class="card quick"><h2>Jetzt loslegen</h2><p class="sub">${quickToday?`Heute schon ${quickToday} min geschafft. Lust auf mehr?`:'Kein Plan nötig. Zeit antippen, die App führt dich durch.'}</p>
 <div class="qlen">${LENGTHS.map(n=>`<button data-act="qstart" data-n="${n}" aria-label="${n} Minuten Training starten"><b>${n}</b>min</button>`).join('')}</div>
 <div class="seg">${[[0,'Ohne Geräte'],[1,'Mit Geräten']].map(([v,n])=>`<button data-act="qgear" data-v="${v}" aria-pressed="${!!S.quick.gear===!!v}">${n}</button>`).join('')}</div></div>
 <div class="two" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;margin-top:14px"><div class="card" style="margin:0"><span class="sub" style="margin:0">Diesen Monat</span><div class="big">${monthDone} <small>Workouts</small></div></div><div class="card" style="margin:0"><span class="sub" style="margin:0">In Folge</span><div class="big">${streak} <small>${streak===1?'Trainingstag':'Trainingstage'}</small></div></div></div>
 <div class="wkplan">${S.wp.map((p,k)=>{const ds=iso(addD(m,k));return `<button data-act="wpc" data-i="${k}" class="${ds===TODAY?'t':''} ${trained(ds)?'ok':''}" aria-label="${WD[k]}: ${p?WORKOUTS[p].n:'Pause'}, antippen zum Ändern">${WD[k]}<b>${p?(p==='M'?'Mob':p):'–'}</b></button>`}).join('')}</div>
 <p class="note" style="margin:6px 4px 0">Tag antippen, um den Wochenplan zu ändern: A, B, Mobility oder Pause.</p>
 <h2>Heute im Plan: ${W?esc(W.n):'Ruhetag'}</h2>
 ${W?`<div class="list">${W.ex.map(exRow).join('')}</div><div class="acts"><button class="btn primary" data-act="wkstart" data-w="${w}">${S.done.includes(TODAY)?'Nochmal starten':'Workout starten'} · ${W.min} min</button></div>`:'<div class="card"><p style="margin:0">Heute ist Pause. Ein Spaziergang zählt trotzdem.</p></div>'}
 ${(()=>{const r=todoRows(TODAY,it=>it.cat==='fit');return r?`<h2>Fitness-Ziele heute</h2><div class="list">${r}</div><p class="note" style="margin-left:4px">Abgehakte Ziele und Workouts erhöhen dein Kalorienbudget unter Ernährung. Werte sind grobe Schätzungen.</p>`:''})()}
 <h2>Meine Ausrüstung</h2><div class="eq">${EQUIP.map(([id,n])=>`<button data-act="eq" data-e="${id}" aria-pressed="${!!S.equip[id]}">${n}</button>`).join('')}</div>
 <p class="note" style="margin-left:4px">Übungen, für die etwas fehlt, werden ausgegraut.</p>
 <h2>Alle Workouts</h2><div class="list">${Object.entries(WORKOUTS).map(([k,x])=>`<div class="row"><span class="label">${esc(x.n)}<span class="sub" style="display:block;margin:0;font-size:13px">${x.ex.length} Übungen · ${x.min} min</span></span><button class="btn sm" data-act="wkstart" data-w="${k}">Start</button></div>`).join('')}</div>`;
}

/* ---------- Einstellungen ---------- */
let keyState='';
function settings(){const s=S.set;
 return `<div class="head"><div><h1>Einstellungen</h1></div></div>
 <h2>Ich</h2><div class="list set"><div class="row"><span>Gewicht (kg)</span><input type="number" inputmode="decimal" data-me="w" value="${S.me.w}" style="max-width:5em" aria-label="Gewicht"></div><div class="row"><span>Größe (cm)</span><input type="number" inputmode="numeric" data-me="h" value="${S.me.h}" style="max-width:5em" aria-label="Größe"></div><div class="row"><span>Alter</span><input type="number" inputmode="numeric" data-me="a" value="${S.me.a}" style="max-width:5em" aria-label="Alter"></div>
 <div class="row"><span>Geschlecht</span><select data-me="sex" aria-label="Geschlecht"><option value="m" ${S.me.sex==='m'?'selected':''}>männlich</option><option value="w" ${S.me.sex==='w'?'selected':''}>weiblich</option></select></div>
 <div class="row"><span>Alltag</span><select data-me="act" aria-label="Alltag">${Object.entries(ACTN).map(([v,n])=>`<option value="${v}" ${S.me.act===v?'selected':''}>${n}</option>`).join('')}</select></div>
 <div class="row"><span>Ziel</span><select data-me="goal" aria-label="Ziel">${Object.entries(GOALN).map(([v,n])=>`<option value="${v}" ${S.me.goal===v?'selected':''}>${n}</option>`).join('')}</select></div>
 <div class="row"><span>Tagesbedarf</span><span class="meta">${num(needs().kcal)} kcal · ${needs().p} g Eiweiß</span></div></div>
 ${S.me.demo?'<p class="note">Das sind Beispielwerte. Sobald du etwas änderst, rechnet alles mit deinen Werten.</p>':''}
 <h2>KI (Claude)</h2><div class="list set"><div class="row"><span>API-Schlüssel</span><input type="password" data-set="key" value="${esc(s.key)}" placeholder="sk-ant-…" autocomplete="off" style="max-width:11em" aria-label="API-Schlüssel"></div>
 <div class="row"><span>Status</span><span class="meta">${keyState||(AI?'eingetragen':'aus')}</span></div>
 <div class="row"><button class="link" data-act="ktest" ${AI?'':'disabled'}>Verbindung testen</button></div></div>
 <p class="note">Den Schlüssel bekommst du unter <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">platform.claude.com</a>. Er bleibt nur auf diesem Gerät. Jede KI-Anfrage kostet ein paar Cent von deinem Guthaben. Die KI schätzt Kalorien, rechnet deinen Bedarf aus, liest Kassenbons und importiert Rezepte.</p>
 <h2>Kalender & Seiten</h2><div class="list set"><div class="row"><span>Papier</span><select data-set="paper" aria-label="Papier">${[['dots','Punkte'],['grid','Kariert'],['lines','Liniert'],['plain','Leer']].map(([v,n])=>`<option value="${v}" ${S.paper===v?'selected':''}>${n}</option>`).join('')}</select></div><div class="row"><span>Woche beginnt am</span><span class="meta">Montag</span></div></div>
 <h2>Fitness</h2><div class="list set"><div class="row"><span>Kurzhanteln</span><input type="text" data-set="kh" value="${esc(s.kh)}" placeholder="z. B. 2 × 10 kg" style="max-width:8em" aria-label="Kurzhanteln"></div></div>
 <h2>Darstellung</h2><div class="list set"><div class="row"><span>Erscheinungsbild</span><select data-set="theme" aria-label="Erscheinungsbild">${[['system','Wie iPhone'],['light','Hell'],['dark','Dunkel']].map(([v,n])=>`<option value="${v}" ${s.theme===v?'selected':''}>${n}</option>`).join('')}</select></div></div>
 <h2>Daten</h2><div class="list set"><div class="row"><span>Gespeichert</span><span class="meta">nur auf diesem Gerät</span></div>
 <div class="row"><button class="link" data-act="export">Backup als Datei sichern</button></div>
 <div class="row"><label class="link" for="backupfile" style="cursor:pointer">Backup einspielen</label></div>
 <div class="row">${armBtn('wipe','Alle Daten löschen','Wirklich alles löschen? Nochmal tippen.')}</div></div>
 <p class="note">Mach ab und zu ein Backup. Löschst du die App vom Homescreen, sind die Daten sonst weg.</p>`;
}

/* ---------- Sheets ---------- */
let stream=null,scanLoop=null;
function stopVideo(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}clearInterval(scanLoop);scanLoop=null}
async function startVideo(){
 if(!stream){try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false})}catch(e){if(cam){cam.noLive=true;sheet()}return}}
 const v=$('vid');if(!v||!cam||cam.m!=='barcode'){stopVideo();return}
 if(v.srcObject!==stream){v.srcObject=stream;v.play().catch(()=>{})}
 if(!scanLoop)scanLoop=setInterval(async()=>{const v=$('vid');if(!v||v.readyState<2||!cam||cam.prod||cam.busy)return;try{const code=await detect(v);if(code){stopVideo();found(code)}}catch(e){}},350)}
const liveOK=()=>hasDetector()&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&!cam.noLive;
function found(code){cam.busy=true;cam.err='';sheet();
 lookupBarcode(code).then(p=>{if(cam){cam.prod=p||{ean:code,missing:true};cam.portion=p?p.portion:100}}).catch(()=>{if(cam)cam.err='Open Food Facts ist gerade nicht erreichbar.'}).finally(()=>{if(cam){cam.busy=false;sheet()}})}
const prodPortion=()=>{const P=cam.prod,q=(+cam.portion||100)/100;return{n:`${P.n} (${+cam.portion||100} g)`,k:Math.round(P.k*q),p:Math.round(P.p*q),c:Math.round(P.c*q),f:Math.round(P.f*q)}};

function sheet(){const sh=$('sheet');
 if(add){const a=add,T=[['event','Termin'],['todo','Todo / Ziel'],['reminder','Erinnerung']];
  sh.innerHTML=`<div class="bsw"><div class="bs" role="dialog" aria-label="Neuer Eintrag"><div class="bh"><button class="link" data-act="addclose">Abbrechen</button><h3>${a.id?'Bearbeiten':'Neu'}</h3><button class="link" style="font-weight:700" data-act="addsave">Sichern</button></div>
  <div class="seg">${T.map(([v,n])=>`<button data-act="aset" data-k="type" data-v="${v}" aria-pressed="${a.type===v}">${n}</button>`).join('')}</div>
  <div class="list"><div class="row"><input type="text" class="full" data-add="t" value="${esc(a.t)}" placeholder="${a.type==='todo'?'z. B. 10 Liegestütze':a.type==='reminder'?'z. B. Vitamin D nehmen':'z. B. Zahnarzt'}" aria-label="Titel"></div></div>
  <div class="list"><div class="row"><span class="label">${a.rep==='none'?'Datum':'Ab'}</span><input type="date" data-add="date" value="${a.date}" aria-label="Datum"></div><div class="row"><span class="label">Uhrzeit</span><input type="time" data-add="time" value="${a.time}" aria-label="Uhrzeit"></div>
  <div class="row"><span class="label">Wiederholen</span><select data-add="rep" aria-label="Wiederholen">${Object.entries(REPN).map(([v,n])=>`<option value="${v}" ${a.rep===v?'selected':''}>${n}</option>`).join('')}</select></div>
  ${a.rep==='weekly'?`<div class="wds">${WD.map((w,i)=>`<button data-act="awd" data-i="${i}" aria-pressed="${a.days.includes(i)}">${w}</button>`).join('')}</div>`:''}</div>
  <div class="seg">${Object.entries(CATN).map(([v,n])=>`<button data-act="aset" data-k="cat" data-v="${v}" aria-pressed="${a.cat===v}">${n}</button>`).join('')}</div>
  ${a.cat==='fit'?`<div class="list"><div class="row"><span class="label">kcal pro Mal</span><input type="number" data-add="kcal" value="${esc(a.kcal)}" inputmode="numeric" placeholder="${AI?'KI':'z. B. 5'}" style="max-width:5em" aria-label="kcal"></div>${a.ai?`<div class="row"><span class="sub" style="margin:0">✦ ${esc(a.ai)}</span></div>`:''}</div><p class="note">${AI?'Leer lassen: Beim Sichern schätzt die KI den Verbrauch für dein Profil. ':''}An Tagen, an denen du es abhakst, wächst dein Kalorienbudget um diesen Wert.</p>`:''}
  ${a.type!=='todo'?'<p class="note">Termine und Erinnerungen erscheinen im Kalender. Eine Push-Benachrichtigung gibt es dafür (noch) nicht.</p>':''}
  ${a.id?`<div class="list"><div class="row"><button class="link" style="color:var(--red)" data-act="adel">Löschen</button></div></div>`:''}
  </div></div>`;return}
 if(fe){sh.innerHTML=`<div class="bsw"><div class="bs" role="dialog" aria-label="Essen eintragen"><div class="bh"><button class="link" data-act="feclose">Abbrechen</button><h3>Essen eintragen</h3><button class="link" style="font-weight:700" data-act="fesave">Sichern</button></div>
  <div class="list"><div class="row"><input type="text" class="full" data-fe="n" value="${esc(fe.n)}" placeholder="z. B. 2 Brötchen mit Käse und Kaffee" aria-label="Was hast du gegessen?"></div></div>
  ${AI?`<div class="acts"><button class="btn primary" data-act="feai" ${fe.busy?'disabled':''}>${fe.busy?'KI schätzt…':'✦ Nährwerte schätzen'}</button></div>${fe.hint?`<p class="note">✦ ${esc(fe.hint)}</p>`:''}`:'<p class="note">Mit API-Schlüssel schätzt die KI die Nährwerte aus deiner Beschreibung.</p>'}
  <div class="list">${[['k','Kalorien','kcal'],['p','Eiweiß','g'],['c','Kohlenhydrate','g'],['f','Fett','g']].map(([k,n,u])=>`<div class="row"><span class="label">${n} (${u})</span><input type="number" inputmode="numeric" data-fe="${k}" value="${esc(fe[k])}" placeholder="0" style="max-width:5em" aria-label="${n}"></div>`).join('')}</div>
  </div></div>`;return}
 if(zi){const r=recipe(zi.r);if(!r){zi=null;sheet();return}const onList=n=>S.list.some(x=>!x[2]&&x[0].toLowerCase()===n.toLowerCase()),n=r.ing.filter((_,k)=>zi.sel[k]).length,miss=r.ing.filter(x=>!inInv(x[0])).length;
  sh.innerHTML=`<div class="bsw"><div class="bs" role="dialog" aria-label="Zutaten"><div class="bh"><button class="link" data-act="ziclose">Fertig</button><h3>Zutaten</h3><span style="width:64px"></span></div>
  <p class="sub" style="margin:0 4px 8px"><b>${esc(r.n)}</b><br>${miss?`${miss} von ${r.ing.length} fehlen dir. Wähl aus, was auf die Einkaufsliste soll.`:'Alles im Vorrat.'}</p>
  <div class="list">${r.ing.map((x,k)=>`<div class="row ${zi.sel[k]?'on':''}"><button class="check" data-act="zisel" data-i="${k}" aria-label="${esc(x[0])} auswählen" aria-pressed="${!!zi.sel[k]}">${CHECK}</button><span class="label">${esc(x[0])}${x[2]?`<small>${esc(x[2])}</small>`:''}</span>${inInv(x[0])?'<span class="badge">im Vorrat</span>':onList(x[0])?'<span class="badge">auf der Liste</span>':'<span class="badge warn">fehlt</span>'}</div>`).join('')}</div>
  <div class="acts"><button class="btn primary" data-act="zigo" ${n?'':'disabled'}>${n?`${n} auf die Einkaufsliste`:'Nichts ausgewählt'}</button></div>
  </div></div>`;return}
 if(ri){sh.innerHTML=`<div class="bsw"><div class="bs" role="dialog" aria-label="Rezept merken"><div class="bh"><button class="link" data-act="riclose">Abbrechen</button><h3>${ri.sid?'Ergänzen':'Rezept merken'}</h3><button class="link" style="font-weight:700" data-act="rigo">${AI?'Los':'Merken'}</button></div>
  <div class="list"><div class="row"><textarea data-ri="src" rows="6" placeholder="Link zum Reel, TikTok oder zur Rezeptseite, die Beschreibung aus dem Video oder einfach den Rezepttext" aria-label="Link oder Text">${esc(ri.src)}</textarea></div></div>
  ${ri.imgs.length?`<div class="thumbs">${ri.imgs.map((m,k)=>`<button class="thumb" data-act="riimg" data-i="${k}" aria-label="Screenshot entfernen"><img src="${m}" alt="Screenshot"><b>×</b></button>`).join('')}</div>`:''}
  <div class="acts"><label class="btn" for="rifile">Screenshots hinzufügen</label><button class="btn" data-act="ripaste">Aus Zwischenablage</button></div>
  <p class="note">${AI?'Die KI holt Zutaten, Mengen, Nährwerte und Schritte. Bei Reels und TikToks liest sie die Beschreibung. Steht das Rezept nur im Video, mach Screenshots davon und häng sie an.':'Wird unter Gemerkt gespeichert. Mit API-Schlüssel in den Einstellungen macht die KI daraus ein Rezept.'}</p>
  </div></div>`;return}
 if(qk){sh.innerHTML=quickSheet();return}
 if(wk){const W=WORKOUTS[wk.w],e=W.ex[wk.i],sets=parseInt(e[1])||3,timed=/\d+\s*s\b/.test(e[1]);
  if(wk.fin){sh.innerHTML=`<div class="sheet"><div class="top"><span></span><button class="close" data-act="wkend">Fertig</button></div><div class="player"><h2>Geschafft</h2><div class="huge">${W.min}</div><p class="sub">Minuten ${esc(W.n)}. Im Kalender abgehakt.</p></div></div>`;return}
  sh.innerHTML=`<div class="sheet"><div class="top"><span class="sub" style="color:#8d8d93">${esc(W.n)} · Übung ${wk.i+1} von ${W.ex.length}</span><button class="close" data-act="wkend">Beenden</button></div>
  <div class="player">${wk.rest>0?`<p class="sub">Pause</p><div class="huge" id="clock">${wk.rest}</div><p class="sub">Als Nächstes: ${esc(wk.set<sets?e[0]:(W.ex[wk.i+1]||['Ende'])[0])}</p><div class="acts" style="justify-content:center"><button class="btn primary" data-act="skip">Pause überspringen</button></div>`
  :`<h2>${esc(e[0])}</h2><p class="sub">${e[2].split(' ').map(n=>EQUIP.find(q=>q[0]===n)[1]).join(' · ')}</p><div class="huge" id="clock">${timed?(wk.left??parseInt(e[1].split('×')[1])):esc(e[1].split('×')[1].trim().split(' ')[0])}</div><p class="sub">${timed?'Sekunden':esc(e[1].split('×')[1].trim().split(' ').slice(1).join(' ')||'Wiederholungen')}</p>
  <div class="pdots">${[...Array(sets)].map((_,k)=>`<i class="${k<wk.set?'on':''}"></i>`).join('')}</div><p class="sub">Satz ${wk.set} von ${sets}</p>
  <div class="acts" style="justify-content:center">${timed&&!wk.run?'<button class="btn" data-act="tstart">Timer starten</button>':''}<button class="btn primary" data-act="setdone">Satz fertig</button></div>`}</div></div>`;return}
 if(!cam){stopVideo();sh.innerHTML='';return}
 const modes=`<div class="modes"><button data-act="cmode" data-m="foto" aria-pressed="${cam.m==='foto'}">FOTO</button><button data-act="cmode" data-m="barcode" aria-pressed="${cam.m==='barcode'}">BARCODE</button><button data-act="cmode" data-m="bon" aria-pressed="${cam.m==='bon'}">KASSENBON</button></div>`;
 const shutter=lab=>`<div class="shutter"><label for="camfile" aria-label="${lab}"></label></div>`;
 let mid,bottom,live=false;
 if(cam.m==='bon'){const sum=(cam.items||[]).reduce((a,x,k)=>a+(cam.sel&&cam.sel[k]?x[2]:0),0);
  mid=cam.reading?`${cam.img?`<img src="${cam.img}" alt="Kassenbon" style="opacity:.35">`:''}<p style="color:#fff;font-size:17px">✦ KI liest den Kassenbon…</p>`:cam.items?`<img src="${cam.img}" alt="Kassenbon">`:`<div class="frame bon"></div><p>${AI?'Kassenbon flach hinlegen, ganz im Bild':'Zum Lesen des Bons brauchst du einen API-Schlüssel in den Einstellungen.'}</p>`;
  bottom=cam.reading?'':cam.items?`<div class="res"><h3>Erkannte Artikel</h3><p class="sub" style="color:#8d8d93;margin:2px 0 6px">${cam.items.length?'Abwählen, was nicht in den Vorrat soll.':'Keine Artikel erkannt. Versuch ein schärferes Foto.'}</p><div class="bl">${cam.items.map((x,k)=>`<div class="row ${cam.sel[k]?'on':''}" style="padding:6px 0;min-height:40px"><button class="check" data-act="bonsel" data-i="${k}" aria-label="übernehmen">${CHECK}</button><span class="label">${esc(x[0])}${x[1]>1?` × ${x[1]}`:''}</span><span class="meta">${eur(x[2])}</span></div>`).join('')}</div><div class="acts">${cam.items.length?`<button class="btn primary" data-act="bonadd">${cam.sel.filter(Boolean).length} Artikel in den Vorrat</button><span class="meta" style="align-self:center">${eur(sum)}</span>`:''}<button class="btn" data-act="retake">Neues Foto</button></div></div>`
   :`${modes}${AI?shutter('Kassenbon fotografieren'):''}`}
 else if(cam.m==='foto'){
  mid=cam.img?`<img src="${cam.img}" alt="Aufgenommenes Foto">`:`<p>Der Auslöser öffnet die Kamera.</p>`;
  bottom=cam.img?`<div class="res"><h3>Wohin damit?</h3><div class="acts"><button class="btn primary" data-act="photo" data-d="${TODAY}">Auf die heutige Seite</button>${S.sel!==TODAY?`<button class="btn" data-act="photo" data-d="${S.sel}">Auf ${parse(S.sel).toLocaleDateString('de-DE',{day:'numeric',month:'short'})}</button>`:''}<button class="btn" data-act="retake">Neu aufnehmen</button></div></div>`
   :`${modes}${shutter('Foto aufnehmen')}`}
 else{const P=cam.prod;
  if(P){mid=`<p style="position:static;font-size:56px">${P.missing?'?':'✓'}</p>`;
   if(P.missing)bottom=`<div class="res"><h3>Produkt nicht gefunden</h3><p class="sub" style="color:#8d8d93">Barcode ${esc(P.ean)} ist nicht in Open Food Facts.</p><div class="acts"><button class="btn primary" data-act="fnew">Selbst eintragen</button><button class="btn" data-act="rescan">Nochmal scannen</button></div></div>`;
   else{const pp=prodPortion();bottom=`<div class="res"><h3>${esc(P.n)}</h3><p class="sub" style="color:#8d8d93">${esc([P.b,P.qty].filter(Boolean).join(' · '))}<br>pro 100 g: ${P.k} kcal · E ${String(P.p).replace('.',',')} · K ${String(P.c).replace('.',',')} · F ${String(P.f).replace('.',',')} g</p>
    <p style="margin:8px 0 0;display:flex;align-items:center;gap:8px;flex-wrap:wrap">Portion <input type="number" inputmode="numeric" data-cam="portion" value="${esc(cam.portion)}" style="width:4.5em;background:#2c2c2e;border-radius:8px;padding:4px 8px;min-height:36px;color:#fff" aria-label="Portion in Gramm"> g = <b>${pp.k} kcal</b></p>
    <div class="acts"><button class="btn primary" data-act="scanate">Als gegessen eintragen</button><button class="btn" data-act="scanlist">Auf Einkaufsliste</button><button class="btn" data-act="scaninv">In den Vorrat</button><button class="btn" data-act="rescan">Nochmal scannen</button></div></div>`}}
  else{live=!cam.img&&liveOK();
   mid=cam.busy?`${cam.img?`<img src="${cam.img}" alt="" style="opacity:.35">`:''}<p style="color:#fff;font-size:17px">Suche Produkt…</p>`:live?`<video id="vid" playsinline muted autoplay></video><div class="frame"></div><p>Barcode in den Rahmen halten</p>`:cam.img?`<img src="${cam.img}" alt="">`:`<div class="frame"></div><p>Barcode fotografieren, möglichst nah und scharf</p>`;
   bottom=`${cam.err?`<p class="sub" style="color:#ff6961;text-align:center">${esc(cam.err)}</p>`:''}${modes}${live||cam.busy?'':shutter('Barcode fotografieren')}<form class="ean" data-form="ean"><input type="text" id="ean" inputmode="numeric" placeholder="oder Nummer eintippen" aria-label="Barcode-Nummer"><button class="btn sm">Suchen</button></form>`}}
 sh.innerHTML=`<div class="sheet"><div class="top"><span></span><button class="close" data-act="camclose">Schließen</button></div><div class="vf">${mid}</div>${bottom}</div>`;
 if(live)startVideo();else stopVideo();
}
function tick(){clearInterval(timer);timer=setInterval(()=>{if(!wk){clearInterval(timer);return}
 if(wk.rest>0){wk.rest--;if(wk.rest<=0){sheet();clearInterval(timer)}else{const c=$('clock');c&&(c.textContent=wk.rest)}}
 else if(wk.run){wk.left--;if(wk.left<=0){wk.run=false;wk.left=0;setDone();clearInterval(timer)}else{const c=$('clock');c&&(c.textContent=wk.left)}}},1000)}
function setDone(){const W=WORKOUTS[wk.w],e=W.ex[wk.i],sets=parseInt(e[1])||3;wk.run=false;wk.left=null;
 if(wk.set<sets){wk.set++;wk.rest=60}else if(wk.i<W.ex.length-1){wk.i++;wk.set=1;wk.rest=60}else{wk.fin=true;if(!S.done.includes(TODAY))S.done.push(TODAY);save()}
 sheet();if(wk.rest>0)tick()}

/* ---------- Schnellstart-Training ---------- */
const qName=e=>e.easy&&S.quick.easy[e.id]?e.easy:[e.n,e.how];
const qLeft=()=>qk.paused?qk.left:Math.max(0,Math.ceil((qk.end-Date.now())/1000));
const qTone=(f,l)=>{if(!S.quick.mute)beep(f,l)};
function qPhase(ph){qk.ph=ph;qk.half=false;qk.last=null;const n={ready:READY,work:WORK,rest:REST}[ph];qk.left=n;qk.end=Date.now()+n*1000}
function quickStart(min){unlockSound();qk={min,ex:build(min,{gear:!!S.quick.gear,equip:S.equip,turn:S.quick.turn}),i:0,count:0,paused:false};qPhase('ready');keepAwake(true);clearInterval(qkT);qkT=setInterval(quickTick,200);sheet()}
function quickTick(){if(!qk||qk.fin||qk.paused)return;const l=qLeft();if(l===qk.last)return;qk.last=l;
 if(l<=0){if(qk.ph==='work'){qk.count++;quickNext()}else{qPhase('work');qTone(1175,.35);sheet()}return}
 if(l<=3)qTone(660,.1);
 if(qk.ph==='work'&&qk.ex[qk.i].sides&&!qk.half&&l<=WORK/2){qk.half=true;qTone(988,.3);sheet();return}
 const c=$('clock');if(c)c.textContent=l}
function quickNext(){if(qk.i<qk.ex.length-1){qk.i++;qPhase('rest');qTone(784,.3);sheet()}else quickFinish()}
function quickPause(on){if(!qk||qk.fin||qk.paused===on)return;if(on){qk.left=qLeft();qk.paused=true;keepAwake(false)}else{unlockSound();qk.paused=false;qk.end=Date.now()+qk.left*1000;keepAwake(true)}sheet()}
function quickFinish(){clearInterval(qkT);keepAwake(false);if(!qk.count){qk=null;render();return}
 qk.fin=true;S.quick.log.push({d:TODAY,min:qk.count,kcal:kcalFor(qk.count,+S.me.w)});S.quick.turn++;flush();qTone(1318,.5);render()}
function quickSheet(){
 if(qk.fin)return `<div class="sheet"><div class="top"><span></span><button class="close" data-act="qclose">Fertig</button></div><div class="player"><h2>Geschafft</h2><div class="huge">${qk.count}</div><p class="sub">${qk.count===1?'Minute':'Minuten'} trainiert. Im Kalender eingetragen.</p></div></div>`;
 const e=qk.ex[qk.i],[n,how]=qName(e),work=qk.ph==='work';
 return `<div class="sheet"><div class="top"><span class="sub" style="color:#8d8d93">Übung ${qk.i+1} von ${qk.ex.length}</span><span class="nav"><button class="close" data-act="qmute" aria-pressed="${!S.quick.mute}">${S.quick.mute?'Ton aus':'Ton an'}</button> <button class="close" data-act="qend">Beenden</button></span></div>
 <div class="player quickp"><p class="sub">${qk.paused?'Angehalten':work?(e.sides?(qk.half?'Jetzt andere Seite':'Erste Seite'):'Los'):qk.ph==='ready'?'Gleich geht es los':'Pause, als Nächstes'}</p>
 <h2>${esc(n)}</h2><p class="how">${esc(how)}</p><div class="huge ${work?'':'rest'}" id="clock">${qLeft()}</div>
 <div class="qbar"><i style="width:${Math.round(qk.i/qk.ex.length*100)}%"></i></div>
 <div class="acts"><button class="btn primary" data-act="qpause">${qk.paused?'Weiter':'Anhalten'}</button>${e.easy?`<button class="btn" data-act="qeasy">${S.quick.easy[e.id]?'Schwerer':'Leichter'}</button>`:''}<button class="btn" data-act="qskip">${work?'Überspringen':'Direkt starten'}</button></div></div></div>`}

/* ---------- App-Rahmen ---------- */
const TABS=[
 {id:'kal',name:'Kalender',icon:'<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'},
 {id:'food',name:'Ernährung',icon:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2.5 2-2.5 7 0 9v9"/>'},
 {id:'cam',name:'Kamera',icon:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'},
 {id:'fit',name:'Fitness',icon:'<path d="M3 10v4M6 8v8M18 8v8M21 10v4M6 12h12"/>'},
 {id:'set',name:'Einstellungen',icon:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'}];
const VIEWS={kal:kalender,food:ernaehrung,fit:fitness,set:settings};
function applyTheme(){const t=S.set.theme;if(t==='system')document.documentElement.removeAttribute('data-theme');else document.documentElement.setAttribute('data-theme',t)}
function render(){
 $('page').innerHTML=VIEWS[S.tab]()+`<p class="foot">Lockin · deine Daten bleiben auf diesem Gerät</p>`+(S.tab!=='set'?'<button class="fab" data-act="fab" aria-label="Neu: Termin, Ziel oder Erinnerung">+</button>':'');
 $('tabs').innerHTML=TABS.map(t=>t.id==='cam'?`<button class="tab cam" data-act="cam" data-m="foto" aria-label="Kamera"><span><svg viewBox="0 0 24 24">${t.icon}</svg></span></button>`:`<button class="tab" data-act="tab" data-t="${t.id}" ${t.id===S.tab?'aria-current="page"':''}><svg viewBox="0 0 24 24">${t.icon}</svg>${t.name}</button>`).join('');
 if(S.tab==='kal')bindPage();sheet()}
function upd(fn){fn();save();render()}
function missingFor(r){return r.ing.filter(x=>!inInv(x[0]))}
function exportBackup(){const b=new Blob([JSON.stringify(S)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`lockin-backup-${TODAY}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function loadImage(file,max){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const sc=Math.min(1,max/img.width),c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c)};img.onerror=e=>{URL.revokeObjectURL(u);rej(e)};img.src=u})}
const toBlob=c=>new Promise(r=>c.toBlob(r,'image/jpeg',.85));

document.addEventListener('click',e=>{
 if(e.target.classList&&e.target.classList.contains('bsw')){add=null;fe=null;ri=null;zi=null;sheet();return}
 const b=e.target.closest('[data-act]');if(!b)return;const d=b.dataset,i=+d.i;
 if(d.act!=='arm'&&armed){armed=null}
 switch(d.act){
  case'tab':upd(()=>S.tab=d.t);scrollTo(0,0);break;
  case'arm':{if(armed!==d.k){armed=d.k;render();break}armed=null;
   if(d.k==='wipe'){S=fresh();setAI();flush();applyTheme();render();toast('Alle Daten gelöscht')}
   else if(d.k.startsWith('s:')){const id=d.k.slice(2);upd(()=>{S.saved=S.saved.filter(x=>x.id!==id)})}
   else if(d.k.startsWith('r:')){const id=d.k.slice(2);upd(()=>{S.recipes=S.recipes.filter(r=>r.id!==id);for(const k in S.meals)if(S.meals[k]===id)delete S.meals[k]})}
   break}
  case'fab':add={type:'todo',t:'',date:S.tab==='kal'?S.sel:TODAY,time:'',rep:'none',days:[],cat:S.tab==='fit'?'fit':S.tab==='food'?'food':'gen',kcal:''};sheet();setTimeout(()=>{const i=document.querySelector('[data-add=t]');i&&i.focus()},30);break;
  case'edit':{const it=S.items.find(x=>x.id===d.id);if(it){add=JSON.parse(JSON.stringify(it));add.days=add.days||[];sheet()}break}
  case'aset':add[d.k]=d.v;sheet();break;
  case'awd':{const k=add.days.indexOf(i);k<0?add.days.push(i):add.days.splice(k,1);sheet();break}
  case'addclose':add=null;sheet();break;
  case'adel':upd(()=>{S.items=S.items.filter(x=>x.id!==add.id);delete S.checks[add.id];add=null});break;
  case'addsave':{if(!add.t.trim()){const i=document.querySelector('[data-add=t]');i&&i.focus();break}
   if(add.rep==='weekly'&&!add.days.length)add.days=[wdi(parse(add.date))];
   let est=null;upd(()=>{const it={...add,t:add.t.trim(),kcal:add.cat==='fit'?(+add.kcal||''):''};if(it.cat==='fit'&&it.kcal===''){delete it.ai;est=1}if(it.id){const k=S.items.findIndex(x=>x.id===it.id);S.items[k]=it}else{it.id=uid();S.items.push(it)}if(est)est=it.id;add=null});if(est&&AI)runEstimate(est);break}
  case'fnew':{const pre=cam&&cam.prod&&cam.prod.missing;cam=null;fe={n:'',k:'',p:'',c:'',f:''};if(pre)S.tab='food';render();setTimeout(()=>{const i=document.querySelector('[data-fe=n]');i&&i.focus()},30);break}
  case'feclose':fe=null;sheet();break;
  case'feai':{if(!fe.n.trim()){document.querySelector('[data-fe=n]').focus();break}fe.busy=true;sheet();const f=fe;
   aiFood(f.n.trim()).then(r=>{Object.assign(f,{n:r.n,k:r.k,p:r.p,c:r.c,f:r.f,hint:r.hint})}).catch(e=>toast(aiError(e))).finally(()=>{f.busy=false;if(fe===f)sheet()});break}
  case'fesave':{if(!fe.n.trim()){document.querySelector('[data-fe=n]').focus();break}const f=fe;upd(()=>{logAdd(f);fe=null});toast(`${f.n} eingetragen`);break}
  case'fdel':upd(()=>{S.food.days[TODAY]=logOf(TODAY).filter(f=>f.id!==d.id)});break;
  case'rnew':ri={src:'',imgs:[]};sheet();setTimeout(()=>{const t=document.querySelector('[data-ri=src]');t&&t.focus()},30);break;
  case'sedit':{const x=S.saved.find(y=>y.id===d.id);if(!x)break;ri={sid:x.id,src:[x.url,x.title,x.text].filter(Boolean).join('\n'),imgs:[...x.imgs]};sheet();break}
  case'sgo':runSaved(d.id);break;
  case'rsub':upd(()=>S.rsub=d.s);break;
  case'kload':openKatalog();render();break;
  case'kmore':kat.n+=24;$('kres').innerHTML=katResults();break;
  case'ksrc':case'ktag':{const box=b.parentElement;kat[d.act.slice(1)]=d.v;kat.n=24;box.querySelectorAll('.pill').forEach(x=>x.setAttribute('aria-pressed',x===b));$('kres').innerHTML=katResults();break}
  case'kadd':{const r=recipe(d.r);if(!r||S.recipes.some(x=>x.url===r.url))break;
   S.recipes.unshift({id:uid(),n:r.n,k:r.k,t:r.t,p:r.p,c:r.c,f:r.f,tags:r.tags,ing:r.ing.map(x=>[...x]),steps:[...r.steps],url:r.url,src:r.src,port:r.port,est:r.est,note:r.note||''});save();
   $('kres').innerHTML=katResults();toast(r.n+' ist im Rezeptbuch');break}
  case'zut':{const r=recipe(d.r);if(!r)break;const sel={};r.ing.forEach((x,k)=>{if(!inInv(x[0])&&!S.list.some(y=>!y[2]&&y[0].toLowerCase()===x[0].toLowerCase()))sel[k]=1});zi={r:r.id,sel};sheet();break}
  case'zisel':zi.sel[i]=!zi.sel[i];sheet();break;
  case'ziclose':zi=null;sheet();break;
  case'zigo':{const r=recipe(zi.r),its=r.ing.filter((_,k)=>zi.sel[k]);upd(()=>{its.forEach(x=>addItem(x[0],x[1]));zi=null});toast(`${its.length} ${its.length===1?'Zutat':'Zutaten'} auf der Einkaufsliste`);break}
  case'paste':pasteShared();break;
  case'ripaste':navigator.clipboard.readText().then(t=>{if(!t.trim())return toast('Zwischenablage ist leer');ri.src=(ri.src.trim()?ri.src.trim()+'\n':'')+t.trim();sheet()}).catch(()=>toast('Kein Zugriff auf die Zwischenablage. Lang drücken und Einfügen.'));break;
  case'riimg':ri.imgs.splice(i,1);sheet();break;
  case'riclose':ri=null;sheet();break;
  case'rigo':{const r0=ri,src=r0.src.trim();if(!src&&!r0.imgs.length){const t=document.querySelector('[data-ri=src]');t&&t.focus();break}
   const m=src.match(URL_RE),url=m?m[0].replace(/[).,;!?]+$/,''):'',text=url?src.split(url).join(' ').trim():src;
   ri=null;sheet();
   if(r0.sid){const x=S.saved.find(y=>y.id===r0.sid);if(x){upd(()=>{x.url=url;x.title='';x.text=text;x.imgs=r0.imgs;x.st='';x.err=''});if(AI)runSaved(x.id);break}}
   if(url&&(S.saved.some(x=>x.url===url)||S.recipes.some(r=>r.url===url))){toast('Hast du schon gespeichert');break}
   const it={id:uid(),url,title:'',text,imgs:r0.imgs,d:TODAY,st:''};upd(()=>S.saved.unshift(it));if(AI)runSaved(it.id);else toast('Gemerkt');break}
  case'aineeds':aiBusy.needs=1;render();aiNeeds().then(r=>{if(r&&r.kcal>800){S.ai=r;save();toast('Neuer Tagesbedarf: '+num(r.kcal)+' kcal')}}).catch(e=>toast(aiError(e))).finally(()=>{delete aiBusy.needs;render()});break;
  case'aireset':upd(()=>S.ai=null);break;
  case'ktest':keyState='teste…';render();AI.ping().then(()=>{keyState='funktioniert ✓'}).catch(e=>{keyState='Fehler';toast(aiError(e))}).finally(render);break;
  case'export':exportBackup();break;
  case'todo':upd(()=>{const l=S.checks[d.id]||(S.checks[d.id]=[]),k=l.indexOf(d.d);k<0?l.push(d.d):l.splice(k,1)});break;
  case'mode':upd(()=>S.mode=d.m);break;
  case'pick':upd(()=>S.sel=d.d);break;
  case'open':upd(()=>{S.sel=d.d;S.mode='tag'});scrollTo(0,0);break;
  case'openm':upd(()=>{S.sel=d.d;S.mode='monat'});break;
  case'today':upd(()=>S.sel=TODAY);break;
  case'step':upd(()=>{const x=parse(S.sel),n=+d.n;if(S.mode==='tag')S.sel=iso(addD(x,n));else if(S.mode==='woche')S.sel=iso(addD(x,7*n));else if(S.mode==='monat')S.sel=iso(new Date(x.getFullYear(),x.getMonth()+n,1));else S.sel=iso(new Date(x.getFullYear()+n,0,1))});break;
  case'tool':upd(()=>{S.tool=d.t;if(d.t==='pen'||d.t==='hl')S.lastDraw=d.t});break;
  case'color':upd(()=>{S.color=d.c;if(S.tool!=='pen')S.tool='pen'});break;
  case'fsub':upd(()=>{S.fsub=d.s;S.tab='food'});break;
  case'pw':upd(()=>S.planOff=Math.max(-4,Math.min(8,S.planOff+ +d.n)));break;
  case'planlist':{const m=addD(monday(new Date()),7*S.planOff);let n=0;upd(()=>{for(let k=0;k<7;k++){const r=recipe(S.meals[iso(addD(m,k))]);if(r)missingFor(r).forEach(x=>{addItem(x[0],x[1]);n++})}});toast(n?`${n} fehlende Zutaten auf der Liste`:'Nichts geplant oder alles im Vorrat');break}
  case'ing':{const r=recipe(d.r),miss=missingFor(r);upd(()=>miss.forEach(x=>addItem(x[0],x[1])));toast(miss.length?`${miss.length} Zutaten auf der Liste`:'Alles schon im Vorrat');break}
  case'ate':{const r=recipe(d.r);upd(()=>logAdd(r));toast(r.n+' eingetragen');scrollTo(0,0);break}
  case'buy':{const x=S.list[i];if(x[2]){upd(()=>{x[2]=0;S.list.splice(i,1);S.list.unshift(x)})}else{upd(()=>{x[2]=1;S.list.splice(i,1);S.list.unshift(x);invAdd(x[0])});toast(x[0]+' liegt jetzt im Vorrat')}break}
  case'catt':{const n=d.n,k=S.list.findIndex(x=>x[0].toLowerCase()===n.toLowerCase()&&!x[2]);if(k>=0)S.list.splice(k,1);else addItem(n);save();const sc=scrollY;render();scrollTo(0,sc);break}
  case'q':upd(()=>{const x=S.inv[i];x.q+=+d.n;if(x.q<=0){S.inv.splice(i,1);addItem(x.n);toast(x.n+' ist leer und steht auf der Einkaufsliste')}});break;
  case'bonsel':cam.sel[i]=cam.sel[i]?0:1;sheet();break;
  case'bonadd':{const its=cam.items.filter((_,k)=>cam.sel[k]);upd(()=>{its.forEach(([n,q])=>{invAdd(cap(n),q);S.list.forEach(x=>{if(x[0].toLowerCase()===n.toLowerCase())x[2]=1})});cam=null;S.tab='food';S.fsub='vorrat'});toast(its.length+' Artikel im Vorrat');scrollTo(0,0);break}
  case'copy':{const txt=S.list.filter(x=>!x[2]).map(x=>x[0]).join('\n');try{navigator.clipboard.writeText(txt).then(()=>{copied=true;render();setTimeout(()=>{copied=false;render()},2000)},()=>toast('Kopieren nicht erlaubt'))}catch(err){}break}
  case'eq':upd(()=>S.equip[d.e]=S.equip[d.e]?0:1);break;
  case'wpc':upd(()=>{const k=WP_CYCLE.indexOf(S.wp[i]);S.wp[i]=WP_CYCLE[(k+1)%WP_CYCLE.length]});break;
  case'qstart':quickStart(+d.n);break;
  case'qgear':upd(()=>S.quick.gear=+d.v);break;
  case'qpause':quickPause(!qk.paused);break;
  case'qskip':if(qk.ph==='work'){qk.paused=false;keepAwake(true);quickNext()}else{qk.paused=false;keepAwake(true);qPhase('work');qTone(1175,.35);sheet()}break;
  case'qeasy':{const id=qk.ex[qk.i].id;if(S.quick.easy[id])delete S.quick.easy[id];else S.quick.easy[id]=1;save();sheet();break}
  case'qmute':S.quick.mute=S.quick.mute?0:1;save();sheet();break;
  case'qend':quickFinish();break;
  case'qclose':qk=null;render();break;
  case'wkstart':wk={w:d.w,i:0,set:1,rest:0,run:false,left:null};sheet();break;
  case'tstart':{const e=WORKOUTS[wk.w].ex[wk.i];wk.left=parseInt(e[1].split('×')[1]);wk.run=true;sheet();tick();break}
  case'setdone':setDone();break;
  case'skip':wk.rest=0;sheet();break;
  case'wkend':wk=null;clearInterval(timer);render();break;
  case'cam':case'cmode':cam={m:d.m};sheet();break;
  case'camclose':cam=null;sheet();break;
  case'retake':cam={m:cam.m};sheet();break;
  case'rescan':cam={m:'barcode'};sheet();break;
  case'scanate':{const pp=prodPortion();upd(()=>{logAdd(pp);cam=null;S.tab='food'});toast(pp.n+' eingetragen');break}
  case'scanlist':{const n=cam.prod.n;upd(()=>{addItem(n);cam=null;S.tab='food';S.fsub='liste'});break}
  case'scaninv':{const n=cam.prod.n;upd(()=>{invAdd(n);cam=null;S.tab='food';S.fsub='vorrat'});toast(n+' im Vorrat');break}
  case'photo':upd(()=>{const k=d.d,pg=S.pages[k]||(S.pages[k]=blankPage());
   const bottom=Math.max(20,...pg.texts.map(t=>t.y+60),...pg.imgs.map(m=>m.y+m.w*m.r+20),...pg.strokes.flatMap(s=>s.pts.map(p=>p[1]+20)));
   pg.imgs.push({x:30,y:bottom+10,w:340,r:cam.r||.75,src:cam.img});if(bottom+400>pg.h)pg.h=bottom+700;
   cam=null;S.tab='kal';S.mode='tag';S.sel=k});setTimeout(()=>{const im=document.querySelector('#ov img:last-of-type');im&&im.scrollIntoView({block:'center'})},50);break;
 }});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='kq'){kat.q=t.value;kat.n=24;$('kres').innerHTML=katResults();return}
 if(t.id==='item'){const r=$('catres');if(r)r.innerHTML=catTiles(t.value);return}
 const k=t.dataset&&t.dataset.add;if(k&&add&&k!=='rep'){add[k]=t.value;return}
 if(t.dataset.fe&&fe){fe[t.dataset.fe]=t.value;return}
 if(t.dataset.ri&&ri){ri.src=t.value;return}
 if(t.dataset.cam==='portion'&&cam&&cam.prod){cam.portion=t.value;const b=t.parentElement.querySelector('b');if(b)b.textContent=prodPortion().k+' kcal'}});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.dataset.me){const k=t.dataset.me;upd(()=>{S.me[k]=['w','h','a'].includes(k)?Math.max(1,+String(t.value).replace(',','.')||S.me[k]):t.value;S.me.demo=0;S.ai=null});return}
 if(t.dataset.add&&add){add[t.dataset.add]=t.value;if(t.dataset.add==='rep'){if(t.value==='weekly'&&!add.days.length)add.days=[wdi(parse(add.date||TODAY))];sheet()}return}
 if(t.dataset.plan){upd(()=>{if(t.value)S.meals[t.dataset.plan]=t.value;else delete S.meals[t.dataset.plan]});return}
 if(t.id==='backupfile'&&t.files[0]){try{const s=migrate(JSON.parse(await t.files[0].text()));if(!s)throw new Error('format');S=s;setAI();await flush();applyTheme();render();toast('Backup eingespielt')}catch(err){toast('Diese Datei ist kein Lockin-Backup')}t.value='';return}
 if(t.id==='rifile'&&t.files.length&&ri){const fs=[...t.files].slice(0,4-ri.imgs.length),r0=ri;t.value='';
  for(const f of fs){try{r0.imgs.push((await loadImage(f,1200)).toDataURL('image/jpeg',.7))}catch(err){toast('Bild konnte nicht geladen werden')}}
  if(ri===r0)sheet();return}
 if(t.id==='camfile'&&t.files[0]){const file=t.files[0];t.value='';const m=cam?cam.m:'foto';
  let c;try{c=await loadImage(file,m==='foto'?1200:1600)}catch(err){toast('Bild konnte nicht geladen werden');return}
  if(m==='foto'){const s=c.width>900?900/c.width:1,c2=document.createElement('canvas');c2.width=Math.round(c.width*s);c2.height=Math.round(c.height*s);c2.getContext('2d').drawImage(c,0,0,c2.width,c2.height);cam={m,img:c2.toDataURL('image/jpeg',.75),r:c2.height/c2.width};sheet();return}
  cam={m,img:c.toDataURL('image/jpeg',.6)};
  if(m==='bon'){if(!AI){sheet();return}cam.reading=true;sheet();const c0=cam;
   try{const r=await aiBon(await toBlob(c));if(cam===c0){cam.items=r;cam.sel=r.map(()=>1)}}catch(err){toast(aiError(err));if(cam===c0)cam={m:'bon'}}finally{if(cam===c0)cam.reading=false;sheet()}return}
  // Barcode aus Foto
  cam.busy=true;sheet();const c0=cam;let code=null;
  try{code=await detect(c)}catch(err){}
  if(!code&&AI){try{code=await aiEan(await toBlob(c))}catch(err){toast(aiError(err))}}
  if(cam!==c0)return;cam.busy=false;
  if(code)found(code);else{cam={m:'barcode',err:AI?'Kein Barcode erkannt. Näher ran oder Nummer eintippen.':'Kein Barcode erkannt. Tipp die Nummer unter dem Strichcode ein.'};sheet()}
  return}
 const k=t.dataset.set;if(k){upd(()=>{if(k==='paper')S.paper=t.value;else S.set[k]=t.value.trim()});if(k==='theme')applyTheme();if(k==='key'){keyState='';setAI();render()}}
});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.form;
 if(f==='q')upd(()=>S.q=$('q').value.trim());
 if(f==='item'){const v=$('item').value.trim();if(v){upd(()=>addItem(cap(v)));toast(v+' steht auf der Liste')}}
 if(f==='inv'){const v=$('invadd').value.trim();if(v)upd(()=>invAdd(cap(v)))}
 if(f==='ean'){const v=$('ean').value.replace(/\D/g,'');if(v.length>=8){stopVideo();found(v)}else toast('Bitte die 8 bis 13 Ziffern eintippen')}
});
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='hidden'){quickPause(true);if(saveT)flush();stopVideo();return}
 const now=iso(new Date());if(now!==TODAY){const old=TODAY;TODAY=now;if(S.sel===old)S.sel=now;render()}
 else if(cam&&cam.m==='barcode')sheet()});

(async()=>{
 const s=migrate(await loadState());if(s)S=s;
 S.sel=S.sel||TODAY;setAI();applyTheme();render();persist();
 takeShare();
 if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
