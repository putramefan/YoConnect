/* ---------- Dashboard (Tahap 3) ---------- */
function admMoney(n){ return 'Rp'+Number(n||0).toLocaleString('id-ID'); }
function admShortRp(n){ const v=Number(n||0); if(v>=1e6) return 'Rp'+(v/1e6).toFixed(1).replace('.0','')+' jt'; if(v>=1000) return 'Rp'+Math.round(v/1000)+' rb'; return 'Rp'+v; }
function admMonthTxs(ym,list){ return (list||ledList()).filter(t=>ledMonthKey(t.tanggal)===ym); }
function admPickMonth(ym){ admMonth=ym; render(); }
function admStatusBadge(st){
  const cls=st==='Dibatalkan'?'bad':(st==='Menunggu'?'warn':'ok');
  return `<span class="admb ${cls}">${esc(st)}</span>`;
}
function admDelta(cur,prev){
  if(!(prev>0)) return `<span class="adm-kdelta flat">— vs bulan lalu</span>`;
  const pct=(cur-prev)/prev*100;
  if(Math.abs(pct)<0.05) return `<span class="adm-kdelta flat">0% vs bulan lalu</span>`;
  const up=pct>=0;
  const arrow=up?'↑':'↓';
  const s=Math.abs(Math.round(pct))>=100?Math.round(pct):Math.abs(pct).toFixed(1).replace('.',',');
  return `<span class="adm-kdelta ${up?'up':'down'}" aria-label="${up?'naik':'turun'} ${s} persen dari bulan lalu"><span aria-hidden="true">${arrow}</span>${s}% vs bulan lalu</span>`;
}
function admChips(){
  const running='2026-12';
  return `<div class="adm-chips" role="group" aria-label="Pilih bulan">${ledMonthsList().map(ym=>{
    const on=ym===admMonth;
    const star=ym===running?'<span class="admrk" aria-label="bulan berjalan">★</span>':'';
    return `<button class="adm-chip${on?' on':''}" type="button" aria-pressed="${on}" onclick="admPickMonth('${ym}')">${star}${esc(ledMonthLabel(ym).replace(' 2026',''))} ${String(ym).slice(0,4)}</button>`;
  }).join('')}</div>${admMonth===running?'<div class="adm-monthnote">Bulan berjalan · berjalan sampai tgl 10.</div>':''}`;
}
function admBarChart(list){
  const ms=ledMonthsList();
  const vals=ms.map(ym=>{ const a=ledAgg(admMonthTxs(ym,list)); return a.laba; });
  const vmax=Math.max(0,...vals);
  const vmin=Math.min(0,...vals);
  const steps=[1000,2000,2500,5000,10000,20000,25000,50000,100000,200000,250000,500000,1000000,2000000,2500000,5000000];
  const step=(vmax>0)?(steps.find(s=>vmax/s<=4)||steps[steps.length-1]):1000;
  const top=Math.ceil(vmax/step)*step||step;
  const W=640,H=240,padL=66,padB=30,padT=10,padR=14;
  const plotW=W-padL-padR, plotH=H-padB-padT;
  const range=top-Math.min(0,vmin);
  const zeroY=padT+(top-0)/range*plotH;
  const yOf=v=>padT+(top-v)/range*plotH;
  let g='';
  // 4 garis bantu pada 25/50/75/100% dari puncak
  for(let k=1;k<=4;k++){
    const v=top/4*k, y=yOf(v);
    g+=`<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W-padR}" y2="${y.toFixed(1)}" stroke="var(--ad-line)" stroke-width="1" stroke-dasharray="0"></line>`;
    g+=`<text x="${padL-8}" y="${(y+4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="var(--ad-mute)">${admShortRp(v)}</text>`;
  }
  // baseline
  g+=`<line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${W-padR}" y2="${zeroY.toFixed(1)}" stroke="var(--ad-line2)" stroke-width="1.2"></line>`;
  g+=`<text x="${padL-8}" y="${(zeroY+4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="var(--ad-mute)">Rp0</text>`;
  const slot=plotW/ms.length, barW=Math.min(46,slot*0.52);
  ms.forEach((ym,i)=>{
    const v=vals[i], cx=padL+slot*(i+0.5);
    const on=ym===admMonth;
    const ytop=yOf(v);
    const y=v>=0?ytop:zeroY;
    const h=Math.max(v>=0?Math.max(2,zeroY-ytop):2, y>=0?Math.abs(zeroY-ytop):2);
    const barH=Math.abs(zeroY-ytop)||2;
    const label=ledMonthLabel(ym).replace(' 2026','');
    const lab=`<text x="${cx.toFixed(1)}" y="${H-8}" text-anchor="middle" font-size="11.5" font-weight="${on?800:600}" fill="${on?'var(--ad-ink)':'var(--ad-mute)'}">${label}</text>`;
    const tip=`<title>Laba ${esc(label)} 2026: ${admMoney(v)}</title>`;
    g+=`<g class="adm-bar-wrap"><g class="adm-bar" role="button" tabindex="0" aria-label="Pilih ${esc(label)} 2026, laba ${admMoney(v)}" onclick="admPickMonth('${ym}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();admPickMonth('${ym}')}">${tip}<rect x="${(cx-barW/2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="5" style="fill:var(--ad-accent)" opacity="${on?1:0.45}"></rect></g>${lab}</g>`;
  });
  return `<div class="adm-chart"><svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Grafik laba bersih per bulan 2026">${g}</svg></div>`;
}
function admDonut(list){
  const a=ledAgg(admMonthTxs(admMonth,list));
  const total=a.by['YoPlus']+a.by['Biaya YoSecure'];
  const srcs=[
    {name:'YoPlus',v:a.by['YoPlus'],c:'var(--ad-c1)'},
    {name:'Biaya YoSecure',v:a.by['Biaya YoSecure'],c:'var(--ad-c2)'}
  ];
  if(total<=0){
    return `<p class="adm-sbnone">Belum ada pendapatan pada bulan ini.</p>`;
  }
  const R=56,C=2*Math.PI*R; let off=0; let arcs='';
  srcs.forEach(s=>{
    const frac=s.v/total, len=frac*C;
    arcs+=`<circle cx="70" cy="70" r="${R}" fill="none" stroke="${s.c}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${(C-len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 70 70)"><title>${esc(s.name)}: ${admMoney(s.v)}</title></circle>`;
    off+=len;
  });
  const legend=srcs.map(s=>{
    const pct=Math.round(s.v/total*100);
    return `<div class="adm-legrow"><span class="adm-legdot" style="background:${s.c}"></span><span>${esc(s.name)}</span><b>${admMoney(s.v)}</b><span class="adm-legpct">${pct}%</span></div>`;
  }).join('');
  return `<div class="adm-donutwrap">
    <svg width="140" height="140" viewBox="0 0 140 140" role="img" aria-label="Sumber pendapatan: YoPlus dan Biaya YoSecure">${arcs}<text x="70" y="66" text-anchor="middle" font-size="12" fill="var(--ad-mute)">Pendapatan</text><text x="70" y="84" text-anchor="middle" font-size="14" font-weight="800" fill="var(--ad-ink)">${admShortRp(total)}</text></svg>
    <div class="adm-legend">${legend}</div>
  </div>`;
}
function admRecent(list){
  const rows=ledSort(admMonthTxs(admMonth,list)).slice(0,8);
  if(!rows.length) return `<p class="adm-sbnone">Belum ada transaksi pada bulan ini.</p>`;
  const cells=rows.map(t=>{
    const batalkan=t.status==='Dibatalkan';
    return `<div class="adm-row${batalkan?' batalkan':''}">
      <span class="admid">${esc(t.id)}</span>
      <span class="admn" title="${esc(t.pihakNama)}">${esc(t.pihakNama)}</span>
      <span class="admn admj" title="${esc(t.jenis)}">${esc(t.jenis)}</span>
      <span class="admamt${batalkan?' bad':''}">${admMoney(t.nominal)}</span>
      <span>${admStatusBadge(t.status)}</span>
    </div>`;
  }).join('');
  const head=`<div class="adm-row h"><span>ID</span><span>Pihak</span><span class="admj">Jenis</span><span style="text-align:right">Nominal</span><span>Status</span></div>`;
  return `<div class="adm-list">${head}${cells}</div>`;
}
function admActionBox(){
  const c=admCounts();
  const tile=(label,n,go,note)=>{
    const empty=n<=0;
    return `<div class="adm-sbig">
      <div class="adm-sbig-label">${esc(label)}</div>
      <div class="adm-sbig-num${empty?' empty':''}">${empty?'Tidak ada':esc(String(n))}</div>
      <div class="adm-sbig-note">${esc(note)}</div>
      <button class="adm-btn adm-sbig-cta" type="button" onclick="adminGo('${go}')">Buka antrean${empty?'':' · '+esc(String(n))}</button>
    </div>`;
  };
  return tile('Sengketa menunggu',c.sengketa,'sengketa','Laporan dana ditahan yang perlu keputusan refund, lepas, atau tahan.')
    + tile('Verifikasi menunggu',c.verifikasi,'verifikasi','Pengajuan verifikasi penyedia jasa yang belum ditinjau.');
}
function admDashboard(){
  const list=ledList();
  const ms=ledMonthsList();
  const idx=ms.indexOf(admMonth);
  const prevYm=idx>0?ms[idx-1]:null;
  const cur=ledAgg(admMonthTxs(admMonth,list));
  const prev=prevYm?ledAgg(admMonthTxs(prevYm,list)):null;
  const kcard=(label,val,deltaNode,extra)=>`<div class="adm-kcard"><div class="adm-klabel">${esc(label)}</div><div class="adm-kval">${val}</div>${deltaNode||''}${extra||''}</div>`;
  const cards=`<div class="adm-cards">
    ${kcard('Pendapatan',admMoney(cur.rev),admDelta(cur.rev,prev?prev.rev:0))}
    ${kcard('Biaya operasional',admMoney(cur.cost),admDelta(cur.cost,prev?prev.cost:0))}
    ${kcard('Laba bersih',admMoney(cur.laba),admDelta(cur.laba,prev?prev.laba:0))}
    <div class="adm-kcard"><div class="adm-klabel">Dibatalkan</div><div class="adm-kval bad">${admMoney(cur.batalNilai)}</div><div class="adm-kcount"><span aria-hidden="true">✕</span>${cur.batalN} transaksi dibatalkan</div><span class="adm-ksunb">Nilai batal tidak masuk laba.</span></div>
  </div>`;
  const chartCard=`<section class="adm-chartbox"><h2 class="adm-cardtitle">Laba bersih per bulan</h2><p class="adm-cardsub">Klik batang untuk memilih bulan. Garis bantu tiap 25% dari puncak.</p>${admBarChart(list)}</section>`;
  const donutCard=`<section class="adm-chartbox"><h2 class="adm-cardtitle">Sumber pendapatan</h2><p class="adm-cardsub">${esc(ledMonthLabel(admMonth))} · YoPlus dan Biaya YoSecure.</p>${admDonut(list)}</section>`;
  const recentCard=`<section class="adm-tblwrap"><div class="adm-minihead"><div><h2 class="adm-cardtitle">Transaksi terbaru</h2><p class="adm-cardsub">${esc(ledMonthLabel(admMonth))} · 8 terakhir.</p></div><a class="adm-link" href="#/admin/transaksi">Lihat semua →</a></div>${admRecent(list)}</section>`;
  const actionCard=`<section class="adm-sbwrap"><h2 class="adm-cardtitle">Perlu tindakan</h2><p class="adm-cardsub">Antrian yang butuh keputusan admin.</p>${admActionBox()}</section>`;
  return `${admChips()}${cards}<div class="adm-grid2">${chartCard}${donutCard}</div><div class="adm-grid2 h">${recentCard}${actionCard}</div>`;
}

