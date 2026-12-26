/* ---------- Bottom sheet menu (HP) ---------- */
const menuGroups=[
  ['Jelajahi',[['study','YoStudy','book'],['competition','YoCompetition','trophy'],['skill','YoSkill','skill'],['consult','YoConsult','chat'],['pilot','Campus Pilot UNRI','shield']]],
  ['Pengembangan',[['match','YoMatch & Kelas','search'],['hub','Competition Hub','trophy'],['workspace','Ruang saya','calendar'],['portfolio','YoPortfolio','user']]],
  ['Aktivitas',[['orders','Pesanan saya','orders'],['chat','YoChat','chat']]],
  ['Akun & keamanan',[['verify','YoVerify','shield'],['plus','Keanggotaan','star']]]
];

function menuHTML(){
  return `<div class="menu-backdrop" onclick="closeMenuSheet()"></div>
  <div class="menu-sheet" role="dialog" aria-modal="true" aria-label="Menu navigasi">
    <div class="menu-grab" aria-hidden="true"></div>
    <div class="menu-head"><h2>Menu</h2><button class="menu-x" type="button" aria-label="Tutup menu" onclick="closeMenuSheet()">✕</button></div>
    <div class="menu-body">
      ${menuGroups.map(([title,items])=>`<div class="menu-label">${title}</div>${items.map(([p,l,i])=>`<button class="menu-item ${page===p?'active':''}" type="button" onclick="closeMenuSheet();nav('${p}')">${icon(i)}<span>${l}</span></button>`).join('')}`).join('')}
    </div>
  </div>`;
}

function openMenuSheet(){
  const r=document.getElementById('menuroot');
  if(!r) return;
  r.innerHTML=menuHTML();
  r.classList.add('open');
  document.body.style.overflow='hidden';
  const x=r.querySelector('.menu-x');
  if(x) x.focus({preventScroll:true});
}

function closeMenuSheet(){
  const r=document.getElementById('menuroot');
  if(!r) return;
  r.classList.remove('open');
  r.innerHTML='';
  document.body.style.overflow='';
}

function placeTabpill(animate){
  const bar=document.getElementById('mobilebottom');
  if(!bar) return;
  const pill=bar.querySelector('.tabpill');
  const act=bar.querySelector('.tabb.active');
  if(!pill) return;
  if(!act){pill.style.opacity='0';return;}
  const br=bar.getBoundingClientRect(), ar=act.getBoundingClientRect();
  if(!br.width||!ar.width) return;
  const cs=getComputedStyle(bar);
  const base=br.left+parseFloat(cs.borderLeftWidth||0);
  if(!animate) pill.style.transition='none';
  pill.style.width=ar.width+'px';
  pill.style.transform=`translateX(${(ar.left-base).toFixed(1)}px)`;
  pill.style.opacity='1';
  if(!animate) requestAnimationFrame(()=>{pill.style.transition=''});
}

function searchHint(){
  const i=document.getElementById('search');
  if(!i) return;
  i.placeholder=matchMedia('(max-width:900px)').matches?'Cari…':'Cari tutor, mentor, layanan atau barang…';
}

function mobileNav(){
  const bar=document.getElementById('mobilebottom');
  if(!bar) return;
  searchHint();
  if(!bar.dataset.built){
    bar.dataset.built='1';
    bar.innerHTML=`<span class="tabpill" aria-hidden="true"></span>`+mobtabs.map(([p,l,i])=>`<button class="tabb" data-page="${p}" aria-label="${l}" title="${l}" onclick="handleTab('${p}')"><span class="tabb-ico">${icon(i)}</span><span class="tabb-lbl">${l}</span></button>`).join('');
    bar.querySelectorAll('.tabb').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
    placeTabpill(false);
    bindBarSwipe(bar);
    addEventListener('resize',()=>{placeTabpill(false);searchHint()},{passive:true});
    addEventListener('orientationchange',()=>{placeTabpill(false);searchHint()},{passive:true});
    return;
  }
  bar.querySelectorAll('.tabb').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
  requestAnimationFrame(()=>placeTabpill(true));
}

function setBarHidden(hide){
  const bar=document.getElementById('mobilebottom');
  const handle=document.getElementById('tabhandle');
  if(!bar||!handle) return;
  bar.classList.remove('dragging');
  bar.style.transform='';bar.style.opacity='';
  bar.classList.toggle('hidden',!!hide);
  handle.classList.toggle('show',!!hide);
  if(!hide) requestAnimationFrame(()=>placeTabpill(false));
}

function bindBarSwipe(bar){
  let sx=0,sy=0,dx=0,drag=false,moved=false,suppress=false;
  const reset=()=>{bar.classList.remove('dragging');bar.style.transform='';bar.style.opacity=''};
  bar.addEventListener('pointerdown',e=>{
    if(bar.classList.contains('hidden')) return;
    sx=e.clientX;sy=e.clientY;dx=0;drag=true;moved=false;
    bar.classList.add('dragging');
  });
  addEventListener('pointermove',e=>{
    if(!drag) return;
    dx=e.clientX-sx;
    const dy=e.clientY-sy;
    if(!moved){
      if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)) moved=true;
      else if(Math.abs(dy)>10){drag=false;reset();return;}
      else return;
    }
    if(dx<=0){bar.style.transform='';bar.style.opacity='';return;}
    const w=bar.getBoundingClientRect().width;
    bar.style.transform=`translateX(${Math.min(dx,w)}px)`;
    bar.style.opacity=String(Math.max(0.12,1-dx/(w*0.85)));
  },{passive:true});
  addEventListener('pointerup',()=>{
    if(!drag) return;
    drag=false;
    const dist=dx,swipe=moved;
    suppress=swipe;
    moved=false;
    if(swipe&&dist>60){reset();setBarHidden(true);}
    else reset();
    setTimeout(()=>{suppress=false},80);
  });
  addEventListener('pointercancel',()=>{drag=false;moved=false;reset()});
  bar.addEventListener('click',e=>{
    if(!suppress) return;
    e.preventDefault();
    e.stopPropagation();
    suppress=false;
  },true);
}

