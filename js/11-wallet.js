/* ---------- Rekening pencairan + dompet penyedia (SIMULASI) ---------- */
function payoutModal(){
  const p=payoutAcct()||{type:'Bank',bank:'',number:'',holder:''};
  const banks=['BCA','BRI','BNI','Mandiri','BSI','CIMB Niaga','Permata','Danamon'];
  const wallets=['OVO','DANA','ShopeePay','GoPay','LinkAja'];
  modal('Rekening pencairan',`
    <p class="small muted" style="margin:0 0 14px">Isi rekening untuk menerima hasil sesi. Data ini hanya simulasi di perangkat.</p>
    <form onsubmit="savePayout(event)">
      <div class="field"><label for="po-type">Jenis</label>
        <select id="po-type" name="type" onchange="payoutTypeSync(this.value)">
          <option value="Bank"${p.type==='Bank'?' selected':''}>Bank</option>
          <option value="E-wallet"${p.type==='E-wallet'?' selected':''}>E-wallet</option>
        </select></div>
      <div class="field"><label for="po-bank">Nama bank / e-wallet</label>
        <input id="po-bank" name="bank" value="${esc(p.bank||'')}" list="${p.type==='E-wallet'?'po-walletlist':'po-banklist'}" placeholder="${p.type==='E-wallet'?'OVO / DANA / GoPay':'BCA / Mandiri'}" autocomplete="off" required>
        <datalist id="po-banklist">${banks.map(b=>`<option value="${esc(b)}"></option>`).join('')}</datalist>
        <datalist id="po-walletlist">${wallets.map(b=>`<option value="${esc(b)}"></option>`).join('')}</datalist></div>
      <div class="field"><label for="po-number" id="po-number-label">${p.type==='E-wallet'?'Nomor e-wallet / HP':'Nomor rekening'}</label>
        <input id="po-number" name="number" value="${esc(p.number||'')}" inputmode="numeric" autocomplete="off" placeholder="1234567890" required></div>
      <div class="field"><label for="po-holder">Nama pemilik</label>
        <input id="po-holder" name="holder" value="${esc(p.holder||'')}" placeholder="Sesuai buku tabungan" required></div>
      <p class="small muted" style="margin:0 0 14px">Data rekening hanya tersimpan di perangkat pada prototipe ini.</p>
      <div class="row" style="gap:10px;flex-wrap:wrap">
        <button class="btn" type="submit">Simpan rekening</button>
        <button class="btn ghost" type="button" onclick="closeModal()">Batal</button>
      </div>
    </form>
  `);
}
function payoutTypeSync(v){
  const i=document.getElementById('po-bank'), lb=document.getElementById('po-number-label');
  const ew=v==='E-wallet';
  if(i){ i.setAttribute('list',ew?'po-walletlist':'po-banklist'); i.placeholder=ew?'OVO / DANA / GoPay':'BCA / Mandiri'; }
  if(lb) lb.textContent=ew?'Nomor e-wallet / HP':'Nomor rekening';
}
function savePayout(e){
  e.preventDefault();
  const fd=Object.fromEntries(new FormData(e.target));
  const number=String(fd.number||'').replace(/[^\d]/g,'');
  const bank=String(fd.bank||'').trim(), holder=String(fd.holder||'').trim();
  const ew=fd.type==='E-wallet';
  const known=ew?['OVO','DANA','ShopeePay','GoPay','LinkAja']:['BCA','BRI','BNI','Mandiri','BSI','CIMB Niaga','Permata','Danamon'];
  if(!bank||!holder||number.length<6||number.length>20){ toast('Lengkapi rekening dengan benar.'); return; }
  if(!known.some(k=>k.toLowerCase()===bank.toLowerCase())){ toast(ew?'Pilih e-wallet: OVO, DANA, ShopeePay, GoPay, LinkAja.':'Pilih bank dari daftar.'); return; }
  escWrite(PAYOUT_KEY,{type:ew?'E-wallet':'Bank',bank,number,holder,at:Date.now()});
  closeModal(); render(); toast('Rekening pencairan disimpan (simulasi).');
}
function walletTotals(){
  const rows=escOrders().filter(o=>o.kind==='session');
  const wds=wdRead();
  const pending=wds.filter(w=>w.status==='Diproses').reduce((s,w)=>s+w.amount,0);
  const paid=wds.filter(w=>w.status==='Berhasil').reduce((s,w)=>s+w.amount,0);
  const hold=rows.filter(o=>o.stage==='diamankan'||o.stage==='sengketa').reduce((s,o)=>s+o.net,0);
  const settled=rows.filter(o=>o.stage==='selesai'||o.stage==='dicairkan').reduce((s,o)=>s+o.net,0);
  return {hold,avail:Math.max(0,settled-paid-pending),paid,pending,rows,wds};
}
/* Tandai pesanan yang sudah terbayar lewat pencairan (urutan terlama dulu). */
function escMarkPayouts(){
  const rows=escOrders(), left0=walletTotals().paid; let left=left0, ch=false;
  rows.filter(o=>o.kind==='session'&&(o.stage==='selesai'||o.stage==='dicairkan')).sort((a,b)=>(a.doneAt||0)-(b.doneAt||0)).forEach(o=>{
    if(o.stage==='dicairkan') return;
    if(left<o.net){ if(!o.pendingPayout){ o.pendingPayout=true; ch=true; } return; }
    left-=o.net;
    o.stage='dicairkan'; o.paidOutAt=Date.now(); o.pendingPayout=false; ch=true;
  });
  if(ch) escSave(rows);
}
function withdrawStart(){
  const p=payoutAcct();
  if(!p){ toast('Lengkapi rekening pencairan dulu.'); payoutModal(); return; }
  const w=walletTotals();
  if(w.avail<=0){ toast('Belum ada saldo yang bisa ditarik.'); return; }
  modal('Tarik saldo',`
    <p class="small muted" style="margin:0 0 12px">Tujuan: ${esc(p.type)} ${esc(p.bank)} ${esc(maskAcct(p.number))} - ${esc(p.holder)}</p>
    <form onsubmit="submitWithdraw(event)">
      <div class="field"><label for="wd-amount">Jumlah (maks ${rupiah(w.avail)})</label>
        <input id="wd-amount" name="amount" inputmode="numeric" value="${w.avail}" required></div>
      <p class="small muted" style="margin:0 0 14px">Simulasi: status berubah otomatis dalam beberapa detik.</p>
      <div class="row" style="gap:10px;flex-wrap:wrap">
        <button class="btn" type="submit">Tarik saldo</button>
        <button class="btn ghost" type="button" onclick="closeModal()">Batal</button>
      </div>
    </form>
  `);
}
function submitWithdraw(e){
  e.preventDefault();
  const amt=Math.round(Number(new FormData(e.target).get('amount'))||0);
  const p=payoutAcct(); if(!p){ closeModal(); payoutModal(); return; }
  const w=walletTotals();
  if(amt<1||amt>w.avail){ toast('Jumlah harus antara Rp1 dan '+rupiah(w.avail)+'.'); return; }
  const rec={id:'WD-'+Date.now().toString(36).toUpperCase(),amount:amt,status:'Diproses',at:Date.now(),acct:maskAcct(p.number),bank:p.bank,type:p.type};
  const list=wdRead(); list.unshift(rec); wdSave(list);
  closeModal(); render(); toast('Penarikan '+rupiah(amt)+' dibuat (simulasi).');
  /* Simulasi webhook payout. Di produksi status Berhasil datang dari server. */
  setTimeout(()=>{
    const w2=walletTotals();
    if(amt>w2.avail){ toast('Penarikan dibatalkan: saldo tidak mencukupi (transaksi lain lebih dulu).'); return; }
    const l=wdRead(), r=l.find(x=>x.id===rec.id);
    if(!r||r.status!=='Diproses') return;
    r.status='Berhasil'; r.doneAt=Date.now(); wdSave(l); escMarkPayouts();
    if(page==='wallet'||page==='orders'||page==='profile') render();
    toast('Penarikan simulasi berhasil.');
  },3200);
}
function wallet(){
  orderSync();
  const w=walletTotals(), p=payoutAcct();
  const money=v=>walletShow?rupiah(v):'Rp ••••••';
  /* Catatan produksi: status dana dan pencairan nyata hanya berubah dari server/webhook payment gateway. */
  const acts=[];
  w.wds.forEach(x=>acts.push({k:'wd',at:x.at||0,title:'Penarikan saldo',meta:[x.bank,x.acct,escWhen(x.at)].filter(Boolean).join(' · '),amount:x.amount,badge:x.status,pill:x.status==='Berhasil'?'teal':'gold'}));
  w.rows.forEach(o=>acts.push({k:'ses',at:o.doneAt||o.paidAt||o.createdAt||0,title:o.title||'Sesi',meta:[o.date,o.time].filter(Boolean).join(' · '),amount:o.net,badge:ESC_LABEL[o.stage]||o.stage,pill:ESC_PILL[o.stage]||'gray'}));
  acts.sort((a,b)=>b.at-a.at);
  const list=walletAct==='tarik'?acts.filter(a=>a.k==='wd'):walletAct==='sesi'?acts.filter(a=>a.k==='ses'):acts;
  const rows=list.length
    ? `<div class="card wal-list">${list.map(a=>`<div class="wal-row">
        <div class="wal-rowmain"><b>${esc(a.title)}</b><span>${esc(a.meta)}</span></div>
        <div class="wal-rowend"><b>${money(a.amount)}</b><span class="pill ${a.pill}">${esc(a.badge)}</span></div>
      </div>`).join('')}</div>`
    : `<p class="wal-empty">Belum ada aktivitas</p>`;
  const tab=(k,l)=>`<button type="button" role="tab" aria-selected="${walletAct===k}" class="wal-tab${walletAct===k?' on':''}" onclick="setWalletAct('${k}')">${l}</button>`;
  const acct=p
    ? `<div class="wal-acct-main">
         <b>${esc(p.type)} ${esc(p.bank)}</b>
         <span>${esc(maskAcct(p.number))} <span class="pill teal wal-badge">Terverifikasi</span></span>
       </div>
       <div class="wal-acct-act">
         <button class="btn" type="button" onclick="withdrawStart()">Tarik saldo</button>
         <button class="btn ghost" type="button" onclick="payoutModal()">Ubah</button>
       </div>`
    : `<div class="wal-acct-main">
         <b>Rekening belum diisi</b>
       </div>
       <div class="wal-acct-act">
         <button class="btn" type="button" onclick="payoutModal()">Atur rekening</button>
         <div class="wal-dis">
           <button class="btn ghost" type="button" disabled aria-disabled="true">Tarik saldo</button>
           <small>Isi rekening dulu</small>
         </div>
       </div>`;
  return `
    <div class="wal">
      <div class="wal-group">
        <section class="card wal-balance" aria-label="Ringkasan saldo">
          <div class="wal-hero">
            <span class="wal-kicker">Bisa ditarik</span>
            <div class="wal-hero-row">
              <b class="wal-amount">${money(w.avail)}</b>
              <button class="esc-eye" type="button" onclick="toggleWallet()" aria-pressed="${walletShow}" aria-label="${walletShow?'Sembunyikan saldo':'Tampilkan saldo'}" title="${walletShow?'Sembunyikan saldo':'Tampilkan saldo'}">${walletShow?eyeOffIco:eyeIco}</button>
            </div>
          </div>
          <div class="wal-mini">
            <div><span>Tertahan</span><b>${money(w.hold)}</b></div>
            <div><span>Sudah dicairkan</span><b>${money(w.paid)}</b></div>
          </div>
        </section>
        <p class="wal-note">Hasil sesi YoSecure setelah biaya layanan 2%.</p>
      </div>
      <section class="card wal-acct" aria-label="Rekening pencairan">${acct}</section>
      <section class="wal-act">
        <div class="wal-acthead">
          <h3>Aktivitas</h3>
          <div class="wal-tabs" role="tablist" aria-label="Filter aktivitas">${tab('semua','Semua')}${tab('tarik','Penarikan')}${tab('sesi','Sesi')}</div>
        </div>
        ${rows}
      </section>
    </div>`;
}

