const auth=(()=>{try{return JSON.parse(sessionStorage.getItem("dp_penguji_auth")||"null")}catch{return null}})();
if(sessionStorage.getItem("dp_role")!=="penguji"||!auth||!auth.username||!auth.pin)location.href="index.html";
const $=(s,r=document)=>r.querySelector(s);
const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const E=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=t=>t?new Date(t).toLocaleString("id-ID",{dateStyle:"short",timeStyle:"short"}):"-";
const L="ABCD";
const TABS=[["siswa","👥 Daftar Siswa"],["rekap","📊 Rekap Nilai"],["latihan","📝 Hasil Latihan"],["analisis","📈 Analisis Soal"],["uji","🧪 Uji Coba"],["bank","📚 Bank Soal"],["atur","⚙️ Pengaturan"]];
let tab="rekap",kelas="",cari="",fStatus="",draft=null,state={tenant:{username:auth.username,nama_sekolah:auth.nama_sekolah||auth.username,aktif:true,config:{},bank_soal:null},scores:[],latihan:[],students:[]};

$("#logout").onclick=async()=>{if(await askConfirm({icon:"🔐",title:"Keluar dari Dashboard Penguji?",text:"Kamu akan kembali ke halaman awal. Data nilai dan soal tetap tersimpan.",yes:"Ya, Keluar",no:"Batal, Tetap di Sini"})){sessionStorage.removeItem("dp_role");sessionStorage.removeItem("dp_penguji_auth");location.href="index.html"}};

function updateHeader(){
  const el=$("#dashSchool");
  if(el)el.textContent=`${state.tenant.nama_sekolah} (@${state.tenant.username}) · ${DB.isCloud()?"☁️ Supabase":"💾 Mode Lokal"}`;
}
async function loadDashboard(keepDraft=false){
  $("#view").innerHTML=`<div class="card text-center font-bold text-indigo-800">⏳ Memuat data ${E(auth.username)}...</div>`;
  try{
    const res=await DB.pengujiDashboard(auth.username,auth.pin);
    if(!res||!res.ok){
      alert((res&&res.error)||"Sesi penguji tidak valid. Silakan login kembali.");
      sessionStorage.removeItem("dp_role");sessionStorage.removeItem("dp_penguji_auth");
      location.href="index.html";return;
    }
    state={tenant:res.tenant,scores:Array.isArray(res.scores)?res.scores:[],latihan:Array.isArray(res.latihan)?res.latihan:[],students:Array.isArray(res.students)?res.students:[]};
    auth.nama_sekolah=state.tenant.nama_sekolah;
    sessionStorage.setItem("dp_penguji_auth",JSON.stringify(auth));
    applyTenantRuntime(state.tenant);
    if(!keepDraft)draft=null;
    updateHeader();
    render();
  }catch(err){
    $("#view").innerHTML=`<div class="card text-center"><p class="font-bold text-rose-600">❌ Gagal memuat data dari server: ${E(err.message||"periksa koneksi.")}</p><button class="btn btn-primary mt-3" id="retryLoad">🔄 Coba Lagi</button></div>`;
    $("#retryLoad").onclick=()=>loadDashboard(keepDraft);
  }
}

function render(){
  $("#tabs").innerHTML=TABS.map(([k,t])=>`<button class="tab ${k===tab?"on":""}" style="flex:none;padding:.5rem 1rem" data-t="${k}">${t}</button>`).join("");
  document.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{tab=b.dataset.t;render()});
  $("#view").innerHTML="";V[tab]($("#view"));
}
const avOf=x=>x.avatar||J("dp_done:"+auth.username+"|"+String(x.nama).toLowerCase()+"|"+x.kelas,{}).av||J("dp_done:"+String(x.nama).toLowerCase()+"|"+x.kelas,{}).av||"👤";
const itemBar=(label,w,n)=>{const sl=n?Math.round(w/n*100):0,bn=n?100-sl:0,tag=!n?"":sl>=50?"🔥 Sulit":sl>=25?"🟡 Sedang":"🟢 Mudah";
  return `<div class="mt-3"><div class="text-sm font-bold">${label}</div><div class="bar two my-1">${n?`<i class="g" style="width:${bn}%"></i><i style="width:${sl}%"></i>`:""}</div><div class="flex justify-between text-xs font-bold flex-wrap gap-1"><span class="text-emerald-700">✅ Benar ${bn}% (${n-w} siswa)</span><span class="text-rose-700">❌ Salah ${sl}% (${w} siswa)</span><span>${tag}</span></div></div>`};
