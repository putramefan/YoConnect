/* ---------- Keluar: konfirmasi, sesi, dan penjaga rute ---------- */
function toggleSelfMenu(){
  const m=document.getElementById('selfmenu'); if(!m) return;
  const willOpen=m.hidden;
  m.hidden=!willOpen;
  const b=m.parentElement?m.parentElement.querySelector('.whoami'):null;
  if(b) b.setAttribute('aria-expanded',willOpen?'true':'false');
}
function closeSelfMenu(){
  const m=document.getElementById('selfmenu'); if(!m) return;
  m.hidden=true;
  const b=m.parentElement?m.parentElement.querySelector('.whoami'):null;
  if(b) b.setAttribute('aria-expanded','false');
}
document.addEventListener('click',e=>{
  const m=document.getElementById('selfmenu');
  if(m&&!m.hidden&&!(e.target.closest&&e.target.closest('.selfmenu-wrap'))) closeSelfMenu();
});
function logoutConfirm(){
  modal('Keluar dari YoConnect?',`
    <p class="logout-txt">Kamu perlu masuk lagi untuk mengakses akunmu.</p>
    <div class="logout-actions">
      <button class="pfp-btn" type="button" onclick="closeModal()">Batal</button>
      <button class="pfp-btn danger solid" type="button" onclick="doLogout()">Keluar</button>
    </div>
  `,'logoutmodal');
}
async function doLogout(){
  closeModal(); closeSelfMenu();
  await logout();
  try{ history.replaceState({},'',location.protocol==='file:'?location.pathname:'/'); }catch(e){}
  toast('Kamu sudah keluar');
  showAuthGate('L');
}
/* Rute khusus akun (admin) tidak boleh dihidupkan lagi lewat Back setelah keluar. */
addEventListener('popstate',function(){
  if(state.guest&&(page==='admin'||String(location.hash||'').indexOf('#/admin')===0)){
    try{ history.replaceState({},'',location.protocol==='file:'?location.pathname:'/'); }catch(e){}
    page='home'; render();
  }
});
function upgrade(){ if(state.guest){ auth(); return; } nav('plus'); }
async function submitBooking(e,id,title,rate){
  e.preventDefault();
  const f=new FormData(e.target);
  const detail=`${f.get('mode')} · ${f.get('date')} ${f.get('time')} · ${f.get('topic')}`;
  const t=[...tutors,...(state.offers||[])].find(x=>x.id===id)||{};
  const topic=String(f.get('topic')||'').trim();
  const nilai=Number(rate)||t.rate||0;
  /* Pesanan tetap dibuat lokal walau API demo tidak tersedia (mis. dibuka tanpa
     server.py), supaya pembelian tidak pernah hilang dari catatan. */
  try{ const out=await api('order',{id,detail}); state={...defaults,...out}; }catch(err){ /* offline: lanjut lokal */ }
  try{
    const ses=escAdd({title:(topic||title||'Sesi')+' · '+(t.name||'Penyedia'),provider:t.name||'Penyedia',mode:f.get('mode'),date:f.get('date'),time:f.get('time'),topic,rate:nilai});
    // Integrasi ledger (aman-gagal): catat Biaya YoSecure (2%) dari booking ini.
    try{
      const fee=Math.round(nilai*ESCROW_FEE);
      if(fee>0) tambahTransaksi({tanggal:new Date().toISOString(),jenis:'Biaya YoSecure',pihakId:'me',pihakNama:state.profile||'Pembeli',lawanId:id,lawanNama:t.name||'Penyedia',refId:ses.id,keterangan:'Booking jasa · '+(topic||title||'sesi')+' · nilai '+rupiah(nilai),nominal:fee,status:'Menunggu'});
    }catch(e){}
    closeModal();render();toast('Pesanan dibuat. Dana ditahan YoSecure.');nav('orders');
  }catch(err){toast(err.message)}
}

async function verifyStep(i){try{let out=await api('verify',{step:i});state={...defaults,...out};render();toast('Tahap verifikasi selesai.');}catch(e){toast(e.message)}}