function verify(){
  const d=vfData();
  const done=d.statuses.filter(s=>s==='done').length;
  const bankOpen=done===VF_STAGES.length;
  const acct=payoutAcct();
  const rev=d.statuses.findIndex(s=>s==='rev');
  const demoOpts=Object.keys(VF_DEMOS).map(k=>`<option value="${k}"${d.demo===k?' selected':''}>${esc(VF_DEMOS[k].label)}</option>`).join('');
  return `<div class="vf-head">
    <div class="vf-headtext">
      <div class="vf-eyebrow">Trust & safety</div>
      <h2 class="vf-title">YoVerify</h2>
      <p class="vf-sub">Verifikasi kelayakan penyedia jasa. Gratis, tanpa biaya.</p>
    </div>
    <div class="vf-demobox">
      <label for="vfDemo">Akun demo</label>
      <select id="vfDemo" class="vf-demo" onchange="vfSetDemo(this.value)">${demoOpts}</select>
      <span class="vf-sim">Simulasi</span>
    </div>
  </div>
  <div class="vf-progwrap">
    <div class="vf-bar" role="img" aria-label="${done} dari ${VF_STAGES.length} tahap selesai"><i style="width:${Math.round(done/VF_STAGES.length*100)}%"></i></div>
    <div class="vf-progrow"><span><b>${done}/${VF_STAGES.length} tahap</b></span><span>Estimasi review 1-2 hari kerja</span></div>
  </div>
  <div class="vf-grid">
    <div class="card vf-card">
      <div class="vf-cardhead"><h3>Tahapan verifikasi</h3><span class="vf-soft">${done===VF_STAGES.length?'Terverifikasi':'Belum lengkap'}</span></div>
      ${VF_STAGES.map((_,i)=>vfStageRow(i)).join('')}
      <div class="vf-stage${bankOpen?'':' locked'}">
        <div class="vf-num">${bankOpen?icon('check'):icon('lock')}</div>
        <div class="vf-body">
          <div class="vf-name">Rekening pencairan<span class="vf-status ${bankOpen?'done':'todo'}">${bankOpen?(acct?'Aktif':'Belum diatur'):'Terkunci'}</span></div>
          <div class="vf-desc">${bankOpen?'Hasil sesi dicairkan ke rekening ini.':'Terbuka setelah tahap 1-5 selesai.'}</div>
          ${bankOpen?`<div class="vf-action"><button class="vf-cta soft" type="button" onclick="openWalletTab()">Lihat saldo</button></div>`:''}
        </div>
      </div>
    </div>
    <div class="vf-side">
      ${rev>=0?`<div class="vf-note" style="margin-top:0"><b>Catatan reviewer · ${esc(VF_STAGES[rev].name)}</b><br>${esc(VF_REV_NOTE)}</div>`:''}
      <div class="card">
        <h3 style="margin:0;font-size:15px">Kenapa verifikasi?</h3>
        <div class="vf-points">
          <div class="vf-point">${icon('shield')}<span><b>Dipercaya murid</b>Tanda penyedia terverifikasi di profil dan layanan.</span></div>
          <div class="vf-point">${icon('star')}<span><b>Prioritas tampil</b>Muncul lebih menonjol di pencarian YoStudy, YoSkill, dan YoCompetition.</span></div>
          <div class="vf-point">${icon('wallet')}<span><b>Bisa menerima bayaran</b>Terima sesi berbayar lewat YoSecure dan cairkan ke rekening.</span></div>
        </div>
      </div>
      <div class="card">
        <h3 style="margin:0 0 4px;font-size:15px">Pertanyaan umum</h3>
        <div class="vf-faqs">
          <details class="vf-faq"><summary>Berapa lama proses verifikasi?</summary><p>Estimasi 1-2 hari kerja setelah semua dokumen dikirim. Pada prototipe ini, tahap otomatis selesai setelah 3 detik.</p></details>
          <details class="vf-faq"><summary>Apakah verifikasi berbayar?</summary><p>Tidak. Verifikasi gratis. Biaya hanya berlaku pada langganan YoPlus bila kamu membutuhkannya.</p></details>
          <details class="vf-faq"><summary>Apa yang terjadi jika perlu revisi?</summary><p>Kamu akan melihat catatan reviewer pada tahap terkait. Perbaiki dokumen lalu kirim ulang untuk ditinjau.</p></details>
        </div>
      </div>
    </div>
  </div>
  <div class="vf-foot">
    ${done===VF_STAGES.length
      ? `${btn('Lihat portofolio',"nav('portfolio')",'')}${btn('Tawarkan jasa',"offer('study')",'soft')}`
      : `<button class="vf-cta" type="button" onclick="vfContinue()">Lanjutkan verifikasi</button>`}
  </div>`;
}

