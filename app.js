/* ============================================================
   LINDI – VÁNOČNÍ PŘEKVAPENÍ
   Všechny údaje k úpravě jsou v CONFIG níže.
   Kódy jsou v klientské aplikaci: nejde o bezpečné tajemství.
   ============================================================ */
const CONFIG = {
  title: "Vánoční překvapení pro Lindu",
  tasks: [
    { title: "Jedna krásná vzpomínka", description: "Napiš na papír jednu krásnou vzpomínku na Vánoce, schovej ji do obálky a vyměň ji u paní Luky za první kód.", code: "vzpominka07" },
    { title: "Originální vánoční fotka", description: "Udělej originální vánoční fotku. Po kontrole u paní Luky získáš druhý kód.", code: "krasnajsi" },
    { title: "Vánoční obrázek", description: "Namaluj Vánoce a svůj obrázek vyměň u paní Luky za třetí kód.", code: "obrazekodlindi" }
  ],
  meetingTime: "DOPLŇ PŘESNÝ ČAS SETKÁNÍ",
  meetingNote: "Užij si cestu. Čeká tě malé překvapení.",
  finaleNote: "Těším se, až se uvidíme. Čeká na tebe dárek a jedno velké objetí.",
  coordinates: { lat: null, lng: null }, // např. { lat: 50.0755, lng: 14.4378 }
  mapProvider: "google", // "google" nebo "mapy"
  settingsPin: "" // volitelný PIN pro otevření panelu nastavení
};

const STORAGE = "lindi-xmas-v1";
const SETTINGS_STORAGE = "lindi-xmas-settings-v1";
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
let state = { completed: [false,false,false], finalTestUnlock: false };
let settings = {};
let introTimer = null, toastTimer = null, fireworksFrame = null;