function admMainRefresh(){ const m=document.getElementById('admMain'); if(m) m.innerHTML=admPage(); }
function admTxReset(){ admTx.page=1; admTx.batal=''; }
function admTxGo(){ admMainRefresh(); }
function admTxSearch(v){ admTx.q=v; admTxReset(); admTxGo(); }
function admTxSel(k,v){ admTx[k]=v; admTxReset(); admTxGo(); }
function admTxPage(n){ admTx.page=Math.max(1,n); admTx.batal=''; admTxGo(); const main=document.querySelector('.adm-main'); if(main) main.scrollTop=0; window.scrollTo(0,0); }
function admTxFmtDate(iso){ const d=new Date(iso); if(isNaN(d)) return String(iso||''); const p=n=>String(n).padStart(2,'0'); return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear(); }
function admTxFilters(){
  const sel=(label,k,opts)=>{
    const on=admTx[k]!=='semua';
    return `<label class="adm-flab" aria-label="${esc(label)}"><select class="adm-sel" onchange="admTxSel('${k}',this.value)">${opts.map(o=>`<option value="${esc(o[0])}"${admTx[k]===o[0]?' selected':''}>${esc(o[1])}</option>`).join('')}</select></label>`;
  };
  const months=[['semua','Semua bulan']].concat(ledMonthsList().map(ym=>[ym,ledMonthLabel(ym)]));
  const statuses=[['semua','Semua status'],['Selesai','Selesai'],['Menunggu','Menunggu'],['Dibatalkan','Dibatalkan']];
  const jenises=[['semua','Semua jenis'],['YoPlus','YoPlus'],['Biaya YoSecure','Biaya YoSecure'],['Biaya operasional','Biaya operasional']];
  return sel('Bulan','bulan',months)+sel('Status','status',statuses)+sel('Jenis','jenis',jenises);
}
function admTxFiltered(){
  let list=ledSort(ledList());
  if(admTx.bulan!=='semua') list=list.filter(t=>ledMonthKey(t.tanggal)===admTx.bulan);
  if(admTx.status!=='semua') list=list.filter(t=>t.status===admTx.status);
  if(admTx.jenis!=='semua') list=list.filter(t=>t.jenis===admTx.jenis);
  const q=admTx.q.trim().toLowerCase();
  if(q) list=list.filter(t=>[t.id,t.pihakNama,t.lawanNama,t.keterangan,t.refId].join(' ').toLowerCase().includes(q));
  return list;
}
function admTxSummary(list){
  const a=ledAgg(list);
  const box=(label,val,cls)=>`<div class="adm-scard"><span>${esc(label)}</span><b class="${cls||''}">${admMoney(val)}</b></div>`;
  return box('Pendapatan (filter)',a.rev)+box('Biaya operasional',a.cost)+box('Laba',a.laba)+box('Nilai dibatalkan',a.batalNilai,'bad');
}
function admTxCellParty(t){
  if(t.jenis==='Biaya YoSecure'&&t.lawanNama) return `<span class="admn" title="${esc(t.pihakNama)} → ${esc(t.lawanNama)}">${esc(t.pihakNama)} → ${esc(t.lawanNama)}</span>`;
  return `<span class="admn" title="${esc(t.pihakNama)}">${esc(t.pihakNama)}</span>`;
}
function admTxCellBatal(t){
  if(t.status!=='Dibatalkan') return `<span class="admdash">—</span>`;
  const oleh=t.dibatalkanOlehNama||(t.dibatalkanOleh==='sistem'?'Sistem':'—');
  const peran=t.dibatalkanOleh==='sistem'?'Sistem':(oleh+' · '+t.dibatalkanOleh);
  return `<div class="admdb"><b>${esc(peran)}</b>${t.alasanBatal?`<span>${esc(t.alasanBatal)}</span>`:''}</div>`;
}
/* ---------- Sinkronisasi ke Google Sheets (Tahap 5, arah satu) ----------
   Ledger aplikasi = sumber kebenaran; Sheet hanya tampilan laporan.
   URL + token dibaca dari window.YOSHEET_CONFIG (bila ada) atau dari form
   halaman sinkronisasi (disimpan di localStorage). Di project ber-bundler
   nanti ini = env VITE_SHEET_URL / VITE_SHEET_TOKEN.
   CATATAN KEAMANAN: token apa pun yang ada di browser BISA dilihat siapa pun
   yang membuka DevTools. Ini hanya penghalang ringan untuk demo data contoh.
   Untuk uang/data pengguna sungguhan, kirim lewat fungsi server yang
   menyimpan kunci di sisi server. */
const YOSYNC_KEY='yoSheetSyncV1';
const YOSHEET_BATCH=50;
function yoSyncState(){
  let v=null;
  try{ v=JSON.parse(localStorage.getItem(YOSYNC_KEY)); }catch(e){ v=null; }
  const st=Object.assign({url:'',token:'',link:'',auto:true,queue:[],history:[],lastOk:null,lastTime:0,lastRows:0},(v&&typeof v==='object')?v:{});
  if(!Array.isArray(st.queue)) st.queue=[];
  if(!Array.isArray(st.history)) st.history=[];
  return st;
}
function yoSyncSave(st){ try{ localStorage.setItem(YOSYNC_KEY,JSON.stringify(st)); return true; }catch(e){ return false; } }
function yoSyncCfg(){
  const st=yoSyncState();
  const ext=window.YOSHEET_CONFIG||{};
  const url=String(ext.url||st.url||'').trim();
  let token=String(ext.token||'').trim();
  if(!token){ try{ token=String(sessionStorage.getItem('yoSheetToken')||'').trim(); }catch(e){} }
  const link=String(ext.link||st.link||'').trim();
  return {url,token,link,configured:!!(url&&token)};
}
function yoSyncPending(){ return yoSyncState().queue.length; }
function yoSyncQueue(ids){
  const st=yoSyncState();
  let added=0;
  (Array.isArray(ids)?ids:[ids]).forEach(id=>{ id=String(id); if(id&&st.queue.indexOf(id)<0){ st.queue.push(id); added++; } });
  if(added) yoSyncSave(st);
  if(added&&st.auto) yoSyncScheduleFlush();
  if(added) setTimeout(function(){ try{ if(page==='admin'&&state.admin) render(); }catch(e){} },0);
  return st.queue.length;
}
let yoSyncTimer=0;
function yoSyncScheduleFlush(){
  clearTimeout(yoSyncTimer);
  yoSyncTimer=setTimeout(()=>{ try{ yoSyncFlush('antre'); }catch(e){} },4000);
}
function yoSyncLog(res,rows){
  const st=yoSyncState();
  st.lastOk=!!res.ok;
  st.lastStatus=res.ok?'terhubung':(res.konfig===false?'belum':'gagal');
  st.lastTime=Date.now();
  st.lastRows=rows;
  st.history=[{t:Date.now(),rows,pesan:String(res.pesan||''),ok:!!res.ok}].concat(st.history).slice(0,12);
  yoSyncSave(st);
}
/* Satu-satunya pintu keluar data ke Sheet. Semua pemanggilan lewat sini,
   supaya saat pindah ke backend sungguhan cukup fungsi ini yang diganti. */
