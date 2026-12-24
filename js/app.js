const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const L="A B C D".split(" ");
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let user=store.get("dp_user",null), muted=store.get("dp_muted",false);
if(user&&!user.sekolah){user=null;store.set("dp_user",null)}
let done={};const dkey=()=>"dp_done:"+user.sekolah+"|"+user.nama.toLowerCase()+"|"+user.kelas;
const loadDone=()=>{done=user?store.get(dkey(),{}):{}};const saveDone=()=>{if(user)store.set(dkey(),done)};loadDone();

/* ===== Suara (WebAudio, tanpa file) ===== */
const latihanDone=()=>!!(done.t1&&done.t2&&done.t3);
const lk=k=>!store.get("dp_bypass",false)&&((k==="latihan"&&!done.materi)||(k==="kuis"&&!latihanDone()));
const lockMsg=k=>k==="kuis"?"🔒 Selesaikan dulu Latihan Tahap 1, 2, dan 3 sebelum masuk Kuis Akhir ya, Detektif!":"🔒 Baca Ruang Baca Materi sampai slide terakhir dulu ya, Detektif!";
const bgm=$("#bgm");let fadeIv;
const onLanding=()=>!$("#s-landing").classList.contains("hidden");
// BGM hanya boleh hidup di landing. Jangan andalkan bgm.volume (iOS mengabaikannya): fade berbasis hitungan lalu pause paksa.
function bgmStop(){clearInterval(fadeIv);let n=0;fadeIv=setInterval(()=>{n++;try{bgm.volume=Math.max(0,.35*(1-n/6))}catch{}if(n>=6){clearInterval(fadeIv);bgm.pause();try{bgm.currentTime=0}catch{}}},70)}
function bgmOn(){clearInterval(fadeIv);try{bgm.volume=.35}catch{}if(muted||!onLanding())return;
  bgm.play().then(()=>{if(onLanding())$("#bgmHint").classList.add("hidden");else bgm.pause()}).catch(()=>{if(onLanding())$("#bgmHint").classList.remove("hidden")})}
bgm.addEventListener("play",()=>{if(!onLanding())bgm.pause()});
document.addEventListener("visibilitychange",()=>{if(document.hidden)bgm.pause();else if(onLanding()&&!muted)bgmOn()});
window.addEventListener("pagehide",()=>bgm.pause());
["pointerdown","keydown"].forEach(ev=>document.addEventListener(ev,()=>{if(onLanding()&&bgm.paused&&!muted)bgmOn()}));
let ac;
function tone(f,t,d,type="sine",v=.15){ if(muted)return; try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+d);o.connect(g);g.connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+d)}catch{} }
function glide(f1,f2,t,d,type="sine",v=.15){if(muted)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f1,n);o.frequency.exponentialRampToValueAtTime(f2,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(ac.destination);o.start(n);o.stop(n+d)}catch{}}
const sfx={
 ok(){[523,659,784].forEach((f,i)=>tone(f,i*.1,.25))},
 no(){tone(220,0,.18,"sawtooth",.1);tone(160,.15,.3,"sawtooth",.1)},
 click(){tone(600,0,.06,"triangle",.08)},
 win(){[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i*.12,.3))}
};
function confetti(){const e=["🎉","⭐","🔍","✨","🏅"];for(let i=0;i<28;i++){const p=document.createElement("span");p.className="confetti-p";p.textContent=e[i%5];p.style.left=Math.random()*100+"vw";p.style.animationDuration=2+Math.random()*2+"s";$("#confetti").appendChild(p);setTimeout(()=>p.remove(),4200)}}

/* ===== Navigasi ===== */
const TITLES={home:"Markas Utama",info:"Petunjuk & Tujuan",materi:"Ruang Baca Materi",latihan:"Ruang Latihan",kuis:"Kuis Evaluasi",profil:"Profil Detektif"};
function go(name){
  if(lk(name)){sfx.no();alert(lockMsg(name));return}
  if(name!=="latihan")stopVideo();
  $$(".screen").forEach(s=>s.classList.add("hidden"));
  $("#s-"+name).classList.remove("hidden");
  $("#topbar").classList.toggle("hidden",["login","landing"].includes(name));
  $("#topTitle").textContent=TITLES[name]||"Detektif Prosedur 🔍";
  if(name==="home")renderMenu();
  if(name==="profil")renderProfil();
  if(name==="login"){setLoginView("register");loadSchoolOptions()}
  if(name==="landing"){setStart();bgmOn()}else bgmStop();
  if(name==="materi")showSlide(0);
  if(name==="latihan")showTahap(1);
  if(name==="kuis"){$("#kuisTotal").textContent=Q_KUIS.length;$("#kuisIntro").classList.remove("hidden");$("#kuisForm").classList.add("hidden");$("#kuisHasil").classList.add("hidden")}
  window.scrollTo({top:0,behavior:"smooth"});
}
document.addEventListener("click",e=>{
  const lockEl=e.target.closest("[data-lock]");if(lockEl){sfx.no();alert(lockMsg(lockEl.dataset.lock));return}
  const g=e.target.closest("[data-go]"); if(g){sfx.click();go(g.dataset.go)}
  const t=e.target.closest("[data-tahap]"); if(t){sfx.click();showTahap(+t.dataset.tahap)}
});
$("#btnHome").onclick=()=>{sfx.click();go("home")};
function setMute(){$$(".mutebtn").forEach(b=>b.textContent=muted?"🔇":"🔊");store.set("dp_muted",muted)}
function toggleMute(){muted=!muted;setMute();sfx.click();if(muted)bgm.pause();else if(onLanding())bgmOn()}
$$(".mutebtn").forEach(b=>b.onclick=toggleMute);setMute();