function clone(obj){ return JSON.parse(JSON.stringify(obj)); }
function load(){
  try { const saved = JSON.parse(localStorage.getItem(STORAGE)); if(saved) state = {...state,...saved}; } catch(e){}
  try { const saved = JSON.parse(localStorage.getItem(SETTINGS_STORAGE)); if(saved) settings = saved; } catch(e){}
  state.completed = Array.isArray(state.completed) ? [0,1,2].map(i=>!!state.completed[i]) : [false,false,false];
}
function save(){ localStorage.setItem(STORAGE, JSON.stringify(state)); }
function effectiveConfig(){
  const c = clone(CONFIG);
  if(settings.tasks) c.tasks = settings.tasks;
  if(settings.meetingTime) c.meetingTime = settings.meetingTime;
  if(settings.meetingNote !== undefined) c.meetingNote = settings.meetingNote;
  if(settings.coordinates) c.coordinates = settings.coordinates;
  if(settings.mapProvider) c.mapProvider = settings.mapProvider;
  if(settings.finaleNote) c.finaleNote = settings.finaleNote;
  return c;
}
function persistSettings(){ localStorage.setItem(SETTINGS_STORAGE, JSON.stringify(settings)); }
function showToast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),2600); }
function showScene(id){
  $$(".scene").forEach(s=>s.classList.remove("active"));
  const target=$("#"+id); target.classList.add("active");
  window.scrollTo({top:0,behavior:"smooth"});
  if(id==="scene-finale") startFireworks();
}
function stars(){
  const box=$("#stars"); for(let i=0;i<105;i++){const s=document.createElement("i");s.className="star";s.style.left=Math.random()*100+"%";s.style.top=Math.random()*78+"%";s.style.animationDelay=(Math.random()*3)+"s";s.style.opacity=.25+Math.random()*.75;box.append(s);}
  const wish=$(".wish-stars"); for(let i=0;i<42;i++){const s=document.createElement("i");s.className="star";s.style.left=Math.random()*100+"%";s.style.top=Math.random()*100+"%";s.style.animationDelay=(Math.random()*3)+"s";wish.append(s);}
}
function shootStar(){const el=document.createElement("i");el.className="shooting";el.style.left=(30+Math.random()*65)+"%";el.style.top=(8+Math.random()*35)+"%";$("#shooting-stars").append(el);setTimeout(()=>el.remove(),1500);}
function startIntro(){
  stars();
  const status=$("#intro-status"), tree=$("#tree");
  setTimeout(()=>{status.textContent="V oknech se rozsvěcují světýlka…";$$(".window").forEach((w,i)=>setTimeout(()=>w.classList.add("lit"),i*260));},800);
  setTimeout(()=>{status.textContent="Uprostřed vesničky roste stromeček…";tree.classList.add("grow");},2100);
  setTimeout(()=>{status.textContent="Přibývají vánoční ozdoby…";},3600);
  setTimeout(()=>{$(".tree-star").classList.add("show");status.textContent="A na špičce září hvězda. Krásné Vánoce!";},4700);
  let shots=0; const interval=setInterval(()=>{shootStar();if(++shots>7)clearInterval(interval);},900);
  introTimer=setTimeout(()=>showScene("scene-wish"),7600);
}
function skipIntro(){clearTimeout(introTimer);$$(".window").forEach(w=>w.classList.add("lit"));$("#tree").classList.add("grow");$(".tree-star").classList.add("show");showScene("scene-wish");}
function renderTasks(){
  const c=effectiveConfig(), list=$("#task-list"); list.innerHTML="";
  c.tasks.forEach((task,i)=>{
    const done=state.completed[i];
    const card=document.createElement("article");card.className="task-card"+(done?" complete":"");
    card.innerHTML=`<div class="task-top"><div class="task-number">${done?"✓":String(i+1).padStart(2,"0")}</div><div class="task-copy"><h3>${escapeHTML(task.title)}</h3><p>${escapeHTML(task.description)}</p></div></div>
      <form class="task-entry" data-task="${i}"><input type="text" autocomplete="off" aria-label="Kód k úkolu ${i+1}" placeholder="${done?"Úkol splněn":"Zadej získaný kód"}" ${done?"disabled":""}><button type="submit" ${done?"disabled":""}>${done?"Hotovo":"Ověřit kód"}</button></form>
      <p class="task-feedback">${done?"Krásná práce. Tenhle úkol máš splněný.":""}</p>`;
    list.append(card);
  });
  $$(".task-entry").forEach(form=>form.addEventListener("submit",e=>{
    e.preventDefault();const i=Number(form.dataset.task),input=$("input",form),feedback=$(".task-feedback",form.closest(".task-card"));
    const expected=String(c.tasks[i].code||"").trim().toLocaleLowerCase("cs"), entered=input.value.trim().toLocaleLowerCase("cs");
    if(!expected || expected.startsWith("dopln_kod")){feedback.textContent="Organizátor ještě nenastavil tento kód.";return;}
    if(entered===expected){state.completed[i]=true;save();renderTasks();showToast("Úkol splněn! ✨");}
    else feedback.textContent="To není správný kód. Zkus to ještě jednou.";
  }));
  const count=state.completed.filter(Boolean).length;
  $("#progress-text").textContent=`${count} ze 3`;
  $("#progress-fill").style.width=(count/3*100)+"%";
  const unlocked=count===3||state.finalTestUnlock;
  $("#final-unlock-note").textContent=unlocked?"Všechny úkoly jsou splněné. Poslední překvapení čeká! ✨":"Poslední překvapení se odemkne po splnění všech tří úkolů. ✨";
  $("#to-final-task").hidden=!unlocked;
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function parseCoords(value){
  const m=String(value).trim().match(/(-?\d+(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d+(?:[.,]\d+)?)/);
  if(!m)return null;const lat=Number(m[1].replace(",",".")),lng=Number(m[2].replace(",","."));if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return null;return {lat,lng};
}
function mapUrl(provider,c){
  if(!c.coordinates || c.coordinates.lat==null || c.coordinates.lng==null)return "";
  const {lat,lng}=c.coordinates;
  return provider==="mapy" ? `https://mapy.com/fnc/v1/route?mapset=outdoor&routeType=car_fast&start=&end=${lng}%2C${lat}` : `https://www.google.com/maps/dir/?api=1&destination=${lat}%2C${lng}&travelmode=walking`;
}
function renderFinalTask(){
  const c=effectiveConfig();$("#meet-time").textContent=c.meetingTime;$("#meet-note").textContent=c.meetingNote;
  const coord=c.coordinates&&c.coordinates.lat!=null?`${Number(c.coordinates.lat).toFixed(6)}, ${Number(c.coordinates.lng).toFixed(6)}`:"Souřadnice zatím nejsou nastavené";
  $("#coordinates").textContent=coord;
  const google=mapUrl("google",c), mapy=mapUrl("mapy",c);
  $("#map-google").href=google||"#";$("#map-seznam").href=mapy||"#";
  $("#map-google").style.opacity=google?"1":".45";$("#map-seznam").style.opacity=mapy?"1":".45";
  $("#map-google").onclick=$("#map-seznam").onclick=google?null:(e=>{e.preventDefault();showToast("Organizátor ještě nenastavil souřadnice cíle.");});
}
async function copyCoords(){
  const c=effectiveConfig(),v=c.coordinates&&c.coordinates.lat!=null?`${c.coordinates.lat}, ${c.coordinates.lng}`:"";
  if(!v){showToast("Souřadnice zatím nejsou nastavené.");return;}
  try{await navigator.clipboard.writeText(v);showToast("Souřadnice zkopírovány.");}
  catch(e){const area=$("#copy-fallback");area.hidden=false;area.value=v;area.focus();area.select();showToast("Označ souřadnice a zkopíruj je ručně.");}
}
function openSettings(){
  const c=effectiveConfig();
  if(CONFIG.settingsPin){const pin=prompt("Zadej PIN nastavení:");if(pin!==CONFIG.settingsPin)return;}
  $("#setting-time").value=c.meetingTime;$("#setting-map").value=c.mapProvider;$("#setting-coords").value=c.coordinates?.lat!=null?`${c.coordinates.lat}, ${c.coordinates.lng}`:"";$("#setting-note").value=c.meetingNote;
  c.tasks.forEach((t,i)=>$("#setting-code-"+i).value=t.code);$("#setting-pin").value=CONFIG.settingsPin||"";
  $("#settings-feedback").textContent="";$("#settings-modal").classList.add("open");$("#settings-modal").setAttribute("aria-hidden","false");
}
function closeSettings(){$("#settings-modal").classList.remove("open");$("#settings-modal").setAttribute("aria-hidden","true");}
function saveSettings(){
  const coordsText=$("#setting-coords").value,coords=coordsText.trim()?parseCoords(coordsText):null;
  if(coordsText.trim()&&!coords){$("#settings-feedback").textContent="Souřadnice nemají správný formát. Použij např. 50.0755, 14.4378.";return;}
  const c=effectiveConfig();c.meetingTime=$("#setting-time").value.trim()||CONFIG.meetingTime;c.meetingNote=$("#setting-note").value.trim();c.mapProvider=$("#setting-map").value;c.coordinates=coords;
  c.tasks.forEach((t,i)=>t.code=$("#setting-code-"+i).value.trim());
  settings={...settings,meetingTime:c.meetingTime,meetingNote:c.meetingNote,mapProvider:c.mapProvider,coordinates:c.coordinates,tasks:c.tasks};
  persistSettings();$("#settings-feedback").textContent="Uloženo v tomto zařízení.";renderTasks();renderFinalTask();
}
function exportSettings(){
  const data={settings,progress:state};const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="lindi-vanocni-nastaveni.json";a.click();URL.revokeObjectURL(url);
}
async function importSettings(file){
  try{const data=JSON.parse(await file.text());if(data.settings)settings=data.settings;else settings=data;if(data.progress)state={...state,...data.progress};persistSettings();save();renderTasks();renderFinalTask();$("#settings-feedback").textContent="Import proběhl úspěšně.";}
  catch(e){$("#settings-feedback").textContent="Soubor se nepodařilo načíst. Zkontroluj JSON.";}
}
function startFireworks(){
  const canvas=$("#fireworks"),ctx=canvas.getContext("2d");if(!ctx)return;
  cancelAnimationFrame(fireworksFrame);let w,h,particles=[];
  function resize(){w=canvas.width=canvas.clientWidth*devicePixelRatio;h=canvas.height=canvas.clientHeight*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);}
  resize();window.addEventListener("resize",resize,{once:true});
  function burst(){const x=Math.random()*canvas.clientWidth,y=50+Math.random()*canvas.clientHeight*.65,n=35+Math.random()*35;for(let i=0;i<n;i++){const a=Math.PI*2*i/n,s=1+Math.random()*3;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:55+Math.random()*35,max:90,r:1+Math.random()*2});}}
  let tick=0;
  function frame(){ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);if(tick%48===0)burst();if(tick%83===0)burst();particles=particles.filter(p=>p.life>0);particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.018;p.vx*=.99;p.life--;ctx.globalAlpha=Math.max(0,p.life/45);ctx.fillStyle=p.life%3===0?"#f5d99e":"#d6eadc";ctx.shadowBlur=10;ctx.shadowColor=ctx.fillStyle;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;tick++;fireworksFrame=requestAnimationFrame(frame);}
  frame();
}
function restart(){state={completed:[false,false,false],finalTestUnlock:false};save();renderTasks();showScene("scene-intro");skipIntro();}
function init(){
  load();renderTasks();renderFinalTask();$("#finale-note").textContent=effectiveConfig().finaleNote;
  $$(".house").forEach(h=>h.addEventListener("click",()=>$$(".window",h).forEach(w=>w.classList.toggle("lit"))));
  $("#skip-intro").addEventListener("click",skipIntro);$("#continue-btn").addEventListener("click",()=>{showScene("scene-tasks");renderTasks();});
  $("#to-final-task").addEventListener("click",()=>{renderFinalTask();showScene("scene-final-task");});
  $("#back-to-tasks").addEventListener("click",()=>showScene("scene-tasks"));
  $("#copy-coordinates").addEventListener("click",copyCoords);
  $("#arrived-btn").addEventListener("click",()=>showScene("scene-finale"));
  $("#restart-btn").addEventListener("click",restart);
  $("#title-secret").addEventListener("click",()=>{window.__secretClicks=(window.__secretClicks||0)+1;clearTimeout(window.__secretReset);window.__secretReset=setTimeout(()=>window.__secretClicks=0,1800);if(window.__secretClicks>=5){window.__secretClicks=0;openSettings();}});
  $$("[data-close]").forEach(el=>el.addEventListener("click",closeSettings));
  $("#save-settings").addEventListener("click",saveSettings);$("#export-settings").addEventListener("click",exportSettings);
  $("#import-settings").addEventListener("change",e=>{if(e.target.files[0])importSettings(e.target.files[0]);e.target.value="";});
  $("#reset-progress").addEventListener("click",()=>{if(confirm("Opravdu resetovat všechny splněné úkoly?")){state={completed:[false,false,false],finalTestUnlock:false};save();renderTasks();$("#settings-feedback").textContent="Postup byl resetován."; }});
  $("#test-unlock").addEventListener("click",()=>{state.finalTestUnlock=true;save();renderTasks();$("#settings-feedback").textContent="Testovací odemčení aktivní.";});
  if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
  startIntro();
}
document.addEventListener("DOMContentLoaded",init);
