/* ---------- YoVerify Level 1: progres verifikasi disimpan di perangkat ---------- */
const VERIFY_KEY='yoVerifyV1';
function loadVerify(){
  try{
    const v=JSON.parse(localStorage.getItem(VERIFY_KEY));
    if(v&&v.steps&&typeof v.steps==='object'){
      const steps={};
      Object.keys(v.steps).forEach(k=>{
        const s=v.steps[k];
        if(s&&typeof s==='object'&&Number.isInteger(s.at)) steps[k]={at:s.at,note:String(s.note||''),data:s.data||{}};
      });
      return {steps};
    }
  }catch(e){}
  return {steps:{}};
}
let verifyData=loadVerify();
function verifySave(){ try{ localStorage.setItem(VERIFY_KEY,JSON.stringify(verifyData)); }catch(e){ toast('Data verifikasi tidak tersimpan.'); } }
function verifyCount(){ return Object.keys(verifyData.steps).length; }
function verifyNote(i){
  const s=verifyData.steps[i];
  if(!s) return '';
  return new Date(s.at).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
}

let state={...defaults,guest:true,verified:0};
/* adminTab harus siap sebelum yoplusRoute() dipanggil (route #/admin menulis adminTab). */
let adminTab='dashboard', admSideOpen=false, admMonth='2026-12';
let page='home',filter='Semua',q='',talent='Semua';
let profileTab='profil', ordersTab='beli', walletShow=false, walletAct='semua', walletNav=false;
let admTx={q:'',bulan:'semua',status:'semua',jenis:'semua',page:1,detail:'',batal:'',armT:0};
let dspTab='semua', dspArm=null, dspArmT=0;
let vfqTab='semua', vfqArm=null, vfqArmT=0, vfqRev='';
let ug={q:'',peran:'semua',langganan:'semua',page:1};
const UG_PAG=20;
let mkt={q:'',cat:'Semua',cond:'Semua',sort:'baru'};
const rupiah=n=>'Rp'+Number(n).toLocaleString('id-ID');
const ringkas=n=>{const v=Number(n||0);if(v>=1000000)return 'Rp'+(v/1000000).toFixed(1).replace('.0','')+'jt';if(v>=1000)return 'Rp'+Math.round(v/1000)+'rb';return 'Rp'+v;};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function toast(t){let el=document.getElementById('toast');el.textContent=t;el.classList.remove('hidden');clearTimeout(window.tt);window.tt=setTimeout(()=>el.classList.add('hidden'),3500)}
let navStack=[];
function nav(p){
  if(page==='plus-sukses'){ yoplusLeave(); }
  if(p!==page){ navStack.push(page); if(navStack.length>30) navStack.shift(); }
  if(p==='profile'&&!walletNav) profileTab='profil';
  walletNav=false;
  page=p;filter='Semua';q='';const s=document.getElementById('search'); if(s) s.value='';render();window.scrollTo({top:0,behavior:'instant'})
}
function goBack(){
  let target='home';
  while(navStack.length){ const p=navStack.pop(); if(p&&p!=='plus'){ target=p; break; } }
  page=target;filter='Semua';q='';const s=document.getElementById('search'); if(s) s.value='';
  render();window.scrollTo({top:0,behavior:'instant'});
}
function providerReady(){ return !state.guest && (state.admin || (state.verified||0)>=5); }
function providerAccount(){ return providerReady() || (Array.isArray(state.offers)&&state.offers.length>0); }
function openWalletTab(){
  if(!providerAccount()){ toast('Fitur ini untuk penyedia jasa terverifikasi'); nav('profile'); return; }
  walletNav=true; profileTab='saldo'; nav('profile');
}
function setProfileTab(t){ profileTab=providerAccount()&&t==='saldo'?'saldo':'profil'; render(); }
function setOrdersTab(t){ ordersTab=(t==='incoming'&&providerAccount())?'incoming':(t==='jual'?'jual':'beli'); render(); }
const eyeIco=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/></svg>`;
const eyeOffIco=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6c1.9 0 3.6.5 5 1.3M22 12s-3.5 6-10 6c-1.9 0-3.6-.5-5-1.3"/><path d="M3 3l18 18M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>`;
function toggleWallet(){ walletShow=!walletShow; render(); }
function setWalletAct(t){ walletAct=(t==='tarik'||t==='sesi')?t:'semua'; render(); }
function becomeProvider(){
  if(state.guest){ auth(); return; }
  if(providerReady()){ nav('portfolio'); toast('Kamu sudah terverifikasi. Kelola layanan dan portofolio penyedia jasa.'); return; }
  nav('verify');
}
function handleTab(p){ if(p==='profile'){ openSheet('me'); return; } if(p==='menu'){ openMenuSheet(); return; } nav(p); }
function section(title,sub,act=''){return `<div class="sectionhead"><div><h2>${title}</h2><p class="muted">${sub}</p></div>${act}</div>`}
function navLocked(p){ return ((p==='workspace'&&!canWorkspace())||(p==='hub'&&!canHub())||(p==='portfolio'&&!canPortfolio())); }
function navitem(p,label,i){return `<button class="nav ${page===p?'active':''}" onclick="nav('${p}')">${icon(i)}${label}${navLocked(p)?`<span class="nav-lock" aria-label="Khusus Pilot atau YoPlus">${icon('lock')}</span>`:''}</button>`}