const demoAgenda=[
  {t:'Sesi Kalkulus Dasar',who:'Nadia P.',when:'Hari ini · 16.00',note:'Turunan & integral',tag:'YoStudy'},
  {t:'Review proposal PKM',who:'Tim PKM Pertanian',when:'Besok · 19.30',note:'Bab metodologi',tag:'Kompetisi'},
  {t:'Kelas kolektif Excel',who:'Ardi K.',when:'Rabu · 13.00',note:'Pivot table',tag:'YoMatch'},
  {t:'Deadline abstrak LKTI',who:'Lomba Nasional',when:'12 hari lagi',note:'Maks 300 kata',tag:'Deadline'}
];
const WS_MONTH=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const WS_DAY=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const WS_TAG_CAT={YoStudy:'belajar',Kompetisi:'lomba',YoMatch:'belajar',Deadline:'deadline'};
const WS_CAT_LABEL={belajar:'Belajar',ujian:'Ujian',deadline:'Deadline',lomba:'Lomba',catatan:'Catatan'};
function wsAgendaDate(when){
  const base=new Date(); base.setHours(0,0,0,0);
  const w=String(when||'');
  if(/^Hari ini/i.test(w)) return base;
  if(/^Besok/i.test(w)){ const d=new Date(base); d.setDate(d.getDate()+1); return d; }
  const n=w.match(/^(\d+)\s+hari lagi/i);
  if(n){ const d=new Date(base); d.setDate(d.getDate()+Number(n[1])); return d; }
  const idx=WS_DAY.findIndex(nm=>w.startsWith(nm));
  if(idx>=0){ const d=new Date(base); let diff=(idx-d.getDay()+7)%7; if(!diff) diff=7; d.setDate(d.getDate()+diff); return d; }
  return base;
}
function wsAgendaCat(a){ return WS_TAG_CAT[a.tag]||'belajar'; }
const WS_MONTH_LONG=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const WS_WEEK=['Sen','Sel','Rab','Kam','Jum','Sab','Min'];
const WS_CATS=['belajar','ujian','deadline','lomba','catatan'];
const WS_STORE='yoWorkspaceMarkersV1';
function wsIso(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function wsParse(iso){ const p=String(iso).split('-').map(Number); return new Date(p[0]||1970,(p[1]||1)-1,p[2]||1); }
function wsTodayDate(){ const d=new Date(); d.setHours(0,0,0,0); return d; }
let wsState=(()=>{ const t=wsTodayDate(); return {y:t.getFullYear(),m:t.getMonth(),sel:wsIso(t),cat:'belajar',title:'',range:'week'}; })();
let wsUserMarkers=(()=>{ try{ const v=JSON.parse(localStorage.getItem(WS_STORE)); return Array.isArray(v)?v.filter(m=>m&&typeof m.id==='string'&&typeof m.title==='string'&&WS_CATS.indexOf(m.cat)>=0&&/^\d{4}-\d{2}-\d{2}$/.test(String(m.iso))):[]; }catch(e){ return []; } })();
function wsSaveMarkers(){ try{ localStorage.setItem(WS_STORE,JSON.stringify(wsUserMarkers)); }catch(e){ toast('Penanda tidak tersimpan di perangkat ini.'); } }
function wsSystemMarkers(){ return demoAgenda.map((a,i)=>({id:'sys'+i,iso:wsIso(wsAgendaDate(a.when)),title:a.t,cat:wsAgendaCat(a),system:true})); }
function wsAllMarkers(){ return wsSystemMarkers().concat(wsUserMarkers.map(m=>({id:m.id,iso:m.iso,title:m.title,cat:m.cat,system:false}))); }
function wsMarkersOn(iso){ return wsAllMarkers().filter(m=>m.iso===iso); }
function wsUpcoming(){ const t=wsIso(wsTodayDate()); return wsAllMarkers().filter(m=>m.iso>=t).sort((a,b)=>a.iso<b.iso?-1:a.iso>b.iso?1:0); }
function wsSelect(iso){ const d=wsParse(iso); wsState.y=d.getFullYear(); wsState.m=d.getMonth(); wsState.sel=iso; wsState.title=''; render(); }
function wsMonth(delta){ const d=new Date(wsState.y,wsState.m+delta,1); wsState.y=d.getFullYear(); wsState.m=d.getMonth(); render(); }
function wsGoToday(){ const t=wsTodayDate(); wsState.y=t.getFullYear(); wsState.m=t.getMonth(); wsState.sel=wsIso(t); wsState.title=''; render(); }
function wsPickCat(c){ if(WS_CATS.indexOf(c)<0) return; wsState.cat=c; render(); }
function wsTitleInput(v){ wsState.title=String(v==null?'':v); }
function wsAddMarker(){
  const t=String(wsState.title||'').trim();
  if(!t) return;
  wsUserMarkers.push({id:'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),iso:wsState.sel,title:t.slice(0,40),cat:wsState.cat||'belajar'});
  wsState.title=''; wsSaveMarkers(); render(); toast('Penanda ditambahkan.');
}
function wsDelMarker(id){ wsUserMarkers=wsUserMarkers.filter(m=>m.id!==id); wsSaveMarkers(); render(); }
function wsCalCells(){
  const first=new Date(wsState.y,wsState.m,1);
  const offset=(first.getDay()+6)%7;
  const start=new Date(wsState.y,wsState.m,1-offset);
  const todayIso=wsIso(wsTodayDate());
  const out=[];
  for(let i=0;i<42;i++){
    const d=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i), iso=wsIso(d);
    const cats=[];
    wsMarkersOn(iso).forEach(m=>{ if(cats.indexOf(m.cat)<0) cats.push(m.cat); });
    out.push({d,iso,out:d.getMonth()!==wsState.m,today:iso===todayIso,sel:iso===wsState.sel,cats:cats.slice(0,3)});
  }
  return out;
}
function wsCalendarHTML(){
  const cells=wsCalCells();
  return `<section class="ws-card ws-cal">
    <div class="ws-calhead">
      <div><h3 class="ws-caltitle">${WS_MONTH_LONG[wsState.m]} ${wsState.y}</h3><p class="ws-calsub">Kalender akademik · ketuk tanggal untuk menandai</p></div>
      <div class="ws-calnav">
        <button class="ws-calbtn ws-todaybtn" type="button" onclick="wsGoToday()">Hari ini</button>
        <button class="ws-calbtn" type="button" onclick="wsMonth(-1)" aria-label="Bulan sebelumnya">‹</button>
        <button class="ws-calbtn" type="button" onclick="wsMonth(1)" aria-label="Bulan berikutnya">›</button>
      </div>
    </div>
    <div class="ws-calweek">${WS_WEEK.map(d=>`<span>${d}</span>`).join('')}</div>
    <div class="ws-calgrid">${cells.map(c=>`<button class="ws-calday${c.out?' out':''}${c.today?' today':''}${c.sel?' sel':''}" type="button" onclick="wsSelect('${c.iso}')" aria-label="${c.d.getDate()} ${WS_MONTH_LONG[c.d.getMonth()]} ${c.d.getFullYear()}"${c.sel?' aria-current="date"':''}><span>${c.d.getDate()}</span><span class="ws-calldots">${c.cats.map(k=>`<i style="background:var(--ws-${k})"></i>`).join('')}</span></button>`).join('')}</div>
    <div class="ws-callegend">${WS_CATS.map(k=>`<span><i class="ws-catdot" style="background:var(--ws-${k})"></i>${WS_CAT_LABEL[k]}</span>`).join('')}</div>
  </section>`;
}
function wsPanelHTML(){
  const d=wsParse(wsState.sel), isToday=wsState.sel===wsIso(wsTodayDate()), marks=wsMarkersOn(wsState.sel);
  const full=`${d.getDate()} ${WS_MONTH_LONG[d.getMonth()]} ${d.getFullYear()}`;
  return `<section class="ws-card ws-panel">
    <div class="ws-panelhead"><h3>${isToday?'Hari ini':full}</h3><p>${isToday?full:marks.length+' penanda'}</p></div>
    <div class="ws-marks">${marks.length?marks.map(m=>`<div class="ws-mark">
      <span class="ws-markbar" style="background:var(--ws-${m.cat})"></span>
      <div class="ws-markmain"><b>${esc(m.title)}</b><small>${WS_CAT_LABEL[m.cat]}</small></div>
      ${m.system?'':`<button class="ws-markdel" type="button" onclick="wsDelMarker('${m.id}')" aria-label="Hapus penanda ${esc(m.title)}">×</button>`}
    </div>`).join(''):`<p class="ws-empty">Belum ada penanda di tanggal ini.</p>`}</div>
    <div class="ws-panelform">
      <div class="ws-cats">${WS_CATS.map(k=>`<button class="ws-chip${wsState.cat===k?' on':''}" type="button" onclick="wsPickCat('${k}')" aria-pressed="${wsState.cat===k}"><i class="ws-catdot" style="background:var(--ws-${k})"></i>${WS_CAT_LABEL[k]}</button>`).join('')}</div>
      <div class="ws-formrow">
        <input class="ws-input" id="wsMarkerTitle" type="text" maxlength="40" placeholder="Judul penanda…" value="${esc(wsState.title)}" oninput="wsTitleInput(this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();wsAddMarker()}">
        <button class="ws-primary ws-sm" type="button" onclick="wsAddMarker()">Tandai</button>
      </div>
    </div>
  </section>`;
}
/* Grafik: TODO: ganti dengan data asli */
const wsActivity={
  week:[1,2,1,3,2,2,1],
  month:[9,12,7,11],
  half:[18,22,16,25,20,24]
};
const wsPortion=[
  {k:'belajar',label:'Akademik',v:6},
  {k:'lomba',label:'Kompetisi',v:4},
  {k:'catatan',label:'Keterampilan',v:2}
];
function wsWeekTotal(){ return wsActivity.week.reduce((a,b)=>a+b,0); }
function wsSetRange(r){ if(!wsActivity[r]) return; wsState.range=r; render(); }
function wsRangeInfo(){
  const range=wsState.range||'week';
  if(range==='month'){
    return {values:wsActivity.month,labels:['M1','M2','M3','M4'],current:wsActivity.month.length-1,caption:'4 minggu terakhir'};
  }
  if(range==='half'){
    const base=wsTodayDate(), labels=[];
    for(let i=0;i<6;i++){ const d=new Date(base.getFullYear(),base.getMonth()-5+i,1); labels.push(WS_MONTH[d.getMonth()]); }
    return {values:wsActivity.half,labels,current:5,caption:'6 bulan terakhir'};
  }
  const labels=WS_WEEK.slice(0,7);
  return {values:wsActivity.week,labels,current:(new Date().getDay()+6)%7,caption:'minggu ini'};
}
function wsBarPath(x,y,w,h,r){
  h=Math.max(1,h); r=Math.min(r,w/2,h);
  return `M${x.toFixed(1)},${(y+h).toFixed(1)} L${x.toFixed(1)},${(y+r).toFixed(1)} Q${x.toFixed(1)},${y.toFixed(1)} ${(x+r).toFixed(1)},${y.toFixed(1)} L${(x+w-r).toFixed(1)},${y.toFixed(1)} Q${(x+w).toFixed(1)},${y.toFixed(1)} ${(x+w).toFixed(1)},${(y+r).toFixed(1)} L${(x+w).toFixed(1)},${(y+h).toFixed(1)} Z`;
}
function wsBarChart(info){
  const W=560,H=220,padL=34,padR=8,padT=12,padB=26;
  const plotW=W-padL-padR,plotH=H-padT-padB;
  const values=info.values,max=Math.max(4,Math.ceil(Math.max.apply(null,values)/4)*4);
  const n=values.length,slot=plotW/n,barW=Math.min(46,slot*.52);
  let grid='';
  for(let i=1;i<=4;i++){
    const gy=padT+plotH-(plotH*i/4),gv=Math.round(max*i/4);
    grid+=`<line class="ws-cgrid" x1="${padL}" x2="${W-padR}" y1="${gy.toFixed(1)}" y2="${gy.toFixed(1)}"/><text class="ws-caxis" x="${padL-8}" y="${(gy+4).toFixed(1)}" text-anchor="end">${gv}</text>`;
  }
  const bars=values.map((v,i)=>{
    const bh=Math.max(2,(v/max)*plotH),x=padL+slot*i+(slot-barW)/2,y=padT+plotH-bh;
    return `<g class="ws-cbar"><title>${info.labels[i]}: ${v} jam</title><path class="ws-cfill${i===info.current?' now':''}" d="${wsBarPath(x,y,barW,bh,6)}"/><text class="ws-caxis" x="${(x+barW/2).toFixed(1)}" y="${H-8}" text-anchor="middle">${info.labels[i]}</text></g>`;
  }).join('');
  return `<svg class="ws-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Aktivitas belajar ${info.caption}">${grid}${bars}<line class="ws-cbase" x1="${padL}" x2="${W-padR}" y1="${padT+plotH}" y2="${padT+plotH}"/></svg>`;
}
function wsDonutHTML(){
  const total=wsPortion.reduce((a,b)=>a+b.v,0),r=44,C=2*Math.PI*r,thick=16,gap=3;
  let offset=0;
  const segs=wsPortion.map(p=>{
    const len=C*p.v/total;
    const seg=`<circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--ws-${p.k})" stroke-width="${thick}" stroke-dasharray="${Math.max(0,len-gap).toFixed(2)} ${(C-Math.max(0,len-gap)).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}"/>`;
    offset+=len; return seg;
  }).join('');
  const legend=wsPortion.map(p=>`<div class="ws-plegend"><span class="ws-catdot" style="background:var(--ws-${p.k})"></span><span class="ws-pname">${p.label}</span><b class="ws-pval">${Math.round(p.v/total*100)}%</b></div>`).join('');
  return `<div class="ws-donut"><div class="ws-donutwrap"><svg viewBox="0 0 120 120" role="img" aria-label="Porsi aktivitas"><g transform="rotate(-90 60 60)">${segs}</g></svg><div class="ws-donutcenter"><b>${total} j</b><span>total</span></div></div><div class="ws-plegendbox">${legend}</div></div>`;
}
function wsChartsHTML(){
  const info=wsRangeInfo(), total=info.values.reduce((a,b)=>a+b,0);
  const opts=[['week','Minggu ini'],['month','4 minggu'],['half','6 bulan']];
  return `<div class="ws-charts">
    <section class="ws-card ws-chartcard">
      <div class="ws-charthead">
        <div><h3>Aktivitas belajar</h3><p class="ws-chartsub">Total ${total} jam · ${info.caption}</p></div>
        <div class="ws-seg">${opts.map(o=>`<button class="ws-segbtn${(wsState.range||'week')===o[0]?' on':''}" type="button" onclick="wsSetRange('${o[0]}')" aria-pressed="${(wsState.range||'week')===o[0]}">${o[1]}</button>`).join('')}</div>
      </div>
      ${wsBarChart(info)}
    </section>
    <section class="ws-card ws-chartcard">
      <div class="ws-charthead"><div><h3>Porsi aktivitas</h3><p class="ws-chartsub">Sebaran jam belajar per kategori</p></div></div>
      ${wsDonutHTML()}
    </section>
  </div>`;
}
const demoTargets=[
  {t:'Sesi belajar bulan ini',now:8,cap:12,unit:'sesi'},
  {t:'Progres portofolio',now:2,cap:4,unit:'karya'},
  {t:'Persiapan lomba',now:60,cap:100,unit:'%'}
];
const demoRecom=[
  {ic:'search',bg:'#e7efff',color:'#2661d5',t:'Kelas kolektif Kalkulus',d:'3 kelas aktif dengan biaya mulai Rp25.000 per orang.',cta:'Lihat YoMatch',act:"nav('match')"},
  {ic:'trophy',bg:'#dff5f0',color:'#087e83',t:'Tim PKM butuh analis data',d:'Sisa 9 hari sebelum penutupan pendaftaran.',cta:'Lihat Competition Hub',act:"nav('hub')"}
];
function workspace(){
  const total=demoTargets[0].now;
  const upcoming=wsUpcoming();
  return `
    <div class="ws-page">
      <div class="ws-toolbar">
        <div class="ws-stats">
          <span class="ws-stat"><b>${total}</b> sesi bulan ini</span>
          <span class="ws-stat"><b>${upcoming.length}</b> agenda mendatang</span>
          <span class="ws-stat"><b>3</b> kelas diikuti</span>
          <span class="ws-stat"><b>${wsWeekTotal()} j</b> jam belajar</span>
        </div>
        <button class="ws-primary" type="button" onclick="toast('Pengaturan target dibuka — simulasi.')">Atur target</button>
      </div>
      ${!canWorkspace()?`<div class="notice">YoWorkspace khusus Pilot UNRI dan YoPlus. ${btn('Lihat YoPlus',"nav('plus')",'ghost')}</div>`:''}
      <div class="ws-calwrap">${wsCalendarHTML()}${wsPanelHTML()}</div>
      <section class="ws-section">
        <div class="ws-sechead"><h2>Agenda terdekat</h2><p>Sesi, kelas, dan tenggat yang perlu disiapkan.</p></div>
        <div class="ws-agenda">${upcoming.length?upcoming.map(m=>{
          const d=wsParse(m.iso);
          return `<button class="ws-agcard" type="button" onclick="wsSelect('${m.iso}')" aria-label="Buka agenda ${esc(m.title)} tanggal ${d.getDate()} ${WS_MONTH_LONG[d.getMonth()]} ${d.getFullYear()}">
            <span class="ws-agdate"><b>${d.getDate()}</b><small>${WS_MONTH[d.getMonth()]}</small></span>
            <span class="ws-agmain"><span class="ws-agtitle">${esc(m.title)}</span><span class="ws-agcat">${WS_CAT_LABEL[m.cat]}</span></span>
            <span class="ws-agdot" style="background:var(--ws-${m.cat})" aria-hidden="true"></span>
          </button>`;
        }).join(''):`<p class="ws-empty">Belum ada agenda mendatang.</p>`}</div>
      </section>
      ${wsChartsHTML()}
      <section class="ws-section">
        <div class="ws-sechead"><h2>Target belajar</h2><p>Progres dihitung dari aktivitas simulasi.</p></div>
        <div class="ws-targets">${demoTargets.map(t=>{
          const pct=Math.min(100,Math.round(t.now/t.cap*100)), C=2*Math.PI*25;
          return `<div class="ws-target">
            <div class="ws-targettop">
              <div class="ws-ring" role="img" aria-label="Progres ${pct} persen">
                <svg viewBox="0 0 60 60" aria-hidden="true"><circle class="ws-ringtrack" cx="30" cy="30" r="25"/><circle class="ws-ringval" cx="30" cy="30" r="25" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C*(1-pct/100)).toFixed(2)}" transform="rotate(-90 30 30)"/></svg>
                <span>${pct}%</span>
              </div>
              <div class="ws-targetmain"><b>${t.t}</b><small>${t.now} / ${t.cap} ${t.unit}</small></div>
            </div>
            <div class="ws-targetfoot">
              <span class="ws-badge">${pct>=100?'Tercapai':'On track'}</span>
              <button class="ws-outline" type="button" onclick="toast('Progres target diperbarui — simulasi.')">Perbarui progres</button>
            </div>
          </div>`;
        }).join('')}</div>
      </section>
      <section class="ws-section">
        <div class="ws-sechead"><h2>Rekomendasi untukmu</h2><p>Dipilih dari minat dan riwayat aktivitas.</p></div>
        <div class="ws-recs">${demoRecom.map((r,i)=>`<div class="ws-rec">
          <div class="ws-rectop">
            <span class="ws-recico tone-${i%4}">${icon(r.ic)}</span>
            <div class="ws-recmain"><b>${r.t}</b><p>${r.d}</p></div>
          </div>
          <button class="ws-primary ws-sm" type="button" onclick="${r.act}">${r.cta}</button>
        </div>`).join('')}</div>
      </section>
    </div>
  `;
}