const data=()=>state.scores;
const skey=x=>String(x.nama||"").trim().toLowerCase()+"|"+String(x.kelas||"").trim();
const nameCell=x=>`<div class="name-cell"><span class="av">${avOf(x)}</span><span>${E(x.nama)}${x.sim?" 🧪":""}</span></div>`;
const progLabel=p=>{const d=[];if(p?.materi)d.push("Materi");if(p?.t1)d.push("T1");if(p?.t2)d.push("T2");if(p?.t3)d.push("T3");if(p?.kuis)d.push("Kuis");return d.length?"Progres: "+d.join(", "):"Baru masuk"};
const progBadges=p=>`<div class="prog-wrap">`+[["materi","📖 Materi"],["t1","🧩 T1"],["t2","🔍 T2"],["t3","🎬 T3"],["kuis","🏆 Kuis"]].map(([k,lbl])=>`<span class="prog-pill${p?.[k]?" ok":""}">${lbl}</span>`).join("")+`</div>`;
function mergedStudents(){
  const map=new Map();
  for(const st of state.students){
    const k=skey(st);
    map.set(k,{nama:st.nama,kelas:st.kelas,avatar:st.avatar,progress:{...(st.progress||{})},sim:!!st.sim,first_login_at:st.first_login_at,last_seen_at:st.last_seen_at,lastScore:null});
  }
  for(const l of state.latihan){
    const k=skey(l);
    const cur=map.get(k)||{nama:l.nama,kelas:l.kelas,avatar:l.avatar,progress:{},sim:!!l.sim,first_login_at:l.waktu,last_seen_at:l.waktu,lastScore:null};
    if(l.tahap===2)cur.progress.t2=1;
    if(l.tahap===3)cur.progress.t3=1;
    if(!cur.avatar&&l.avatar)cur.avatar=l.avatar;
    if(l.waktu&&(!cur.last_seen_at||new Date(l.waktu)>new Date(cur.last_seen_at)))cur.last_seen_at=l.waktu;
    map.set(k,cur);
  }
  for(const s of state.scores){
    const k=skey(s);
    const cur=map.get(k)||{nama:s.nama,kelas:s.kelas,avatar:s.avatar,progress:{},sim:!!s.sim,first_login_at:s.mulai||s.selesai,last_seen_at:s.selesai||s.mulai,lastScore:null};
    cur.progress.kuis=1;
    if(!cur.avatar&&s.avatar)cur.avatar=s.avatar;
    cur.lastScore=s;
    const t=s.selesai||s.waktu;
    if(t&&(!cur.last_seen_at||new Date(t)>new Date(cur.last_seen_at)))cur.last_seen_at=t;
    map.set(k,cur);
  }
  return [...map.values()].sort((a,b)=>new Date(b.last_seen_at||0)-new Date(a.last_seen_at||0));
}
const V={
siswa(v){
  const statusVal=fStatus==="selesai"||fStatus==="belum"?fStatus:"";
  fStatus=statusVal;
  v.innerHTML=`<div class="card"><div class="flex flex-wrap gap-2 items-center noprint">
   <select id="fk" class="field" style="width:auto;margin:0"><option value="">Semua kelas</option>${KELAS.map(k=>`<option ${k===kelas?"selected":""}>${E(k)}</option>`).join("")}</select>
   <select id="fStatus" class="field" style="width:auto;margin:0"><option value="">Semua status</option><option value="selesai" ${fStatus==="selesai"?"selected":""}>Selesai kuis</option><option value="belum" ${fStatus==="belum"?"selected":""}>Belum kuis</option></select>
   <input id="qCari" type="search" class="field flex-1" style="margin:0;min-width:170px" placeholder="🔍 Cari nama siswa..." value="${E(cari)}">
   <button class="btn btn-soft" id="rf">🔄 Muat Ulang</button>
   <button class="btn btn-primary" id="xl">⬇️ Excel (CSV)</button><button class="btn btn-soft" id="pd">📄 PDF / Cetak</button></div>
   <div id="tblArea"></div></div>`;
  const getRows=()=>{
    const q=cari.trim().toLowerCase();
    return mergedStudents().filter(x=>(!kelas||x.kelas===kelas)&&(!q||String(x.nama||"").toLowerCase().includes(q))&&(!fStatus||(fStatus==="selesai"?!!x.lastScore:!x.lastScore)));
  };
  const draw=()=>{
    const rows=getRows(),doneCnt=rows.filter(x=>x.lastScore).length;
    $("#tblArea").innerHTML=`<div class="flex flex-wrap gap-2 mt-3 noprint">
     <span class="chip">👥 Total Siswa: ${rows.length}</span>
     <span class="chip" style="background:#ecfdf5;border-color:#10b981;color:#047857">✅ Selesai Kuis: ${doneCnt}</span>
     <span class="chip" style="background:#eef2ff;border-color:#6366f1;color:#3730a3">⏳ Belum Kuis: ${rows.length-doneCnt}</span>
    </div>
    <h3 class="font-display text-lg mt-3 mb-2 noprint">Daftar Siswa Masuk – ${E(state.tenant.nama_sekolah)}${kelas?" ("+E(kelas)+")":""}</h3>
    <div id="rp">
      <div class="tblwrap tbl-scroll">
        <table class="tbl">
          <thead><tr><th>No</th><th>Nama</th><th>Kelas</th><th>Waktu Masuk</th><th>Aktivitas Terakhir</th><th>Progres</th><th>Status / Skor Kuis</th></tr></thead>
          <tbody>${rows.map((x,i)=>`<tr><td class="nowrap">${i+1}</td><td>${nameCell(x)}</td><td class="nowrap">${E(x.kelas)}</td><td class="nowrap">${fmt(x.first_login_at)}</td><td class="nowrap">${fmt(x.last_seen_at)}</td><td>${progBadges(x.progress)}</td><td>${x.lastScore?`<b>${x.lastScore.skor}</b> · ${E(x.lastScore.status||"")}`:"⏳ Belum selesai kuis"}</td></tr>`).join("")||`<tr><td colspan="7" class="text-center p-4">Belum ada siswa yang sesuai filter.</td></tr>`}</tbody>
        </table>
      </div>
      <p class="rp-summary text-xs px-1">Total ditampilkan: <b>${rows.length} siswa</b> • Selesai kuis: <b>${doneCnt}</b> • Belum kuis: <b>${rows.length-doneCnt}</b></p>
    </div>`;
  };
  draw();
  $("#fk").onchange=e=>{kelas=e.target.value;draw()};
  $("#fStatus").onchange=e=>{fStatus=e.target.value;draw()};
  $("#qCari").oninput=e=>{cari=e.target.value;draw()};
  $("#rf").onclick=()=>loadDashboard(true);
  $("#pd").onclick=()=>{
    const stLbl=fStatus==="selesai"?"Selesai kuis":fStatus==="belum"?"Belum kuis":"";
    const sub=[kelas?"Kelas "+kelas:"Semua Kelas",stLbl?"Status: "+stLbl:"",cari.trim()?"Cari: "+cari.trim():""].filter(Boolean).join(" · ");
    printEl($("#rp"),{title:"Daftar Siswa Masuk – "+state.tenant.nama_sekolah,subtitle:sub});
  };
  $("#xl").onclick=()=>{
    const rows=getRows(),q=s=>`"${String(s??"").replace(/"/g,'""')}"`;
    const c=["No,Nama,Kelas,Waktu Masuk,Aktivitas Terakhir,Progres,Skor Kuis,Status",...rows.map((x,i)=>[i+1,x.nama,x.kelas,fmt(x.first_login_at),fmt(x.last_seen_at),progLabel(x.progress),x.lastScore?x.lastScore.skor:"-",x.lastScore?x.lastScore.status:"BELUM KUIS"].map(q).join(","))].join("\r\n");
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+c],{type:"text/csv"}));a.download="daftar-siswa-"+auth.username+".csv";a.click();
  };
},
rekap(v){
  const statusVal=["lulus","remidial","belum"].includes(fStatus)?fStatus:"";
  fStatus=statusVal;
  v.innerHTML=`<div class="card"><div class="flex flex-wrap gap-2 items-center noprint">
   <select id="fk" class="field" style="width:auto;margin:0"><option value="">Semua kelas</option>${KELAS.map(k=>`<option ${k===kelas?"selected":""}>${E(k)}</option>`).join("")}</select>
   <select id="fStatus" class="field" style="width:auto;margin:0"><option value="">Semua status</option><option value="lulus" ${fStatus==="lulus"?"selected":""}>Lulus</option><option value="remidial" ${fStatus==="remidial"?"selected":""}>Remidial</option><option value="belum" ${fStatus==="belum"?"selected":""}>Belum kuis</option></select>
   <input id="qCari" type="search" class="field flex-1" style="margin:0;min-width:170px" placeholder="🔍 Cari nama siswa..." value="${E(cari)}">
   <button class="btn btn-soft" id="rf">🔄 Muat Ulang</button>
   <button class="btn btn-primary" id="xl">⬇️ Excel (CSV)</button><button class="btn btn-soft" id="pd">📄 PDF / Cetak</button></div>
   <div id="tblArea"></div></div>`;
  const getRows=()=>{
    const q=cari.trim().toLowerCase();
    const scoredBase=data().filter(x=>!kelas||x.kelas===kelas);
    const scoredKeys=new Set(scoredBase.map(skey));
    const pendingBase=state.students.filter(st=>(!kelas||st.kelas===kelas)&&!scoredKeys.has(skey(st))).map(st=>({
      nama:st.nama,kelas:st.kelas,avatar:st.avatar,sim:!!st.sim,
      mulai:st.first_login_at,selesai:null,skor:null,status:"BELUM KUIS",gelar:progLabel(st.progress)
    }));
    const rows=[...scoredBase,...pendingBase].filter(x=>{
      if(q&&!String(x.nama||"").toLowerCase().includes(q))return false;
      const st=String(x.status||"").toUpperCase();
      if(fStatus==="lulus")return st==="LULUS";
      if(fStatus==="remidial")return st!=="LULUS"&&st!=="BELUM KUIS";
      if(fStatus==="belum")return st==="BELUM KUIS";
      return true;
    });
    const scoredRows=rows.filter(x=>x.skor!==null&&x.skor!==undefined);
    return {rows,scoredRows};
  };
  const draw=()=>{
    const {rows,scoredRows}=getRows();
    $("#tblArea").innerHTML=`<h3 class="font-display text-lg mt-3 mb-2 noprint">Rekap Hasil Belajar – ${E(state.tenant.nama_sekolah)}${kelas?" ("+E(kelas)+")":""}</h3>
    <div id="rp">
      <div class="tblwrap tbl-scroll">
        <table class="tbl">
          <thead><tr><th>No</th><th>Nama</th><th>Kelas</th><th>Mulai</th><th>Selesai</th><th>Skor</th><th>Status</th><th>Gelar / Progres</th></tr></thead>
          <tbody>${rows.map((x,i)=>`<tr><td class="nowrap">${i+1}</td><td>${nameCell(x)}</td><td class="nowrap">${E(x.kelas)}</td><td class="nowrap">${fmt(x.mulai)}</td><td class="nowrap">${x.selesai?fmt(x.selesai||x.waktu):"-"}</td><td class="nowrap">${x.skor!==null&&x.skor!==undefined?`<b>${x.skor}</b>`:"-"}</td><td class="nowrap">${x.status==="BELUM KUIS"?"⏳ BELUM KUIS":E(x.status||"")}</td><td>${E(x.gelar||"")}</td></tr>`).join("")||`<tr><td colspan="8" class="text-center p-4">Belum ada data yang sesuai filter.</td></tr>`}</tbody>
        </table>
      </div>
      <p class="rp-summary text-xs px-1">🧪 = hasil uji coba penguji. Siswa masuk: <b>${new Set(rows.map(skey)).size}</b> • Selesai kuis: <b>${scoredRows.length}</b> • Rata-rata skor: <b>${scoredRows.length?(scoredRows.reduce((a,x)=>a+x.skor,0)/scoredRows.length).toFixed(1):"-"}</b> • Lulus: <b>${scoredRows.filter(x=>String(x.status||"").toUpperCase()==="LULUS").length}/${scoredRows.length}</b></p>
    </div>`;
  };
  draw();
  $("#fk").onchange=e=>{kelas=e.target.value;draw()};
  $("#fStatus").onchange=e=>{fStatus=e.target.value;draw()};
  $("#qCari").oninput=e=>{cari=e.target.value;draw()};
  $("#rf").onclick=()=>loadDashboard(true);
  $("#pd").onclick=()=>{
    const stLbl=fStatus==="lulus"?"Lulus":fStatus==="remidial"?"Remidial":fStatus==="belum"?"Belum kuis":"";
    const sub=[kelas?"Kelas "+kelas:"Semua Kelas",stLbl?"Status: "+stLbl:"",cari.trim()?"Cari: "+cari.trim():""].filter(Boolean).join(" · ");
    printEl($("#rp"),{title:"Rekap Hasil Belajar – "+state.tenant.nama_sekolah,subtitle:sub});
  };
  $("#xl").onclick=()=>{
    const {rows}=getRows(),q=s=>`"${String(s??"").replace(/"/g,'""')}"`;
    const c=["No,Nama,Kelas,Mulai,Selesai,Skor,Status,Gelar/Progres",...rows.map((x,i)=>[i+1,x.nama,x.kelas,fmt(x.mulai),x.selesai?fmt(x.selesai||x.waktu):"-",x.skor!==null&&x.skor!==undefined?x.skor:"-",x.status,x.gelar].map(q).join(","))].join("\r\n");
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+c],{type:"text/csv"}));a.download="rekap-nilai-"+auth.username+".csv";a.click();
  };
},
latihan(v){
  const rows=state.latihan.filter(x=>!kelas||x.kelas===kelas);
  const bars=(t,Q,n)=>{const r=rows.filter(x=>x.tahap===n);return `<h3 class="font-display text-lg text-indigo-700 mt-4">${t} (${r.length} pengerjaan)</h3>`+Q.map((q,i)=>itemBar(`Soal ${i+1}: ${E(q.q.slice(0,60))}…`,r.filter(x=>x.jawab[i]!==q.a).length,r.length)).join("")};
  v.innerHTML=`<div class="card"><div class="flex flex-wrap gap-2 items-center"><select id="fk" class="field" style="width:auto;margin:0"><option value="">Semua kelas</option>${KELAS.map(k=>`<option ${k===kelas?"selected":""}>${k}</option>`).join("")}</select><button class="btn btn-soft" id="rf">🔄 Muat Ulang</button></div>
   <h3 class="font-display text-lg mt-3 mb-2">Hasil Latihan Tahap 2 &amp; 3 – ${E(state.tenant.nama_sekolah)}</h3><div class="tblwrap tbl-scroll"><table class="tbl"><thead><tr><th>No</th><th>Nama</th><th>Kelas</th><th>Tahap</th><th>Waktu</th><th>Benar</th></tr></thead>
   <tbody>${rows.slice().reverse().map((x,i)=>`<tr><td class="nowrap">${i+1}</td><td>${nameCell(x)}</td><td class="nowrap">${E(x.kelas)}</td><td class="nowrap">${x.tahap===2?"2 (Tersurat)":"3 (Tersirat)"}</td><td class="nowrap">${fmt(x.waktu)}</td><td class="nowrap"><b>${x.benar}/${x.total}</b></td></tr>`).join("")||`<tr><td colspan="6" class="text-center p-4">Belum ada data latihan.</td></tr>`}</tbody></table></div></div>
   <div class="card mt-3"><h3 class="font-display text-lg">Analisis Butir Soal Latihan</h3><p class="text-sm">Persentase benar dan salah dihitung dari semua pengerjaan (termasuk pengulangan).</p>${bars("Tahap 2 – Tersurat",Q_TERSURAT,2)}${bars("Tahap 3 – Tersirat",Q_TERSIRAT,3)}</div>`;
  $("#fk").onchange=e=>{kelas=e.target.value;render()};
  $("#rf").onclick=()=>loadDashboard(true);
},
analisis(v){
  const rows=data().filter(x=>Array.isArray(x.jawab)),n=rows.length;
  v.innerHTML=`<div class="card"><div class="flex justify-between items-center flex-wrap gap-2"><h3 class="font-display text-lg">Analisis Butir Soal Kuis (${n} pengerjaan)</h3><button class="btn btn-soft" id="rf">🔄 Muat Ulang</button></div><p class="text-sm mt-1">Persentase siswa yang menjawab <b>benar</b> dan <b>salah</b> di tiap soal. Salah ≥50% = soal sulit/mengecoh.</p>${Q_KUIS.map((q,i)=>itemBar(`Soal ${i+1}: ${E(q.q.split("\n").pop().slice(0,70))}…`,rows.filter(x=>x.jawab[i]!==q.a).length,n)).join("")}</div>`;
  $("#rf").onclick=()=>loadDashboard(true);
},
uji(v){
  const b=J("dp_bypass",false);
  const directUrl=location.origin+location.pathname.replace(/dashboard-penguji\.html$/i,"index.html")+"?sekolah="+encodeURIComponent(auth.username);
  v.innerHTML=`<div class="card space-y-3"><h3 class="font-display text-lg">Link Langsung untuk Siswa</h3>
  <p class="text-sm">Bagikan link ini ke grup kelas agar nama sekolah <b>${E(state.tenant.nama_sekolah)}</b> langsung terpilih otomatis:</p>
  <div class="flex gap-2 flex-wrap"><input id="shareUrl" readonly class="field flex-1" style="margin:0;min-width:220px" value="${E(directUrl)}"><button class="btn btn-soft" id="cpUrl">📋 Salin Link</button></div></div>
  <div class="card space-y-3 mt-3"><h3 class="font-display text-lg">Simulator &amp; Mode Debug</h3>
  <p>Bypass progress: <b>${b?"🟢 AKTIF (semua menu terbuka)":"⚪ nonaktif"}</b></p>
  <div class="flex gap-2 flex-wrap"><button class="btn btn-primary" id="bp">${b?"Matikan":"Aktifkan"} Bypass Progress</button>
  <button class="btn btn-soft" id="sim">▶ Buka Aplikasi sebagai Siswa (Simulasi)</button></div>
  <hr><p class="text-sm">Hapus seluruh histori nilai kuis &amp; latihan khusus <b>${E(state.tenant.nama_sekolah)}</b> (data sekolah lain tetap aman).</p>
  <button class="btn" style="background:#ef4444;color:#fff" id="rs">🗑️ Reset Data Sekolah Ini</button></div>`;
  $("#cpUrl").onclick=async()=>{try{await navigator.clipboard.writeText(directUrl);alert("Link sekolah disalin ✅")}catch{$("#shareUrl").select();document.execCommand("copy");alert("Link sekolah disalin ✅")}};
  $("#bp").onclick=()=>{localStorage.setItem("dp_bypass",!b);render()};
  $("#sim").onclick=()=>{localStorage.setItem("dp_bypass",true);localStorage.setItem("dp_user",JSON.stringify({nama:"Penguji (Simulasi)",sekolah:auth.username,sekolahNama:state.tenant.nama_sekolah,kelas:"-"}));location.href="index.html"};
  $("#rs").onclick=async()=>{
    if(!confirm("Hapus semua histori nilai kuis & latihan untuk "+state.tenant.nama_sekolah+"? Tidak bisa dibatalkan."))return;
    const res=await DB.pengujiResetData(auth.username,auth.pin);
    if(!res||!res.ok)return alert((res&&res.error)||"Gagal mereset data.");
    Object.keys(localStorage).filter(k=>k.startsWith("dp_done:"+auth.username+"|")).forEach(k=>localStorage.removeItem(k));
    alert("Data sekolah ini berhasil dihapus ✅");
    loadDashboard(true);
  };
},
bank(v){
  draft=draft||JSON.parse(JSON.stringify({tersurat:Q_TERSURAT,tersirat:Q_TERSIRAT,kuis:Q_KUIS}));
  const sets=[["tersurat","Latihan Tahap 2 – Tersurat",0],["tersirat","Latihan Tahap 3 – Tersirat",1],["kuis","Kuis Akhir",1]];
  v.innerHTML=`<div class="card"><p class="text-sm">Edit teks soal, pilihan, kunci jawaban (bulatan ●), dan penjelasan khusus untuk <b>${E(state.tenant.nama_sekolah)}</b>, lalu klik <b>Simpan</b>. Perubahan otomatis berlaku untuk seluruh siswa sekolah ini.</p>
  <div class="flex gap-2 flex-wrap mt-2"><button class="btn btn-primary" id="bsv">💾 Simpan Semua</button><button class="btn btn-soft" id="brs">↺ Kembalikan Soal Awal</button></div></div>`+
  sets.map(([k,t,ex])=>`<div class="card mt-3"><h3 class="font-display text-lg text-indigo-700">${t} (${draft[k].length} soal)</h3>`+
   draft[k].map((q,i)=>`<div class="q mt-3"><div class="flex justify-between items-center"><b class="no">Soal ${i+1}</b><button class="btn btn-soft" style="min-height:36px;padding:.2rem .7rem" data-del="${k}:${i}">🗑️ Hapus</button></div>
   <textarea class="field" rows="3" data-k="${k}" data-i="${i}" data-f="q">${E(q.q)}</textarea><textarea class="field" rows="2" placeholder="Teks bacaan / stimulus (opsional)" data-k="${k}" data-i="${i}" data-f="s">${E(q.s||"")}</textarea>`+
   q.o.map((o,j)=>`<div class="flex items-center gap-2 mt-2"><input type="radio" name="r-${k}-${i}" data-k="${k}" data-i="${i}" data-f="a" value="${j}" ${j===q.a?"checked":""}><b>${L[j]}</b><input class="field" style="margin:0" data-k="${k}" data-i="${i}" data-o="${j}" value="${E(o)}"></div>`).join("")+
   (ex?`<textarea class="field" rows="3" placeholder="Penjelasan jawaban" data-k="${k}" data-i="${i}" data-f="e">${E(q.e||"")}</textarea>`:"")+`</div>`).join("")+
   `<button class="btn btn-primary mt-3" data-add="${k}">➕ Tambah Soal</button></div>`).join("");
  v.querySelectorAll("[data-k]").forEach(el=>el.oninput=el.onchange=()=>{const q=draft[el.dataset.k][+el.dataset.i];if("o" in el.dataset)q.o[+el.dataset.o]=el.value;else if(el.dataset.f==="a")q.a=+el.value;else q[el.dataset.f]=el.value});
  v.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{draft[b.dataset.add].push({q:"",o:["","","",""],a:0,e:""});render()});
  v.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const[k,i]=b.dataset.del.split(":");if(draft[k].length<2)return alert("Minimal 1 soal per bagian.");if(confirm("Hapus soal ini?")){draft[k].splice(+i,1);render()}});
  $("#bsv").onclick=async()=>{
    if(Object.values(draft).flat().some(q=>!q.q.trim()||q.o.some(o=>!o.trim())))return alert("Ada soal atau pilihan jawaban yang masih kosong.");
    const btn=$("#bsv");btn.disabled=true;btn.textContent="⏳ Menyimpan...";
    try{
      const payload={ver:BANK_VER,d:draft};
      const res=await DB.pengujiSaveBank(auth.username,auth.pin,payload);
      if(!res||!res.ok)return alert((res&&res.error)||"Gagal menyimpan bank soal.");
      state.tenant.bank_soal=JSON.parse(JSON.stringify(payload));
      applyBankData(state.tenant.bank_soal);
      alert("Bank soal tersimpan ✅");
    }catch(err){
      alert("Gagal menyimpan bank soal: "+(err.message||"periksa koneksi."));
    }finally{
      btn.disabled=false;btn.textContent="💾 Simpan Semua";
    }
  };
  $("#brs").onclick=async()=>{
    if(!confirm("Kembalikan semua soal sekolah ini ke versi awal?"))return;
    const res=await DB.pengujiSaveBank(auth.username,auth.pin,null);
    if(!res||!res.ok)return alert((res&&res.error)||"Gagal mengembalikan soal awal.");
    state.tenant.bank_soal=null;
    applyBankData(null);
    draft=JSON.parse(JSON.stringify(DEF_BANK));
    render();
    alert("Bank soal dikembalikan ke versi awal ✅");
  };
},
atur(v){
  const c=getConfig();
  v.innerHTML=`<div class="card space-y-3"><h3 class="font-display text-lg">Identitas Sekolah &amp; Akun Penguji</h3>
  <p class="text-sm text-slate-600">Username login: <b>${E(state.tenant.username)}</b></p>
  <label class="block font-bold">Nama Sekolah<input id="inNamaSekolah" class="field" value="${E(state.tenant.nama_sekolah)}"></label>
  <label class="flex items-center gap-2 font-bold text-sm"><input id="inAktif" type="checkbox" ${state.tenant.aktif!==false?"checked":""}> Tampilkan sekolah ini di dropdown login siswa</label>
  <label class="block font-bold">Ganti PIN Penguji <span class="text-xs font-normal text-slate-500">(opsional — kosongkan jika tidak ingin mengubah)</span><input id="pn" type="password" class="field" placeholder="PIN baru" autocomplete="new-password"></label>
  <hr>
  <h3 class="font-display text-lg">Bobot &amp; Kriteria Gelar</h3>
  <label class="block font-bold">Bobot nilai per soal kuis<input id="bw" type="number" min="1" class="field" value="${c.bobot}"></label>
  <p class="text-sm">Skor maksimal: <b>${c.bobot*Q_KUIS.length}</b>. Urutkan dari skor tertinggi; gelar dipilih sesuai batas skor minimal.</p>
  <div class="tblwrap"><table class="tbl"><tr><th>Min (% skor)</th><th>Gelar</th><th>Status</th><th>Pesan</th></tr>
  ${c.kriteria.map((k,i)=>`<tr><td><input data-i="${i}" data-f="min" type="number" class="field" style="width:80px" value="${k.min}"></td><td><input data-i="${i}" data-f="gelar" class="field" value="${E(k.gelar)}"></td><td><input data-i="${i}" data-f="status" class="field" style="width:110px" value="${E(k.status)}"></td><td><input data-i="${i}" data-f="pesan" class="field" value="${E(k.pesan)}"></td></tr>`).join("")}</table></div>
  <div class="flex gap-2 flex-wrap"><button class="btn btn-primary" id="sv">💾 Simpan Pengaturan</button><button class="btn btn-soft" id="df">↺ Kembalikan Kriteria Default</button></div></div>`;
  $("#sv").onclick=async()=>{
    const k=c.kriteria.map(x=>({...x}));
    document.querySelectorAll("[data-i]").forEach(i=>{k[i.dataset.i][i.dataset.f]=i.dataset.f==="min"?+i.value:i.value});
    const newCfg={ver:CFG_VER,bobot:Math.max(1,+$("#bw").value||5),kriteria:k};
    const namaSekolah=$("#inNamaSekolah").value.trim()||state.tenant.nama_sekolah;
    const aktif=$("#inAktif").checked;
    const newPin=$("#pn").value.trim();
    const btn=$("#sv");btn.disabled=true;btn.textContent="⏳ Menyimpan...";
    try{
      const res=await DB.pengujiSaveConfig(auth.username,auth.pin,{config:newCfg,nama_sekolah:namaSekolah,aktif,new_pin:newPin||null});
      if(!res||!res.ok)return alert((res&&res.error)||"Gagal menyimpan pengaturan.");
      if(newPin)auth.pin=newPin;
      state.tenant=res.tenant||{...state.tenant,nama_sekolah:namaSekolah,aktif,config:newCfg};
      auth.nama_sekolah=state.tenant.nama_sekolah;
      sessionStorage.setItem("dp_penguji_auth",JSON.stringify(auth));
      applyTenantRuntime(state.tenant);
      updateHeader();
      alert("Pengaturan tersimpan ✅");
      render();
    }catch(err){
      alert("Gagal menyimpan pengaturan: "+(err.message||"periksa koneksi."));
    }finally{
      btn.disabled=false;btn.textContent="💾 Simpan Pengaturan";
    }
  };
  $("#df").onclick=async()=>{
    if(!confirm("Kembalikan bobot & kriteria gelar ke default? Nama sekolah dan PIN tidak berubah."))return;
    const defCfg={ver:CFG_VER,bobot:DEF_CFG.bobot,kriteria:DEF_CFG.kriteria};
    const res=await DB.pengujiSaveConfig(auth.username,auth.pin,{config:defCfg});
    if(!res||!res.ok)return alert((res&&res.error)||"Gagal mengembalikan default.");
    state.tenant=res.tenant||{...state.tenant,config:defCfg};
    applyTenantRuntime(state.tenant);
    render();
    alert("Kriteria dikembalikan ke default ✅");
  };
}};
updateHeader();
loadDashboard();