/* ===== Login ===== */
let schoolsCache=[];
async function loadSchoolOptions(){
  const sels=[$("#inSekolah"),$("#inRetSekolah")].filter(Boolean);if(!sels.length)return;
  const preset=new URLSearchParams(location.search).get("sekolah")||(user&&user.sekolah)||"";
  try{
    schoolsCache=await DB.listSchools();
    if(!schoolsCache.length){
      sels.forEach(sel=>{sel.innerHTML=`<option value="">-- Belum ada sekolah aktif --</option>`});
      return;
    }
    const opts=`<option value="">-- Pilih sekolah --</option>`+schoolsCache.map(s=>`<option value="${esc(s.username)}">${esc(s.nama_sekolah)}</option>`).join("");
    const match=preset&&schoolsCache.find(s=>s.username.toLowerCase()===preset.toLowerCase());
    sels.forEach(sel=>{
      const cur=sel.value;
      sel.innerHTML=opts;
      if(cur&&schoolsCache.some(s=>s.username===cur))sel.value=cur;
      else if(match)sel.value=match.username;
    });
  }catch{
    sels.forEach(sel=>{sel.innerHTML=`<option value="">-- Gagal memuat sekolah, periksa koneksi --</option>`});
  }
}
function showNotice(o){return new Promise(res=>{const m=document.createElement("div");m.className="modal";
  m.innerHTML=`<div class="card"><div class="case-badge">NOTIFIKASI DETEKTIF</div><div class="text-6xl float my-2">${o.icon||"⚠️"}</div><h3 class="font-display text-2xl text-indigo-900 mt-1">${esc(o.title)}</h3><p class="mt-2 text-slate-700 text-sm leading-relaxed">${esc(o.text)}</p><div class="mt-5"><button class="btn btn-primary" data-ok="1">${esc(o.btn||"Mengerti")}</button></div></div>`;
  m.onclick=e=>{if(e.target.closest("[data-ok]")||e.target===m){m.remove();res()}};document.body.appendChild(m)})}
$("#inNama").addEventListener("input",()=>{const e=$("#loginErr");if(e)e.classList.add("hidden")});
$("#inSekolah").addEventListener("change",()=>{const e=$("#loginErr");if(e)e.classList.add("hidden")});
$("#loginForm").onsubmit=async e=>{
  e.preventDefault();
  const errEl=$("#loginErr");if(errEl){errEl.classList.add("hidden");errEl.textContent=""}
  const btn=e.submitter||$("#loginForm button");
  const nama=$("#inNama").value.trim().replace(/\s+/g," ");
  const sekolah=$("#inSekolah").value.trim();
  const kelas=$("#inKelas").value.trim();
  const found=schoolsCache.find(s=>s.username===sekolah);
  if(!nama){sfx.no();if(errEl){errEl.textContent="Nama lengkap wajib diisi.";errEl.classList.remove("hidden")}$("#inNama").focus();return}
  if(!sekolah||!found){sfx.no();alert("Pilih nama sekolah terlebih dahulu ya!");return}
  const orig=btn.textContent;btn.disabled=true;btn.textContent="⏳ Memeriksa nama & memuat data...";
  try{
    const reg=await DB.registerStudent(sekolah,{nama,kelas,avatar:"🕵️",sim:false});
    if(!reg||!reg.ok){
      sfx.no();
      const msg=(reg&&reg.error)||"Gagal mendaftarkan nama siswa.";
      if(errEl){errEl.textContent=msg;errEl.classList.remove("hidden")}
      if(reg&&reg.duplicate){
        await showNotice({icon:"⚠️",title:"Nama Sudah Terdaftar!",text:msg,btn:"Ganti Nama"});
        $("#inNama").focus();$("#inNama").select();
      }
      return;
    }
    await DB.loadTenantPublic(sekolah);
    user={nama:reg.nama||nama,sekolah,sekolahNama:found.nama_sekolah,kelas};
    store.set("dp_user",user);store.set("dp_bypass",false);loadDone();
    sfx.ok();await startApp();
  }catch(err){
    sfx.no();alert("Gagal memuat data sekolah: "+(err.message||"periksa koneksi internet."));
  }finally{
    btn.disabled=false;btn.textContent=orig;
  }
};
$("#btnMasukLama").onclick=()=>{sfx.click();setLoginView("returning")};
$("#btnBalikReg").onclick=()=>{sfx.click();setLoginView("register")};
$("#inRetNama").addEventListener("input",()=>{const e=$("#retErr");if(e)e.classList.add("hidden")});
$("#inRetSekolah").addEventListener("change",()=>{const e=$("#retErr");if(e)e.classList.add("hidden")});
$("#returningForm").onsubmit=async e=>{
  e.preventDefault();
  const errEl=$("#retErr");if(errEl){errEl.classList.add("hidden");errEl.textContent=""}
  const btn=e.submitter||$("#returningForm button");
  const sekolah=$("#inRetSekolah").value.trim();
  const nama=$("#inRetNama").value.trim().replace(/\s+/g," ");
  if(!sekolah){sfx.no();if(errEl){errEl.textContent="Pilih nama sekolah terlebih dahulu ya.";errEl.classList.remove("hidden")}return}
  if(!nama){sfx.no();if(errEl){errEl.textContent="Nama lengkap wajib diisi.";errEl.classList.remove("hidden")}$("#inRetNama").focus();return}
  const orig=btn.textContent;btn.disabled=true;btn.textContent="⏳ Mencari akunmu...";
  try{
    const res=await DB.loginStudent(sekolah,nama);
    if(!res||!res.ok){
      sfx.no();
      if(errEl){errEl.textContent=(res&&res.error)||"Akun tidak ditemukan.";errEl.classList.remove("hidden")}
      $("#inRetNama").focus();
      return;
    }
    user={nama:res.student.nama,sekolah:res.tenant.username,sekolahNama:res.tenant.nama_sekolah,kelas:res.student.kelas};
    store.set("dp_user",user);store.set("dp_bypass",false);loadDone();
    const sp=res.student.progress||{};
    if(sp.materi)done.materi=1;
    if(sp.t1)done.t1=1;
    if(sp.t2)done.t2=1;
    if(sp.t3)done.t3=1;
    if(sp.latihan||(done.t1&&done.t2&&done.t3))done.latihan=1;
    if(sp.kuis)done.kuis=1;
    if(res.student.avatar&&!done.av)done.av=res.student.avatar;
    saveDone();
    sfx.ok();
    await startApp({returning:true});
  }catch(err){
    sfx.no();
    if(errEl){errEl.textContent="Gagal terhubung ke server: "+(err.message||"periksa koneksi.");errEl.classList.remove("hidden")}
  }finally{
    btn.disabled=false;btn.textContent=orig;
  }
};
const updateProfilIcon=()=>{$("#btnProfil").textContent=done.av||"👤"};
function setStart(){$("#btnStart").textContent=user?"▶ Lanjutkan, Detektif "+user.nama.split(" ")[0]:"▶ Mulai Misi"}
function syncStudentProgress(){
  if(!user||!user.sekolah)return Promise.resolve();
  return DB.upsertStudent(user.sekolah,{
    nama:user.nama,
    kelas:user.kelas,
    avatar:done.av||"🕵️",
    progress:{
      materi:done.materi?1:0,
      t1:done.t1?1:0,
      t2:done.t2?1:0,
      t3:done.t3?1:0,
      latihan:latihanDone()?1:0,
      kuis:done.kuis?1:0
    },
    sim:!!store.get("dp_bypass",false)
  }).catch(()=>{});
}
async function startApp({returning=false}={}){
  try{const t=await DB.loadTenantPublic(user.sekolah);if(t&&t.nama_sekolah){user.sekolahNama=t.nama_sekolah;store.set("dp_user",user)}}catch{}
  syncStudentProgress();
  const hsalam=$("#hSalam");if(hsalam)hsalam.textContent=returning?"Selamat Datang Kembali":"Halo";
  $("#hNama").textContent=user.nama;
  const hs=$("#hSekolah");if(hs)hs.textContent="🏫 "+(user.sekolahNama||user.sekolah)+" · Kelas "+user.kelas;
  updateProfilIcon();go("home");
  if(returning){
    await showNotice({
      icon:done.av||"🕵️‍♂️",
      title:"Selamat Datang Kembali, "+user.nama+"!",
      text:"Senang melihatmu kembali di "+(user.sekolahNama||user.sekolah)+" (Kelas "+user.kelas+"). Progres belajarmu sebelumnya sudah dipulihkan, yuk lanjutkan misimu!",
      btn:"Lanjutkan Misi 🔍"
    });
  }
}
if(user){$("#inNama").value=user.nama;$("#inKelas").value=user.kelas}
loadSchoolOptions();