const PILOT_KEY='yoPilotV1';
const PILOT_DAYS=30;
const PILOT_MONTHS=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
function pilotInfo(now=Date.now()){
  let v=null;
  try{ v=JSON.parse(localStorage.getItem(PILOT_KEY)); }catch(e){ v=null; }
  v=v&&typeof v==='object'?v:{};
  const at=Number(v.at)||0;
  const endsAt=Number(v.endsAt)||(at?at+PILOT_DAYS*864e5:0);
  const active=!!v.joined&&endsAt>0&&now<endsAt;
  // Data lama tidak punya everJoined. Rekaman "keluar" lama jangan dianggap sudah memakai akses.
  const everJoined=v.everJoined===true||(!('everJoined' in v)&&!!v.joined);
  const used=everJoined;
  return {active,used,at,endsAt,expired:used&&!active};
}
function pilotIsActive(){ return pilotInfo().active; }
function canWorkspace(){ return isPremium()||pilotIsActive(); }
function canHub(){ return isPremium()||pilotIsActive(); }
function canSellGoods(){ return isPremium(); }
function canPortfolio(){ return isPremium(); }
function pilotFmt(ts){ const d=new Date(ts); return `${d.getDate()} ${PILOT_MONTHS[d.getMonth()]} ${d.getFullYear()}`; }
function pilotDaysLeft(now=Date.now()){ const i=pilotInfo(now); return i.active?Math.max(1,Math.ceil((i.endsAt-now)/864e5)):0; }
function pilotRangeLabel(now=Date.now()){
  const i=pilotInfo(now);
  if(i.at&&i.endsAt) return `${pilotFmt(i.at)} – ${pilotFmt(i.endsAt)}`;
  const end=now+PILOT_DAYS*864e5;
  return `${PILOT_MONTHS[new Date(now).getMonth()]} ${new Date(now).getFullYear()} – ${PILOT_MONTHS[new Date(end).getMonth()]} ${new Date(end).getFullYear()}`;
}
function setPilot(on){
  const now=Date.now();
  try{
    if(on){
      if(pilotInfo(now).used){ toast('Akses pilot sudah digunakan. Satu KTM untuk satu akses.'); return; }
      localStorage.setItem(PILOT_KEY,JSON.stringify({joined:true,everJoined:true,at:now,endsAt:now+PILOT_DAYS*864e5}));
    }else{
      const v=JSON.parse(localStorage.getItem(PILOT_KEY))||{};
      localStorage.setItem(PILOT_KEY,JSON.stringify({...v,everJoined:v.everJoined===true||!!v.joined,joined:false}));
    }
    render();
    toast(on?'Pilot UNRI aktif 1 bulan — simulasi.':'Kamu keluar. Akses pilot tidak dapat dipakai lagi.');
  }catch(e){ toast('Status pilot tidak tersimpan.'); }
}
function gatePanel(kind){
  const info=pilotInfo();
  const isPort=kind==='portfolio';
  const title=isPort?'YoPortfolio khusus YoPlus':(kind==='hub'?'Competition Hub khusus Pilot dan YoPlus':'Ruang saya khusus Pilot dan YoPlus');
  const desc=isPort
    ?'Portofolio bergambar dan YoInsight. Aktifkan YoPlus untuk membuka dan mengelola karya.'
    :(kind==='hub'
      ?'Ikuti lomba, temukan rekan tim, dan pantau deadline. Butuh akses Pilot UNRI atau langganan YoPlus.'
      :'Jadwal, target belajar, dan rekomendasi. Butuh akses Pilot UNRI atau langganan YoPlus.');
  const primary=isPort
    ? `<button class="gt-btn" type="button" onclick="upgrade()">Aktifkan YoPlus</button>`
    : (info.used
      ? `<button class="gt-btn" type="button" onclick="upgrade()">Aktifkan YoPlus</button>`
      : `<button class="gt-btn" type="button" onclick="setPilot(true)">Gabung Pilot UNRI — gratis 1 bulan</button>`);
  const note=isPort
    ? (info.active?'Pilot UNRI tidak mencakup YoPortfolio.':'Akses YoPortfolio mengikuti langganan YoPlus.')
    : (info.used
      ? 'Akses pilot sudah digunakan. Satu KTM untuk satu akses.'
      : 'Gratis untuk mahasiswa UNRI. Setelah 1 bulan kembali ke YoFree.');
  return `<div class="gt-panel">
    <span class="gt-ico">${icon('lock')}</span>
    <h3>${title}</h3>
    <p>${desc}</p>
    <div class="gt-actions">${primary}<button class="gt-btn ghost" type="button" onclick="nav('plus')">Lihat YoPlus</button></div>
    <p class="gt-note">${note}</p>
  </div>`;
}
function gate(html,kind){ return `<div class="gt-wrap"><div class="gt-lock" aria-hidden="true" inert>${html}</div><div class="gt-veil">${gatePanel(kind)}</div></div>`; }

