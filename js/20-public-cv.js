/* ---------- Portofolio publik: CV terbit + mode baca ---------- */
function cvPaperBody(full){
  const p=portofolio;
  const k=p.kontak||{};
  const contact=[k.email,k.telepon,k.alamat,k.linkedin].filter(x=>x&&String(x).trim()).map(x=>esc(x)).join(' · ');
  const edu=p.pendidikan||[], exp=p.pengalaman||[], skills=Array.isArray(p.keterampilan)?p.keterampilan:[];
  const eduList=(full?edu:edu.slice(0,2)).map(d=>`<div class="cvx-item"><b>${esc(d.gelar||'Pendidikan')}</b><span>${esc([d.institusi,poRange(d.mulai,d.selesai)].filter(Boolean).join(' · '))}</span>${full&&(d.catatan||[]).length?`<ul>${d.catatan.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:''}</div>`).join('');
  const expList=(exp||[]).map(e=>`<div class="cvx-item"><b>${esc(e.judul||'Pengalaman')}</b><span>${esc([e.organisasi,poRange(e.mulai,e.selesai)].filter(Boolean).join(' · '))}</span>${(e.poin||[]).length&&full?`<ul>${e.poin.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>`).join('');
  const skillList=skills.map(s=>`<div class="cvx-item"><b>${esc(s.label||'Keahlian')}</b><span>${esc(s.isi||'')}</span></div>`).join('');
  const nm=state.profile||'Pengguna';
  const initial=(String(nm).trim()[0]||'?').toUpperCase();
  const showPhoto=!!(p.tampilan&&p.tampilan.tampilkanFoto);
  const photoSrc=showPhoto?(photos.av.me||''):'';
  const head=`<div class="cvx-head">
    <div class="cvx-photo-wrap">${photoSrc?`<img class="cvx-photo" src="${photoSrc}" alt="Foto profil ${esc(nm)}">`:`<div class="cvx-photo-fb" aria-hidden="true">${esc(initial)}</div>`}</div>
    <div class="cvx-id">
      <p class="cvx-name">${esc(nm)}</p>
      ${p.headline?`<p class="cvx-headline">${esc(p.headline)}</p>`:''}
      ${contact?`<p class="cvx-contact">${contact}</p>`:''}
    </div>
  </div>`;
  if(!full){
    const ringkas=p.ringkasan?`<p class="cvx-h">Ringkasan</p><p class="cvx-p">${esc(p.ringkasan)}</p>`:'';
    const pend=eduList?`<p class="cvx-h">Pendidikan</p>${eduList}`:'';
    return `<div class="cvx">${head}${ringkas}${pend}${(!p.ringkasan&&!eduList)?'<p class="cvx-p" style="margin-top:14px">CV kamu belum diisi. Lengkapi lewat Kelola portofolio.</p>':''}</div>`;
  }
  const none='<p class="cvx-p">Belum ada data.</p>';
  return `<div class="cvx">${head}
    <p class="cvx-h">Ringkasan</p>${p.ringkasan?`<p class="cvx-p">${esc(p.ringkasan)}</p>`:none}
    <p class="cvx-h">Pendidikan</p>${eduList||none}
    <p class="cvx-h">Pengalaman</p>${expList||none}
    <p class="cvx-h">Keahlian</p>${skillList||none}
  </div>`;
}
function cvPreviewHTML(){
  return `<a class="cvpv" href="#baca-cv" onclick="cvReadOpen();return false" aria-label="Baca CV lengkap">
    <div class="cvpv-inner">${cvPaperBody(false)}</div>
    <span class="cvpv-fade" aria-hidden="true"></span>
    <span class="cvpv-chip">${icon('book')}Baca CV lengkap</span>
  </a>`;
}
let cvReadReturn=null, cvReadKey=null;
function cvReadFocusables(panel){
  return [...panel.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(el=>!el.disabled&&el.offsetParent!==null);
}
function cvReadOpen(){
  cvReadClose(true);
  cvReadReturn=document.activeElement;
  if(!cvReadReturn||!cvReadReturn.classList||!cvReadReturn.classList.contains('cvpv')) cvReadReturn=document.querySelector('.cvpv');
  document.body.insertAdjacentHTML('beforeend',`<div class="cvr" id="cvrRoot">
    <div class="cvr-panel" role="dialog" aria-modal="true" aria-label="Baca CV lengkap" tabindex="-1">
      <div class="cvr-bar">
        <span class="cvr-mode">${icon('book')}Mode baca · hanya lihat</span>
        <button class="cvr-close" type="button" onclick="cvReadClose()">Tutup</button>
      </div>
      <article class="cvr-paper">${cvPaperBody(true)}</article>
      <div class="cvr-foot"><button class="cvr-back" type="button" onclick="cvReadClose()">Kembali ke portofolio</button></div>
    </div>
  </div>`);
  const root=document.getElementById('cvrRoot');
  const panel=root&&root.querySelector('.cvr-panel');
  if(!root||!panel) return;
  document.body.classList.add('cvr-open');
  root.addEventListener('click',e=>{ if(e.target===root) cvReadClose(); });
  panel.focus();
  cvReadKey=e=>{
    if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); cvReadClose(); return; }
    if(e.key!=='Tab') return;
    const f=cvReadFocusables(panel);
    if(!f.length) return;
    const first=f[0], last=f[f.length-1], a=document.activeElement;
    if(e.shiftKey&&(a===first||a===panel)){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey&&a===last){ e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown',cvReadKey,true);
}
function cvReadClose(silent){
  const root=document.getElementById('cvrRoot');
  if(!root) return;
  root.remove();
  document.body.classList.remove('cvr-open');
  if(cvReadKey){ document.removeEventListener('keydown',cvReadKey,true); cvReadKey=null; }
  if(!silent&&cvReadReturn&&cvReadReturn.focus) cvReadReturn.focus();
  cvReadReturn=null;
}
function sheetFullSide(p){
  const me=p.kind==='me';
  const cover=coverOf(p);
  const bio=String((me?myBio:p.desc)||'').trim();
  const tabs=[['tentang','Tentang'],['layanan','Layanan'],['portofolio','Portofolio'],['ulasan','Ulasan']];
  const sub=me?p.campus:`${p.major||p.title} · ${p.campus}`;
  const extra=me?'':`<span class="pill" style="background:${p.cat.bg};color:${p.cat.color}">${esc(p.cat.label)}</span>`;
  const ratingLine=me?'':`<div class="fl-rating"><span class="rating">★ ${esc(p.rating)} · ${p.reviews} ulasan</span></div>`;
  const cam=me?`<button class="fl-cam" onclick="togglePhotoMenu(event)" aria-label="Ubah foto atau sampul">${icon('camera')}</button>
            <div class="fl-menu" id="flmenu">
              <button onclick="pickPhoto('avatar')">${icon('camera')}Ganti foto</button>
              <button onclick="pickPhoto('cover')">${icon('image')}Ganti sampul</button>
              ${avatarOf(p)?`<button onclick="clearPhoto('avatar')">${icon('camera')}Hapus foto</button>`:''}
              ${cover?`<button onclick="clearPhoto('cover')">${icon('image')}Hapus sampul</button>`:''}
            </div>`:'';
  const bioBlock=me
    ? `<div class="fl-bio" id="bioview">
        <p class="${bio?'':'is-empty'}">${esc(bio||'Belum ada bio. Tambahkan bio singkat tentang dirimu.')}</p>
        <button class="fl-link" onclick="startBioEdit()">${bio?'Ubah':'Tambah bio'}</button>
      </div>
      <div class="fl-bio-edit" id="bioedit" hidden>
        <textarea id="bioinput" maxlength="160" rows="3" placeholder="Tulis bio singkat tentang dirimu" oninput="countBio()"></textarea>
        <div class="fl-bio-foot"><small id="biocount">0/160</small><div>
          <button class="btn ghost" style="height:34px;padding:0 15px;font-size:12.5px" onclick="cancelBioEdit()">Batal</button>
          <button class="btn" style="height:34px;padding:0 15px;font-size:12.5px" onclick="saveBioEdit()">Simpan</button>
        </div></div>
      </div>`
    : (bio?`<div class="fl-bio"><p>${esc(bio)}</p></div>`:'');
  const actions=me
    ? `${btn('Kelola langganan',"closeSheet();nav('plus')")}${btn('Kelola CV',"closeSheet();nav('portfolio')",'ghost')}${providerAccount()?btn('Saldo & pencairan','closeSheet();openWalletTab()','ghost'):''}`
    : `${btn('Pesan sesi',`book('${p.id}')`)}${btn('Tawarkan kolaborasi',"toast('Permintaan kolaborasi dikirim — simulasi.')",'ghost')}`;
  const mini=me
    ? `<div><b>${p.verified}/5</b><small>Verifikasi</small></div><div><b>${portofolio.terbit?'Terbit':'Draf'}</b><small>CV</small></div>`
    : `<div><b>★ ${esc(p.rating)}</b><small>Rating</small></div><div><b>${ringkas(p.rate||0)}</b><small>Per sesi</small></div>`;
  return `<header class="sheethead pfx-bar">
    <button class="pfx-back" type="button" onclick="sheetBack()" aria-label="Kembali"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span>Kembali</span></button>
    <span class="who">${esc(p.name)}</span>
    <button class="close" style="margin-left:auto" type="button" onclick="closeSheet()" aria-label="Tutup">×</button>
  </header>
  <div class="sheetbody pfx">
    <div class="pfx-cover" role="img" aria-label="Sampul profil"${cover?` style="background-image:url('${cover}')"`:''}></div>
    <div class="pfx-wrap">
      <div class="fl-hero"${cover?` style="background-image:linear-gradient(180deg,var(--fl-sheen-a),var(--fl-sheen-b)),url('${cover}')"`:''}>
        <div class="fl-head">
          <div class="fl-avwrap">
            <div class="fl-av" style="background:${p.bgc};color:${p.ink}">${avatarHTML(p)}</div>
            ${cam}
          </div>
          <div class="pfx-id">
            <div class="fl-namerow">
              <h2 class="fl-name">${esc(p.name)}</h2>
              <div class="fl-badges">${sheetBadge(p)}${extra}</div>
            </div>
            <p class="fl-sub">${esc(sub)}</p>
            ${ratingLine}
          </div>
        </div>
        ${bioBlock}
        <div class="fl-actions${me?' selfact':''}">${actions}</div>
        <div class="pfx-mini">${mini}</div>
      </div>
      <div class="pfx-right">
        <div class="fl-tabs"><div class="tabs">${tabs.map(([k,l])=>`<button class="tab ${sheet.tab===k?'active':''}" onclick="sheetTab('${k}')">${l}</button>`).join('')}</div></div>
        <div class="fl-pane">${sheetPane(p)}</div>
      </div>
    </div>
  </div>`;
}

function sheetFull(p){ return sheetFullSide(p); }

function renderSheet(){
  const root=document.getElementById('sheetroot');
  if(!root) return;
  const p=sheetPerson();
  if(!sheet.open||!p){
    sheet.open=false;
    document.body.classList.remove('sheetopen');
    root.innerHTML='';
    return;
  }
  root.innerHTML=`<div class="sheetback" onclick="closeSheet()"></div>
    <section class="sheetpanel ${sheet.expanded?'expanded':'peek'}${(!sheet.expanded?' pf-peek':'')}${(sheet.expanded?' pfx-full':'')}" role="dialog" aria-modal="true" aria-label="Profil ${esc(p.name)}">
      <div class="sheetgrab" id="sheetgrab" aria-hidden="true"><span></span></div>
      ${sheet.expanded?sheetFull(p):sheetPeek(p)}
    </section>`;
  if(!sheet.expanded) bindSheetDrag();
}

function bindSheetDrag(){
  const panel=document.querySelector('.sheetpanel');
  const grab=document.getElementById('sheetgrab');
  if(!panel||!grab) return;
  let sy=0,dy=0,drag=false,t0=0;
  grab.addEventListener('pointerdown',e=>{
    if(!matchMedia('(max-width:900px)').matches) return;
    drag=true;sy=e.clientY;t0=Date.now();dy=0;
    panel.style.animation='none';
    panel.style.transition='none';
    grab.setPointerCapture(e.pointerId);
  });
  grab.addEventListener('pointermove',e=>{
    if(!drag) return;
    dy=e.clientY-sy;
    panel.style.transform=`translate(-50%, calc(-50% + ${dy<0?dy*0.55:dy}px))`;
  });
  const end=()=>{
    if(!drag) return;
    drag=false;
    const dt=Math.max(1,Date.now()-t0),v=dy/dt;
    panel.style.transition='';
    panel.style.transform='';
    if(dy<-70||v<-0.6) expandSheet();
    else if(dy>110) closeSheet();
  };
  grab.addEventListener('pointerup',end);
  grab.addEventListener('pointercancel',end);
}

addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!sheet.open) return;
  if(sheet.expanded) collapseSheet(); else closeSheet();
});