/* ===== Beranda ===== */
function renderMenu(){
  const m=[
    ["info","📜","Menu 1: Petunjuk & Tujuan Misi","Pelajari aturan main, navigasi tombol, dan target yang harus kamu capai hari ini!","BERKAS PANDUAN"],
    ["materi","📖","Menu 2: Ruang Baca Materi (WAJIB DIBACA DULU!)","Pelajari materi lengkap teks prosedur & trik bedah tersurat vs tersirat!","BERKAS MATERI"],
    ["latihan","🔍","Menu 3: Ruang Latihan Analisis","Uji kemampuan analisismu lewat teks prosedur visual dan audiovisual","BERKAS LATIHAN"],
    ["kuis","🏆","Menu 4: Kuis Evaluasi Akhir","Selesaikan kuis akhir untuk mendapatkan skor dan Gelar Detektif Handal!","BERKAS EVALUASI"],
    ["profil","👤","Profil Detektif","Lihat kartu identitas, lencana misi, dan tombol keluar akun.","IDENTITAS AGEN"]
  ];
  $("#menuGrid").innerHTML=m.map(([k,i,t,d,tag])=>`<button class="menu-card ${lk(k)?"locked":""}" ${lk(k)?`data-lock="${k}"`:`data-go="${k}"`}><span class="ic">${i}</span><span class="flex-1"><span class="mission-num text-xs mb-1">${tag}</span><b class="font-display text-lg block text-indigo-900 mt-0.5 leading-snug">${t}</b><span class="text-sm text-slate-600 block mt-1">${d}</span></span></button>`).join("");
}

/* ===== Materi (slide) ===== */
let si=0;
function showSlide(i){
  si=Math.max(0,Math.min(SLIDES.length-1,i));
  const b=$("#slideBody");b.innerHTML=SLIDES[si];b.classList.remove("slide-in");void b.offsetWidth;b.classList.add("slide-in");
  $("#slideNo").textContent=`Slide ${si+1}/${SLIDES.length}`;
  $("#dots").innerHTML=SLIDES.map((_,k)=>`<span class="dot ${k===si?"on":""}"></span>`).join("");
  $("#prevSlide").style.visibility=si?"visible":"hidden";
  const last=si===SLIDES.length-1;if(last&&!done.materi){done.materi=1;saveDone();syncStudentProgress()}
  $("#nextSlide").textContent=last?"Ke Latihan 🔍":"Lanjut ▶";
}
$("#prevSlide").onclick=()=>{sfx.click();showSlide(si-1)};
$("#nextSlide").onclick=()=>{sfx.click();si===SLIDES.length-1?go("latihan"):showSlide(si+1)};

