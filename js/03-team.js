/* ---------- Ingatkan saya: pengingat per pengguna (H-7/H-3/H-1) ---------- */
function remindRow(c){
  const on=teamReminders(c.id);
  if(!on.length) return btn('Ingatkan saya',`openRemind('${c.id}')`,'ghost');
  return `<div class="rm-row">
    <button class="btn soft" type="button" onclick="remindOff('${c.id}')" aria-pressed="true">✓ Pengingat aktif</button>
    <span class="small muted">${on.map(d=>'H-'+d).join(', ')} sebelum deadline</span>
  </div>`;
}
function openRemind(id){
  const c=comps.find(x=>x.id===id); if(!c) return;
  if(teamDeadlinePassed(c)) return toast('Pendaftaran ditutup.');
  const cur=teamReminders(id);
  fmLastFocus=document.activeElement;
  modal('Ingatkan saya',`<p class="tm-desc" style="margin-top:0">Pilih waktu pengingat sebelum <b>${esc(compDate(c.days))}</b> (deadline ${esc(c.title)}).</p>
  <form class="tm-form" onsubmit="saveRemind(event,'${id}')">
    ${[7,3,1].map(o=>`<label class="tm-role" style="justify-content:flex-start;gap:10px"><span class="tm-rolechk"><input type="checkbox" name="h" value="${o}" ${cur.indexOf(o)>=0?'checked':''}> <span>H-${o}</span></span><span class="small muted">${esc(compShort(Math.max(0,c.days-o)))}</span></label>`).join('')}
    <div class="tm-actions"><button class="btn ghost" type="button" onclick="closeModal()">Batal</button><button class="btn" type="submit">Simpan</button></div>
  </form>`,'tm-modal');
  modalFocus();
}
function saveRemind(ev,id){
  ev.preventDefault();
  const days=[].slice.call(ev.target.querySelectorAll('[name=h]')).filter(x=>x.checked).map(x=>Number(x.value)).sort((a,b)=>b-a);
  const p=teamPrefs(); const rem=Object.assign({},(p.reminders||{}));
  if(days.length) rem[id]=days; else delete rem[id];
  teamPrefSave({reminders:rem});
  closeModal(); compDetail(id);
  toast(days.length?('Pengingat aktif: '+days.map(d=>'H-'+d).join(', ')+'.'):'Pengingat dimatikan.');
}
function remindOff(id){
  const p=teamPrefs(); const rem=Object.assign({},(p.reminders||{}));
  delete rem[id]; teamPrefSave({reminders:rem});
  compDetail(id); toast('Pengingat dimatikan.');
}






function tutorCard(t){
  const x=tutorExtra[t.id]||{};
  const ini=t.initial||String(t.name||'?').split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
  const sub=[t.title||t.desc||x.major||'Layanan komunitas', x.sem?'Smt '+x.sem:''].filter(Boolean).join(' · ');
  return `<article class="card tcard">
    <div class="tcard-top" role="button" tabindex="0" onclick="openSheet('tutor','${t.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openSheet('tutor','${t.id}')}" aria-label="Lihat profil ${esc(t.name)}">
      <div class="portrait" style="background:${t.color||'#e4edff'};color:${t.ink||'#235fdd'}">${esc(ini)}</div>
      <div class="tcard-id">
        <h3 class="tcard-name">${esc(t.name||'Talenta baru')}</h3>
        <div class="tcard-sub">${esc(sub)}</div>
      </div>
      <span class="tcard-rate" title="Rating rata-rata">★ ${esc(t.rating||'4,9')}</span>
    </div>
    ${(x.skills||[]).length?`<div class="skills">${x.skills.map(s=>`<span class="skillchip">${esc(s)}</span>`).join('')}</div>`:''}
    <div class="tcard-foot">
      <div class="price">${ringkas(t.rate||0)}</div>
      ${btn('Chat',`book('${t.id}')`)}
    </div>
  </article>`;
}

function wrapWords(text, max) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = []; let line = '';
  for (const w of words) {
    if (line && (line + ' ' + w).length > max) { lines.push(line); line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) lines.push(line);
  return lines;
}