/* ---------- YoPlus: status & klaim langganan (prototipe mode test) ----------
   Catatan: seluruh status premium di sini disimulasikan di sisi klien.
   Di produksi, status WAJIB berasal dari webhook server (mis. konfirmasi
   pembayaran Xen.to) yang memverifikasi transaksi, bukan dari localStorage
   yang bisa diubah pengguna. */
function ypCfg(){ return window.YOPLUS_CONFIG||{testMode:true,keys:{pending:'yoplus_pending_plan',until:'yoplus_until'},plans:[]}; }
function ypKeys(){ const c=ypCfg().keys||{}; return {pending:c.pending||'yoplus_pending_plan',until:c.until||'yoplus_until'}; }
function ypPlans(){ return Array.isArray(ypCfg().plans)?ypCfg().plans:[]; }
function ypPlan(id){ return ypPlans().find(p=>p.id===id)||null; }
function ypRp(n){ return 'Rp'+Number(n||0).toLocaleString('id-ID'); }
function ypDateLong(d){ return new Date(d).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}); }
function ypDateShort(d){ return new Date(d).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}); }
function ypUntilRaw(){ try{ return localStorage.getItem(ypKeys().until); }catch(e){ return null; } }
function isPremium(){ const v=ypUntilRaw(); if(!v) return false; const t=Date.parse(v); return isFinite(t)&&t>Date.now(); }
function ypExpired(){ const v=ypUntilRaw(); if(!v) return false; const t=Date.parse(v); return isFinite(t)&&t<=Date.now(); }
function ypDaysLeft(){ const v=ypUntilRaw(); if(!v) return 0; const t=Date.parse(v); return isFinite(t)?Math.max(0,Math.ceil((t-Date.now())/864e5)):0; }
/* Dulu: admin demo otomatis dapat YoPlus 12 bulan. Sekarang no-op:
   status premium hanya lewat klaim pembayaran di /keanggotaan/sukses.
   Dipertahankan sebagai stub karena dipanggil dari 23-auth.js dan 24-supabase.js. */