/* ===== Latihan: tab ===== */
let curTahap=1;
function stopVideo(){const f=$("#ytVideo");if(f&&f.getAttribute("src")!=="about:blank")f.setAttribute("src","about:blank")}
function renderTahapNav(n=curTahap){
  $("#tahapNav").innerHTML=["🧩 Tahap 1","🔍 Tahap 2","🎬 Tahap 3"].map((t,i)=>`<button class="tab ${i+1===n?"on":""}" data-tahap="${i+1}">${t}${done["t"+(i+1)]?" ✅":""}</button>`).join("");
}
function showTahap(n){
  curTahap=n;
  $$(".tahap").forEach(t=>t.classList.add("hidden"));$("#t"+n).classList.remove("hidden");
  renderTahapNav(n);
  if(n===3){const f=$("#ytVideo"),url="https://www.youtube.com/embed/"+encodeURIComponent(VIDEO_ID);if(f&&f.getAttribute("src")!==url)f.setAttribute("src",url)}else stopVideo();
  if(n===1)initT1(); if(n===2)initT2(); if(n===3)initT3();
  window.scrollTo({top:0,behavior:"smooth"});
}

/* ===== Tahap 1: drag & drop (+ ketuk untuk HP) ===== */
let selCard=null,placed=0;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function initT1(){
  placed=0;selCard=null;$("#t1done").classList.add("hidden");
  $("#bank").innerHTML="";
  shuffle(STRUKTUR).forEach(s=>{
    const c=document.createElement("div");c.className="dragcard";c.draggable=true;c.textContent=s.text;c.dataset.key=s.key;
    c.addEventListener("dragstart",e=>{e.dataTransfer.setData("text/plain",s.key);selCard=c;sfx.click()});
    c.addEventListener("click",()=>{sfx.click();$$(".dragcard.sel").forEach(x=>x.classList.remove("sel"));selCard=c;c.classList.add("sel")});
    $("#bank").appendChild(c);
  });
  $("#zones").innerHTML=ZONES.map(z=>`<div class="zone" data-zone="${z}"><h4>📦 ${z}</h4></div>`).join("");
  $$(".zone").forEach(z=>{
    z.addEventListener("dragover",e=>e.preventDefault());
    z.addEventListener("drop",e=>{e.preventDefault();drop(z)});
    z.addEventListener("click",()=>{if(selCard&&selCard.parentElement.id==="bank")drop(z)});
  });
}
function drop(z){
  if(!selCard||z.classList.contains("good"))return;
  if(selCard.dataset.key===z.dataset.zone){
    z.classList.add("good");z.appendChild(selCard);selCard.draggable=false;selCard.classList.remove("sel");sfx.ok();selCard=null;
    if(++placed===STRUKTUR.length){setTimeout(()=>{sfx.win();confetti();$("#t1done").classList.remove("hidden");if(!done.t1){done.t1=1;saveDone();if(latihanDone()){done.latihan=1;saveDone()}renderTahapNav();syncStudentProgress();setTimeout(()=>unlockBadge("t1"),1000)}},400)}
  }else{
    z.classList.remove("bad");void z.offsetWidth;z.classList.add("bad");sfx.no();
    setTimeout(()=>z.classList.remove("bad"),700);
    selCard.classList.remove("sel");selCard=null;
  }
}
$("#t1reset").onclick=initT1;

/* ===== Pilihan ganda generik ===== */
function renderMCQ(box,qs,{instant,explain,onAnswer}={}){
  box.innerHTML="";const res=[];
  qs.forEach((q,qi)=>{
    const d=document.createElement("div");d.className="q";
    d.innerHTML=(q.s?`<div class="stim">${esc(q.s).replace(/\n/g,"<br>")}</div>`:"")+`<p><span class="no">${qi+1}.</span> ${esc(q.q).replace(/\n/g,"<br>")}</p>`+
      q.o.map((o,oi)=>`<button class="opt" data-i="${oi}"><b>${L[oi]}.</b> ${esc(o)}</button>`).join("")+`<div class="fb-slot"></div>`;
    $$(".opt",d).forEach(b=>b.onclick=()=>{
      const pick=+b.dataset.i;
      if(!instant){$$(".opt",d).forEach(x=>x.classList.remove("picked"));b.classList.add("picked");res[qi]=pick;onAnswer&&onAnswer(res);sfx.click();return}
      const ok=pick===q.a;res[qi]=pick;onAnswer&&onAnswer(res);
      $$(".opt",d).forEach(x=>x.disabled=true);
      b.classList.add(ok?"right":"wrong");
      if(!ok&&explain)$$(".opt",d)[q.a].classList.add("right");
      ok?sfx.ok():sfx.no();
      $(".fb-slot",d).innerHTML=`<div class="fb ${ok?"right":"wrong"}">${ok?"✅ Hebat, Detektif! Analisismu sangat tepat!":"❌ Ups, kurang tepat! "+(explain?"":"Coba amati lagi bagian infografisnya ya!")}${explain&&q.e?`<span class="ex">💡 Penjelasan Tersirat: ${esc(q.e).replace(/\n/g,"<br>")}</span>`:""}</div>`;
      if(ok)confetti();
    });
    box.appendChild(d);
  });
}