function bookCover(p) {
  const c = p.cover || {};
  const id = 'bk' + String(p.id || 'x').replace(/[^a-z0-9]/gi, '');
  const title = (c.title || p.title || 'Buku').toUpperCase();
  const lines = wrapWords(title, 9).slice(0, 3);
  const maxLen = Math.max(4, ...lines.map(l => l.length));
  const size = Math.min(34, Math.round(185 / maxLen));
  const lh = Math.round(size * 1.12);
  const blockH = lines.length * lh;
  const startY = 96 + Math.max(0, Math.round((74 - blockH) / 2)) + size;
  const note = wrapWords(c.note || '', 46).slice(0, 2);
  return `<svg viewBox="0 0 240 320" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(p.title)}">
  <defs>
    <filter id="${id}c" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="turbulence" baseFrequency="0.08" numOctaves="3" seed="11" result="t"/>
      <feDisplacementMap in="SourceGraphic" in2="t" scale="13" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <pattern id="${id}p" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(7)">
      <path d="M0 22 L22 0 L44 22 L22 44 Z" fill="#c99a62" stroke="#6d4526" stroke-width="2.4"/>
    </pattern>
    <radialGradient id="${id}h" cx="0.3" cy="0.12" r="0.95">
      <stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="${id}k"><rect x="26" y="200" width="188" height="100" rx="4"/></clipPath>
  </defs>
  <rect width="240" height="320" fill="#f7e6c4"/>
  <rect x="8" y="8" width="224" height="304" fill="none" stroke="#8a5a33" stroke-width="1.1"/>
  <circle cx="120" cy="32" r="10" fill="none" stroke="#8a5a33" stroke-width="1.2"/>
  <path d="M114 30a6 6 0 0 1 11 3" fill="none" stroke="#8a5a33" stroke-width="1.2"/>
  <text x="120" y="58" text-anchor="middle" font-family="-apple-system,'Segoe UI',sans-serif" font-size="9.5" font-weight="700" fill="#3a2a1c">${esc(c.author || 'Penulis')}</text>
  <text x="120" y="82" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="12.5" letter-spacing="2.2" fill="#8a5a33">${esc(c.kicker || (p.category || 'BUKU').toUpperCase())}</text>
  ${lines.map((l, i) => `<text x="120" y="${startY + i * lh}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="${size}" font-weight="700" letter-spacing="1.4" fill="#7d3413">${esc(l)}</text>`).join('')}
  ${note.map((n, i) => `<text x="120" y="${182 + i * 8.5}" text-anchor="middle" font-family="-apple-system,'Segoe UI',sans-serif" font-size="6.2" fill="#4a3524">${esc(n)}</text>`).join('')}
  <g clip-path="url(#${id}k)">
    <rect x="26" y="200" width="188" height="100" fill="#b98a54"/>
    <image href="assets/products/soil-texture.jpg" x="26" y="200" width="188" height="100" preserveAspectRatio="xMidYMid slice"/>
    <rect x="26" y="200" width="188" height="100" fill="#6b3a12" opacity=".18"/>
    <rect x="26" y="200" width="188" height="100" fill="url(#${id}h)"/>
  </g>
  <rect x="26" y="200" width="188" height="100" rx="4" fill="none" stroke="#8a5a33" stroke-width="1"/>
</svg>`;
}

function calcArt(p) {
  const id = 'calc' + String(p.id || 'x').replace(/[^a-z0-9]/gi, '');
  const keys = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      keys.push(`<rect x="${90 + c * 29}" y="${120 + r * 25}" width="23" height="19" rx="5" fill="#3b4a5f" stroke="#26313f" stroke-width="1"/>`);
    }
  }
  return `<svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(p.title)}">
  <defs>
    <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1e2a3a"/><stop offset="1" stop-color="#0f1723"/>
    </linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d6e0c6"/><stop offset="1" stop-color="#b9c7a8"/>
    </linearGradient>
  </defs>
  <rect width="320" height="240" fill="#eef2f7"/>
  <ellipse cx="160" cy="212" rx="96" ry="12" fill="#102d50" opacity=".1"/>
  <rect x="62" y="26" width="196" height="184" rx="16" fill="url(#${id}g)" stroke="#0b1320" stroke-width="2"/>
  <rect x="74" y="38" width="172" height="20" rx="6" fill="#1a2432"/>
  <text x="160" y="52" text-anchor="middle" font-family="monospace" font-size="7.5" letter-spacing="1.6" fill="#7f93ad">SCIENTIFIC</text>
  <rect x="78" y="66" width="164" height="40" rx="7" fill="url(#${id}s)" stroke="#8b9a7c" stroke-width="1"/>
  <text x="234" y="93" text-anchor="end" font-family="monospace" font-size="17" font-weight="700" fill="#1c2a1a">3.1415926</text>
  <text x="86" y="82" font-family="monospace" font-size="7" fill="#4d5c44">DEG</text>
  ${keys.join('')}