function compDate(days){return new Date(Date.now()+days*864e5).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}
function compShort(days){return new Date(Date.now()+days*864e5).toLocaleDateString('id-ID',{day:'numeric',month:'short'})}
function compUrg(days){return days<=7?{cls:'urg'}:days<=21?{cls:'soon'}:{cls:'calm'}}
function kv(k,v){return `<div class="kv"><span>${esc(k)}</span><b>${esc(v)}</b></div>`}

function compRow(c){
  const u=compUrg(c.days);
  return `<article class="comp">
    <div class="comp-ico">${icon('trophy')}</div>
    <div style="min-width:0">
      <div class="comp-title">${esc(c.title)}</div>
      <div class="comp-meta"><span class="pill gray" style="margin-right:6px">${esc(c.level)}</span>${esc(c.host)} · Tim ${esc(c.team)} · Hadiah ${esc(c.prize)}</div>
    </div>
    <div class="comp-dead">
      <span class="dl ${u.cls}">Sisa ${c.days} hari</span>
      <span class="small muted">${compDate(c.days)}</span>
    </div>
    ${btn('Lihat detail',`compDetail('${c.id}')`,'ghost')}
  </article>`;
}

function compCard(c){
  const u=compUrg(c.days);
  const fund=/pendanaan/i.test(c.prize||'');
  const val=fund?String(c.prize).replace(/^Pendanaan\s*/i,''):c.prize;
  return `<a class="comp2" href="#" onclick="compDetail('${c.id}');return false" aria-label="Lihat detail ${esc(c.title)}">
    <div class="c2-top">
      <span class="c2-ico">${icon('trophy')}</span>
      <div class="c2-id">
        <div class="c2-title">${esc(c.title)}</div>
        <div class="c2-meta">${esc(c.host)} · ${esc(c.level)} · Tim ${esc(c.team)}</div>
      </div>
      <span class="c2-arrow" aria-hidden="true">›</span>
    </div>
    <div class="c2-foot">
      <div class="c2-left">
        <div class="c2-lbl">${fund?'Dana pendanaan':'Hadiah'}</div>
        <div class="c2-prize">${esc(val)}</div>
      </div>
      <div class="c2-dead">
        <span class="dl ${u.cls}">Sisa ${c.days} hari</span>
        <span class="c2-date">Tutup ${compDate(c.days)}</span>
      </div>
    </div>
  </a>`;
}

function compDetail(id){
  const c=comps.find(x=>x.id===id);if(!c) return;
  const u=compUrg(c.days);
  cdOpenId=c.id;
  modal(esc(c.title),`
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:14px">
      <span class="pill gray">${esc(c.level)}</span>
      <span class="dl ${u.cls}">Sisa ${c.days} hari</span>
      <span class="pill teal">Deadline ${compDate(c.days)}</span>
    </div>
    <p class="small muted" style="margin:0 0 16px">${esc(c.desc)}</p>
    <div class="grid two" style="gap:8px;margin-bottom:16px">
      ${kv('Penyelenggara',c.host)}${kv('Ukuran tim',c.team)}${kv('Hadiah',c.prize)}${kv('Biaya','Gratis')}
    </div>
    <div class="eyebrow">Kebutuhan tim</div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0 16px">${c.needs.map(n=>`<span class="pill gray">${esc(n)}</span>`).join('')}</div>
    <div class="eyebrow">Tahapan</div>
    <ol class="steps">${c.steps.map(s=>`<li><span><b>${esc(s.t)}</b><span class="small muted">${esc(s.d)}</span></span></li>`).join('')}</ol>
    <div style="height:1px;background:var(--line);margin:18px 0"></div>
    <div class="hub-d cd-g" id="cdHubBody">${cdHubInner(c)}</div>
    <div class="row" style="gap:8px;margin-top:18px;flex-wrap:wrap">
      ${btn('Cari mentor',`openMentorLomba('${c.id}')`,'soft')}
      ${remindRow(c)}
    </div>`);
}
function cdRefresh(id){
  const c=comps.find(x=>String(x.id)===String(id||'')); if(!c) return;
  const box=document.getElementById('cdHubBody');
  if(box) box.innerHTML=cdHubInner(c);
  else compDetail(id);
}

/* ===== Tim lomba (Competition Hub) =====
   SIMULASI SATU BROWSER: seluruh tim lomba disimpan sebagai satu daftar
   di localStorage kunci "yoc_teams". Data lamaran, anggota, dan obrolan
   ikut di objek tim; preferensi per pengguna (pengingat, centang checklist,
   notifikasi) disimpan di yoc_data:<username>. Versi sungguhan butuh
   database bersama + aturan akses, bukan localStorage perangkat. */