const pilotFaculties=[
  ['FKIP','Fakultas Keguruan dan Ilmu Pendidikan',215,'fkip.jpg'],
  ['FMIPA','Fakultas Matematika dan Ilmu Pengetahuan Alam',160,'fmipa.jpg'],
  ['FEB','Fakultas Ekonomi dan Bisnis',35,'feb.jpg'],
  ['Teknik','Fakultas Teknik',250,'teknik.jpg'],
  ['Pertanian','Fakultas Pertanian',120,'faperta.jpg'],
  ['FISIP','Fakultas Ilmu Sosial dan Ilmu Politik',285,'fisip.jpg'],
  ['FH','Fakultas Hukum',20,'hukum.jpg'],
  ['Kedokteran','Fakultas Kedokteran',345,'kedokteran.jpg'],
  ['Keperawatan','Fakultas Keperawatan',190,'keperawatan.jpg'],
  ['Faperika','Fakultas Perikanan dan Kelautan',195,'faperika.jpg']
];
const pilotFacImg=f=>'/assets/campus/'+f[3];
let pilotFacIdx=0;

function pilotFilter(v){
  const t=String(v||'').trim().toLowerCase();
  let n=0;
  document.querySelectorAll('#plFaculty .pl-fc').forEach(el=>{
    const ok=!t||el.dataset.k.includes(t);
    el.hidden=!ok;
    if(ok) n++;
  });
  const cnt=document.querySelector('.pl-sh .pl-count');
  if(cnt) cnt.textContent=n;
  const emp=document.getElementById('plEmpty');
  if(emp) emp.hidden=n>0;
}
function pilotTab(key){
  document.querySelectorAll('.pl-tab').forEach(b=>b.classList.toggle('on',b.dataset.p===key));
  document.querySelectorAll('.pl-pane').forEach(p=>p.classList.toggle('on',p.id==='pn-'+key));
}
function pilotFacOpen(i){
  pilotFacIdx=i;
  const d=document.getElementById('plDlg');
  if(!d) return;
  const f=pilotFaculties[i];
  document.getElementById('plDTitle').textContent=f[0];
  document.getElementById('plDDesc').textContent=f[1];
  pilotFacSlide();
  if(!d.open) d.showModal();
}
function pilotFacSlide(){
  const f=pilotFaculties[pilotFacIdx];
  const ph=document.getElementById('plDPhoto');
  if(ph){ ph.style.setProperty('--h',f[2]); ph.innerHTML=`<img src="${pilotFacImg(f)}" alt="Foto ${esc(f[1])}" onerror="this.remove()">`; }
}