const BADGES={t1:["🏅","Ahli Struktur"],t2:["🔍","Pemburu Tersurat"],t3:["🎬","Analis Tersirat"],perfect:["⭐","Detektif Sempurna"]};
function unlockBadge(k){const[i,t]=BADGES[k],m=document.createElement("div");m.className="modal";
  m.innerHTML=`<div class="card"><div class="case-badge">PENGHARGAAN DETEKTIF</div><div class="text-7xl float my-2">${i}</div><h3 class="font-display text-2xl text-amber-600 mt-1">Lencana Baru Terbuka!</h3><p class="font-bold text-xl text-indigo-900 mt-1">${t}</p><p class="text-sm text-slate-600 mt-1">Lihat koleksimu di menu Profil 👤</p><button class="btn btn-primary mt-4 btn-lg">Keren! 🎉</button></div>`;
  m.querySelector("button").onclick=()=>m.remove();document.body.appendChild(m);
  [523,659,784,1047,1319].forEach((f,n)=>tone(f,n*.1,.35,"triangle",.12));confetti()}
const mark=(k,Q)=>r=>{if(Object.keys(r).length!==Q.length)return;
  const first=!done[k];done[k]=1;saveDone();if(latihanDone()){done.latihan=1;saveDone()}renderTahapNav();
  const payload={nama:user.nama,kelas:user.kelas,avatar:done.av||"🕵️",tahap:k==="t2"?2:3,waktu:new Date().toISOString(),jawab:[...r],benar:Q.filter((q,i)=>r[i]===q.a).length,total:Q.length,sim:!!store.get("dp_bypass",false)};
  const lg=store.get("dp_latihan",[]);lg.push({...payload,sekolah:user.sekolah});store.set("dp_latihan",lg);
  DB.submitLatihan(user.sekolah,payload).catch(()=>{});
  syncStudentProgress();
  if(first)setTimeout(()=>unlockBadge(k),1300)};
/* ===== Tahap 2 ===== */
let zoom=100;
function setZoom(z){zoom=Math.max(100,Math.min(300,z));$("#infoImg").style.height=(zoom*.62)+"vh";$("#zPct").textContent=zoom+"%"}
$("#zIn").onclick=()=>{sfx.click();setZoom(zoom+25)};
$("#zOut").onclick=()=>{sfx.click();setZoom(zoom-25)};
$("#zReset").onclick=()=>{sfx.click();setZoom(100);$("#imgBox").scrollTo(0,0)};
$("#infoImg").addEventListener("dblclick",()=>setZoom(zoom>=200?100:zoom+50));
function initT2(){setZoom(100);renderMCQ($("#q2"),Q_TERSURAT,{instant:true,explain:false,onAnswer:mark("t2",Q_TERSURAT)})}
$("#t2reset").onclick=initT2;

/* ===== Tahap 3 ===== */
function initT3(){renderMCQ($("#q3"),Q_TERSIRAT,{instant:true,explain:true,onAnswer:mark("t3",Q_TERSIRAT)})}
$("#t3reset").onclick=initT3;

/* ===== Kuis ===== */
let jawab=[];
$("#kuisStart").onclick=()=>{sfx.click();jawab=[];window._mulai=new Date().toISOString();$("#kuisIntro").classList.add("hidden");$("#kuisForm").classList.remove("hidden");$("#kuisWarn").classList.add("hidden");
  renderMCQ($("#kuisQ"),Q_KUIS,{instant:false,onAnswer:r=>{jawab=r;$("#kuisCount").textContent="Terjawab "+Object.keys(r).length+"/"+Q_KUIS.length}});$("#kuisCount").textContent="Terjawab 0/"+Q_KUIS.length;window.scrollTo({top:0})};
