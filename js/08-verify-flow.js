/* ---------- YoVerify: prototipe status tahapan (data dummy) ---------- */
const VF_KEY='yoVerifyStatusV1';
const VF_STAGES=[
  {name:'Identitas',desc:'Konfirmasi identitas dan kontak pengguna.',doc:'KTP atau kartu identitas',act:'Unggah identitas'},
  {name:'Afiliasi kampus',desc:'KTM, email institusi atau bukti alumni.',doc:'KTM atau email institusi',act:'Unggah bukti kampus'},
  {name:'Bukti kompetensi',desc:'Portofolio, nilai relevan atau sertifikat prestasi.',doc:'Sertifikat atau tautan portofolio',act:'Unggah bukti kompetensi'},
  {name:'Asesmen',desc:'Tes kompetensi, wawancara atau simulasi layanan.',doc:'Jadwal asesmen kompetensi',act:'Mulai asesmen'},
  {name:'Etika layanan',desc:'Persetujuan aturan, integritas akademik dan standar pelayanan.',doc:'Pernyataan etika layanan',act:'Tandatangani pernyataan'}
];
const VF_DEMOS={
  baru:{label:'Penyedia baru (0/5)',statuses:['todo','todo','todo','todo','todo']},
  proses:{label:'Penyedia diproses (3/5)',statuses:['done','done','done','wait','rev']},
  admin:{label:'Admin (semua selesai)',statuses:['done','done','done','done','done']}
};
const VF_LABEL={todo:'Belum mulai',wait:'Menunggu review',rev:'Perlu revisi',done:'Selesai'};
const VF_REV_NOTE='Dokumen etika layanan kurang jelas. Unggah ulang pernyataan yang ditandatangani dan cantumkan tanggal.';
let vfState=null;
const vfTimers={};
function vfLoad(){
  let v=null;
  try{ v=JSON.parse(localStorage.getItem(VF_KEY)); }catch(e){}
  if(!v||!VF_DEMOS[v.demo]||!Array.isArray(v.statuses)||v.statuses.length!==VF_STAGES.length||v.statuses.some(s=>!VF_LABEL[s])){
    v={demo:'baru',statuses:[...VF_DEMOS.baru.statuses]};
  }
  return v;
}
function vfData(){ if(!vfState) vfState=vfLoad(); return vfState; }
function vfSave(d){ vfState=d; try{ localStorage.setItem(VF_KEY,JSON.stringify(d)); }catch(e){} }
function vfSetDemo(id){
  const cfg=VF_DEMOS[id];
  if(!cfg) return;
  Object.keys(vfTimers).forEach(k=>{ clearTimeout(vfTimers[k]); delete vfTimers[k]; });
  vfSave({demo:id,statuses:[...cfg.statuses]});
  if(page==='verify') render();
  toast('Mode demo: '+cfg.label+'.');
}
function vfOpen(i){
  const st=VF_STAGES[i], d=vfData();
  if(!st||d.statuses[i]==='done'||d.statuses[i]==='wait') return;
  modal('Verifikasi: '+st.name,`
    <p class="small muted" style="margin:0 0 10px">${esc(st.doc)}. Mode simulasi: dokumen tidak dikirim ke server.</p>
    <p class="small muted" style="margin:0"><b style="color:var(--ink)">Yang dinilai:</b> ${esc(st.desc)}</p>
    <div class="row" style="gap:10px;margin-top:16px;flex-wrap:wrap">
      <button class="btn" type="button" onclick="vfSubmit(${i})">Kirim untuk review</button>
      <button class="btn ghost" type="button" onclick="closeModal()">Batal</button>
    </div>
  `);
}
function vfSubmit(i){
  closeModal();
  const d=vfData();
  d.statuses[i]='wait'; vfSave(d);
  if(page==='verify') render();
  toast('Dokumen dikirim. Menunggu review (simulasi).');
  clearTimeout(vfTimers[i]);
  vfTimers[i]=setTimeout(()=>{
    const cur=vfData();
    if(cur.statuses[i]!=='wait') return;
    cur.statuses[i]='done'; vfSave(cur);
    if(page==='verify') render();
    toast(VF_STAGES[i].name+' selesai (simulasi).');
  },3000);
}
function vfContinue(){
  const d=vfData();
  const rev=d.statuses.findIndex(s=>s==='rev');
  if(rev>=0){ vfOpen(rev); return; }
  const todo=d.statuses.findIndex(s=>s==='todo');
  if(todo>=0){ vfOpen(todo); return; }
  toast('Menunggu review. Estimasi 1-2 hari kerja.');
}
function vfStageRow(i){
  const st=VF_STAGES[i], d=vfData(), status=d.statuses[i], done=status==='done';
  return `<div class="vf-stage${done?' done':''}">
    <div class="vf-num">${i+1}</div>
    <div class="vf-body">
      <div class="vf-name">${esc(st.name)}${done?`<span class="vf-check">${icon('check')}</span>`:''}<span class="vf-status ${status}">${VF_LABEL[status]}</span></div>
      <div class="vf-desc">${esc(st.desc)}</div>
      ${status==='rev'?`<div class="vf-note"><b>Catatan reviewer:</b> ${esc(VF_REV_NOTE)}</div><div class="vf-action"><button class="vf-cta danger" type="button" onclick="vfOpen(${i})">Perbaiki dokumen</button></div>`:''}
      ${status==='todo'?`<div class="vf-action"><button class="vf-cta" type="button" onclick="vfOpen(${i})">${esc(st.act)}</button></div>`:''}
      ${status==='wait'?'<div class="vf-soft" style="margin-top:2px">Estimasi 1-2 hari kerja</div>':''}
    </div>
  </div>`;
}
const ESCROW_KEY='yoEscrowV1', PAYOUT_KEY='yoPayoutV1', WITHDRAW_KEY='yoWithdrawV1';
const ESCROW_FEE=0.02, ESCROW_HOLD_MS=24*60*60*1000;
const ESC_LABEL={menunggu:'Menunggu bayar',diamankan:'Dana diamankan',selesai:'Sesi selesai',dicairkan:'Dicairkan',sengketa:'Sengketa',refund:'Refund'};
const ESC_PILL={menunggu:'gray',diamankan:'teal',selesai:'gold',dicairkan:'teal',sengketa:'red',refund:'gray'};
function escRead(key){ try{ return JSON.parse(localStorage.getItem(key)); }catch(e){ return null; } }
function escWrite(key,v){ try{ localStorage.setItem(key,JSON.stringify(v)); }catch(e){} }
function escOrders(){ const a=escRead(ESCROW_KEY); return Array.isArray(a)?a:[]; }
function escSave(rows){ escWrite(ESCROW_KEY,rows); }
function wdRead(){ const a=escRead(WITHDRAW_KEY); return Array.isArray(a)?a:[]; }
function wdSave(a){ escWrite(WITHDRAW_KEY,a); }
function payoutAcct(){ const p=escRead(PAYOUT_KEY); return p&&p.number?p:null; }
function maskAcct(n){ const s=String(n||'').replace(/\s+/g,''); return s.length>=4?'****'+s.slice(-4):s; }
function escWhen(ts){ if(!ts) return ''; return new Date(ts).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}); }
function escFind(id){ return escOrders().find(o=>o.id===id)||null; }
function escAdd(d){
  const rate=Math.max(0,Math.round(Number(d.rate)||0));
  const fee=Math.round(rate*ESCROW_FEE);
  let startAt=Date.parse(String(d.date||'')+'T'+String(d.time||'00:00')+':00');
  if(isNaN(startAt)) startAt=Date.now();
  const o={id:'SES-'+Date.now().toString(36).toUpperCase(),kind:'session',title:d.title||'Sesi',provider:d.provider||'Penyedia',mode:d.mode||'Online',date:d.date||'',time:d.time||'',topic:d.topic||'',rate,fee,net:rate-fee,stage:'menunggu',createdAt:Date.now(),startAt,dueAt:startAt+ESCROW_HOLD_MS};
  const rows=escOrders(); rows.unshift(o); escSave(rows); return o;
}
/* Auto-selesai: 24 jam setelah jadwal sesi tanpa aksi. Produksi: cron/server. */
function orderSync(){
  const rows=escOrders(), now=Date.now(); let ch=false;
  rows.forEach(o=>{ if(o.kind==='session'&&o.stage==='diamankan'&&now>=(o.dueAt||0)){ o.stage='selesai'; o.doneAt=now; o.autoDone=true; ch=true; } });
  if(ch) escSave(rows);
}
function escSet(id,stage,extra){
  const rows=escOrders(), o=rows.find(x=>x.id===id); if(!o) return null;
  o.stage=stage; Object.assign(o,extra||{}); escSave(rows); return o;
}
function escrowPay(id){
  const o0=escFind(id);
  if(!escSet(id,'diamankan',{paidAt:Date.now()})) return;
  /* Integrasi ledger (aman-gagal): biaya layanan YoSecure baru dihitung sebagai
     pendapatan setelah benar-benar dibayar. Baris "Menunggu" dari saat booking
     diubah jadi "Selesai"; kalau belum ada, dibuat sekarang. */
  try{
    const fee=Number(o0&&o0.fee)||0;
    if(fee>0){
      const row=ledList().find(x=>String(x.refId||'')===String(o0.id)&&String(x.jenis)==='Biaya YoSecure');
      if(row){ if(row.status==='Menunggu') ubahStatus(row.id,'Selesai'); }
      else tambahTransaksi({tanggal:new Date().toISOString(),jenis:'Biaya YoSecure',
        pihakId:'me',pihakNama:state.profile||'Pembeli',
        lawanId:'',lawanNama:(o0&&o0.provider)||'Penyedia',refId:o0.id,
        keterangan:'Bayar sesi · '+String((o0&&(o0.title||o0.topic))||'Sesi').slice(0,60),
        nominal:fee,status:'Selesai'});
    }
  }catch(e){}
  render(); toast('Pembayaran simulasi diterima. Dana diamankan YoSecure.');
}
function escrowDone(id){ const o=escFind(id); if(!o||o.stage!=='diamankan') return; escSet(id,'selesai',{doneAt:Date.now()}); closeModal(); render(); toast('Sesi selesai. Dana masuk saldo bisa ditarik.'); }
function escrowDispute(id){ const o=escFind(id); if(!o||o.stage!=='diamankan') return; escSet(id,'sengketa',{disputeAt:Date.now()}); closeModal(); render(); toast('Masalah diajukan. Dana ditahan sampai selesai.'); }
function escrowRefund(id){ const o=escFind(id); if(!o||o.stage!=='sengketa') return; escSet(id,'refund',{refundAt:Date.now()}); closeModal(); render(); toast('Refund simulasi diproses ke murid.'); }
function escTimeline(o){
  const steps=[];
  const push=(k,t,ts)=>steps.push({k,t,ts});
  push('menunggu','Menunggu bayar',o.createdAt);
  push('diamankan','Dana diamankan YoSecure',o.paidAt);
  if(o.stage==='sengketa'||o.stage==='refund'){
    push('sengketa','Sengketa - dana ditahan',o.disputeAt);
    if(o.stage==='refund') push('refund','Refund ke murid',o.refundAt);
  }else{
    push('selesai','Sesi selesai',o.doneAt);
    push('dicairkan','Dicairkan ke penyedia',o.paidOutAt);
  }
  const idx={menunggu:0,diamankan:1,sengketa:2,refund:3,selesai:2,dicairkan:3}[o.stage];
  return `<ol class="esc-tl">${steps.map((s,i)=>{ const on=i<=idx, now=i===idx; return `<li class="${on?'on':''}${now?' now':''}"><span class="esc-dot" aria-hidden="true"></span><span>${s.t}${s.ts?`<em>${esc(escWhen(s.ts))}</em>`:''}</span></li>`; }).join('')}</ol>`;
}
function escrowCard(o){
  const lbl=ESC_LABEL[o.stage]||o.stage, pill=ESC_PILL[o.stage]||'gray';
  const acts=[];
  if(o.stage==='menunggu') acts.push(`<button class="btn" type="button" onclick="escrowPay('${o.id}')">Bayar sekarang</button>`);
  if(o.stage==='diamankan'){
    acts.push(`<button class="btn" type="button" onclick="escrowDone('${o.id}')">Sesi selesai</button>`);
    acts.push(`<button class="btn ghost" type="button" onclick="escrowDispute('${o.id}')">Ajukan masalah</button>`);
  }
  acts.push(`<button class="btn soft" type="button" onclick="orderDetail('${o.id}')">Detail</button>`);
  return `<div class="card">
    <div class="row between" style="gap:10px;align-items:flex-start">
      <span class="pill ${pill}" style="width:fit-content">${esc(lbl)}</span>
      <span class="esc-sim">SIMULASI</span>
    </div>
    <h3 style="margin:8px 0 4px">${esc(o.title)}</h3>
    <p class="small muted" style="margin:0 0 8px">${esc(o.provider)} &middot; ${esc(o.mode)} &middot; ${esc(o.date)} ${esc(o.time)}</p>
    <div class="orderline"><span class="muted">Total dibayar</span><b>${rupiah(o.rate)}</b></div>
    <div class="orderline"><span class="muted">Diterima penyedia</span><span>${rupiah(o.net)} <span class="muted">(biaya ${rupiah(o.fee)})</span></span></div>
    ${o.stage==='diamankan'?`<p class="small muted" style="margin:8px 0 0">Otomatis selesai ${esc(escWhen(o.dueAt))} bila tidak ada aksi.</p>`:''}
    <div class="esc-act">${acts.join('')}</div>
  </div>`;
}
function orderDetail(id){
  const o=escFind(id); if(!o) return;
  const acts=[];
  if(o.stage==='menunggu') acts.push(`<button class="btn" type="button" onclick="escrowPay('${o.id}')">Bayar sekarang</button>`);
  if(o.stage==='diamankan'){
    acts.push(`<button class="btn" type="button" onclick="escrowDone('${o.id}')">Sesi selesai</button>`);
    acts.push(`<button class="btn ghost" type="button" onclick="escrowDispute('${o.id}')">Ajukan masalah</button>`);
  }
  if(o.stage==='sengketa') acts.push(`<button class="btn" type="button" onclick="escrowRefund('${o.id}')">Proses refund</button>`);
  modal('Detail pesanan',`
    <span class="pill ${ESC_PILL[o.stage]||'gray'}">${esc(ESC_LABEL[o.stage]||o.stage)}</span>
    <h3 style="margin:10px 0 4px">${esc(o.title)}</h3>
    <p class="small muted" style="margin:0 0 10px">${esc(o.provider)} &middot; ${esc(o.mode)} &middot; ${esc(o.date)} ${esc(o.time)}</p>
    <div class="orderline"><span class="muted">ID pesanan</span><b>${esc(o.id)}</b></div>
    <div class="orderline"><span class="muted">Total dibayar</span><b>${rupiah(o.rate)}</b></div>
    <div class="orderline"><span class="muted">Biaya YoSecure (2%)</span><span>${rupiah(o.fee)}</span></div>
    <div class="orderline"><span class="muted">Diterima penyedia</span><b>${rupiah(o.net)}</b></div>
    ${escTimeline(o)}
    <p class="small muted" style="margin:12px 0 0">Simulasi. Status dana sebenarnya hanya berubah dari server setelah webhook payment gateway.</p>
    <div class="esc-act">${acts.join('')}<button class="btn ghost" type="button" onclick="closeModal()">Tutup</button></div>
  `);
}
function incomingCard(o){
  const lbl=ESC_LABEL[o.stage]||o.stage;
  return `<div class="card">
    <div class="row between" style="gap:10px;align-items:flex-start">
      <span class="pill ${ESC_PILL[o.stage]||'gray'}">${esc(lbl)}</span>
      <span class="esc-sim">PESANAN MASUK</span>
    </div>
    <h3 style="margin:8px 0 4px">${esc(o.topic||o.title)}</h3>
    <p class="small muted" style="margin:0 0 8px">Murid: ${esc(state.profile||'Murid')} &middot; ${esc(o.mode)} &middot; ${esc(o.date)} ${esc(o.time)}</p>
    <div class="orderline"><span class="muted">Nilai sesi</span><b>${rupiah(o.rate)}</b></div>
    <div class="orderline"><span class="muted">Diterima penyedia</span><span>${rupiah(o.net)} <span class="muted">(biaya ${rupiah(o.fee)})</span></span></div>
    ${o.stage==='diamankan'?`<p class="small muted" style="margin:8px 0 0">Dana ditahan YoSecure sampai sesi selesai atau otomatis ${esc(escWhen(o.dueAt))}.</p>`:''}
    <div class="esc-act"><button class="btn soft" type="button" onclick="orderDetail('${o.id}')">Detail</button></div>
  </div>`;
}