const TEAM_KEY='yoc_teams';
let cdOpenId='';
function teamUid(p){ return p+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function teamDB(){ try{ const v=JSON.parse(localStorage.getItem(TEAM_KEY)); return Array.isArray(v)?v:[]; }catch(e){ return []; } }
function teamsWrite(list){ try{ localStorage.setItem(TEAM_KEY,JSON.stringify(list)); }catch(e){ toast('Data tim tidak tersimpan di perangkat ini.'); } }
function getTeams(lombaId){ return teamDB().filter(t=>!lombaId||t.lombaId===lombaId); }
function getTeam(id){ return teamDB().find(t=>t.id===id)||null; }
function saveTeam(team){ if(!team||!team.id) return null; const list=teamDB(); const i=list.findIndex(t=>t.id===team.id); if(i>=0) list[i]=team; else list.push(team); teamsWrite(list); return team; }

function teamSizeOf(c){ const m=String((c&&c.team)||'').match(/\d+/g); return m?Math.max.apply(null,m.map(Number)):3; }
function teamFilled(t){ return (t&&Array.isArray(t.anggota))?t.anggota.length:0; }
function teamSisa(t){ return Math.max(0,(Number(t&&t.kapasitas)||0)-teamFilled(t)); }
function teamFull(t){ return !t||t.status==='penuh'||t.status==='bubar'||teamSisa(t)<=0; }
function teamClosed(t){ return !t||t.status==='ditutup'||t.status==='penuh'||t.status==='bubar'; }
function teamDeadlinePassed(c){ return Number((c&&c.days)!=null?c.days:0)<=0; }
function teamIsKetua(t){ return !!(t&&t.ketua&&t.ketua.id===matchMe()); }
function teamIsMember(t){ return !!(t&&Array.isArray(t.anggota)&&t.anggota.some(a=>a.id===matchMe())); }
function teamMyTeam(lombaId){ return getTeams(lombaId).find(t=>teamIsKetua(t)||teamIsMember(t))||null; }
function teamMyLamaran(t){ if(!t||!Array.isArray(t.lamaran)) return null; const mine=t.lamaran.filter(l=>l.userId===matchMe()); return mine.length?mine[mine.length-1]:null; }
function teamOpenRoles(t){ const out=[]; const anggota=(t&&Array.isArray(t.anggota))?t.anggota:[]; (t&&Array.isArray(t.peran)?t.peran:[]).forEach(r=>{ const fill=anggota.filter(a=>a.peran===r.nama).length; if(fill<Math.max(1,Number(r.slot)||1)) out.push({nama:r.nama,slot:Math.max(1,(Number(r.slot)||1)-fill)}); }); return out; }
function teamSeed(lombaId){
  const c=comps.find(x=>x.id===lombaId); if(!c) return;
  const list=teamDB();
  if(list.some(t=>t.lombaId===lombaId&&t.seed)) return;
  const cap=teamSizeOf(c);
  const needs=(c.needs||[]).slice();
  const seeds=[
    {nama:'Tim Cakra',ketua:{id:'u_dimas',nama:'Dimas R.',verified:true},role:needs[0]||'Anggota',desc:'Tim lintas kampus, fokus riset dan presentasi.'},
    {nama:'Sagara Team',ketua:{id:'u_alya',nama:'Alya F.',verified:true},role:needs[1]||needs[0]||'Anggota',desc:'Butuh rekan disiplin untuk tahap final.'}
  ];
  seeds.forEach((s,i)=>{
    if(list.some(t=>t.lombaId===lombaId&&t.nama===s.nama)) return;
    list.push({id:'seed_'+lombaId+'_'+i,lombaId,nama:s.nama,ketua:s.ketua,kapasitas:cap,status:'terbuka',peran:[{nama:s.role,slot:Math.max(1,cap-1)}],desc:s.desc,dibuatPada:Date.now(),seed:true,anggota:[{id:s.ketua.id,nama:s.ketua.nama,peran:'Ketua',bergabungPada:Date.now()}],lamaran:[],obrolan:[]});
  });
  teamsWrite(list);
}
/* Preferensi per pengguna (pengingat, checklist, notifikasi) di yoc_data:<user>. */
function teamPrefs(){ try{ const d=yocRead(yocUser()); return (d&&d.teams&&typeof d.teams==='object')?d.teams:{}; }catch(e){ return {}; } }
function teamPrefSave(patch){ try{ const u=yocUser(); const d=yocRead(u); d.teams=Object.assign({},(d.teams||{}),patch||{}); savePortfolio(u,d); }catch(e){ toast('Preferensi tidak tersimpan di perangkat ini.'); } }
function teamReminders(id){ try{ const r=(teamPrefs().reminders||{})[id]; return Array.isArray(r)?r:[]; }catch(e){ return []; } }
function teamNotifs(lombaId){ try{ const a=teamPrefs().notifs; return (Array.isArray(a)?a:[]).filter(n=>!lombaId||n.lombaId===lombaId).slice(0,3); }catch(e){ return []; } }
function teamNotifPush(lombaId,text){ const p=teamPrefs(); const arr=Array.isArray(p.notifs)?p.notifs.slice():[]; arr.unshift({id:teamUid('nf'),lombaId,text,ts:Date.now()}); teamPrefSave({notifs:arr.slice(0,12)}); }
function teamNotifClear(nid){ const p=teamPrefs(); const arr=(Array.isArray(p.notifs)?p.notifs:[]).filter(n=>n.id!==nid); teamPrefSave({notifs:arr}); if(cdOpenId) cdRefresh(cdOpenId); }
function teamCheckState(lombaId){ try{ const c=(teamPrefs().checks||{})[lombaId]; return (c&&typeof c==='object')?c:{}; }catch(e){ return {}; } }
function teamStageDue(c,i){ const n=((c&&c.steps)||[]).length||1; return compShort(Math.round((Number(c&&c.days)||0)*((i+1)/n))); }
function teamCheckHTML(c,t){ const st=teamCheckState(c.id); const steps=(c&&c.steps)||[]; return `<ul class="tm-check">${steps.map((s,i)=>`<li class="${st[i]?'on':''}"><button class="tm-checkbtn" type="button" onclick="teamCheckToggle('${c.id}',${i},'${t.id}')" aria-pressed="${!!st[i]}">${st[i]?'✓':''}</button><span class="tm-stept"><b>${esc(s.t)}</b><small>Tenggat ${esc(teamStageDue(c,i))} · ${esc(s.d)}</small></span></li>`).join('')}</ul>`; }
function teamCheckToggle(lombaId,i,teamId){ const p=teamPrefs(); const checks=Object.assign({},(p.checks||{})); const cur=Object.assign({},(checks[lombaId]||{})); if(cur[i]) delete cur[i]; else cur[i]=true; checks[lombaId]=cur; teamPrefSave({checks}); if(document.getElementById('tmSpaceBody')) openTeamSpace(teamId); else cdRefresh(lombaId); }

function cdTeamAction(t,c){
  const dl=teamDeadlinePassed(c);
  if(teamIsKetua(t)) return `<button class="hub-btn hub-btn-s" type="button" onclick="openManageTeam('${t.id}')">Kelola</button>`;
  const lam=teamMyLamaran(t);
  if(lam&&lam.status==='menunggu') return `<span class="tm-footbtns"><button class="hub-btn hub-btn-s" type="button" disabled>Lamaran terkirim</button><button class="hub-btn hub-btn-s tm-cancel" type="button" onclick="teamCancelApp('${t.id}')">Batalkan</button></span>`;
  if(teamIsMember(t)||(lam&&lam.status==='diterima')) return `<button class="hub-btn hub-btn-s" type="button" onclick="openTeamSpace('${t.id}')">Anggota</button>`;
  if(dl) return `<button class="hub-btn hub-btn-s" type="button" disabled>Pendaftaran ditutup</button>`;
  if(teamFull(t)||t.status!=='terbuka') return `<button class="hub-btn hub-btn-s" type="button" disabled>Tim penuh</button>`;
  return `<button class="hub-btn hub-btn-s" type="button" onclick="applyToTeam('${t.id}')">Lamar</button>`;
}
function cdTeamCard(t,c){
  const roles=(t.peran||[]).map(r=>`<span class="hub-role">${esc(r.nama)}</span>`).join('');
  const verif=(t.ketua&&t.ketua.verified)?`<span class="vbadge">${icon('shield')}<span>Verified</span></span>`:'';
  const need=(t.status==='terbuka'&&!teamFull(t))?('Butuh <b>'+teamSisa(t)+' orang</b>'):('<b>'+(teamFull(t)?'Tim penuh':t.status==='ditutup'?'Rekrutmen ditutup':'—')+'</b>');
  return `<article class="hub-card tm-card">
    <div class="hub-cardtop"><span class="hub-tag">${esc(c.level||'Lomba')}</span><span class="tm-slot${teamFull(t)?' full':''}">${teamFilled(t)}/${t.kapasitas}</span></div>
    <h3 class="hub-cardtitle">${esc(t.nama)}</h3>
    <div class="hub-who"><span class="hub-av">${esc(roomInit(t.ketua&&t.ketua.nama))}</span>${esc(t.ketua&&t.ketua.nama)}${verif}</div>
    <div class="hub-roles">${roles||'<span class="hub-role">Terbuka</span>'}</div>
    ${t.desc?`<p class="tm-desc">${esc(t.desc)}</p>`:''}
    <div class="hub-cardfoot"><span class="hub-need">${need}</span>${cdTeamAction(t,c)}</div>
  </article>`;
}
function cdRuangSaya(c,my){
  if(!my){
    const pend=getTeams(c.id).map(t=>({t,l:teamMyLamaran(t)})).filter(x=>x.l&&x.l.status==='menunggu');
    if(!pend.length) return '';
    return `<div class="cd-my"><div class="cd-my-lab">Ruang saya</div>${pend.map(x=>`<div class="tm-myteam"><div class="tm-myhead"><b>${esc(x.t.nama)}</b><span class="tm-pill tm-pill-k">Menunggu</span></div><div class="tm-myfoot"><button class="btn ghost" type="button" onclick="teamCancelApp('${x.t.id}')">Batalkan lamaran</button></div></div>`).join('')}</div>`;
  }
  const status=my.status==='penuh'?'<span class="tm-pill tm-pill-k">Penuh</span>':my.status==='ditutup'?'<span class="tm-pill">Rekrutmen ditutup</span>':'';
  return `<div class="cd-my"><div class="cd-my-lab">Ruang saya · tim kamu</div>
    <div class="tm-myteam">
      <div class="tm-myhead"><b>${esc(my.nama)}</b><span class="tm-slot${teamFull(my)?' full':''}">${teamFilled(my)}/${my.kapasitas}</span>${status}</div>
      <p class="tm-desc">${esc(my.desc||'Belum ada deskripsi.')}</p>
      <div class="tm-myfoot"><button class="btn soft" type="button" onclick="openTeamSpace('${my.id}')">Ruang tim</button>${teamIsKetua(my)?`<button class="btn ghost" type="button" onclick="openManageTeam('${my.id}')">Kelola</button>`:''}</div>
      <div class="tm-sec"><h4>Checklist tahapan</h4>${teamCheckHTML(c,my)}</div>
    </div></div>`;
}
function cdHubInner(c){
  teamSeed(c.id);
  const my=teamMyTeam(c.id);
  const all=getTeams(c.id).filter(t=>t.status!=='bubar');
  const rekrut=all.filter(t=>!my||t.id!==my.id);
  const nf=teamNotifs(c.id);
  const dl=teamDeadlinePassed(c);
  const cta=dl?`<button class="hub-btn cd-cta" type="button" disabled>Pendaftaran ditutup</button>`:`<button class="hub-btn cd-cta" type="button" onclick="openCreateTeam('${c.id}')">Buat tim</button>`;
  const empty=`<div class="cd-empty"><span>Belum ada tim. Jadilah yang pertama.</span>${cta}</div>`;
  const addBtn=(!dl&&!my)?`<button class="hub-btn hub-btn-s" type="button" onclick="openCreateTeam('${c.id}')">+ Buat tim</button>`:'';
  return `${nf.length?`<div class="cd-notif">${nf.map(n=>`<div class="tm-nf"><b>Info</b><span>${esc(n.text)}</span><button type="button" onclick="teamNotifClear('${n.id}')" aria-label="Tutup">×</button></div>`).join('')}</div>`:''}
    ${cdRuangSaya(c,my)}
    <div class="hub-shead"><h2 class="hub-stitle">Tim sedang merekrut <span class="hub-count">${rekrut.length}</span></h2>${addBtn}</div>
    <div class="hub-grid cd-grid">${rekrut.map(t=>cdTeamCard(t,c)).join('')||empty}</div>
    <p class="cd-hint">Tim disimpan di perangkat ini (simulasi satu browser). Versi nyata butuh basis data bersama.</p>`;
}
function teamPlusModal(fitur){
  fmLastFocus=document.activeElement;
  modal('Fitur untuk YoPlus',`<p class="tm-plusmsg">${esc(fitur)} hanya tersedia untuk anggota YoPlus. Upgrade untuk membuka alur tim lomba.</p><div class="tm-actions"><button class="btn ghost" type="button" onclick="closeModal()">Nanti</button><button class="btn" type="button" onclick="closeModal();nav('plus')">Lihat Keanggotaan</button></div>`,'tm-modal');
  modalFocus();
}
function tmRecalc(cap){
  const f=document.querySelector('.tm-form'); if(!f) return;
  const cap2=Number(cap)||3;
  const total=1+[].slice.call(f.querySelectorAll('[name=need]')).map(cb=>{ if(!cb.checked) return 0; const row=cb.closest('.tm-role'); const n=row?row.querySelector('input[type=number]'):null; return Math.max(1,parseInt(n&&n.value,10)||1); }).reduce((a,b)=>a+b,0);
  const tot=document.getElementById('tmTotal'); if(tot) tot.innerHTML='Total anggota <b>'+total+'</b> / '+cap2+' (termasuk ketua)';
  const err=document.getElementById('tmErr'); const sub=f.querySelector('button[type=submit]');
  if(total>cap2){ if(err) err.textContent='Total melebihi batas '+cap2+' orang.'; if(sub) sub.disabled=true; }
  else { if(err) err.textContent=''; if(sub) sub.disabled=false; }
}
function openCreateTeam(id){
  const c=comps.find(x=>x.id===id); if(!c) return;
  if(!isPremium()) return teamPlusModal('Membuat tim');
  if(teamDeadlinePassed(c)) return toast('Pendaftaran ditutup.');
  if(teamMyTeam(id)) return toast('Kamu sudah punya tim aktif di lomba ini.');
  const cap=teamSizeOf(c);
  const needs=(c.needs||[]).slice();
  fmLastFocus=document.activeElement;
  modal('Buat tim',`<form class="tm-form" onsubmit="createTeam(event,'${id}')">
    <label class="tm-lbl" for="tmNama">Nama tim <small>wajib</small></label>
    <input class="tm-in" id="tmNama" data-autofocus required maxlength="40" placeholder="mis. Tim Cakra">
    <label class="tm-lbl" for="tmKetua">Peran ketua</label>
    <input class="tm-in" id="tmKetua" maxlength="30" placeholder="mis. Ketua / Penulis">
    <div class="tm-lbl">Peran yang dicari <small>dari kebutuhan tim lomba</small></div>
    <div class="tm-roles">${needs.length?needs.map(n=>`<div class="tm-role"><label class="tm-rolechk"><input type="checkbox" name="need" value="${esc(n)}" onchange="tmRecalc(${cap})"> <span>${esc(n)}</span></label><span class="tm-slotin">slot <input type="number" min="1" max="${cap-1}" value="1" onchange="tmRecalc(${cap})"></span></div>`).join(''):'<p class="tm-none">Lomba ini tidak mencantumkan kebutuhan peran.</p>'}</div>
    <div class="tm-total" id="tmTotal">Total anggota <b>1</b> / ${cap} (termasuk ketua)</div>
    <div class="tm-err" id="tmErr"></div>
    <label class="tm-lbl" for="tmDesc">Deskripsi singkat</label>
    <textarea class="tm-in tm-ta" id="tmDesc" maxlength="240" placeholder="Visi tim, gaya kerja, atau apa yang kamu cari."></textarea>
    <div class="tm-actions"><button class="btn ghost" type="button" onclick="closeModal()">Batal</button><button class="btn" type="submit">Buat tim</button></div>
  </form>`,'tm-modal');
  modalFocus();
  tmRecalc(cap);
}
function createTeam(ev,id){
  ev.preventDefault();
  const c=comps.find(x=>x.id===id); if(!c) return;
  if(!isPremium()) return teamPlusModal('Membuat tim');
  if(teamMyTeam(id)){ closeModal(); toast('Kamu sudah punya tim aktif di lomba ini.'); return; }
  const cap=teamSizeOf(c);
  const f=ev.target;
  const nama=(f.querySelector('#tmNama').value||'').trim();
  if(!nama){ const e=document.getElementById('tmErr'); if(e) e.textContent='Nama tim wajib diisi.'; return; }
  const peranKetua=(f.querySelector('#tmKetua').value||'').trim()||'Ketua';
  const peran=[].slice.call(f.querySelectorAll('[name=need]')).filter(cb=>cb.checked).map(cb=>{ const row=cb.closest('.tm-role'); const n=row?row.querySelector('input[type=number]'):null; return {nama:cb.value,slot:Math.max(1,parseInt(n&&n.value,10)||1)}; });
  const total=1+peran.reduce((a,b)=>a+b.slot,0);
  if(total>cap){ const e=document.getElementById('tmErr'); if(e) e.textContent='Total melebihi batas '+cap+' orang.'; return; }
  const desc=(f.querySelector('#tmDesc').value||'').trim();
  const me={id:matchMe(),nama:matchMyName(),verified:false};
  const team={id:teamUid('tm'),lombaId:id,nama,ketua:me,kapasitas:cap,status:'terbuka',peran,desc,dibuatPada:Date.now(),anggota:[{id:me.id,nama:me.nama,peran:peranKetua,bergabungPada:Date.now()}],lamaran:[],obrolan:[{me:false,from:'Sistem',t:'Tim '+nama+' dibuat. Ajak rekan bergabung!',at:'Baru saja'}]};
  saveTeam(team);
  closeModal(); cdRefresh(id); toast('Tim '+nama+' dibuat.');
  teamChatSyncAll();
  teamSimulateApplication(team.id);
}
function teamPortoRingkas(){ try{ const p=poLoad(); const pe=(p.pengalaman||[]).length, ke=(p.keterampilan||[]).length, dd=(p.pendidikan||[]).length; if(pe+ke+dd) return {ada:true,teks:pe+' pengalaman · '+ke+' keterampilan'}; }catch(e){} return {ada:false}; }
function applyToTeam(id){
  const t=getTeam(id); if(!t) return;
  const c=comps.find(x=>x.id===t.lombaId); if(!c) return;
  if(!isPremium()) return teamPlusModal('Melamar tim');
  if(teamDeadlinePassed(c)) return toast('Pendaftaran ditutup.');
  if(teamIsKetua(t)||teamIsMember(t)) return toast('Kamu sudah di tim ini.');
  if(teamFull(t)||t.status==='penuh') return toast('Tim ini sudah penuh.');
  if(t.status!=='terbuka') return toast('Rekrutmen tim ditutup.');
  if(teamMyLamaran(t)) return toast('Lamaranmu sudah terkirim.');
  if(teamMyTeam(c.id)) return toast('Kamu sudah punya tim di lomba ini.');
  const roles=teamOpenRoles(t);
  const p=teamPortoRingkas();
  fmLastFocus=document.activeElement;
  modal('Lamar ke '+esc(t.nama),`<form class="tm-form" onsubmit="submitApply(event,'${id}')">
    <div class="tm-mhead"><b>${esc(t.nama)}</b><span class="tm-slot">${teamFilled(t)}/${t.kapasitas}</span></div>
    ${t.desc?`<p class="tm-desc" style="margin-top:6px">${esc(t.desc)}</p>`:''}
    <div class="tm-lbl">Pilih peran</div>
    <div class="tm-roles-row">${roles.length?roles.map((r,i)=>`<label class="tm-rad"><input type="radio" name="peran" value="${esc(r.nama)}" ${i===0?'checked':''}> <span>${esc(r.nama)}</span></label>`).join(''):`<label class="tm-rad"><input type="radio" name="peran" value="Anggota" checked> <span>Anggota</span></label>`}</div>
    <label class="tm-lbl" for="tmPesan">Pesan singkat</label>
    <textarea class="tm-in tm-ta" id="tmPesan" maxlength="240" placeholder="Kenapa kamu cocok untuk peran ini?"></textarea>
    ${p.ada?`<div class="tm-porto"><b>Lampirkan YoPortfolio</b><span>${esc(p.teks)}</span><label class="tm-rolechk" style="margin-top:6px"><input type="checkbox" id="tmPorto" checked> <span>Sertakan portofolio saat melamar</span></label></div>`:`<div class="tm-porto"><b>YoPortfolio belum lengkap</b><span>Lengkapi portofolio agar lamaranmu lebih kuat.</span><button class="btn ghost tm-mini" type="button" onclick="closeModal();nav('portfolio')">Lengkapi YoPortfolio</button></div>`}
    <div class="tm-actions"><button class="btn ghost" type="button" onclick="closeModal()">Batal</button><button class="btn" type="submit">Kirim lamaran</button></div>
  </form>`,'tm-modal');
  modalFocus();
}
function submitApply(ev,id){
  ev.preventDefault();
  const t=getTeam(id); if(!t) return;
  const c=comps.find(x=>x.id===t.lombaId); if(!c) return;
  if(!isPremium()) return teamPlusModal('Melamar tim');
  if(teamFull(t)||t.status!=='terbuka'){ closeModal(); toast('Tim ini sudah penuh.'); return; }
  const f=ev.target;
  const pr=f.querySelector('[name=peran]:checked');
  const peran=pr?pr.value:'Anggota';
  const pesan=(f.querySelector('#tmPesan').value||'').trim();
  const portoEl=f.querySelector('#tmPorto');
  const p=teamPortoRingkas();
  const lam={id:teamUid('lm'),userId:matchMe(),nama:matchMyName(),peran,pesan,porto:(p.ada&&(!portoEl||portoEl.checked))?p.teks:'Tanpa portofolio',status:'menunggu',dibuatPada:Date.now()};
  t.lamaran=t.lamaran||[]; t.lamaran.push(lam);
  saveTeam(t);
  closeModal(); cdRefresh(c.id);
  toast('Lamaran terkirim. Menunggu keputusan ketua.');
  teamSimulateDecision(t.id,lam.id);
}
function teamCancelApp(id){
  const t=getTeam(id); if(!t) return;
  const lam=teamMyLamaran(t);
  if(!lam||lam.status!=='menunggu') return toast('Tidak ada lamaran menunggu.');
  t.lamaran=t.lamaran.filter(l=>l.id!==lam.id); saveTeam(t);
  cdRefresh(t.lombaId); toast('Lamaran dibatalkan.');
}
function openManageTeam(id){
  const t=getTeam(id); if(!t) return;
  if(!teamIsKetua(t)) return toast('Hanya ketua yang bisa mengelola tim.');
  const c=comps.find(x=>x.id===t.lombaId)||{};
  fmLastFocus=document.activeElement;
  modal('Kelola tim',`<div id="tmManageBody">${teamManageBody(t,c)}</div>`,'tm-modal');
  modalFocus();
}
function teamManageBody(t,c){
  const menunggu=(t.lamaran||[]).filter(l=>l.status==='menunggu');
  const anggota=(t.anggota||[]);
  const st=t.status==='penuh'?'Penuh':t.status==='ditutup'?'Rekrutmen ditutup':t.status==='bubar'?'Dibubarkan':'Terbuka';
  return `<div class="tm-mhead"><b>${esc(t.nama)}</b><span class="tm-slot${teamFull(t)?' full':''}">${teamFilled(t)}/${t.kapasitas}</span><span class="tm-pill ${t.status==='terbuka'?'ok':''}">${st}</span></div>
  <p class="tm-desc" style="margin-top:6px">${esc(t.desc||'')}</p>
  <div class="tm-sec"><h4>Anggota (${anggota.length})</h4><div class="tm-people">${anggota.map(a=>`<div class="tm-person"><span class="room-av">${esc(roomInit(a.nama))}</span><span class="nm"><b>${esc(a.nama)}${a.id===t.ketua.id?' · ketua':''}</b><small>${esc(a.peran||'Anggota')}</small></span></div>`).join('')}</div></div>
  <div class="tm-sec"><h4>Lamaran masuk (${menunggu.length})</h4>${menunggu.length?menunggu.map(l=>`<div class="tm-app"><div class="tm-apphead"><b>${esc(l.nama)}</b><small>${esc(l.peran)}</small></div>${l.pesan?`<p class="tm-appmsg">${esc(l.pesan)}</p>`:''}<p class="tm-appporto">Portofolio: ${esc(l.porto||'Tanpa portofolio')}</p><div class="tm-appbtns"><button class="btn" type="button" onclick="decideApplication('${t.id}','${l.id}',true)">Terima</button><button class="btn ghost" type="button" onclick="decideApplication('${t.id}','${l.id}',false)">Tolak</button></div></div>`).join(''):'<p class="tm-none">Belum ada lamaran baru.</p>'}</div>
  <div class="tm-sec"><h4>Aksi</h4><div class="tm-myfoot"><button class="btn ghost" type="button" onclick="teamToggleRecruit('${t.id}')">${t.status==='ditutup'?'Buka rekrutmen':'Tutup rekrutmen'}</button><button class="btn ghost tm-danger" type="button" onclick="teamLeave('${t.id}')">${(ketuaSolo(t)?'Bubarkan tim':'Keluar tim')}</button></div></div>`;
}
function ketuaSolo(t){ return (t.anggota||[]).filter(a=>a.id!==t.ketua.id).length===0; }
function decideApplication(teamId,lamId,terima){
  const t=getTeam(teamId); if(!t||!teamIsKetua(t)) return;
  const a=(t.lamaran||[]).find(l=>l.id===lamId); if(!a||a.status!=='menunggu') return;
  if(terima){
    if(teamFull(t)){ toast('Slot tim sudah penuh.'); return; }
    a.status='diterima';
    t.anggota=t.anggota||[];
    t.anggota.push({id:a.userId,nama:a.nama,peran:a.peran,bergabungPada:Date.now()});
    t.obrolan=t.obrolan||[];
    t.obrolan.push({me:false,from:a.nama,t:'Terima kasih sudah menerima aku di tim!',at:'Baru saja'});
    if(teamFull(t)) t.status='penuh';
    saveTeam(t); teamChatSyncAll();
    toast('Lamaran diterima. Slot bertambah.');
  } else { a.status='ditolak'; saveTeam(t); toast('Lamaran ditolak.'); }
  openManageTeam(teamId);
}
function teamToggleRecruit(id){
  const t=getTeam(id); if(!t||!teamIsKetua(t)) return;
  if(teamFull(t)&&t.status!=='ditutup'){ toast('Tim sudah penuh.'); return; }
  t.status=(t.status==='ditutup')?(teamFull(t)?'penuh':'terbuka'):'ditutup';
  saveTeam(t);
  closeModal(); cdRefresh(t.lombaId);
  toast(t.status==='ditutup'?'Rekrutmen ditutup.':'Rekrutmen dibuka.');
}
function teamLeave(id){
  const t=getTeam(id); if(!t) return;
  const ketua=teamIsKetua(t);
  const msg=ketua&&!ketuaSolo(t)?('Keluar dari tim '+t.nama+'? Kepemimpinan pindah ke anggota terlama.'):(ketua?'Bubarkan tim '+t.nama+'? Tindakan ini tidak bisa dibatalkan.':('Keluar dari tim '+t.nama+'?'));
  if(!confirm(msg)) return;
  if(ketua){
    const sisa=(t.anggota||[]).filter(a=>a.id!==t.ketua.id).sort((a,b)=>(a.bergabungPada||0)-(b.bergabungPada||0));
    if(!sisa.length){ t.status='bubar'; saveTeam(t); closeModal(); if(cdOpenId===t.lombaId) cdRefresh(t.lombaId); teamChatSyncAll(); toast('Tim dibubarkan.'); return; }
    const next=sisa[0];
    t.ketua={id:next.id,nama:next.nama,verified:next.verified};
    t.anggota=sisa;
    t.obrolan=(t.obrolan||[]).concat([{me:false,from:'Sistem',t:next.nama+' kini ketua tim.',at:'Baru saja'}]);
    saveTeam(t); closeModal(); if(cdOpenId===t.lombaId) cdRefresh(t.lombaId); teamChatSyncAll();
    toast('Kepemimpinan pindah ke '+next.nama+'.');
    return;
  }
  t.anggota=(t.anggota||[]).filter(a=>a.id!==matchMe());
  saveTeam(t); closeModal(); if(cdOpenId===t.lombaId) cdRefresh(t.lombaId); teamChatSyncAll();
  toast('Kamu keluar dari tim.');
}
function openTeamSpace(id){
  const t=getTeam(id); if(!t) return;
  if(!teamIsKetua(t)&&!teamIsMember(t)) return toast('Ruang tim hanya untuk anggota.');
  fmLastFocus=document.activeElement;
  modal('Ruang tim · '+esc(t.nama),`<div id="tmSpaceBody">${teamSpaceBody(t,comps.find(x=>x.id===t.lombaId)||{})}</div>`,'tm-modal');
  modalFocus();
}
function tmChatHTML(t){
  const msgs=(t.obrolan||[]).slice(-30);
  return `<div class="tm-chat">${msgs.length?msgs.map(m=>`<div class="tm-msg${m.me?' me':''}"><b>${esc(m.me?'Kamu':(m.from||'Anggota'))}</b><span>${esc(m.t)}</span></div>`).join(''):'<p class="tm-none">Belum ada pesan.</p>'}</div>`;
}
function tmAnggotaHTML(t){
  return `<div class="tm-people">${(t.anggota||[]).map(a=>`<div class="tm-person"><span class="room-av">${esc(roomInit(a.nama))}</span><span class="nm"><b>${esc(a.nama)}${a.id===t.ketua.id?' · ketua':''}</b><small>${esc(a.peran||'Anggota')}</small></span></div>`).join('')}</div>`;
}
function teamSpaceBody(t,c){
  return `<div class="tm-mhead"><b>${esc(t.nama)}</b><span class="tm-slot${teamFull(t)?' full':''}">${teamFilled(t)}/${t.kapasitas}</span></div>
  <div class="tm-sec"><h4>Checklist tahapan</h4>${teamCheckHTML(c,t)}</div>
  <div class="tm-sec"><h4>Obrolan tim</h4>${tmChatHTML(t)}
    <form class="tm-chatform" onsubmit="teamChatSend(event,'${t.id}')"><input id="tmChatIn" maxlength="240" placeholder="Tulis pesan untuk tim…" autocomplete="off"><button class="btn" type="submit">Kirim</button></form>
  </div>
  <div class="tm-sec"><h4>Anggota</h4>${tmAnggotaHTML(t)}</div>
  <div class="tm-actions"><button class="btn ghost" type="button" onclick="closeModal()">Tutup</button>${teamIsKetua(t)?`<button class="btn soft" type="button" onclick="closeModal();openManageTeam('${t.id}')">Kelola tim</button>`:''}</div>`;
}
function teamChatSend(ev,id){
  ev.preventDefault();
  const t=getTeam(id); if(!t) return;
  const inp=document.getElementById('tmChatIn'); if(!inp) return;
  const v=(inp.value||'').trim(); if(!v) return;
  t.obrolan=t.obrolan||[]; t.obrolan.push({me:true,from:matchMyName(),t:v,at:'Baru saja'});
  saveTeam(t); teamChatSyncAll(); inp.value='';
  const body=document.getElementById('tmSpaceBody'); if(body) body.innerHTML=teamSpaceBody(t,comps.find(x=>x.id===t.lombaId)||{});
  const ch=document.querySelector('.tm-chat'); if(ch) ch.scrollTop=ch.scrollHeight;
}
function mentorUntukLomba(c){
  const base=tutors.filter(t=>t.cat==='competition');
  const keys=((c&&c.needs)||[]).map(n=>String(n).toLowerCase().split(/\s+/)[0]).filter(Boolean);
  const hit=base.filter(t=>keys.some(k=>((t.title||'')+' '+(t.desc||'')).toLowerCase().indexOf(k)>=0));
  return (hit.length?hit:base).slice(0,4);
}
function openMentorLomba(id){
  const c=comps.find(x=>x.id===id); if(!c) return;
  const ms=mentorUntukLomba(c);
  const av='width:32px;height:32px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;flex:none;';
  fmLastFocus=document.activeElement;
  modal('Mentor untuk '+esc(c.title),`<div class="tm-mentors">${ms.length?ms.map(m=>`<div class="tm-mentor"><span style="${av}background:${m.color||'var(--hub-av-bg)'};color:${m.ink||'var(--hub-av-ink)'}">${esc(m.initial||roomInit(m.name))}</span><span class="nm"><b>${esc(m.name)}</b><small>${esc(m.title||'')}</small></span><span class="tm-price">${rupiah(m.rate)}</span><button class="btn soft tm-mini" type="button" onclick="closeModal();book('${m.id}')">Pesan sesi</button></div>`).join(''):'<p class="tm-none">Belum ada mentor untuk kategori ini.</p>'}</div>
  <p class="cd-hint">Pemesanan memakai alur YoSecure: dana ditahan sampai sesi selesai.</p>
  <div class="tm-actions"><button class="btn ghost" type="button" onclick="closeModal()">Tutup</button></div>`,'tm-modal');
  modalFocus();
}
function teamSimulateApplication(teamId){
  setTimeout(()=>{
    try{
      const t=getTeam(teamId); if(!t||t.status!=='terbuka'||teamFull(t)) return;
      const roles=teamOpenRoles(t); if(!roles.length) return;
      const fake=[{id:'u_fikri',nama:'Fikri M.'},{id:'u_salsa',nama:'Salsa N.'},{id:'u_bima',nama:'Bima K.'}];
      const who=fake[Math.floor(Math.random()*fake.length)];
      if((t.lamaran||[]).some(l=>l.userId===who.id)) return;
      const peran=roles[0].nama;
      t.lamaran=t.lamaran||[];
      t.lamaran.push({id:teamUid('lm'),userId:who.id,nama:who.nama,peran,pesan:'Aku tertarik bergabung dan bisa bantu bagian '+String(peran).toLowerCase()+'.',porto:'2 pengalaman · 3 keterampilan',status:'menunggu',dibuatPada:Date.now()});
      saveTeam(t);
      teamNotifPush(t.lombaId,who.nama+' melamar ke tim '+t.nama+'.');
      toast('Lamaran baru masuk untuk tim '+t.nama+'.');
      if(cdOpenId===t.lombaId) cdRefresh(t.lombaId);
    }catch(e){}
  },8000);
}
function teamSimulateDecision(teamId,lamId){
  setTimeout(()=>{
    try{
      const t=getTeam(teamId); if(!t) return;
      const a=(t.lamaran||[]).find(l=>l.id===lamId); if(!a||a.status!=='menunggu') return;
      const acc=(t.status==='terbuka'&&!teamFull(t));
      a.status=acc?'diterima':'ditolak';
      if(acc){
        t.anggota=t.anggota||[]; t.anggota.push({id:a.userId,nama:a.nama,peran:a.peran,bergabungPada:Date.now()});
        t.obrolan=t.obrolan||[]; t.obrolan.push({me:false,from:t.ketua.nama,t:'Selamat bergabung, '+a.nama+'!',at:'Baru saja'});
        if(teamFull(t)) t.status='penuh';
      }
      saveTeam(t); teamChatSyncAll();
      teamNotifPush(t.lombaId,acc?('Lamaranmu diterima di tim '+t.nama+'.'):('Lamaranmu ditolak di tim '+t.nama+'.'));
      toast(acc?'Lamaran diterima!':'Lamaran ditolak.');
      if(cdOpenId===t.lombaId) cdRefresh(t.lombaId);
    }catch(e){}
  },12000);
}
function teamChatSyncAll(){
  try{
    teamDB().filter(t=>t.status!=='bubar'&&(teamIsKetua(t)||teamIsMember(t))).forEach(t=>{
      const id='team_'+t.id;
      const last=(t.obrolan&&t.obrolan.length)?t.obrolan[t.obrolan.length-1].t:'Tim siap berkolaborasi.';
      const msgs=(t.obrolan||[]).map(m=>({me:!!m.me,from:m.me?undefined:m.from,t:m.t,at:m.at||'Baru saja'}));
      const members=(t.anggota||[]).map(a=>a.nama);
      const ch=demoChats.find(x=>x.id===id);
      if(ch){ ch.n=t.nama; ch.i=roomInit(t.nama); ch.last=last; ch.msgs=msgs; ch.members=members; }
      else demoChats.unshift({id,n:t.nama,i:roomInit(t.nama),last,t:'Baru saja',unread:0,bg:'#e7efff',ink:'#1d4ed8',group:true,members,msgs});
    });
  }catch(e){}
}