// Fungsi bantuan diletakkan di atas agar bisa dipanggil fungsi lain
function btn(l, a, s='') { return `<button class="btn ${s}" onclick="${a}">${l}</button>`; }

function layout(){
  document.getElementById('sidebar').innerHTML=`
    <div class="brand"><span class="logo">Yo</span><span>Yo<b>Connect</b></span></div>
    <div class="navlabel">JELAJAHI</div>
    ${navitem('home','Beranda','home')}
    ${services.map(s=>navitem(s.id,s.name,s.icon)).join('')}
    ${navitem('pilot','Campus Pilot UNRI','shield')}

    <div class="navlabel">PENGEMBANGAN</div>
    ${navitem('match','YoMatch & Kelas','search')}
    ${navitem('hub','Competition Hub','trophy')}
    ${navitem('workspace','Ruang saya','calendar')}
    ${navitem('portfolio','YoPortfolio','user')}

    <div class="navlabel">AKTIVITAS</div>
    ${navitem('orders','Pesanan saya','orders')}
    ${navitem('chat','YoChat','chat')}

    <div class="navlabel">AKUN & KEAMANAN</div>
    ${navitem('verify','YoVerify','shield')}
    ${navitem('plus','Keanggotaan','star')}
    <button class="nav" onclick="openSheet('me')">${icon('user')}Profil saya</button>

    <div class="sidebottom">
      <div class="minicard">
        <div class="row">${icon('star')}<strong>${isPremium()?'YoPlus aktif':(ypExpired()?'YoPlus berakhir':'Jadi YoPlus')}</strong>${isPremium()?'<span class="yp-chip">YoPlus</span>':''}</div>
        <p>${isPremium()?`Sisa ${ypDaysLeft()} hari · sampai ${ypDateShort(ypUntilRaw())}`:'Satu langganan, lebih banyak peluang.'}</p>
        ${btn(isPremium()?'Kelola langganan':(ypExpired()?'Perpanjang':'Upgrade ke YoPlus'),"nav('plus')",isPremium()?'soft':'')}
      </div>
    </div>
  `;
  document.getElementById('topright').innerHTML=
    `<button class="tact themebtn" type="button" aria-label="Ganti tema" onclick="toggleTheme()">${icon(document.documentElement.dataset.theme==='dark'?'sun':'moon')}</button>`+
    (state.guest
      ? btn('Masuk / Daftar','auth()')
      : `<div class="selfmenu-wrap"><button class="whoami" onclick="event.stopPropagation();toggleSelfMenu()" aria-haspopup="menu" aria-expanded="false" aria-label="Menu akun saya"><div class="portrait" style="width:34px;height:34px;font-size:12px;background:#dbeafe;color:#1d4ed8">${selfAvatarHTML()}</div><span style="font-weight:600">${state.profile}</span>${isPremium()?`<span class="yp-chip" title="YoPlus aktif sampai ${esc(ypDateShort(ypUntilRaw()))}">YoPlus</span>`:''}</button><div class="selfmenu" id="selfmenu" role="menu" hidden><button class="selfmenu-item" type="button" role="menuitem" onclick="closeSelfMenu();openSheet('me')">Profil saya</button><button class="selfmenu-item danger" type="button" role="menuitem" onclick="closeSelfMenu();logoutConfirm()">Keluar</button></div></div>`);
  mobileNav();
}

const mobtabs=[['home','Beranda','home'],['market','Market','bag'],['orders','Pesanan','orders'],['profile','Profil','user'],['menu','Menu','menu']];