$("#kuisSubmit").onclick=async()=>{
  if(Q_KUIS.some((_,i)=>jawab[i]===undefined)){$("#kuisWarn").classList.remove("hidden");sfx.no();return}
  const btn=$("#kuisSubmit");const origTxt=btn.textContent;btn.disabled=true;btn.textContent="⏳ Menyimpan nilai...";
  const benar=Q_KUIS.filter((q,i)=>jawab[i]===q.a).length, cfg=getConfig(), skor=benar*cfg.bobot, max=cfg.bobot*Q_KUIS.length, h=hasilFor(skor,max);
  const payload={nama:user.nama,kelas:user.kelas,avatar:done.av||"🕵️",mulai:window._mulai,selesai:new Date().toISOString(),skor,max,benar,gelar:h.gelar,status:h.status,jawab:[...jawab],sim:!!store.get("dp_bypass",false)};
  const log=store.get("dp_scores",[]);log.push({...payload,sekolah:user.sekolah});store.set("dp_scores",log);
  done.kuis=1;saveDone();syncStudentProgress();
  const syncEl=$("#syncStatus");
  try{
    const sr=await DB.submitScore(user.sekolah,payload);
    if(syncEl)syncEl.textContent=sr.mode==="cloud"?"☁️ Nilai berhasil tersimpan ke database sekolah.":"💾 Nilai tersimpan di perangkat ini (Mode Lokal).";
    if(syncEl)syncEl.className="text-xs font-bold text-center mt-2 "+(sr.mode==="cloud"?"text-emerald-700":"text-slate-600");
  }catch(err){
    if(syncEl){syncEl.textContent="⚠️ Gagal kirim ke server ("+(err.message||"offline")+"). Nilai tetap tersimpan di perangkat ini.";syncEl.className="text-xs font-bold text-center mt-2 text-rose-600"}
  }finally{
    btn.disabled=false;btn.textContent=origTxt;
  }
  if(skor===cfg.bobot*Q_KUIS.length&&!done.perfect){done.perfect=1;saveDone();setTimeout(()=>unlockBadge("perfect"),1500)}
  const sekolahLabel=user.sekolahNama||user.sekolah||"";
  $("#cert").innerHTML=`<div class="text-5xl">🎖️</div><h2 class="font-display text-xl text-amber-600">SERTIFIKAT HASIL MISI DETEKTIF</h2>
   <dl><dt>Nama Detektif:</dt><dd>${esc(user.nama)}</dd><dt>Sekolah:</dt><dd>${esc(sekolahLabel)}</dd><dt>Kelas:</dt><dd>${esc(user.kelas)}</dd><dt>Skor Akhir:</dt><dd>${skor} / ${max}</dd></dl>
   <div class="skor">${skor}</div><div class="gelar mt-2">${esc(h.gelar)}</div>
   <p class="my-2"><span class="stamp" style="background:${h.warna}">${esc(h.status)}</span></p><p class="font-bold">${esc(h.pesan)}</p>`;
  $("#review").innerHTML=Q_KUIS.map((q,i)=>{const ok=jawab[i]===q.a;return `<div class="q">${q.s?`<div class="stim">${esc(q.s).replace(/\n/g,"<br>")}</div>`:""}<p><span class="no">${i+1}.</span> ${esc(q.q).replace(/\n/g,"<br>")}</p>
   <div class="fb ${ok?"right":"wrong"}">${ok?"✅ Jawabanmu benar":"❌ Jawabanmu: "+L[jawab[i]]+". "+esc(q.o[jawab[i]])}<br>Jawaban benar: <b>${L[q.a]}. ${esc(q.o[q.a])}</b><span class="ex">💡 ${esc(q.e||"").replace(/\n/g,"<br>")}</span></div></div>`}).join("");
  window._cert={nama:user.nama,sekolah:sekolahLabel,kelas:user.kelas,skor,max,gelar:h.gelar,status:h.status,warna:h.warna,pesan:h.pesan};
  $("#kuisForm").classList.add("hidden");$("#kuisHasil").classList.remove("hidden");window.scrollTo({top:0,behavior:"smooth"});
  String(h.status||"").toUpperCase()==="LULUS"?(sfx.win(),confetti()):sfx.no();
};
$("#kuisRetry").onclick=()=>$("#kuisStart").click();
function setLoginView(mode){
  $("#siswaCard").classList.toggle("hidden",mode!=="register");
  if($("#siswaLoginBox"))$("#siswaLoginBox").classList.toggle("hidden",mode!=="returning");
  $("#pengujiBox").classList.toggle("hidden",mode!=="penguji");
  $("#pengujiRow").classList.toggle("hidden",mode==="penguji");
  $("#pinErr").classList.add("hidden");
  if($("#retErr"))$("#retErr").classList.add("hidden");
  if($("#loginErr"))$("#loginErr").classList.add("hidden");
  if(mode==="penguji"){
    if($("#inUserPenguji"))$("#inUserPenguji").value="";
    $("#inPin").value="";
    if($("#inUserPenguji"))$("#inUserPenguji").focus();else $("#inPin").focus();
  }else if(mode==="returning"){
    if($("#inRetSekolah")&&!$("#inRetSekolah").value&&$("#inSekolah").value)$("#inRetSekolah").value=$("#inSekolah").value;
    if($("#inRetNama")&&!$("#inRetNama").value&&$("#inNama").value.trim())$("#inRetNama").value=$("#inNama").value.trim();
    if($("#inRetNama"))$("#inRetNama").focus();
  }
}
function showPenguji(on){setLoginView(on?"penguji":"register")}
$("#btnPenguji").onclick=()=>showPenguji(true);$("#pengujiBack").onclick=()=>showPenguji(false);
$("#inUserPenguji").onkeydown=e=>{if(e.key==="Enter")$("#inPin").focus()};
$("#inPin").onkeydown=e=>{if(e.key==="Enter")$("#pengujiGo").click()};
$("#btnStart").onclick=()=>{sfx.click();user?startApp():go("login")};
$("#btnProfil").onclick=()=>{sfx.click();go("profil")};
$("#pengujiGo").onclick=async()=>{
  const u=$("#inUserPenguji").value.trim().toLowerCase(),p=$("#inPin").value;
  if(!u||!p){sfx.no();$("#pinErr").textContent="Isi username dan PIN penguji terlebih dahulu ya.";$("#pinErr").classList.remove("hidden");return}
  const btn=$("#pengujiGo"),orig=btn.textContent;btn.disabled=true;btn.textContent="⏳ Memeriksa...";
  try{
    const res=await DB.pengujiLogin(u,p);
    if(res&&res.ok){
      sessionStorage.setItem("dp_role","penguji");
      sessionStorage.setItem("dp_penguji_auth",JSON.stringify({username:res.tenant.username,pin:p,nama_sekolah:res.tenant.nama_sekolah}));
      location.href="dashboard-penguji.html";
    }else{
      sfx.no();$("#pinErr").textContent=(res&&res.error)||"Username atau PIN salah, coba lagi ya.";$("#pinErr").classList.remove("hidden");
    }
  }catch(err){
    sfx.no();$("#pinErr").textContent="Gagal terhubung ke server: "+(err.message||"periksa koneksi.");$("#pinErr").classList.remove("hidden");
  }finally{
    btn.disabled=false;btn.textContent=orig;
  }
};
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function wrapTxt(g,t,x,y,mw,lh){let l="";for(const w of t.split(" ")){const n=l?l+" "+w:w;if(g.measureText(n).width>mw&&l){g.fillText(l,x,y);l=w;y+=lh}else l=n}g.fillText(l,x,y)}
// Sertifikat digambar langsung di canvas (bukan screenshot HTML) agar posisi tulisan & ikon selalu rapi di file unduhan.
function wrapLines(g,t,mw){const out=[];let l="";for(const w of t.split(" ")){const n=l?l+" "+w:w;if(g.measureText(n).width>mw&&l){out.push(l);l=w}else l=n}out.push(l);return out}
// Safari iOS salah mengukur lebar teks beraksara emoji (VS16/ZWJ) -> posisi tengah bergeser. Emoji digambar sebagai gambar yang dipangkas sesuai batas pikselnya.
function emojiBox(ch,size){const S=Math.ceil(size*2),t=document.createElement("canvas");t.width=t.height=S;const x=t.getContext("2d",{willReadFrequently:true});
  x.textBaseline="middle";x.textAlign="left";x.font=`${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;x.fillText(ch,size*.2,S/2);
  const d=x.getImageData(0,0,S,S).data;let x0=S,y0=S,x1=-1,y1=-1;
  for(let j=0;j<S;j++)for(let i=0;i<S;i++)if(d[(j*S+i)*4+3]>20){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}
  return x1<0?null:{c:t,sx:x0,sy:y0,w:x1-x0+1,h:y1-y0+1}}
function drawEmoji(g,e,cx,cy){if(e)g.drawImage(e.c,e.sx,e.sy,e.w,e.h,cx-e.w/2,cy-e.h/2,e.w,e.h)}
async function downloadCert(){
  const c=window._cert;if(!c)return;
  try{await Promise.all(['800 44px "Baloo 2"','800 30px Nunito','500 30px Nunito'].map(f=>document.fonts.load(f)))}catch{}
  const W=1200,F=(w,sz,f="Nunito")=>`${w} ${sz}px "${f}", system-ui, sans-serif`;
  // ukur dulu pesan -> tinggi sertifikat menyesuaikan jumlah baris, jadi tidak ada yang bertumpuk
  const m=document.createElement("canvas").getContext("2d");m.font=F(800,28);
  const lines=wrapLines(m,c.pesan,W-240),LH=38,y0=762,footY=y0+(lines.length-1)*LH+72,H=Math.max(860,footY+56);
  const cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d");
  g.fillStyle="#fffbeb";g.fillRect(0,0,W,H);
  g.strokeStyle="#f59e0b";g.lineWidth=10;rr(g,20,20,W-40,H-40,40);g.stroke();g.lineWidth=3;rr(g,42,42,W-84,H-84,30);g.stroke();
  g.textBaseline="middle";g.textAlign="center";
  drawEmoji(g,emojiBox("🎖️",88),W/2,120);
  g.fillStyle="#d97706";g.font=F(800,46,"Baloo 2");g.fillText("SERTIFIKAT HASIL MISI DETEKTIF",W/2,220);
  [["Nama Detektif:",c.nama],["Sekolah:",c.sekolah||"-"],["Kelas:",c.kelas],["Skor Akhir:",`${c.skor} / ${c.max}`]].forEach(([k,v],i)=>{
    const y=292+i*44;g.fillStyle="#1e1b4b";g.textAlign="right";g.font=F(800,28);g.fillText(k,W/2-12,y);
    let fs=28;do{g.font=F(500,fs);fs-=2}while(g.measureText(v).width>520&&fs>16);
    g.textAlign="left";g.fillText(v,W/2+12,y)});
  g.textAlign="center";
  g.fillStyle="#f59e0b";g.font=F(800,104,"Baloo 2");g.fillText(String(c.skor),W/2,528);
  g.font=F(800,52,"Baloo 2");const gp=c.gelar.split(" "),hasE=/\p{Extended_Pictographic}/u.test(gp[0]),gt=hasE?gp.slice(1).join(" "):c.gelar,ge=hasE?emojiBox(gp[0],52):null;
  g.textAlign="left";const gw=g.measureText(gt).width,ew=ge?ge.w+18:0,sx=(W-(gw+ew))/2;g.fillStyle="#4338ca";g.fillText(gt,sx+ew,618);drawEmoji(g,ge,sx+(ge?ge.w/2:0),618);g.textAlign="center";
  g.font=F(800,28);const tw=g.measureText(c.status).width+80;
  g.fillStyle=c.warna;rr(g,W/2-tw/2,664,tw,52,26);g.fill();g.fillStyle="#fff";g.fillText(c.status,W/2,691);
  g.fillStyle="#1e1b4b";g.font=F(800,28);lines.forEach((t,i)=>g.fillText(t,W/2,y0+i*LH));
  g.fillStyle="#b45309";g.font=F(700,18);g.fillText("Detektif Prosedur · Bahasa Indonesia Kelas VII",W/2,footY);
  cv.toBlob(b=>{const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="Sertifikat-"+c.nama.replace(/\s+/g,"_")+".png";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)},"image/png");
}
$("#dlCert").onclick=downloadCert;
// Cetak: salinan persis tampilan sertifikat di web, 1 halaman A4 landscape, warna ikut tercetak
function printCertificate(){
  if(!window._cert)return;
  let el=$("#certPrint");if(!el){el=document.createElement("div");el.id="certPrint";document.body.appendChild(el)}
  el.innerHTML=`<div class="pc"><div class="pc-top">Detektif Prosedur 🔍</div><div class="pc-mid"></div><div class="pc-foot">© 2026 Detektif Prosedur · Media Ajar Interaktif Bahasa Indonesia Kelas VII<br>Dikembangkan oleh Safia Askha · 34102400008</div></div>`;
  const cl=$("#cert").cloneNode(true);cl.removeAttribute("id");$(".pc-mid",el).appendChild(cl);
  const st=document.createElement("style");st.textContent="@page{size:A4 landscape;margin:0}";document.head.appendChild(st);
  document.documentElement.classList.add("print-cert");
  document.body.classList.add("print-cert");
  const clean=()=>{document.documentElement.classList.remove("print-cert");document.body.classList.remove("print-cert");st.remove();window.removeEventListener("afterprint",clean)};
  window.addEventListener("afterprint",clean);
  setTimeout(()=>window.print(),200);
}
$("#printCert").onclick=printCertificate;
if(sessionStorage.getItem("dp_role")==="penguji"){const b=document.createElement("a");b.href="dashboard-penguji.html";b.className="btn-top grid place-items-center";b.textContent="🛠️";b.title="Dashboard Penguji";$("#btnMute").before(b)}
function esc(s){return String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}

const AV=["🕵️","🦊","🐱","🦉","🐼","🤖","🦸","🐯"];
// suara khas tiap avatar (urutan sama dengan AV)
const AVSFX=[
 ()=>{tone(294,0,.2,"triangle");tone(349,.2,.2,"triangle");tone(440,.4,.4,"triangle")},   // 🕵️ misterius
 ()=>{glide(600,1100,0,.12,"triangle");glide(700,1300,.15,.15,"triangle")},               // 🦊 yip
 ()=>{glide(500,900,0,.15,"sawtooth",.07);glide(900,450,.15,.35,"sawtooth",.07)},         // 🐱 meong
 ()=>{tone(330,0,.3,"sine",.2);tone(330,.4,.4,"sine",.2)},                                // 🦉 hu-hu
 ()=>{[262,330,262].forEach((f,i)=>tone(f,i*.12,.18,"triangle"))},                        // 🐼 imut
 ()=>{[800,600,900,500].forEach((f,i)=>tone(f,i*.08,.07,"square",.06))},                  // 🤖 bip-bop
 ()=>{[392,523,659,784].forEach((f,i)=>tone(f,i*.1,.3,"sawtooth",.07))},                  // 🦸 fanfare
 ()=>glide(220,70,0,.6,"sawtooth",.12)                                                    // 🐯 geraman
];
function renderProfil(){
  const my=store.get("dp_scores",[]).filter(x=>x.nama===user.nama&&x.kelas===user.kelas&&(!x.sekolah||x.sekolah===user.sekolah));
  const pct=x=>Math.round(x.skor/(x.max||100)*100);
  const last=my[my.length-1], best=my.reduce((a,x)=>!a||pct(x)>pct(a)?x:a,null), av=done.av||AV[0];
  const B=[["🏅","Ahli Struktur","Selesaikan Latihan Tahap 1",done.t1],["🔍","Pemburu Tersurat","Selesaikan Latihan Tahap 2",done.t2],["🎬","Analis Tersirat","Selesaikan Latihan Tahap 3",done.t3],["⭐","Detektif Sempurna","Raih skor 100 pada kuis akhir",my.some(x=>pct(x)===100)]];
  $("#profilBody").innerHTML=`<div class="card text-center"><div class="case-badge">KARTU TANDA DETEKTIF RESMI</div><div class="text-7xl float my-2">${av}</div>
   <h2 class="font-display text-3xl text-indigo-900">${esc(user.nama)}</h2><p class="font-bold text-amber-700 text-lg">Kelas ${esc(user.kelas)}</p><p class="text-sm font-bold text-indigo-700 mt-0.5">🏫 ${esc(user.sekolahNama||user.sekolah)}</p>
   <p class="text-sm mt-3 font-bold text-slate-700">Pilih lencana karakter detektifmu:</p>
   <div class="flex gap-2 justify-center flex-wrap mt-2">${AV.map(a=>`<button class="btn-av ${a===av?"on":""}" data-av="${a}">${a}</button>`).join("")}</div></div>
  <div class="card mt-4"><div class="case-badge">REKAM JEJAK INVESTIGASI</div><h3 class="font-display text-xl text-indigo-900 mt-1">📊 Status &amp; Pencapaian</h3>
   <div class="stat"><span>Gelar Detektif Saat Ini</span><b>${best?best.gelar:"Belum ada — kerjakan kuis dulu!"}</b></div>
   <div class="stat"><span>Skor Kuis Terakhir</span><b>${last?pct(last)+" / 100":"-"}</b></div>
   <div class="stat"><span>Status Kelulusan Misi</span><b>${last?last.status:"-"}</b></div></div>
  <div class="card mt-4"><div class="case-badge">LEMARI PENGHARGAAN</div><h3 class="font-display text-xl text-indigo-900 mt-1">🎖️ Koleksi Lencana Misi</h3>
   <div class="grid grid-cols-2 gap-3 mt-3">${B.map(([i,t,d,ok])=>`<div class="bdg ${ok?"":"off"}"><div class="ic">${ok?i:"🔒"}</div><b class="font-display text-indigo-900 block">${t}</b><div class="text-xs text-slate-600 mt-0.5">${d}</div></div>`).join("")}</div></div>
  <div class="card mt-4 text-center"><button id="btnLogout" class="btn" style="background:#ef4444;color:#fff">🚪 Keluar / Ganti Sesi</button>
   <p class="text-xs mt-2 text-slate-500">Gunakan jika perangkat dipakai bergantian, supaya data tiap siswa tidak tercampur.</p></div>`;
  $$("[data-av]").forEach(b=>b.onclick=()=>{done.av=b.dataset.av;saveDone();syncStudentProgress();(AVSFX[AV.indexOf(b.dataset.av)]||sfx.click)();updateProfilIcon();renderProfil()});
  $("#btnLogout").onclick=async()=>{if(!await askConfirm({icon:"🚪",title:"Yakin mau keluar, Detektif?",text:"Progres, lencana, dan nilaimu tetap tersimpan. Teman yang memakai perangkat ini bisa masuk dengan identitasnya sendiri.",yes:"Ya, Keluar",no:"Batal, Lanjut Misi"}))return;store.set("dp_user",null);localStorage.removeItem("dp_bypass");user=null;done={};updateProfilIcon();$("#inNama").value="";$("#inKelas").value="";showPenguji(false);sfx.click();go("login")};
}
go("landing");