async function kirimKeSheet(rows,opt){
  opt=opt||{};
  const list=(Array.isArray(rows)?rows:[rows]).filter(r=>r&&typeof r.id==='string');
  const cfg=yoSyncCfg();
  if(!cfg.configured){
    const res={ok:false,konfig:false,pesan:'Belum dikonfigurasi. Isi URL web app Apps Script dan token di halaman ini.',diperbarui:0,ditambah:0};
    if(opt.log!==false) yoSyncLog(res,list.length);
    return res;
  }
  if(!list.length) return {ok:true,konfig:true,pesan:'Tidak ada baris untuk dikirim.',diperbarui:0,ditambah:0};
  const batches=[];
  for(let i=0;i<list.length;i+=YOSHEET_BATCH) batches.push(list.slice(i,i+YOSHEET_BATCH));
  let updated=0,created=0; const errs=[];
  for(const b of batches){
    let lastErr=null,sent=false;
    for(let attempt=1;attempt<=3;attempt++){
      try{
        /* Timeout per percobaan: Apps Script kadang tidak menjawab sama sekali,
           tanpa ini seluruh sinkron bisa menggantung tanpa batas. */
        const ctl=(typeof AbortController!=='undefined')?new AbortController():null;
        const to=ctl?setTimeout(()=>{ try{ ctl.abort(); }catch(e){} },45000):0;
        let r;
        try{
          r=await fetch(cfg.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:cfg.token,rows:b}),signal:ctl?ctl.signal:undefined});
        }finally{ if(to) clearTimeout(to); }
        if(!r.ok) throw new Error('HTTP '+r.status);
        const out=await r.json();
        if(out&&out.ok===false) throw new Error(out.pesan||'Apps Script menolak data.');
        updated+=Number(out&&out.diperbarui)||0;
        created+=Number(out&&out.ditambah)||0;
        sent=true; break;
      }catch(e){ lastErr=e; if(attempt<3) await new Promise(r=>setTimeout(r,600*attempt)); }
    }
    if(!sent) errs.push(String((lastErr&&lastErr.message)||lastErr||'gagal tidak diketahui'));
    if(opt.jeda!==false) await new Promise(r=>setTimeout(r,250));
  }
  const res=errs.length
    ?{ok:false,konfig:true,pesan:'Gagal '+errs.length+' batch: '+errs.join('; '),diperbarui:updated,ditambah:created}
    :{ok:true,konfig:true,pesan:'Terkirim '+list.length+' baris (baru '+created+', diperbarui '+updated+').',diperbarui:updated,ditambah:created};
  if(opt.log!==false) yoSyncLog(res,list.length);
  return res;
}
async function yoSyncFlush(mode){
  mode=mode||'antre';
  const cfg=yoSyncCfg();
  if(!cfg.configured){ toast('Sinkronisasi belum dikonfigurasi.'); return {ok:false,konfig:false}; }
  const st=yoSyncState();
  let rows;
  if(mode==='semua'||!st.queue.length){ rows=ledList(); }
  else{ const ids=st.queue; rows=ledList().filter(t=>ids.indexOf(t.id)>=0); }
  const res=await kirimKeSheet(rows);
  /* Baca ulang state: kirimKeSheet sudah menulis log/riwayat. Kalau pakai
     state yang dibaca sebelum kirim, riwayat akan tertimpa. */
  if(res.ok){
    const done=rows.map(t=>t.id);
    const cur=yoSyncState();
    cur.queue=cur.queue.filter(id=>done.indexOf(id)<0);
    yoSyncSave(cur);
    toast(res.pesan);
  }
  else{
    /* Gagal: baris yang dikirim tetap masuk antrean supaya bisa dicoba lagi
       (tidak hilang, tidak dianggap terkirim). */
    const cur=yoSyncState();
    rows.forEach(t=>{ if(cur.queue.indexOf(t.id)<0) cur.queue.push(t.id); });
    yoSyncSave(cur);
    toast('Sinkron gagal: '+res.pesan);
  }
  render();
  return res;
}
function admSheetSave(e){
  e.preventDefault();
  const f=Object.fromEntries(new FormData(e.target));
  const st=yoSyncState();
  st.url=String(f.url||'').trim();
  st.token=String(f.token||'').trim();
  st.link=String(f.link||'').trim();
  try{ sessionStorage.setItem('yoSheetToken',st.token); }catch(e){}
  delete st.token;
  yoSyncSave(st); render();
  toast(st.url&&st.token?'Konfigurasi tersimpan.':'URL dan token keduanya wajib diisi.');
}
function admSheetToggle(v){
  const st=yoSyncState(); st.auto=!!v; yoSyncSave(st); render();
  toast(st.auto?'Sinkron otomatis aktif.':'Sinkron otomatis mati.');
}
function admSheetStatus(){
  const cfg=yoSyncCfg(); const st=yoSyncState();
  let label,cls;
  if(!cfg.configured){ label='Belum dikonfigurasi'; cls='warn'; }
  else if(st.lastOk===null){ label='Terhubung (belum pernah kirim)'; cls='ok'; }
  else if(st.lastOk){ label='Terhubung'; cls='ok'; }
  else{ label='Gagal'; cls='bad'; }
  const dot=cls==='ok'?'<span class="admdot ok"></span>':(cls==='bad'?'<span class="admdot bad"></span>':'<span class="admdot"></span>');
  const last=st.lastTime?('Terakhir sinkron '+new Date(st.lastTime).toLocaleString('id-ID')):'Belum pernah sinkron.';
  return '<div class="adm-status"><div class="adm-statusrow">'+dot+'<b>'+esc(label)+'</b><span class="admpend">'+esc(String(yoSyncPending()))+' perubahan menunggu</span></div><p>'+esc(last)+'</p></div>';
}
function admSinkPage(){
  const cfg=yoSyncCfg(); const st=yoSyncState();
  const hist=st.history.length
    ?st.history.map(h=>'<div class="adm-hist'+(h.ok?'':' bad')+'"><span class="admdot '+(h.ok?'ok':'bad')+'"></span><div><b>'+(h.ok?'Berhasil':'Gagal')+'</b><span>'+esc(new Date(h.t).toLocaleString('id-ID'))+' &middot; '+h.rows+' baris &middot; '+esc(h.pesan||'')+'</span></div></div>').join('')
    :'<p class="adm-sbnone">Belum ada riwayat sinkron.</p>';
  const cfgForm='<form class="adm-sinkform" onsubmit="admSheetSave(event)">'
    +'<label class="adm-fld"><span>URL web app Apps Script</span><input name="url" value="'+esc(cfg.url)+'" placeholder="https://script.google.com/macros/s/.../exec" aria-label="URL Apps Script"></label>'
    +'<label class="adm-fld"><span>Token rahasia</span><input name="token" type="password" value="" placeholder="token dari Script Properties" aria-label="Token" autocomplete="off"></label>'
    +'<label class="adm-fld"><span>Tautan Sheet (opsional)</span><input name="link" value="'+esc(cfg.link)+'" placeholder="https://docs.google.com/spreadsheets/d/..." aria-label="Tautan Sheet"></label>'
    +'<div class="adm-fldbtns"><button class="adm-btn p" type="submit">Simpan konfigurasi</button>'+(cfg.link?'<a class="adm-link" href="'+esc(cfg.link)+'" target="_blank" rel="noopener">Buka Sheet &nearr;</a>':'')+'</div></form>';
  const kontrol='<div class="adm-sinkctl">'
    +'<label class="adm-switch"><input type="checkbox"'+(st.auto?' checked':'')+' onchange="admSheetToggle(this.checked)"><span>Sinkron otomatis saat ada perubahan</span></label>'
    +'<button class="adm-btn p" type="button" onclick="admSyncNow(this)" aria-label="Sinkron sekarang">Sinkron sekarang</button>'
    +'<p class="adm-sbnone">'+(cfg.configured?'Kirim semua transaksi (upsert berdasarkan ID, tanpa baris dobel).':'Isi URL dan token dulu untuk mengaktifkan sinkronisasi.')+'</p>'
    +'</div>';
  const guide='<details class="adm-guide"><summary>Petunjuk memasang Apps Script</summary><ol>'
    +'<li>Buat Google Sheet baru dengan akun Google khusus (bukan akun utama).</li>'
    +'<li>Extensions &rarr; Apps Script &rarr; tempel isi <code>docs/apps-script-sheet.gs</code>.</li>'
    +'<li>Project Settings &rarr; Script Properties &rarr; tambah <code>SHEET_TOKEN</code> = token rahasia pilihanmu.</li>'
    +'<li>Deploy &rarr; New deployment &rarr; Web app &rarr; Execute as "Me", akses "Anyone" &rarr; salin URL <code>/exec</code>.</li>'
    +'<li>Tempel URL itu dan token yang sama di form di atas, lalu Simpan.</li>'
    +'</ol><p class="adm-sbnone">Mode prototype: hanya data contoh. Token terlihat dari browser, jadi ini hanya penghalang ringan. Untuk produksi, pindahkan pengiriman ke server.</p></details>';
  return admHead('Sinkronisasi','Kirim ledger ke Google Sheets (arah satu)')
    +'<section class="adm-sbwrap">'+admSheetStatus()+'</section>'
    +'<div class="adm-grid2">'
    +'<section class="adm-chartbox"><h2 class="adm-cardtitle">Konfigurasi</h2><p class="adm-cardsub">URL dan token disimpan di browser ini.</p>'+cfgForm+'</section>'
    +'<section class="adm-chartbox"><h2 class="adm-cardtitle">Kontrol</h2><p class="adm-cardsub">'+esc(String(yoSyncPending()))+' perubahan menunggu.</p>'+kontrol+'</section>'
    +'</div>'
    +'<section class="adm-sbwrap"><h2 class="adm-cardtitle">Riwayat sinkron</h2>'+hist+'</section>'
    +guide;
}
function admSyncNow(btn){
  if(btn) btn.disabled=true;
  yoSyncFlush('antre').catch(()=>{}).then(()=>{ if(btn) btn.disabled=false; });
}
const ADM_PAG=20;
function admTxDetailDrawer(t){
  if(!t) return '';
  const batalkan=t.status==='Dibatalkan';
  const party=(t.jenis==='Biaya YoSecure'&&t.lawanNama)?'<span class="admn">'+esc(t.pihakNama)+' &rarr; '+esc(t.lawanNama)+'</span>':'<span class="admn">'+esc(t.pihakNama)+'</span>';
  const f=(label,val)=>'<div class="adm-dfield"><span>'+esc(label)+'</span><b>'+val+'</b></div>';
  const cancelBlock=batalkan?('<div class="adm-dcancel">'+f('Dibatalkan oleh',esc(t.dibatalkanOleh==='sistem'?'Sistem':((t.dibatalkanOlehNama||'-')+' - '+(t.dibatalkanOleh||''))))+f('Alasan batal',esc(t.alasanBatal||'-'))+'</div>'):'';
  const closeIcon='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"></line><line x1="18" y1="6" x2="6" y2="18"></line></svg>';
  const time=ms=>{ const d=new Date(ms); return isNaN(d)?'-':d.toTimeString().slice(0,5); };
  return '<aside class="adm-drawer" role="dialog" aria-modal="true" aria-label="Detail transaksi '+esc(t.id)+'">'
    +'<div class="adm-dhead"><h2>Detail transaksi</h2><button class="adm-btn icon adm-dclose" type="button" aria-label="Tutup panel" onclick="admTxCloseDetail()">'+closeIcon+'</button></div>'
    +'<div class="adm-dbody">'
    +'<div class="adm-damount"><div><div class="adm-klabel">Nominal</div><b class="'+(batalkan?'bad':'')+'">'+admMoney(t.nominal)+'</b></div>'+admStatusBadge(t.status)+'</div>'
    +cancelBlock
    +f('ID transaksi',esc(t.id))
    +f('Tanggal',esc(admTxFmtDate(t.tanggal)))
    +f('Jenis',esc(t.jenis))
    +f('Pengguna / pihak',party)
    +(t.lawanNama?f('Pihak lawan',esc(t.lawanNama)):'')
    +(t.refId?f('Referensi',esc(t.refId)):'')
    +f('Keterangan',esc(t.keterangan||'-'))
    +f('Dibuat pada',esc(admTxFmtDate(t.dibuatPada)+' '+time(t.dibuatPada)))
    +f('Diubah pada',esc(admTxFmtDate(t.diubahPada)+' '+time(t.diubahPada)))
    +'</div></aside>';
}
function admTxExport(){
  const list=admTxFiltered();
  const csvEsc=v=>{ const s=String(v==null?'':v); return /[",\n;]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; };
  const head=['Tanggal','ID','Jenis','Pengguna','Pihak lawan','Keterangan','Nominal','Status','Dibatalkan oleh','Alasan batal'];
  const lines=[head.map(csvEsc).join(',')];
  list.forEach(t=>{
    const oleh=t.status==='Dibatalkan'?(t.dibatalkanOleh==='sistem'?'Sistem':((t.dibatalkanOlehNama||'')+' ('+(t.dibatalkanOleh||'')+')')):'';
    lines.push([admTxFmtDate(t.tanggal),t.id,t.jenis,t.pihakNama,t.lawanNama,t.keterangan,t.nominal,t.status,oleh,t.alasanBatal].map(csvEsc).join(','));
  });
  lines.push('');
  lines.push('Ringkasan bulanan - nilai statis dari data contoh; rumus SUMIFS hanya ada di file .xlsx (butuh SheetJS).');
  lines.push(['Bulan','Pendapatan','Biaya operasional','Laba','Jumlah transaksi','Jumlah batal'].map(csvEsc).join(','));
  ledMonthsList().forEach(ym=>{
    const a=ledAgg(ledList().filter(t=>ledMonthKey(t.tanggal)===ym));
    lines.push([ledMonthLabel(ym),a.rev,a.cost,a.laba,a.count,a.batalN].map(csvEsc).join(','));
  });
  const csv='\ufeff'+lines.join('\r\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  const d=new Date(),p=n=>String(n).padStart(2,'0');
  a.download='YoConnect-transaksi-'+d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'.csv';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(()=>{ try{ URL.revokeObjectURL(a.href); }catch(e){} },1000);
  toast('Ekspor CSV ('+list.length+' baris) diunduh.');
}
function admTransactions(){
  const list=admTxFiltered();
  const total=list.length;
  const pages=Math.max(1,Math.ceil(total/ADM_PAG));
  const pg=Math.min(admTx.page,pages);
  const rows=list.slice((pg-1)*ADM_PAG,pg*ADM_PAG);
  const detail=admTx.detail?admTxDetailDrawer(ledList().find(t=>t.id===admTx.detail)):'';
  return admHead('Transaksi','Buku besar semua kejadian uang')
  +'<div class="adm-toolbar" role="search"><div class="adm-search"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg><input id="admTxQ" placeholder="Cari ID, nama pengguna, atau keterangan" aria-label="Cari transaksi" value="'+esc(admTx.q)+'" oninput="admTxSearch(this.value)"></div>'
  +admTxFilters()
  +'<button class="adm-btn p adm-export" type="button" onclick="admTxExport()" aria-label="Ekspor transaksi ke CSV">'+icon('arrow')+' Ekspor CSV</button></div>'
  +'<div class="adm-summary">'+admTxSummary(list)+'</div>'
  +'<div class="adm-tblc"><div class="adm-tblsc"><div style="min-width:1080px">'
  +'<div class="adm-thead"><span>Tanggal</span><span>ID</span><span>Pengguna / pihak</span><span>Jenis</span><span>Keterangan</span><span style="text-align:right">Nominal</span><span>Status</span><span>Dibatalkan oleh</span><span style="text-align:right">Aksi</span></div>'
  +admTxTable(rows)
  +'</div></div>'+admTxPagin(pg,pages,total)+'</div>'
  +(admTx.detail?'<div class="adm-scrim d2" onclick="admTxCloseDetail()"></div>'+detail:'');
}
function admTxTable(rows){
  if(!rows.length) return '<div class="adm-emptyrow">Tidak ada transaksi yang cocok dengan filter.</div>';
  return rows.map(t=>{
    const batalkan=t.status==='Dibatalkan';
    const armed=admTx.batal===t.id;
    const act=batalkan
      ?'<span style="font-size:11.5px;color:var(--ad-mute)">Sudah batal</span>'
      :(armed
        ?'<form class="adm-batarea" onsubmit="admTxBatalSubmit(event,\''+esc(t.id)+'\')"><input id="admBatal-'+esc(t.id)+'" placeholder="Alasan wajib (maks 120)" maxlength="120" required aria-label="Alasan batal"><button class="adm-btn adm-batalink conf" type="submit">Yakin batalkan</button></form>'
        :'<button class="adm-batalink" type="button" onclick="admTxArm(\''+esc(t.id)+'\')" aria-label="Batalkan transaksi '+esc(t.id)+'">Batalkan</button>');
    return '<div class="adm-tr'+(batalkan?' batalkan':'')+'" role="button" tabindex="0" aria-label="Lihat detail '+esc(t.id)+'" onclick="admTxOpen(\''+esc(t.id)+'\')" onkeydown="if(event.key===\'Enter\'){event.preventDefault();admTxOpen(\''+esc(t.id)+'\')}">'
      +'<span class="admdt">'+esc(admTxFmtDate(t.tanggal))+'</span>'
      +'<span class="admid">'+esc(t.id)+'</span>'
      +admTxCellParty(t)
      +'<span class="admn admj">'+esc(t.jenis)+'</span>'
      +'<span class="admn" title="'+esc(t.keterangan)+'">'+esc(t.keterangan||'-')+'</span>'
      +'<span class="admamt'+(batalkan?' bad':'')+'">'+admMoney(t.nominal)+'</span>'
      +'<span>'+admStatusBadge(t.status)+'</span>'
      +admTxCellBatal(t)
      +'<span class="admact">'+act+'</span>'
      +'</div>';
  }).join('');
}
function admTxPagin(pg,pages,total){
  const from=total?(pg-1)*ADM_PAG+1:0, to=Math.min(pg*ADM_PAG,total);
  const btn=(label,n,dis)=>'<button class="adm-btn" type="button" style="height:32px;padding:0 11px;font-size:12px"'+(dis?' disabled':'')+' onclick="admTxPage('+n+')">'+label+'</button>';
  return '<div class="adm-pagin"><span>Menampilkan '+from+'-'+to+' dari '+total+' transaksi, halaman '+pg+' dari '+pages+'</span><div class="adm-pagbtns">'+btn('&lt; Sebelumnya',pg-1,pg<=1)+btn('Berikutnya &gt;',pg+1,pg>=pages)+'</div></div>';
}
function admTxArm(id){
  admTx.batal=id; admTx.armT=Date.now(); admMainRefresh();
  const inp=document.getElementById('admBatal-'+id); if(inp) inp.focus();
  setTimeout(()=>{ if(admTx.batal===id&&Date.now()-admTx.armT>=3000){ admTx.batal=''; admMainRefresh(); } },3000);
}
function admTxBatalSubmit(e,id){
  e.preventDefault();
  const inp=document.getElementById('admBatal-'+id);
  const alasan=inp?String(inp.value||'').trim():'';
  if(!alasan){ toast('Alasan batal wajib diisi.'); return; }
  try{ batalkanTransaksi(id,'admin',alasan,'admin',state.profile||'Pengguna'); }catch(err){ toast(err.message); }
  admTx.batal=''; admTx.page=1; admMainRefresh(); toast('Transaksi dibatalkan.');
}
function admTxOpen(id){
  admTx.detail=id; admMainRefresh();
  const d=document.querySelector('.adm-drawer');
  if(d){ const b=d.querySelector('.adm-dclose'); if(b) b.focus(); }
}
function admTxCloseDetail(){
  admTx.detail=''; admMainRefresh();
  const row=document.querySelector('.adm-tr'); if(row) row.focus();
}
addEventListener('keydown',function(e){ if(e.key==='Escape'&&adminTab==='transaksi'&&admTx.detail) admTxCloseDetail(); });
/* ---------- Sengketa (Tahap 6) ----------
   Satu antrean menyatukan tiga sumber:
   - laporan YoMarket (mktStore().reports) — pembeli/penjual
   - sengketa YoSecure sesi (escOrders() stage 'sengketa'/'refund')
   - contoh demo agar halaman tidak kosong (ditandai "contoh")
   Keputusan admin disimpan terpisah di DSP_KEY supaya data asal pembeli tetap
   utuh dan keputusan bisa dibatalkan. Aksi refund/lepas mengubah dana pada
   pesanan asal (aman-gagal). */
const DSP_KEY='yoDisputesV1';
function dspRead(){
  let v=null;
  try{ v=JSON.parse(localStorage.getItem(DSP_KEY)); }catch(e){ v=null; }
  return Array.isArray(v)?v.filter(d=>d&&typeof d.key==='string'):[];
}
function dspSave(list){ try{ localStorage.setItem(DSP_KEY,JSON.stringify(list)); }catch(e){} }
function dspDecision(key){ return dspRead().find(d=>d.key===key)||null; }
const DSP_DEMO=[
  {key:'demo:mkt:ORD-2041',src:'demo',kode:'RP-2041',ref:'ORD-2041',judul:'Kalkulator Casio fx-991EX',nilai:185000,pihak:'pembeli',pelapor:'Dinda A.',kategori:'Barang tidak sesuai',detail:'Barang yang dikirim warna hitam, padahal di foto listing warna biru. Fungsi masih normal, tapi saya minta penyesuaian harga.',waktu:'2026-12-04T09:20:00'},
  {key:'demo:mkt:ORD-2038',src:'demo',kode:'RP-2038',ref:'ORD-2038',judul:'Jasa desain poster A3',nilai:75000,pihak:'penjual',pelapor:'Rafi K.',kategori:'Pembeli tidak hadir',detail:'Sudah tiga kali jadwal revisi, pembeli tidak pernah membalas untuk konfirmasi. Hasil desain sudah saya kirim lengkap.',waktu:'2026-12-02T15:05:00'}
];
const DSP_SRC_LABEL={demo:'contoh',mkt:'YoMarket',sesi:'YoSecure sesi'};
const DSP_PUTUS_LABEL={refund:'Refund ke pembeli',lepas:'Dana dilepas',tahan:'Dana ditahan'};
function dspRows(){
  const out=[];
  const dec=key=>dspDecision(key);
  // 1. laporan YoMarket (nyata)
  try{
    mktStore().reports.forEach(r=>{
      if(!r||!r.orderId) return;
      const o=mktOrder(r.orderId)||{};
      const item=o.barangId?mktFind(o.barangId):null;
      const key='mkt:'+r.orderId;
      const d=dec(key);
      out.push({
        key, src:'mkt', kode:r.id||r.orderId, ref:r.orderId,
        judul:(item&&item.title)||o.judul||r.judul||'Pesanan YoMarket',
        nilai:Number(o.hargaSaatBeli||o.harga||o.price||0),
        pihak:r.oleh==='penjual'?'penjual':'pembeli',
        pelapor:r.oleh==='penjual'?'Penjual':'Pembeli',
        kategori:r.kategori||'Lainnya', detail:r.detail||'',
        waktu:r.waktu?new Date(r.waktu).toISOString():'',
        status:d?'diputus':'menunggu', keputusan:d?d.keputusan:'', pada:d?d.pada:'', oleh:d?d.oleh:'', catatan:d?d.catatan||'':''
      });
    });
  }catch(e){}
  // 2. sengketa YoSecure (sesi / kelas)
  try{
    escOrders().forEach(o=>{
      if(!o||(o.stage!=='sengketa'&&o.stage!=='refund')) return;
      const key='sesi:'+o.id;
      const d=dec(key);
      const kep=o.stage==='refund'?'refund':(d?d.keputusan:'');
      const diputus=o.stage==='refund'||!!d;
      out.push({
        key, src:'sesi', kode:o.id, ref:o.id,
        judul:o.title||o.topic||'Sesi',
        nilai:Number(o.rate||0),
        pihak:'murid', pelapor:'Murid',
        kategori:'Sesi tidak sesuai', detail:o.disputeNote||'Dana ditahan YoSecure sampai laporan diselesaikan admin.',
        waktu:o.disputeAt?new Date(o.disputeAt).toISOString():(o.createdAt?new Date(o.createdAt).toISOString():''),
        status:diputus?'diputus':'menunggu', keputusan:kep, pada:d?d.pada:(o.refundAt?new Date(o.refundAt).toISOString():''),
        oleh:d?d.oleh:'Sistem', catatan:d?d.catatan||'':''
      });
    });
  }catch(e){}
  // 3. contoh demo (jalan di atas data contoh agar keputusan bisa dicoba)
  DSP_DEMO.forEach(x=>{
    const d=dec(x.key);
    out.push(Object.assign({},x,{ status:d?'diputus':'menunggu', keputusan:d?d.keputusan:'', pada:d?d.pada:'', oleh:d?d.oleh:'', catatan:d?d.catatan||'':'' }));
  });
  return out.sort((a,b)=>{
    if(a.status!==b.status) return a.status==='menunggu'?-1:1;
    return String(b.waktu).localeCompare(String(a.waktu));
  });
}
function dspDecide(key,keputusan){
  const row=dspRows().find(r=>r.key===key);
  if(!row||row.status==='diputus') return;
  const list=dspRead().filter(d=>d.key!==key);
  list.unshift({key,keputusan,pada:new Date().toISOString(),oleh:esc(state.profile)||'Admin',catatan:''});
  dspSave(list);
  try{
    if(row.src==='sesi') escSet(row.ref, keputusan==='refund'?'refund':'selesai',{doneAt:Date.now(),diputusoleh:esc(state.profile)||'Admin'});
    else{
      const s=mktStore(), o=s.orders.find(x=>x.id===row.ref);
      if(o){
        const stokSebelum=(s.status&&o.barangId)?(s.status[o.barangId]||null):null;
        o.dana=keputusan==='refund'?'dikembalikan':'dilepas';
        o.keputusanSengketa={keputusan,pada:Date.now(),oleh:esc(state.profile)||'Admin'};
        if(o.barangId&&s.status) s.status[o.barangId]=keputusan==='refund'?'aktif':'terjual';
        o.timeline=Array.isArray(o.timeline)?o.timeline:[];
        o.timeline.push({status:'sengketa-diputus',waktu:Date.now(),oleh:'admin',keputusan});
        mktSave(s);
        /* ingat stok sebelum diputus supaya undo bisa memulihkannya */
        const l2=dspRead(), rec2=l2.find(d=>d.key===key);
        if(rec2){ rec2.stokSebelum=stokSebelum; dspSave(l2); }
      }
    }
  }catch(e){}
  dspArm=null;
  admMainRefresh();
  toast(keputusan==='refund'?'Keputusan disimpan: refund ke pembeli.':'Keputusan disimpan: dana dilepas ke penjual.');
}
function dspUndo(key){
  const row=dspRows().find(r=>r.key===key);
  const rec=dspRead().find(d=>d.key===key);
  dspSave(dspRead().filter(d=>d.key!==key));
  try{
    if(row&&row.src==='sesi') escSet(row.ref,'sengketa',{disputeAt:Date.now()});
    else if(row){
      const s=mktStore(), o=s.orders.find(x=>x.id===row.ref);
      if(o){
        o.dana='ditahan'; delete o.keputusanSengketa;
        /* pulihkan stok seperti sebelum keputusan (fallback: aktif) */
        if(o.barangId&&s.status) s.status[o.barangId]=rec&&rec.stokSebelum?rec.stokSebelum:'aktif';
        o.timeline=Array.isArray(o.timeline)?o.timeline:[];
        o.timeline.push({status:'sengketa',waktu:Date.now(),oleh:'admin'});
        mktSave(s);
      }
    }
  }catch(e){}
  dspArm=null;
  admMainRefresh();
  toast('Keputusan dibatalkan. Dana kembali ditahan.');
}
function dspArmSet(key){
  dspArm=key; dspArmT=Date.now();
  admMainRefresh();
  setTimeout(()=>{ if(dspArm===key&&Date.now()-dspArmT>=3500){ dspArm=null; admMainRefresh(); } },3500);
}
function dspTabSet(t){ dspTab=t; admMainRefresh(); }
function dspChip(id,label,n){
  const on=dspTab===id;
  return `<button class="adm-chip${on?' on':''}" type="button" aria-pressed="${on}" onclick="dspTabSet('${id}')">${esc(label)}<span class="dsp-n">${n}</span></button>`;
}
function dspCard(r){
  const menunggu=r.status==='menunggu';
  const armed=dspArm===r.key;
  const putus=DSP_PUTUS_LABEL[r.keputusan]||'Diputus';
  const badge=menunggu
    ?'<span class="admb warn">Menunggu</span>'
    :`<span class="admb ok">${esc(putus)}</span>`;
  const acts=menunggu
    ?(armed
      ?`<div class="dsp-armed"><p>Keputusan akhir untuk ${esc(r.kode)}? Dana akan dikembalikan atau dilepas — bisa dibatalkan lewat "Batalkan keputusan".</p>
        <button class="adm-btn p" type="button" onclick="dspDecide('${r.key}','refund')">Yakin refund</button>
        <button class="adm-btn p" type="button" onclick="dspDecide('${r.key}','lepas')">Yakin lepas</button>
        <button class="adm-btn" type="button" onclick="dspArmSet('')">Batal</button>
       </div>`
      :`<button class="adm-btn" type="button" aria-label="Buka konfirmasi keputusan ${esc(r.kode)}" onclick="dspArmSet('${r.key}')">Refund ke ${r.pihak==='penjual'?'pembeli':'pembeli'} / Lepas</button>`)
    :`<button class="adm-btn" type="button" onclick="dspUndo('${r.key}')">Batalkan keputusan</button>`;
  return `<article class="dsp-card">
    <div class="dsp-top"><span class="dsp-cat">${esc(r.kategori)}</span>${r.src==='demo'?'<span class="dsp-demo">contoh</span>':''}${badge}</div>
    <h3 class="dsp-title">${esc(r.judul)}</h3>
    <p class="dsp-detail">${esc(r.detail||'Tidak ada kronologi tertulis, dana otomatis ditahan.')}</p>
    <div class="dsp-meta"><span><b>${esc(r.kode)}</b> · ${DSP_SRC_LABEL[r.src]||''}</span><span>Pelapor: ${r.pihak}</span><span>${r.waktu?esc(escWhen(Date.parse(r.waktu))):'—'}</span></div>
    <div class="dsp-amount"><span>Dana ditahan</span><b>${admMoney(r.nilai)}</b></div>
    <div class="dsp-acts">${acts}${menunggu?'':`<span class="dsp-putus">${esc(r.oleh||'')}${r.pada?` · ${esc(escWhen(Date.parse(r.pada)))}`:''}</span>`}</div>
  </article>`;
}
function admSengketaPage(){
  const rows=dspRows();
  const menunggu=rows.filter(r=>r.status==='menunggu');
  const diputus=rows.filter(r=>r.status==='diputus');
  const hold=menunggu.reduce((s,r)=>s+(Number(r.nilai)||0),0);
  const view=dspTab==='menunggu'?menunggu:(dspTab==='diputus'?diputus:rows);
  const cards=view.length
    ?`<div class="dsp-list">${view.map(dspCard).join('')}</div>`
    :admEmpty(dspTab==='diputus'?'Belum ada keputusan':'Tidak ada sengketa','Keputusan yang sudah diambil akan muncul di sini.');
  return admHead('Sengketa','Laporan masalah dari pembeli dan penjual · dana ditahan YoSecure')
    +`<div class="adm-cards c3">
      <div class="adm-kcard"><span class="adm-klabel">Menunggu keputusan</span><b class="adm-kval">${menunggu.length}</b></div>
      <div class="adm-kcard"><span class="adm-klabel">Dana ditahan</span><b class="adm-kval">${admShortRp(hold)}</b></div>
      <div class="adm-kcard"><span class="adm-klabel">Diputus</span><b class="adm-kval">${diputus.length}</b></div>
    </div>
    <div class="adm-chips">${dspChip('semua','Semua',rows.length)+dspChip('menunggu','Menunggu',menunggu.length)+dspChip('diputus','Diputus',diputus.length)}</div>
    ${cards}`;
}
/* ---------- Verifikasi penyedia jasa (Tahap 7) ----------
   Antrean pengajuan verifikasi. Dua sumber:
   - 'me'  : dokumen yang benar-benar dikirim lewat halaman Verifikasi
             (yoVerifyV1 + yoVerifyStatusV1). Menyetujui mengisi tahapan
             verifikasi akun ini sehingga status penyedia benar-benar terbuka.
   - contoh: 3 pengajuan demo agar halaman tidak kosong (berlabel "contoh").
   Keputusan admin disimpan terpisah di yoVerifAdminV1 agar bisa dibatalkan. */
const VFQ_KEY='yoVerifAdminV1';
function vfqRead(){
  let v=null;
  try{ v=JSON.parse(localStorage.getItem(VFQ_KEY)); }catch(e){ v=null; }
  return Array.isArray(v)?v.filter(d=>d&&typeof d.key==='string'):[];
}
function vfqSave(list){ try{ localStorage.setItem(VFQ_KEY,JSON.stringify(list)); }catch(e){} }
function vfqDecision(key){ return vfqRead().find(d=>d.key===key)||null; }
const VFQ_DEMO=[
  {key:'demo:s1',nama:'Nadia P.',kampus:'UNRI · FKIP',jenis:'Akademik',tahap:5,dokumen:'KTM, transkrip nilai, sertifikat asisten laboratorium',waktu:'2026-12-05T09:10:00',pengajuan:'Mengajar Kalkulus & Statistika sejak 2024 · rating 4,9 (12 ulasan).'},
  {key:'demo:k2',nama:'Ardi K.',kampus:'UNRI · FMIPA',jenis:'Keterampilan',tahap:4,dokumen:'KTM, portofolio kerja Excel, sertifikat narasumber workshop',waktu:'2026-12-04T16:40:00',pengajuan:'Tahap asesmen belum melampirkan bukti penilaian.'},
  {key:'demo:c3',nama:'Fikri M.',kampus:'UNRI · FISIP',jenis:'Kompetisi',tahap:3,dokumen:'KTM, sertifikat kejuaraan debat, pernyataan etika layanan',waktu:'2026-12-03T11:05:00',pengajuan:'Pengajuan ulang; pernyataan etika belum bertanggal.'}
];
const VFQ_SRC={demo:'contoh',me:'akun ini'};
function vfqLiveRow(){
  const steps=(verifyData&&verifyData.steps)?verifyData.steps:{};
  const ids=Object.keys(steps);
  const d=vfqDecision('me');
  if(!ids.length&&!d) return null;
  const times=ids.map(k=>Number(steps[k]&&steps[k].at)||0).filter(Boolean).sort((a,b)=>b-a);
  return {
    key:'me', src:'me', nama:state.profile||'Pengguna',
    kampus:state.campus||'Universitas Riau', jenis:'Akun ini',
    tahap:ids.length,
    dokumen:ids.length?ids.map(k=>(VF_STAGES[k]?VF_STAGES[k].name:('Tahap '+(Number(k)+1)))).join(', '):'Belum ada dokumen terkirim',
    waktu:times.length?new Date(times[0]).toISOString():'',
    pengajuan:'',
    keputusan:d?d.keputusan:'', pada:d?d.pada:'', oleh:d?d.oleh:'', catatan:d?d.catatan:'',
    status:d?'diputus':'menunggu'
  };
}
function vfqRows(){
  const out=[];
  const live=vfqLiveRow();
  if(live) out.push(live);
  VFQ_DEMO.forEach(x=>out.push(Object.assign({},x,{catatan:'',keputusan:'',pada:'',oleh:'',status:vfqDecision(x.key)?'diputus':'menunggu'})));
  return out.map(r=>{
    const d=vfqDecision(r.key);
    if(!d) return r;
    return Object.assign({},r,{status:'diputus',keputusan:d.keputusan,pada:d.pada,oleh:d.oleh,catatan:d.catatan});
  }).sort((a,b)=>{
    if(a.status!==b.status) return a.status==='menunggu'?-1:1;
    return String(b.waktu).localeCompare(String(a.waktu));
  });
}
function vfqSetuju(key){
  const row=vfqRows().find(r=>r.key===key);
  if(!row||row.status==='diputus') return;
  const list=vfqRead().filter(d=>d.key!==key);
  const rec={key,keputusan:'setujui',pada:new Date().toISOString(),oleh:esc(state.profile)||'Admin',catatan:''};
  try{
    if(key==='me'){
      const s=vfData();
      rec.vfPrev=s.statuses.slice();
      const vfAdded=[];
      VF_STAGES.forEach((st,i)=>{ if(s.statuses[i]!=='done'){ s.statuses[i]='done'; vfAdded.push(i); } });
      vfSave(s);
      if(!verifyData.steps) verifyData.steps={};
      const vdAdded=[];
      VF_STAGES.forEach((st,i)=>{ if(!verifyData.steps[i]){ verifyData.steps[i]={at:Date.now(),note:'Disetujui admin',data:{}}; vdAdded.push(i); } });
      verifySave();
      state.verified=verifyCount();
      rec.vfAdded=vfAdded; rec.vdAdded=vdAdded;
    }
  }catch(e){}
  list.unshift(rec);
  vfqSave(list);
  vfqArm=null; vfqRev='';
  admMainRefresh();
  toast('Verifikasi disetujui. Penyedia berstatus terverifikasi.');
}
function vfqRevArm(key){
  vfqRev=key; vfqArm=null;
  admMainRefresh();
  const ta=document.getElementById('vfqNote-'+key);
  if(ta) ta.focus();
}
function vfqRevSubmit(e,key){
  e.preventDefault();
  const ta=document.getElementById('vfqNote-'+key);
  const alasan=ta?String(ta.value||'').trim():'';
  if(!alasan){ toast('Catatan revisi wajib diisi.'); return; }
  const list=vfqRead().filter(d=>d.key!==key);
  list.unshift({key,keputusan:'revisi',pada:new Date().toISOString(),oleh:esc(state.profile)||'Admin',catatan:alasan});
  vfqSave(list);
  try{
    if(key==='me'){
      const s=vfData();
      const i=s.statuses.indexOf('wait');
      if(i>=0) s.statuses[i]='rev';
      vfSave(s);
    }
  }catch(e){}
  vfqRev=''; vfqArm=null;
  admMainRefresh();
  toast('Revisi diminta. Catatan dikirim ke penyedia.');
}
function vfqUndo(key){
  const rec=vfqRead().find(d=>d.key===key);
  vfqSave(vfqRead().filter(d=>d.key!==key));
  try{
    if(rec&&rec.key==='me'){
      if(Array.isArray(rec.vfPrev)){ const s=vfData(); s.statuses=rec.vfPrev.slice(); vfSave(s); }
      if(Array.isArray(rec.vdAdded)&&rec.vdAdded.length){
        rec.vdAdded.forEach(i=>{ delete verifyData.steps[i]; });
        verifySave();
        state.verified=verifyCount();
      }
    }
  }catch(e){}
  vfqArm=null; vfqRev='';
  admMainRefresh();
  toast('Keputusan verifikasi dibatalkan.');
}
function vfqArmSet(key){
  vfqArm=key; vfqArmT=Date.now(); vfqRev='';
  admMainRefresh();
  setTimeout(()=>{ if(vfqArm===key&&Date.now()-vfqArmT>=3500){ vfqArm=null; admMainRefresh(); } },3500);
}
function vfqTabSet(t){ vfqTab=t; admMainRefresh(); }
function vfqChip(id,label,n){
  const on=vfqTab===id;
  return `<button class="adm-chip${on?' on':''}" type="button" aria-pressed="${on}" onclick="vfqTabSet('${id}')">${esc(label)}<span class="dsp-n">${n}</span></button>`;
}
function vfqCard(r){
  const menunggu=r.status==='menunggu';
  const armed=vfqArm===r.key;
  const rev=vfqRev===r.key;
  const badge=menunggu
    ?'<span class="admb warn">Menunggu review</span>'
    :(r.keputusan==='setujui'?'<span class="admb ok">Terverifikasi</span>':'<span class="admb warn">Perlu revisi</span>');
  const dots=VF_STAGES.map((st,i)=>`<span class="vfq-dot${i<r.tahap?' on':' miss'}" title="${esc(st.name)}${i<r.tahap?' terkirim':' belum terkirim'}"></span>`).join('');
  const acts=menunggu
    ?(armed
      ?`<div class="vfq-armed"><p>Setujui verifikasi ${esc(r.nama)}? Status penyedia langsung terbuka — keputusan masih bisa dibatalkan.</p><button class="adm-btn p" type="button" onclick="vfqSetuju('${esc(r.key)}')">Yakin setujui</button><button class="adm-btn" type="button" onclick="vfqArmSet('')">Batal</button></div>`
      :(rev
        ?`<form class="vfq-rev" onsubmit="vfqRevSubmit(event,'${esc(r.key)}')"><label for="vfqNote-${esc(r.key)}">Catatan revisi (wajib)</label><textarea id="vfqNote-${esc(r.key)}" maxlength="160" required placeholder="Contoh: bukti asesmen belum dilampirkan."></textarea><button class="adm-btn p" type="submit">Kirim minta revisi</button><button class="adm-btn" type="button" onclick="vfqRev='';admMainRefresh()">Batal</button></form>`
        :`<button class="adm-btn p" type="button" aria-label="Setujui verifikasi ${esc(r.nama)}" onclick="vfqArmSet('${esc(r.key)}')">Setujui</button><button class="adm-btn" type="button" aria-label="Minta revisi ${esc(r.nama)}" onclick="vfqRevArm('${esc(r.key)}')">Minta revisi</button>`))
    :`<button class="adm-btn" type="button" onclick="vfqUndo('${esc(r.key)}')">Batalkan keputusan</button>`;
  return `<article class="vfq-card">
    <div class="vfq-top"><span class="vfq-jenis">${esc(r.jenis)}</span>${r.src==='demo'?'<span class="vfq-demo">contoh</span>':''}${badge}</div>
    <h3 class="vfq-name">${esc(r.nama)}</h3>
    <p class="vfq-sub">${esc(r.kampus)}</p>
    <div class="vfq-steps"><span class="vfq-dots">${dots}</span><span>Dokumen terkirim ${r.tahap}/${VF_STAGES.length}</span></div>
    <p class="vfq-doc"><b>Dokumen:</b> ${esc(r.dokumen)}</p>
    ${r.pengajuan?`<p class="vfq-note">${esc(r.pengajuan)}</p>`:''}
    ${r.catatan?`<p class="vfq-note"><b>Catatan admin:</b> ${esc(r.catatan)}</p>`:''}
    <div class="vfq-foot"><span>Diajukan: ${r.waktu?esc(escWhen(Date.parse(r.waktu))):'—'}</span>${menunggu?'':`<span>Keputusan: ${esc(r.oleh||'Admin')}${r.pada?` · ${esc(escWhen(Date.parse(r.pada)))}`:''}</span>`}</div>
    <div class="vfq-acts">${acts}</div>
  </article>`;
}
function admVerifPage(){
  const rows=vfqRows();
  const menunggu=rows.filter(r=>r.status==='menunggu');
  const diputus=rows.filter(r=>r.status==='diputus');
  const rev=rows.filter(r=>r.keputusan==='revisi');
  const ok=rows.filter(r=>r.keputusan==='setujui');
  const view=vfqTab==='menunggu'?menunggu:(vfqTab==='keputusan'?diputus:rows);
  const cards=view.length
    ?`<div class="vfq-list">${view.map(vfqCard).join('')}</div>`
    :admEmpty('Tidak ada pengajuan','Pengajuan verifikasi penyedia jasa akan muncul di sini.');
  const live=vfqLiveRow();
  return admHead('Verifikasi','Antrian pengajuan verifikasi penyedia jasa')
    +`<div class="adm-cards c4">
      <div class="adm-kcard"><span class="adm-klabel">Menunggu review</span><b class="adm-kval">${menunggu.length}</b></div>
      <div class="adm-kcard"><span class="adm-klabel">Perlu revisi</span><b class="adm-kval">${rev.length}</b></div>
      <div class="adm-kcard"><span class="adm-klabel">Terverifikasi</span><b class="adm-kval">${ok.length}</b></div>
      <div class="adm-kcard"><span class="adm-klabel">Total pengajuan</span><b class="adm-kval">${rows.length}</b></div>
    </div>
    <div class="adm-chips">${vfqChip('semua','Semua',rows.length)+vfqChip('menunggu','Menunggu',menunggu.length)+vfqChip('keputusan','Diputus',diputus.length)}</div>
    ${live?'':'<p class="adm-sbnone">Akun ini belum mengirim dokumen verifikasi — pengajuan akan muncul di sini setelah dikirim lewat halaman Verifikasi.</p>'}
    ${cards}`;
}
/* ---------- Pengguna (Tahap 7) ----------
   Daftar akun, peran, dan status langganan. Sumber:
   - akun ini (state), penyedia jasa (tutors), dan anggota Competition Hub /
     YoMatch (MATCH_USERS). Data penyedia dan anggota adalah data contoh.
   Perubahan peran disimpan lokal di yoUserPeranV1 (prototipe, tanpa server). */
const UG_KEY='yoUserPeranV1';
function ugRead(){
  let v=null;
  try{ v=JSON.parse(localStorage.getItem(UG_KEY)); }catch(e){ v=null; }
  return (v&&typeof v==='object'&&!Array.isArray(v))?v:{};
}
function ugSetRole(key,peran){
  const o=ugRead();
  o[key]=peran;
  try{ localStorage.setItem(UG_KEY,JSON.stringify(o)); }catch(e){}
  admMainRefresh();
  toast(peran==='Admin'?'Peran diubah menjadi admin (tersimpan di perangkat ini).':'Peran admin dicabut (tersimpan di perangkat ini).');
}
function ugHash(s){
  let h=0; s=String(s);
  for(let i=0;i<s.length;i++) h=((h*31)+s.charCodeAt(i))>>>0;
  return h;
}
const ugPlusCache={};
function ugIsPlus(key){
  if(key==='me') return isPremium();
  if(!(key in ugPlusCache)) ugPlusCache[key]=ugHash(key)%3===0;
  return ugPlusCache[key];
}
function ugUntil(key){
  if(!ugIsPlus(key)) return '';
  const days=ugHash(key+'|u')%330+20;
  return new Date(Date.now()+days*864e5).toISOString();
}
function ugVerif(key){
  if(key==='me') return state.verified||0;
  if(String(key).indexOf('tutor:')===0) return 5;
  const h=ugHash(key+'|v')%7;
  return h>=6?3:(h>=4?1:0);
}
function ugRows(){
  const ov=ugRead();
  const role=(key,fallback)=>ov[key]||fallback;
  const out=[];
  out.push({
    key:'me', src:'akun ini', nama:state.profile||'Pengguna',
    kampus:state.campus||'Universitas Riau', sub:'Akun ini',
    peran:state.admin?'Admin':'Anggota',
    plus:isPremium(), until:ypUntilRaw(), verif:state.verified||0, self:true
  });
  tutors.forEach(t=>out.push({
    key:'tutor:'+t.id, src:'penyedia', nama:t.name, kampus:t.campus, sub:t.title,
    peran:role('tutor:'+t.id,'Penyedia'),
    plus:ugIsPlus('tutor:'+t.id), until:ugUntil('tutor:'+t.id), verif:5
  }));
  Object.keys(MATCH_USERS).forEach(k=>{
    const u=MATCH_USERS[k], key='anggota:'+k;
    out.push({
      key, src:'contoh', nama:u[0], kampus:'UNRI · '+u[1], sub:'',
      peran:role(key,'Anggota'),
      plus:ugIsPlus(key), until:ugUntil(key), verif:ugVerif(key)
    });
  });
  return out;
}
function ugFiltered(){
  let list=ugRows();
  if(ug.peran!=='semua') list=list.filter(r=>r.peran===ug.peran);
  if(ug.langganan==='plus') list=list.filter(r=>r.plus);
  if(ug.langganan==='free') list=list.filter(r=>!r.plus);
  const q=ug.q.trim().toLowerCase();
  if(q) list=list.filter(r=>[r.nama,r.kampus,r.sub||'',r.peran].join(' ').toLowerCase().includes(q));
  return list;
}
function ugGo(fid){
  admMainRefresh();
  const el=fid?document.getElementById(fid):null;
  if(el){ el.focus(); try{ el.setSelectionRange(el.value.length,el.value.length); }catch(e){} }
}
function ugSearch(v){ ug.q=v; ug.page=1; ugGo('ugQ'); }
function ugSel(k,v){ ug[k]=v; ug.page=1; ugGo('ugLang'); }
function ugRole(id){ ug.peran=id; ug.page=1; admMainRefresh(); }
function ugChip(id,label,n){
  const on=ug.peran===id;
  return `<button class="adm-chip${on?' on':''}" type="button" aria-pressed="${on}" onclick="ugRole('${id}')">${esc(label)}<span class="dsp-n">${n}</span></button>`;
}
function ugPage(n){ ug.page=Math.max(1,n); admMainRefresh(); const m=document.querySelector('.adm-main'); if(m) m.scrollTop=0; window.scrollTo(0,0); }
function ugTable(rows){
  if(!rows.length) return '<div class="adm-emptyrow">Tidak ada akun yang cocok dengan filter.</div>';
  return rows.map(r=>{
    const roleBadge=r.peran==='Admin'?'<span class="admb ok">Admin</span>':(r.peran==='Penyedia'?'<span class="admb">Penyedia</span>':'<span class="admb">Anggota</span>');
    const plan=r.plus
      ?`<span class="ug-plan">YoPlus<small>${esc(ypDateShort(r.until))}</small></span>`
      :'<span class="ug-plan">YoFree</span>';
    const vf=Math.max(0,Math.min(5,Number(r.verif)||0));
    const vfCell=`<span class="ug-vf"><span class="ug-vfbar" aria-hidden="true"><i style="width:${(vf/5*100).toFixed(0)}%"></i></span>${vf}/5</span>`;
    const act=r.self
      ?'<span class="ug-self">Akun kamu</span>'
      :(r.peran==='Admin'
        ?`<button class="adm-btn" type="button" aria-label="Cabut peran admin ${esc(r.nama)}" onclick="ugSetRole('${esc(r.key)}','${r.src==='penyedia'?'Penyedia':'Anggota'}')">Cabut admin</button>`
        :`<button class="adm-btn" type="button" aria-label="Jadikan admin ${esc(r.nama)}" onclick="ugSetRole('${esc(r.key)}','Admin')">Jadikan admin</button>`);
    return `<div class="ug-rw">
      <span class="ug-acc"><span class="ug-av">${esc(String(r.nama).slice(0,2).toUpperCase())}</span><span><b>${esc(r.nama)}</b><small>${esc(r.sub||r.src)}</small></span></span>
      <span>${roleBadge}</span>
      <span class="ug-kampus" title="${esc(r.kampus)}">${esc(r.kampus)}</span>
      <span>${plan}</span>
      <span>${vfCell}</span>
      <span class="ug-acts">${act}</span>
    </div>`;
  }).join('');
}
function admPenggunaPage(){
  const all=ugRows();
  const list=ugFiltered();
  const adminN=all.filter(r=>r.peran==='Admin').length;
  const penN=all.filter(r=>r.peran==='Penyedia').length;
  const plusN=all.filter(r=>r.plus).length;
  const pages=Math.max(1,Math.ceil(list.length/UG_PAG));
  const pg=Math.min(ug.page,pages);
  const rows=list.slice((pg-1)*UG_PAG,pg*UG_PAG);
  const sel=`<label class="adm-flab" aria-label="Status langganan"><select class="adm-sel" id="ugLang" onchange="ugSel('langganan',this.value)">${[['semua','Semua langganan'],['plus','YoPlus'],['free','YoFree']].map(o=>`<option value="${o[0]}"${ug.langganan===o[0]?' selected':''}>${esc(o[1])}</option>`).join('')}</select></label>`;
  return admHead('Pengguna','Daftar akun, peran, dan status langganan · data penyedia & anggota adalah data contoh')
    +`<div class="adm-cards c4">
      <div class="adm-kcard"><span class="adm-klabel">Total akun</span><b class="adm-kval">${all.length}</b></div>
      <div class="adm-kcard"><span class="adm-klabel">YoPlus aktif</span><b class="adm-kval">${plusN}</b></div>
      <div class="adm-kcard"><span class="adm-klabel">Penyedia jasa</span><b class="adm-kval">${penN}</b></div>
      <div class="adm-kcard"><span class="adm-klabel">Admin</span><b class="adm-kval">${adminN}</b></div>
    </div>
    <div class="adm-toolbar" role="search"><div class="adm-search"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg><input id="ugQ" placeholder="Cari nama, kampus, atau jenis layanan" aria-label="Cari pengguna" value="${esc(ug.q)}" oninput="ugSearch(this.value)"></div>${sel}</div>
    <div class="adm-chips">${ugChip('semua','Semua peran',all.length)+ugChip('Admin','Admin',adminN)+ugChip('Penyedia','Penyedia',penN)+ugChip('Anggota','Anggota',all.length-adminN-penN)}</div>
    <div class="adm-tblc"><div class="adm-tblsc">
      <div class="ug-hd"><span>Akun</span><span>Peran</span><span>Kampus</span><span>Langganan</span><span>Verifikasi</span><span style="text-align:right">Aksi</span></div>
      ${ugTable(rows)}
    </div>${list.length?(()=>{ const from=(pg-1)*UG_PAG+1, to=Math.min(pg*UG_PAG,list.length); const btn=(label,n,dis)=>'<button class="adm-btn" type="button" style="height:32px;padding:0 11px;font-size:12px"'+(dis?' disabled':'')+' onclick="ugPage('+n+')">'+label+'</button>'; return '<div class="adm-pagin"><span>Menampilkan '+from+'-'+to+' dari '+list.length+' akun, halaman '+pg+' dari '+pages+'</span><div class="adm-pagbtns">'+btn('&lt; Sebelumnya',pg-1,pg<=1)+btn('Berikutnya &gt;',pg+1,pg>=pages)+'</div></div>'; })():''}</div>`;
}
function admPage(){
  if(adminTab==='dashboard') return admHead('Dashboard','Ringkasan keuangan platform · data contoh')+admDashboard();
  if(adminTab==='transaksi') return admTransactions();
  if(adminTab==='sinkronisasi') return admSinkPage();
  if(adminTab==='sengketa') return admSengketaPage();
  if(adminTab==='verifikasi') return admVerifPage();
  if(adminTab==='pengguna') return admPenggunaPage();
  const meta={
    dashboard:['Dashboard','Ringkasan keuangan platform · data contoh'],
    transaksi:['Transaksi','Buku besar semua kejadian uang · data contoh'],
    sinkronisasi:['Sinkronisasi','Kirim ledger transaksi ke Google Sheets · mode prototype'],
    sengketa:['Sengketa','Laporan masalah dari pembeli dan penjual'],
    verifikasi:['Verifikasi','Pengajuan verifikasi penyedia jasa'],
    pengguna:['Pengguna','Daftar akun, peran, dan status langganan']
  }[adminTab]||['Dashboard','Ringkasan keuangan platform'];
  const empty={
    dashboard:['Halaman ini belum dibuat','Kartu angka, grafik laba per bulan, sumber pendapatan, dan transaksi terbaru dibangun pada tahap 3.'],
    transaksi:['Halaman ini belum dibuat','Tabel transaksi, filter, ekspor, dan panel detail dibangun pada tahap 4.'],
    sinkronisasi:['Halaman ini belum dibuat','Koneksi Apps Script, saklar otomatis, dan riwayat sinkron dibangun pada tahap 5.'],
    sengketa:['Halaman ini belum dibuat','Antrian sengketa dan keputusan dana ditahan akan dibangun setelah ledger.'],
    verifikasi:['Halaman ini belum dibuat','Antrian verifikasi penyedia jasa akan dibangun setelah ledger.'],
    pengguna:['Halaman ini belum dibuat','Manajemen pengguna dan langganan akan dibangun setelah ledger.']
  }[adminTab]||['Halaman ini belum dibuat',''];
  return admHead(meta[0],meta[1])+admEmpty(empty[0],empty[1]);
}
function adminShellHTML(){
  const dark=document.documentElement.dataset.theme==='dark';
  const c=admCounts();
  const item=(id,label,ic)=>{
    const b=id==='sengketa'?c.sengketa:(id==='verifikasi'?c.verifikasi:(id==='sinkronisasi'?c.pending:0));
    const badge=b>0?(id==='sinkronisasi'?'<span class="admdot bad" aria-label="'+b+' perubahan menunggu"></span>':'<span class="adm-badge">'+b+'</span>'):'';
    return `<button class="adm-nav${adminTab===id?' on':''}" type="button" onclick="adminGo('${id}')"${adminTab===id?' aria-current="page"':''}><span>${icon(ic)}${label}</span>${badge}</button>`;
  };
  return `<header class="adm-top">
    <button class="adm-btn icon adm-burger" type="button" aria-label="Buka menu admin" aria-expanded="${admSideOpen?'true':'false'}" onclick="admToggleSide()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
    <div class="adm-brand"><span class="logo">Yo</span><span class="adm-word">YoConnect</span><span class="adm-pill">ADMIN</span></div>
    <div class="adm-grow"></div>
    <button class="tact themebtn" type="button" aria-label="Ganti tema" onclick="toggleTheme()">${icon(dark?'sun':'moon')}</button>
    <div class="adm-who"><span class="adm-avt">${esc('AD')}</span><span>${esc(state.profile||'Pengguna')}</span></div>
    <button class="adm-btn adm-exit" type="button" onclick="adminExit()" aria-label="Keluar dari panel admin"><span class="adm-exit-lg">Keluar dari panel admin</span><span class="adm-exit-sm">Keluar</span></button>
  </header>
  <div class="adm-body">
    <aside class="adm-side${admSideOpen?' open':''}" id="admSide" aria-label="Navigasi panel admin">
      <div class="adm-sec">Keuangan</div>
      ${item('dashboard','Dashboard','home')}
      ${item('transaksi','Transaksi','orders')}
      ${item('sinkronisasi','Sinkronisasi','arrow')}
      <div class="adm-sec">Antrian</div>
      ${item('sengketa','Sengketa','shield')}
      ${item('verifikasi','Verifikasi','search')}
      ${item('pengguna','Pengguna','user')}
    </aside>
    <main class="adm-main" id="admMain">${admPage()}</main>
  </div>
  ${admSideOpen?'<div class="adm-scrim" onclick="admCloseSide()"></div>':''}`;
}
function adminGo(t){
  adminTab=t;
  try{ history.replaceState({},'','#/admin'+(t==='dashboard'?'':'/'+t)); }catch(e){}
  admSideOpen=false;
  render();
  window.scrollTo(0,0);
}
function adminExit(){
  admSideOpen=false;
  try{ history.replaceState({},'','/'); }catch(e){}
  page='home';
  render();
  toast('Keluar dari panel admin.');
}
function admToggleSide(){ admSideOpen=!admSideOpen; render(); }
function admCloseSide(){ if(admSideOpen){ admSideOpen=false; render(); } }
function render(){
  const admRoot=document.getElementById('adminroot');
  /* Halaman awal WAJIB login/daftar: pengunjung tanpa sesi selalu melihat
     auth gate, bukan dashboard. */
  if(state.guest){
    if(page!=='home'){ page='home'; try{ history.replaceState({},'',location.protocol==='file:'?location.pathname:'/'); }catch(e){} }
    layout();
    showAuthGate('L');
    return;
  }
  if(page==='admin'){
    if(!state.admin){
      toast('Halaman ini khusus admin');
      adminTab='dashboard';
      admSideOpen=false;
      try{ history.replaceState({},'','/'); }catch(e){}
      page='home';
    } else {
      if(admRoot){ admRoot.innerHTML=adminShellHTML(); admRoot.hidden=false; }
      document.body.classList.add('is-admin');
      document.body.classList.remove('is-mhome','is-chat','chat-thread','canback');
      stopAds(); stopMhome();
      return;
    }
  }
  if(admRoot){ admRoot.hidden=true; admRoot.innerHTML=''; }
  document.body.classList.remove('is-admin');
  if(page==='plus-sukses') yoplusClaim();
  if(page==='wallet'){
    const ok=providerAccount();
    page='profile'; profileTab=ok?'saldo':'profil';
    if(!ok) toast('Fitur ini untuk penyedia jasa terverifikasi');
  }
  if(profileTab==='saldo'&&!providerAccount()) profileTab='profil';
  layout();
  let s=services.find(x=>x.id===page);
  let o=page==='home'?home():
        page==='plus-sukses'?yoplusSuksesPage():
        page==='market'?market():
        page==='pilot'?pilotPage():
        page==='plus'?plus():
        page==='verify'?verify():
        page==='orders'?orders():
        page==='workspace'?(canWorkspace()?workspace():gate(workspace(),'workspace')):
        page==='match'?matchPage():
        page==='classroom'?classRoom():
        page==='teamroom'?teamRoom():
        page==='hub'?(canHub()?hubPage():gate(hubPage(),'hub')):
        page==='chat'?chatPage():
        page==='portfolio'?(canPortfolio()?portfolioPage():gate(portfolioPage(),'portfolio')):
        page==='profile'?profile():
        s?servicePage(s):home();
  document.getElementById('content').innerHTML=o;
  document.body.classList.toggle('is-mhome',page==='home');
  document.body.classList.toggle('canback',page!=='home'&&navStack.some(p=>p&&p!=='plus'));
  if(page!=='chat') chatPaneOpen=false;
  document.body.classList.toggle('is-chat',page==='chat');
  document.body.classList.toggle('chat-thread',page==='chat'&&chatPaneOpen);
  if(page==='chat'){
    const body=document.querySelector('.chatbody');
    if(body) body.scrollTop=body.scrollHeight;
  }
  if(page==='classroom'||page==='teamroom'){
    const rs=document.getElementById('roomChatScroll');
    if(rs) rs.scrollTop=rs.scrollHeight;
  }
  if(page==='home'){ initAds(); initMhome(); } else { stopAds(); stopMhome(); }
}

function modalFocus(){ setTimeout(()=>{ const el=document.querySelector('#modalroot [data-autofocus]'); if(el){ try{ el.focus({preventScroll:true}); }catch(e){} } },40); }
function modal(t,b,cls){document.getElementById('modalroot').innerHTML=`<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal${cls?' '+cls:''}" role="dialog" aria-modal="true"><div class="row between"><h2 style="font-size:18px;margin:0">${t}</h2><button class="close" onclick="closeModal()" aria-label="Tutup">×</button></div><div style="margin-top:16px">${b}</div></div></div>`}
function closeModal(){ fmCleanup(); document.getElementById('modalroot').innerHTML=''; if(fmLastFocus&&document.contains(fmLastFocus)){ try{ fmLastFocus.focus({preventScroll:true}); }catch(e){} } fmLastFocus=null; }
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&document.getElementById('modalroot').innerHTML) closeModal(); });