function pilotPage(){
  const stats=[['10','fakultas terintegrasi'],['5','layanan aktif'],['2.400','mahasiswa terdaftar'],['1','bulan masa pilot']];
  const steps=[
    ['Daftar pilot','Isi data kampus dan program studi, cukup 2 menit.'],
    ['Verifikasi kampus','Cek KTM atau email institusi lewat YoVerify.'],
    ['Akses layanan','YoWorkspace dan Competition Hub aktif otomatis selama pilot.'],
    ['Laporan bulanan','Ringkasan aktivitas dikirim ke admin kampus tiap bulan.']
  ];
  const perks=[
    'Bimbingan akademik tanpa biaya platform',
    'Badge Pilot UNRI di profil',
    'Prioritas seat workshop keterampilan',
    'Ikut laporan dampak ke admin kampus'
  ];
  const faq=[
    ['Apakah ikut pilot ini berbayar?','Tidak. Selama 1 bulan pilot, YoWorkspace dan Competition Hub gratis. Jual barang di YoMarket tetap khusus YoPlus.'],
    ['Apakah data saya dibagikan ke kampus?','Hanya ringkasan aktivitas seperti jumlah sesi dan partisipasi lomba. Data pribadi tetap di akunmu.'],
    ['Bagaimana cara keluar dari pilot?','Klik Keluar dari pilot. Akses pilot tidak bisa dipakai lagi karena satu KTM untuk satu akses.']
  ];
  const pinfo=pilotInfo();
  const days=pilotDaysLeft();
  const status=pinfo.active?'Aktif':(pinfo.used?'Berakhir':'Belum terdaftar');
  return `
    <div class="pilot">
      <section class="pl-hero">
        <span class="pl-kicker">Campus Pilot · Program percontohan kampus</span>
        <h2>Universitas Riau</h2>
        <p>Inisiatif digital Universitas Riau untuk kolaborasi akademik, riset, dan layanan kemahasiswaan dalam satu akun.</p>
        <div class="pl-glassrow"><span class="pl-glass">Pekanbaru, Riau</span><span class="pl-glass">Gelombang 1</span><span class="pl-glass">${status}</span></div>
      </section>

      <div class="pl-pills">${stats.map(([n,l])=>`<span class="pl-pill"><b>${n}</b>${l}</span>`).join('')}</div>

      <section>
        <div class="pl-sh">
          <h3>Fakultas <span class="pl-count">${pilotFaculties.length}</span></h3>
          <input class="pl-find" id="plQ" placeholder="Cari fakultas…" aria-label="Cari fakultas" oninput="pilotFilter(this.value)">
        </div>
        <div class="pl-faculty" id="plFaculty">${pilotFaculties.map((f,i)=>`
          <button class="pl-fc" type="button" data-k="${esc((f[0]+' '+f[1]).toLowerCase())}" onclick="pilotFacOpen(${i})">
            <span class="pl-thumbwrap"><span class="pl-thumb" style="--h:${f[2]};--pos:${esc(f[4]||'center')}"><img src="${pilotFacImg(f)}" alt="Foto ${esc(f[1])}" loading="lazy" width="800" height="500" onerror="this.remove()">${esc(f[0])}</span></span>
            <span class="pl-fbody"><b>${esc(f[0])}</b><span>${esc(f[1])}</span></span>
          </button>`).join('')}
          <p class="pl-empty" id="plEmpty" hidden>Fakultas tidak ditemukan.</p>
        </div>
      </section>

      <section class="pl-two">
        <div class="pl-card">
          <div class="pl-tabs">
            <button class="pl-tab on" type="button" data-p="a" onclick="pilotTab('a')">Cara kerja</button>
            <button class="pl-tab" type="button" data-p="b" onclick="pilotTab('b')">Manfaat</button>
            <button class="pl-tab" type="button" data-p="c" onclick="pilotTab('c')">Pertanyaan umum</button>
          </div>
          <div class="pl-pane on" id="pn-a">${steps.map(([t,d],i)=>`<div class="pl-step"><i>${i+1}</i><div><b>${t}</b><small>${d}</small></div></div>`).join('')}</div>
          <div class="pl-pane" id="pn-b">${perks.map(p=>`<div class="pl-check">${icon('check')}<span>${p}</span></div>`).join('')}</div>
          <div class="pl-pane" id="pn-c">${faq.map(([q,a])=>`<details class="pl-faq2"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
        </div>
        <div class="pl-card pl-status">
          <h3>Status pilot <span class="pl-badge${pinfo.active?'':' off'}">${status}</span></h3>
          <p>${pinfo.active?`Gelombang 1 · aktif sampai ${pilotFmt(pinfo.endsAt)} · sisa ${days} hari.`:(pinfo.used?'Masa pilot sudah digunakan. Satu KTM untuk satu akses.':'Daftar untuk membuka YoWorkspace dan Competition Hub selama 1 bulan.')}</p>
          <div class="pl-dl">
            <div><span>Biaya</span><b>Gratis</b></div>
            <div><span>Periode</span><b>1 bulan</b></div>
            <div><span>Gelombang</span><b>1 · ${pilotRangeLabel()}</b></div>
            <div><span>Kuota</span><b>2.400 mahasiswa</b></div>
          </div>
          ${pinfo.active
            ? `<button class="pl-btn" type="button" onclick="setPilot(false)">Keluar dari pilot</button>`
            : pinfo.used
              ? `<button class="pl-btn p" type="button" onclick="nav('plus')">Aktifkan YoPlus</button>`
              : `<button class="pl-btn p" type="button" onclick="setPilot(true)">Daftar pilot</button>`}
        </div>
      </section>

      <dialog class="pl-dlg" id="plDlg">
        <div class="pl-car">
          <button class="pl-dclose" type="button" onclick="document.getElementById('plDlg').close()" aria-label="Tutup">×</button>
          <div class="pl-thumb" id="plDPhoto"></div>
        </div>
        <div class="pl-dbody">
          <h2 id="plDTitle"></h2>
          <p id="plDDesc"></p>
          <div class="pl-dtags"><span>Status <b>Terintegrasi</b></span><span>Gelombang <b>1</b></span></div>
        </div>
      </dialog>
    </div>
  `;
}