</svg>`;
}

function genericArt(p) {
  const id = 'gen' + String(p.id || 'x').replace(/[^a-z0-9]/gi, '');
  return `<svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(p.title)}">
  <defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#e3ecfa"/><stop offset="1" stop-color="#c9dbf3"/>
  </linearGradient></defs>
  <rect width="320" height="240" fill="url(#${id}g)"/>
  <rect x="106" y="86" width="108" height="86" rx="12" fill="#f7fbff" stroke="#9bbbe2" stroke-width="2"/>
  <path d="M106 110h108" stroke="#9bbbe2" stroke-width="2"/>
  <path d="M136 86V70h48v16" fill="none" stroke="#9bbbe2" stroke-width="2"/>
  <circle cx="160" cy="146" r="14" fill="#2563eb" opacity=".16"/>
  <path d="m160 138 2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8z" fill="#2563eb"/>
</svg>`;
}

function productArt(p) {
  const cat = String(p.category || '').toLowerCase();
  if (p.art === 'book' || cat.includes('buku')) return bookCover(p);
  if (p.art === 'calc' || cat.includes('elektronik')) return calcArt(p);
  return genericArt(p);
}

function isPortrait(p) {
  return !!(p.imgPortrait || p.art === 'book' || String(p.category || '').toLowerCase().includes('buku'));
}

function productMedia(p) {
  if (p.img) {
    const fit = p.imgFit === 'contain' ? ' contain' : '';
    return `<div class="pmedia${fit}"><img src="${esc(p.img)}" alt="${esc(p.title)}" loading="lazy"></div>`;
  }
  return `<div class="pmedia">${productArt(p)}</div>`;
}

function productCard(p){
  const portrait = isPortrait(p) ? ' p-portrait' : '';
  return `<article class="card${portrait}">
    ${productMedia(p)}
    <div class="pcardtags"><span class="pill gray">${esc(p.condition)}</span><span class="pill teal">${esc(p.category)}</span></div>
    <h3 style="margin:0 0 4px;font-size:15px">${esc(p.title)}</h3>
    <p class="small muted" style="margin:0">${esc(p.location)}</p>
    <div class="price-row">
      <div class="price">${rupiah(p.price)}</div>
      ${btn('Beli',`buy('${p.id}')`)}
    </div>
  </article>`;
}

const heroAds=[
  {cls:'ad0',label:'YoConnect',title:'Satu koneksi.<br>Sejuta peluang.',sub:'Belajar dari talenta perguruan tinggi, berbagi keahlian, dan temukan peluang ekonomi dalam satu platform.',cta:null,act:null},
  {cls:'ad1',label:'YoMatch & Kelas',title:'Kelas kolektif.<br>Biaya dibagi rata.',sub:'Gabung kelas bersama mahasiswa lain. Dana ditahan YoSecure sampai sesi selesai.',cta:'Masuk YoMatch',act:"nav('match')"},
  {cls:'ad2',label:'Competition Hub',title:'Cari tim &<br>mentor lomba.',sub:'Dari esai sampai PKM, ada tim dan mentornya.',cta:'Lihat lomba',act:"nav('competition')"},
  {cls:'ad3',label:'YoPlus',title:'YoPlus<br>Rp29.000/bulan',sub:'Harga normal <s>Rp49.000</s> — hemat 40%. Buka YoWorkspace, Competition Hub, dan YoInsight.',cta:'Aktifkan YoPlus',act:"nav('plus')"}
];

function heroart(){
  return `<div class="adwrap">
    <div class="adrail" id="adrail">
      ${heroAds.map((a,i)=>`<article class="adslide ${a.cls}">
        <span class="adlabel">${a.label}</span>
        <h3>${a.title}</h3>
        <p>${a.sub}</p>
        ${a.cta?`<button class="adcta" type="button" onclick="${a.act}">${a.cta}</button>`:''}
        ${i===0?`<div class="adbtns">${homeButtons()}</div>`:''}
      </article>`).join('')}
    </div>
    <div class="addots" id="addots" aria-label="Sorotan YoConnect">
      ${heroAds.map((a,i)=>`<i class="${i?'':'on'}" data-i="${i}" aria-label="${a.label}"></i>`).join('')}
    </div>
  </div>`;
}

let adTimer=0;
function stopAds(){
  clearInterval(adTimer);adTimer=0;
  const rail=document.getElementById('adrail');
  if(rail&&rail.__adOff){rail.__adOff();rail.__adOff=null}
}

function initAds(){
  stopAds();
  const rail=document.getElementById('adrail');
  const dots=document.getElementById('addots');
  if(!rail||!dots) return;
  const slides=[...rail.querySelectorAll('.adslide')];
  const marks=[...dots.querySelectorAll('i')];
  if(!slides.length||!marks.length) return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let idx=0,glide=0;

  const sizeSlides=()=>{
    const w=rail.clientWidth;
    if(w) slides.forEach(s=>s.style.flexBasis=w+'px');
  };
  sizeSlides();

  const setIdx=i=>{
    idx=(i+slides.length)%slides.length;
    marks.forEach((d,k)=>d.classList.toggle('on',k===idx));
  };
  const clearGlide=()=>{clearTimeout(glide);glide=0};
  const go=i=>{
    const n=(i+slides.length)%slides.length;
    setIdx(n);
    clearGlide();
    if(!reduce){
      glide=setTimeout(clearGlide,1200);
      rail.scrollTo({left:n*rail.clientWidth,behavior:'smooth'});
      startTimer();
    }else{
      rail.scrollTo({left:n*rail.clientWidth,behavior:'auto'});
    }
  };
  const sync=()=>{
    if(!rail.clientWidth||glide) return;
    setIdx(Math.round(rail.scrollLeft/rail.clientWidth));
  };
  const startTimer=()=>{
    clearTimeout(adTimer);adTimer=0;
    if(reduce) return;
    adTimer=setTimeout(()=>{
      if(!rail.isConnected){stopAds();return}
      go(idx+1);
    },5000);
  };
  const onDown=()=>{clearTimeout(adTimer);adTimer=0;clearGlide()};
  const onUp=()=>startTimer();

  const onScrollEnd=()=>{if(glide){clearGlide();sync()}};
  const ro=window.ResizeObserver?new ResizeObserver(()=>{
    sizeSlides();
    if(rail.clientWidth) rail.scrollTo({left:idx*rail.clientWidth,behavior:'auto'});
  }):null;
  if(ro) ro.observe(rail);
  rail.addEventListener('scroll',sync,{passive:true});
  rail.addEventListener('scrollend',onScrollEnd);
  rail.addEventListener('pointerdown',onDown,{passive:true});
  rail.addEventListener('pointerup',onUp,{passive:true});
  rail.addEventListener('pointercancel',onUp,{passive:true});
  dots.addEventListener('click',e=>{
    const m=e.target.closest('i[data-i]');
    if(m) go(+m.dataset.i);
  });
  rail.__adOff=()=>{
    rail.removeEventListener('scroll',sync);
    rail.removeEventListener('scrollend',onScrollEnd);
    rail.removeEventListener('pointerdown',onDown);
    rail.removeEventListener('pointerup',onUp);
    rail.removeEventListener('pointercancel',onUp);
  };
  sync();
  startTimer();
}

function mhomeIntro(){
  const theme=document.documentElement.dataset.theme==='dark';
  return `<div class="mhome">
    <header class="mh-head">
      <button class="mh-logo" type="button" onclick="nav('home')" aria-label="YoConnect Beranda">Yo</button>
      <form class="mh-search" role="search" onsubmit="return mhomeSearch(event)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
        <input id="mhsearch" type="search" placeholder="Cari tutor, mentor, layanan…" aria-label="Cari">
      </form>
      <button class="mh-ib" type="button" onclick="nav('chat')" aria-label="Buka YoChat">${icon('chat')}<span class="mh-dot"></span></button>
      <button class="mh-ib themebtn" type="button" onclick="toggleTheme()" aria-label="${theme?'Aktifkan mode terang':'Aktifkan mode gelap'}">${icon(theme?'sun':'moon')}</button>
    </header>
    <div class="mh-bannerwrap">
      <div class="mh-banners" id="mhbn">
        ${heroAds.map((a,i)=>`<article class="mh-bn ${a.cls}">
          <span class="mh-lb">${a.label}</span>
          <h3>${a.title}</h3>
          <p>${a.sub}</p>
          ${a.cta?`<button class="mh-cta" type="button" onclick="${a.act}">${a.cta}</button>`:''}
          ${i===0?`<div class="mh-btns">${homeButtons()}</div>`:''}
        </article>`).join('')}
      </div>
      <div class="mh-dots" id="mhdots" aria-label="Sorotan YoConnect">
        ${heroAds.map((a,i)=>`<i class="${i?'':'on'}" data-i="${i}" aria-label="${a.label}"></i>`).join('')}
      </div>
    </div>
  </div>`;
}

function homeButtons(){
  return `<button class="pri" type="button" onclick="nav('study')">Temukan tutor</button>
    <button type="button" onclick="becomeProvider()">${providerReady()?'Kelola jasa saya':'Jadi penyedia jasa'}</button>`;
}

function mhomeSearch(e){
  e.preventDefault();
  const v=(document.getElementById('mhsearch').value||'').trim();
  const g=document.getElementById('search');
  if(g) g.value=v;
  if(v) toast('Pencarian "'+v+'" belum tersedia di demo.');
  return false;
}

let mhTimer=0;
function stopMhome(){ clearTimeout(mhTimer); mhTimer=0; }

function initMhome(){
  stopMhome();
  const rail=document.getElementById('mhbn'), dots=document.getElementById('mhdots');
  if(!rail||!dots) return;
  const slides=[...rail.querySelectorAll('.mh-bn')], marks=[...dots.querySelectorAll('i')];
  if(!slides.length||!marks.length) return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let idx=0;
  const size=()=>{ const w=rail.clientWidth; if(w) slides.forEach(s=>s.style.flexBasis=w+'px'); };
  size();
  const mark=i=>{ idx=(i+slides.length)%slides.length; marks.forEach((d,k)=>d.classList.toggle('on',k===idx)); };
  const go=i=>{ const n=(i+slides.length)%slides.length; mark(n); rail.scrollTo({left:n*(rail.clientWidth+12),behavior:reduce?'auto':'smooth'}); };
  const sync=()=>{ if(!rail.clientWidth) return; mark(Math.round(rail.scrollLeft/(rail.clientWidth+12))); };
  const start=()=>{ stopMhome(); if(!reduce) mhTimer=setTimeout(()=>{ if(!rail.isConnected){stopMhome();return} go(idx+1); start(); },5000); };
  rail.addEventListener('scroll',sync,{passive:true});
  rail.addEventListener('pointerdown',stopMhome,{passive:true});
  rail.addEventListener('pointerup',start,{passive:true});
  rail.addEventListener('pointercancel',start,{passive:true});
  dots.addEventListener('click',e=>{ const m=e.target.closest('i[data-i]'); if(m){ go(+m.dataset.i); start(); } });
  sync();
  start();
}

function talentCard(t){
  const x=tutorExtra[t.id]||{};
  const ini=t.initial||String(t.name||'?').split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
  const sub=[x.major||t.title||t.desc||'Layanan komunitas', x.sem?'Smt '+x.sem:''].filter(Boolean).join(' · ');
  return `<article class="tskcard">
    <div class="tsk-main" role="button" tabindex="0" onclick="openSheet('tutor','${t.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openSheet('tutor','${t.id}')}" aria-label="Lihat profil ${esc(t.name)}">
      <div class="tsk-top">
        <span class="tsk-av" style="--av:${t.color||'#e4edff'};--avin:${t.ink||'#235fdd'}">${esc(ini)}</span>
        <span class="tsk-rate">★ ${esc(t.rating||'4,9')}</span>
      </div>
      <h3 class="tsk-name">${esc(t.name||'Talenta baru')}</h3>
      <div class="tsk-sub">${esc(sub)}</div>
    </div>
    <div class="tsk-foot">
      <div class="tsk-price">${ringkas(t.rate||0)}<small>/jam</small></div>
      <button class="tsk-chat" type="button" onclick="book('${t.id}')">Chat</button>
    </div>
  </article>`;
}

function talentSection(){
  return `<div class="tskhead"><h2>Talenta pilihan</h2><button class="tskall" type="button" onclick="nav('match')">Semua →</button></div>
    <div class="tsktabs" aria-label="Filter talenta">
      ${['Semua','Akademik','Kompetisi','Keterampilan'].map(k=>`<button class="tskchip ${talent===k?'active':''}" type="button" onclick="setTalent('${k}')">${k}</button>`).join('')}
    </div>
    <div class="tskgrid">
      ${talentList().map(talentCard).join('')||'<div class="empty" style="grid-column:1/-1">Belum ada talenta di kategori ini.</div>'}
    </div>`;
}

function home(){
  return `
    ${mhomeIntro()}
    <div class="hero">
      <div class="heroart">${heroart()}</div>
    </div>
    <div class="section">${section('Layanan YoConnect','Pilih aktivitas yang sesuai dengan kebutuhanmu.')}
      <div class="grid cards svcgrid">
        ${services.map(s=>`<button class="service" onclick="nav('${s.id}')"><div class="ico" style="background:${s.bg};color:${s.color}">${icon(s.icon)}</div><h3 style="margin:0 0 4px;font-size:15px">${s.name}</h3><p class="small muted">${s.sub}</p></button>`).join('')}
      </div>
    </div>
    <div class="section">${section('Kompetisi terbuka',`${comps.length} lomba yang masih membuka pendaftaran.`,`<button class="textbtn" onclick="nav('competition')">Competition Hub →</button>`)}
      <div class="comps comps1">${comps.map(compRow).join('')}</div>
      <div class="comps2">${comps.map(compCard).join('')}</div>
    </div>
    <div class="section">${talentSection()}</div>
  `;
}

const talentCats={'Semua':null,'Akademik':'study','Kompetisi':'competition','Keterampilan':'skill'};
function talentList(){
  const cat=talentCats[talent];
  return tutors.filter(t=>!cat||t.cat===cat).slice(0,6);
}
function setTalent(v){talent=v;render()}

function servicePage(s){
  if(SERVICE_PAGE_CFG[s.id]) return tutorServicePage(s.id);
  let ts=[...tutors,...state.offers].filter(t=>t.cat===s.id);
  return `
    <div class="sectionhead"><div><div class="eyebrow">Marketplace jasa</div><h2>${s.name}</h2><p class="muted">${s.sub} dari jaringan talenta PTN & PTS.</p></div>
    <div class="row">${btn('Ajukan kebutuhan',`requestService('${s.id}')`,'soft')}${btn('+ Tawarkan jasa',`offer('${s.id}')`,'')}</div></div>
    <div class="grid cards">${ts.map(tutorCard).join('')||'<div class="empty">Belum ada talenta yang cocok di kategori ini.</div>'}</div>
  `;
}