function yoplusGrantAdmin(){}

let ypClaimed=false,ypLastClaim=null;
function yoplusClaim(){
  if(ypClaimed) return ypLastClaim;
  ypClaimed=true;
  const keys=ypKeys();
  let pending=null,cur=null;
  try{
    pending=localStorage.getItem(keys.pending);
    cur=localStorage.getItem(keys.until);
  }catch(e){ return ypLastClaim=null; }
  const plan=ypPlan(pending);
  if(!plan){
    if(pending){ try{ localStorage.removeItem(keys.pending); }catch(e){} }
    return ypLastClaim=null;
  }
  const now=Date.now();
  let base=now,extended=false;
  if(cur){ const t=Date.parse(cur); if(isFinite(t)&&t>now){ base=t; extended=true; } }
  const end=new Date(base);
  end.setMonth(end.getMonth()+Number(plan.months||1));
  try{
    localStorage.setItem(keys.until,end.toISOString());
    localStorage.removeItem(keys.pending);
  }catch(e){}
  // Integrasi ledger (aman-gagal): catat pendapatan YoPlus untuk klaim ini.
  try{
    tambahTransaksi({
      tanggal:new Date().toISOString(),
      jenis:'YoPlus',
      pihakId:'me', pihakNama:state.profile||'Pengguna',
      refId:'YP-'+String(plan.id||'plan'),
      keterangan:plan.name||('YoPlus '+(plan.months||1)+' bulan'),
      nominal:Number(plan.price)||0,
      status:'Selesai'
    });
  }catch(e){}
  return ypLastClaim={plan,until:end,extended};
}
function yoplusChoose(id){
  const plan=ypPlan(id);
  if(!plan) return;
  try{ localStorage.setItem(ypKeys().pending,plan.id); }
  catch(e){ toast('Pilihan paket tidak bisa disimpan.'); return; }
  location.href=plan.payUrl;
}
/* Simulasi berhenti langganan: hapus status premium lokal. */
function yoplusCancel(){
  try{
    localStorage.removeItem(ypKeys().until);
    localStorage.removeItem(ypKeys().pending);
  }catch(e){}
  ypClaimed=false;ypLastClaim=null;
  render();
  toast('Langganan YoPlus dihentikan.');
}
function yoplusSuksesPage(){
  const claim=yoplusClaim();
  if(claim){
    return `<div class="yp">
      <div class="yp-done">
        <div class="yp-done-ic">${icon('check')}</div>
        <h1>YoPlus aktif sampai ${esc(ypDateLong(claim.until))}</h1>
        <p>Paket <b>${esc(claim.plan.name)}</b> · ${ypRp(claim.plan.price)} · sisa <b>${ypDaysLeft()} hari</b>.</p>
        ${claim.extended?'<p>Masa aktif sebelumnya masih berjalan, jadi perpanjangan ditambahkan dari tanggal tersebut.</p>':''}
        <div class="yp-actions">
          <button class="yp-btn" type="button" style="margin-top:0;padding:0 18px" onclick="nav('home')">Kembali ke beranda</button>
          <button class="yp-btn outline" type="button" style="margin-top:0;padding:0 18px" onclick="nav('plus')">Buka Keanggotaan</button>
        </div>
      </div>
    </div>`;
  }
  const prem=isPremium();
  if(prem){
    return `<div class="yp">
      <div class="yp-done">
        <div class="yp-done-ic">${icon('check')}</div>
        <h1>YoPlus aktif sampai ${esc(ypDateLong(ypUntilRaw()))}</h1>
        <p>Tidak ada pembayaran tertunda. Sisa <b>${ypDaysLeft()} hari</b>.</p>
        <div class="yp-actions">
          <button class="yp-btn" type="button" style="margin-top:0;padding:0 18px" onclick="nav('home')">Kembali ke beranda</button>
          <button class="yp-btn outline" type="button" style="margin-top:0;padding:0 18px" onclick="nav('plus')">Perpanjang</button>
        </div>
      </div>
    </div>`;
  }
  return `<div class="yp">
    <div class="yp-done">
      <div class="yp-done-ic">${icon('star')}</div>
      <h1>${ypExpired()?'YoPlus sudah berakhir':'Belum ada pembayaran tertunda'}</h1>
      <p>${ypExpired()?`Masa aktif terakhir berakhir ${esc(ypDateShort(ypUntilRaw()))}. Perpanjang untuk membuka kembali semua manfaat.`:'Buka halaman Keanggotaan untuk memilih langganan YoPlus.'}</p>
      <div class="yp-actions">
        <button class="yp-btn" type="button" style="margin-top:0;padding:0 18px" onclick="nav('plus')">${ypExpired()?'Perpanjang':'Buka Keanggotaan'}</button>
        <button class="yp-btn outline" type="button" style="margin-top:0;padding:0 18px" onclick="nav('home')">Kembali ke beranda</button>
      </div>
    </div>
  </div>`;
}
function yoplusPath(){ return String(location.pathname||'').replace(/\/+$/,''); }
function yoplusRoute(){
  const p=yoplusPath();
  if(/\/keanggotaan\/sukses$/.test(p)) return 'plus-sukses';
  const h=String(location.hash||'').replace(/^#\/?/,'');
  if(h==='keanggotaan/sukses') return 'plus-sukses';
  if(h==='admin'||/^admin\//.test(h)){ adminTab=adminTabFromHash(); return 'admin'; }
  return null;
}
function adminTabFromHash(){
  const h=String(location.hash||'').replace(/^#\/?/,'').replace(/\/+$/,'');
  if(h==='admin') return 'dashboard';
  if(h.indexOf('admin/')===0){
    const t=h.slice(6);
    return ['dashboard','transaksi','sinkronisasi','sengketa','verifikasi','pengguna'].indexOf(t)>=0?t:'dashboard';
  }
  return 'dashboard';
}
function yoplusLeave(){
  try{
    if(location.protocol==='file:'){ if(location.hash) history.replaceState({},'',location.pathname); }
    else history.replaceState({},'','/');
  }catch(e){}
}
function yoplusSyncRoute(){
  const r=yoplusRoute();
  if(r==='admin'){
    if(state.guest){
      try{ history.replaceState({},'',location.protocol==='file:'?location.pathname:'/'); }catch(e){}
      if(page!=='home'){ page='home'; }
      render();
      return;
    }
    if(page!=='admin'){ page='admin'; }
    render();
    return;
  }
  if(r){ if(page!==r){ page=r; render(); } return; }
  if(page==='plus-sukses'){ page='plus'; render(); return; }
  if(page==='admin'){ page='home'; render(); return; }
}
addEventListener('popstate',yoplusSyncRoute);
addEventListener('hashchange',yoplusSyncRoute);
addEventListener('keydown',function(e){ if(e.key==='Escape'&&admSideOpen) admCloseSide(); });

/* ---------- Buku besar transaksi platform (ledger) ----------
   Satu-satunya sumber data uang untuk panel admin. Disimpan di localStorage
   (data hanya ada di browser ini — mode prototype). Semua perubahan wajib
   lewat tambahTransaksi / ubahStatus / batalkanTransaksi supaya diubahPada
   dan validasi terjaga. Tidak ada data pribadi sensitif di sini. */
const LEDGER_KEY='yoLedgerV1';
const LED_JENIS=['YoPlus','Biaya YoSecure','Biaya operasional'];
const LED_STATUS=['Selesai','Menunggu','Dibatalkan'];
function ledRead(){
  let v=null;
  try{ v=JSON.parse(localStorage.getItem(LEDGER_KEY)); }catch(e){ v=null; }
  return Array.isArray(v)?v.filter(t=>t&&typeof t.id==='string'):[];
}
function ledWrite(list){ try{ localStorage.setItem(LEDGER_KEY,JSON.stringify(list)); return true; }catch(e){ return false; } }
function ledList(){
  const a=ledRead();
  if(!a.length){ ledSeed(); return ledRead(); }
  return a;
}
function ledNewId(list){
  let max=0;
  list.forEach(t=>{ const m=/^TRX-(\d+)$/.exec(String(t.id||'')); if(m) max=Math.max(max,Number(m[1])); });
  return 'TRX-'+String(max+1).padStart(4,'0');
}
function ledNorm(t){
  const n=Math.abs(Math.round(Number(t&&t.nominal)||0));
  return {
    id:String(t&&t.id||''),
    tanggal:String(t&&t.tanggal||''),
    jenis:LED_JENIS.indexOf(t&&t.jenis)>=0?t.jenis:'Biaya operasional',
    pihakId:String(t&&t.pihakId||''),
    pihakNama:String(t&&t.pihakNama||'—'),
    lawanId:String(t&&t.lawanId||''),
    lawanNama:String(t&&t.lawanNama||''),
    refId:String(t&&t.refId||''),
    keterangan:String(t&&t.keterangan||'').slice(0,120),
    nominal:n,
    status:LED_STATUS.indexOf(t&&t.status)>=0?t.status:'Selesai',
    dibatalkanOleh:String(t&&t.dibatalkanOleh||''),
    dibatalkanOlehId:String(t&&t.dibatalkanOlehId||''),
    dibatalkanOlehNama:String(t&&t.dibatalkanOlehNama||''),
    alasanBatal:String(t&&t.alasanBatal||''),
    dibuatPada:Number(t&&t.dibuatPada)||Date.now(),
    diubahPada:Number(t&&t.diubahPada)||Number(t&&t.dibuatPada)||Date.now()
  };
}
function tambahTransaksi(input){
  const list=ledList();
  const base=ledNorm(Object.assign({},input,{id:input&&input.id?String(input.id):ledNewId(list)}));
  if(!(base.nominal>0)) throw new Error('Nominal harus lebih dari 0.');
  if(list.some(t=>t.id===base.id)) throw new Error('ID transaksi sudah dipakai.');
  base.dibuatPada=base.diubahPada=Date.now();
  list.push(base);
  if(!ledWrite(list)) throw new Error('Ledger tidak bisa disimpan di browser ini.');
  try{ yoSyncQueue([base.id]); }catch(e){}
  return base;
}
function ubahStatus(id,status,opt){
  opt=opt||{};
  const list=ledList();
  const t=list.find(x=>x.id===id);
  if(!t) throw new Error('Transaksi tidak ditemukan.');
  if(LED_STATUS.indexOf(status)<0) throw new Error('Status tidak dikenal.');
  if(t.status==='Dibatalkan') throw new Error('Transaksi yang sudah dibatalkan tidak bisa diubah.');
  if(status==='Dibatalkan') return batalkanTransaksi(id,opt.oleh||'admin',opt.alasan,opt.olehId,opt.olehNama);
  t.status=status;
  t.diubahPada=Date.now();
  if(!ledWrite(list)) throw new Error('Ledger tidak bisa disimpan di browser ini.');
  try{ yoSyncQueue([id]); }catch(e){}
  return t;
}
function batalkanTransaksi(id,oleh,alasan,olehId,olehNama){
  const list=ledList();
  const t=list.find(x=>x.id===id);
  if(!t) throw new Error('Transaksi tidak ditemukan.');
  if(t.status==='Dibatalkan') throw new Error('Transaksi sudah dibatalkan.');
  t.status='Dibatalkan';
  t.dibatalkanOleh=['pembeli','penjual','sistem','admin'].indexOf(oleh)>=0?oleh:'admin';
  t.dibatalkanOlehId=String(olehId||'admin');
  t.dibatalkanOlehNama=String(olehNama||'Pengguna');
  t.alasanBatal=String(alasan||'').trim().slice(0,120)||'Dibatalkan admin.';
  t.diubahPada=Date.now();
  if(!ledWrite(list)) throw new Error('Ledger tidak bisa disimpan di browser ini.');
  try{ yoSyncQueue([id]); }catch(e){}
  return t;
}
/* Aturan hitung terpusat: pendapatan & biaya hanya dari status Selesai.
   Menunggu & Dibatalkan tidak masuk laba; nilai Dibatalkan dilaporkan terpisah. */
function ledAgg(list){
  const out={rev:0,cost:0,laba:0,count:0,batalN:0,batalNilai:0,menungguN:0,
    by:{'YoPlus':0,'Biaya YoSecure':0,'Biaya operasional':0}};
  (list||[]).forEach(t=>{
    out.count++;
    const n=Math.abs(Number(t.nominal)||0);
    if(t.status==='Dibatalkan'){ out.batalN++; out.batalNilai+=n; return; }
    if(t.status==='Menunggu'){ out.menungguN++; return; }
    out.by[t.jenis]=(out.by[t.jenis]||0)+n;
    if(t.jenis==='Biaya operasional') out.cost+=n; else out.rev+=n;
  });
  out.laba=out.rev-out.cost;
  return out;
}
function ledMonthKey(iso){
  const d=new Date(iso);
  if(isNaN(d)) return '';
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
}
function ledMonthsList(){ return ['2026-07','2026-08','2026-09','2026-10','2026-11','2026-12']; }
function ledMonthLabel(ym){
  const names=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const [y,m]=String(ym).split('-');
  return (names[(Number(m)||1)-1]||ym)+' '+y;
}
function ledSort(list){ return (list||[]).slice().sort((a,b)=>String(b.tanggal).localeCompare(String(a.tanggal))||String(b.id).localeCompare(String(a.id))); }
/* ---------- Data contoh ledger (DATA CONTOH) ----------
   ±290 transaksi Jul–Des 2026 (Des hanya s.d. tanggal 10).
   Nama pengguna memakai nama yang sudah ada di data project + nama fiktif
   Indonesia. Tanpa KTP/rekening/telepon. Tidak menimpa data yang ada. */
function ledSeed(){
  if(ledRead().length) return;
  const USERS=['Nadia P.','Rafi A.','Maya S.','Dimas R.','Alya F.','Bima K.','Fikri H.','Salsa N.','Intan M.','Tegar P.','Rina S.','Sari W.','Rama T.','Putri L.','Fikri M.'];
  const ITEMS=['Buku Dasar Ilmu Tanah','Kalkulator Scientific','Jaket Almamater','Modul Praktikum Fisika','Tas Laptop','Buku Kalkulus Purcell'];
  const KLS=[['Kalkulus Dasar','Nadia P.'],['Excel untuk Skripsi','Ardi K.'],['TOEFL Reading Sprint','Maya S.']];
  let s=11;
  const rnd=()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const other=b=>{ let x; do{ x=pick(USERS); }while(x===b); return x; };
  const iso=(m,d)=>new Date(Date.UTC(2026,m,d,9,0,0)).toISOString();
  const list=[]; let seq=0;
  const push=t=>{ list.push(ledNorm(Object.assign({id:'TRX-'+String(++seq).padStart(4,'0')},t))); };
  const decide=(t,m,d,kind)=>{
    // status: dibatalkan ±9%, menunggu hanya akhir November/Desember
    const r=rnd();
    if(r<0.09){
      t.status='Dibatalkan';
      let oleh;
      if(kind==='YoPlus') oleh=rnd()<0.5?'sistem':'pembeli';
      else oleh=(r<0.03?'sistem':(r<0.06?'pembeli':'penjual'));
      t.dibatalkanOleh=oleh;
      t.dibatalkanOlehNama=oleh==='sistem'?'Sistem':(kind==='Biaya YoSecure'?(oleh==='pembeli'?t.pihakNama:t.lawanNama):t.pihakNama);
      t.dibatalkanOlehId=oleh;
      t.alasanBatal=oleh==='pembeli'?pick(['Berubah pikiran sebelum membayar','Salah memilih barang','Menemukan harga lebih murah']):
                    oleh==='penjual'?pick(['Barang sudah tidak tersedia','Tidak bisa bertemu di jadwal yang dipilih','Barang rusak sebelum serah terima']):
                    (kind==='YoPlus'?'Pembayaran gagal':'Tidak dikonfirmasi dalam 24 jam');
      return;
    }
    if(m>=10&&d>=8&&rnd()<0.22){ t.status='Menunggu'; return; }
    t.status='Selesai';
  };
  for(let m=6;m<=11;m++){
    const days=[31,31,30,31,30,31][m-6]; // Jul..Des 2026
    const dCap=(m===11)?10:days;         // Des berjalan s.d. tanggal 10
    // biaya operasional (3 baris per bulan)
    [['Hosting dan database',150000],['Domain dan email',80000],['Alat kerja',120000]].forEach(o=>{
      push({tanggal:iso(m,1+Math.floor(rnd()*Math.min(5,dCap))),jenis:'Biaya operasional',
        pihakId:'ops',pihakNama:'—',keterangan:'Biaya operasional: '+o[0],nominal:o[1],status:'Selesai'});
    });
    // YoPlus
    const plusCount=[10,14,20,26,30,12][m-6];
    for(let i=0;i<plusCount;i++){
      const b=pick(USERS), tahunan=rnd()<0.06, d=1+Math.floor(rnd()*dCap);
      const t={tanggal:iso(m,d),jenis:'YoPlus',pihakId:'u',pihakNama:b,keterangan:'Langganan YoPlus '+(tahunan?'tahunan':'bulanan'),nominal:tahunan?288000:29000,refId:'YP-'};
      decide(t,m,d,'YoPlus');
      push(t);
    }
    // Biaya YoSecure
    const secCount=[12,20,28,36,44,16][m-6];
    for(let i=0;i<secCount;i++){
      const b=pick(USERS), fee=2000+Math.floor(rnd()*4)*1000, d=1+Math.floor(rnd()*dCap);
      const t={tanggal:iso(m,d),jenis:'Biaya YoSecure',pihakId:'b',pihakNama:b,lawanId:'p'};
      if(rnd()<0.7){ t.lawanNama=other(b); t.keterangan='Pesanan YoMarket · '+pick(ITEMS); }
      else { const k=pick(KLS); const bb=(b===k[1])?other(k[1]):b; t.pihakNama=bb; t.lawanNama=k[1]; t.keterangan='Kelas · '+k[0]; }
      t.nominal=fee;
      decide(t,m,d,'Biaya YoSecure');
      push(t);
    }
  }
  ledWrite(list);
  // Contoh agregasi ke konsol (project tidak punya test runner)
  try{ console.log('[Ledger] contoh agregasi 2026-12:', ledAgg(list.filter(t=>ledMonthKey(t.tanggal)==='2026-12'))); }catch(e){}
}
/* ---------- Panel Admin YoConnect (#/admin) ----------
   PENTING: penjaga peran admin ini hanya di FRONTEND (prototype).
   Sebelum dipakai dengan pengguna sungguhan, pengecekan peran WAJIB
   dipindahkan ke server. */
function admCounts(){
  let sengketa=0, verifikasi=0;
  try{ sengketa=dspRows().filter(r=>r.status==='menunggu').length; }catch(e){}
  try{ verifikasi=vfqRows().filter(r=>r.status==='menunggu').length; }catch(e){}
  return {sengketa, verifikasi, pending:yoSyncPending()};
}
function admHead(title,sub){
  return `<div class="adm-ph"><div><h1>${esc(title)}</h1>${sub?`<p>${esc(sub)}</p>`:''}</div></div>`;
}
function admEmpty(title,desc){
  return `<div class="adm-empty"><b>${esc(title)}</b><span>${esc(desc)}</span></div>`;
}
