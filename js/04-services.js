/* ---------- Halaman layanan tutor (YoStudy, YoConsult, YoSkill, YoCompetition) ---------- */
const SERVICE_PAGE_CFG={
  study:{placeholder:'Cari mata kuliah, tutor, atau topik…',noun:'tutor',unit:'/sesi',
    chips:[{label:'Sains & Matematika',re:/matematika|statistik|fisika|kimia|biologi|kalkulus/},
           {label:'Bahasa',re:/bahasa|inggris|toefl|writing|grammar/},
           {label:'Teknologi',re:/informatika|teknik|data|desain|excel|pemrograman|python|basis data/},
           {label:'Pertanian',re:/tani|pertanian|agro|tanah|budidaya|agribisnis/},
           {label:'Ekonomi',re:/ekonomi|akuntan|manajemen|bisnis|keuangan|umkm/}]},
  consult:{placeholder:'Cari konsultan atau topik…',noun:'konsultan',unit:'/sesi',
    chips:[{label:'Bisnis & UMKM',re:/umkm|bisnis|model/},
           {label:'Keuangan',re:/keuangan|akuntan|cashflow|laporan/}]},
  skill:{placeholder:'Cari pelatih atau keterampilan…',noun:'pelatih',unit:'/sesi',
    chips:[{label:'Desain',re:/desain|canva|figma|layout/},
           {label:'Data & Excel',re:/excel|data|pivot|statistik/}]},
  competition:{placeholder:'Cari mentor atau lomba…',noun:'mentor',unit:'/sesi',
    chips:[{label:'Bisnis & Pitching',re:/business|\bbisnis\b|bmc|pitching|pasar/},
           {label:'Karya Ilmiah',re:/esai|karya|ilmiah|research|pkm/},
           {label:'Komunikasi',re:/debat|public speaking|komunikasi|presentasi|argumen/}]}
};
const svcState={};
function svcCfg(cat){ return SERVICE_PAGE_CFG[cat]; }
function svcSt(cat){ return svcState[cat]||(svcState[cat]={cat:'Semua',q:''}); }
function svcPool(cat){ return [...tutors,...(state.offers||[])].filter(t=>t.cat===cat); }
function svcHay(t){
  const x=tutorExtra[t.id]||{};
  return [t.name,t.campus,t.title,t.desc,x.major,x.sem?'smt '+x.sem:'',...(x.skills||[])].join(' ').toLowerCase();
}
function svcTopicLabel(t,cfg){
  const x=tutorExtra[t.id]||{};
  const best=hay=>{
    let label='',top=0;
    cfg.chips.forEach(c=>{
      const hits=hay.match(new RegExp(c.re.source,'g'));
      const n=hits?hits.length:0;
      if(n>top){top=n;label=c.label;}
    });
    return label;
  };
  const primary=[t.title,x.major].filter(Boolean).join(' ').toLowerCase();
  if(best(primary)) return best(primary);
  const full=[t.title,t.desc,x.major,...(x.skills||[])].filter(Boolean).join(' ').toLowerCase();
  return best(full);
}
function svcChips(cat){
  const cfg=svcCfg(cat);
  const need=svcPool(cat).some(t=>!svcTopicLabel(t,cfg));
  return ['Semua',...cfg.chips.map(c=>c.label),...(need?['Lainnya']:[])];
}
function svcResults(cat){
  const cfg=svcCfg(cat),st=svcSt(cat),s=st.q.trim().toLowerCase();
  return svcPool(cat).filter(t=>{
    if(st.cat!=='Semua'){
      const topic=svcTopicLabel(t,cfg);
      if(st.cat==='Lainnya'?topic:topic!==st.cat) return false;
    }
    return !s||svcHay(t).includes(s);
  });
}
function svcCard(t,cfg){
  const x=tutorExtra[t.id]||{};
  const ini=t.initial||String(t.name||'?').split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
  const sub=[x.major||t.title||t.desc||'Talent', x.sem?'Smt '+x.sem:''].filter(Boolean).join(' · ');
  const tags=(x.skills||[]).slice(0,2);
  return `<article class="sy-card">
    <div class="sy-card-top">
      <span class="tsk-av" style="--av:${t.color||'#e4edff'};--avin:${t.ink||'#235fdd'}" aria-hidden="true">${esc(ini)}</span>
      <span class="sy-rate" title="Rating rata-rata">★ ${esc(t.rating||'4,9')}</span>
    </div>
    <div class="sy-id" role="button" tabindex="0" onclick="openSheet('tutor','${t.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openSheet('tutor','${t.id}')}" aria-label="Lihat profil ${esc(t.name)}">
      <h3 class="sy-name">${esc(t.name||'Talent baru')}</h3>
      <div class="sy-sub">${esc(sub)}</div>
    </div>
    <div class="skills">${tags.map(s=>`<span class="skillchip">${esc(s)}</span>`).join('')}</div>
    <div class="sy-foot">
      <div class="tsk-price">${ringkas(t.rate||0)}<small>${cfg.unit}</small></div>
      <button class="tsk-chat" type="button" onclick="book('${t.id}')">Booking</button>
    </div>
  </article>`;
}
function svcGridHTML(cat){
  const cfg=svcCfg(cat),list=svcResults(cat);
  return `<div class="sy-grid${list.length>=4?' sy-4':''}" id="syGrid">${list.map(t=>svcCard(t,cfg)).join('')||`<div class="sy-empty">Belum ada ${cfg.noun} yang cocok dengan pencarian atau filter ini.</div>`}</div>`;
}
function svcRefresh(cat){
  const input=document.getElementById('sySearch');
  if(input) svcSt(cat).q=input.value;
  const grid=document.getElementById('syGrid');
  if(!grid) return;
  const cfg=svcCfg(cat),list=svcResults(cat);
  grid.className='sy-grid'+(list.length>=4?' sy-4':'');
  grid.innerHTML=list.map(t=>svcCard(t,cfg)).join('')||`<div class="sy-empty">Belum ada ${cfg.noun} yang cocok dengan pencarian atau filter ini.</div>`;
  const count=document.getElementById('syCount');
  if(count) count.textContent=list.length+' '+cfg.noun;
}
function setSvcCat(cat,i){ svcSt(cat).cat=svcChips(cat)[i]; render(); }

function tutorServicePage(cat){
  const cfg=svcCfg(cat),st=svcSt(cat),chips=svcChips(cat),n=svcResults(cat).length;
  return `<div class="sy-page">
    <div class="sy-toolbar">
      <label class="sy-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
        <input id="sySearch" type="search" value="${esc(st.q)}" placeholder="${esc(cfg.placeholder)}" aria-label="${esc(cfg.placeholder)}" oninput="svcRefresh('${cat}')">
      </label>
      ${btn('Ajukan kebutuhan',`requestService('${cat}')`,'soft')}
      ${btn('+ Tawarkan jasa',`offer('${cat}')`,'')}
    </div>
    <div class="sy-filterbar">
      <div class="sy-chips" role="group" aria-label="Filter topik">${chips.map((c,i)=>`<button class="tskchip ${c===st.cat?'active':''}" type="button" onclick="setSvcCat('${cat}',${i})">${esc(c)}</button>`).join('')}</div>
      <span class="sy-count" id="syCount" aria-live="polite">${n} ${cfg.noun}</span>
    </div>
    ${svcGridHTML(cat)}
  </div>`;
}

const MKT_SELLER={p1:'s2',p2:'s1'};
const MKT_POSTED={p1:Date.parse('2026-12-06T09:15:00'),p2:Date.parse('2026-12-08T14:20:00')};
function mktItems(){
  const st=mktStatusMap();
  const prod=products.map(p=>({...p,penjualId:p.penjualId||MKT_SELLER[p.id]||'s1',status:st[p.id]||p.status||'aktif',dibuatPada:p.dibuatPada||MKT_POSTED[p.id]||Date.now()}));
  const mine=(state.listings||[]).map(p=>({...p,penjualId:p.penjualId||'me',status:st[p.id]||p.status||'aktif',dibuatPada:p.dibuatPada||p.createdAt||0}));
  return [...prod,...mine];
}
function mktAll(){ return mktItems(); }
function mktFind(id){ return mktItems().find(p=>p.id===id)||null; }
function mktOwn(p){ return !!(p&&p.penjualId==='me'); }
function mktActive(items){ return (items||[]).filter(p=>p.status==='aktif'); }
function mktCats(all){ return ['Semua',...new Set(all.map(p=>p.category).filter(Boolean))]; }
function mktConds(all){ const s=[...new Set(all.map(p=>p.condition).filter(Boolean))]; return s.length>1?['Semua',...s]:['Semua']; }
function mktSearch(all){
  const q=(mkt.q||'').trim().toLowerCase();
  if(!q) return all;
  return all.filter(p=>((String(p.title||'')+' '+String(p.location||'')+' '+String(p.category||'')).toLowerCase()).includes(q));
}
function mktCounts(base){
  const src=mktSearch(base),out={};
  mktCats(base).forEach(c=>{ out[c]=c==='Semua'?src.length:src.filter(p=>p.category===c).length; });
  return out;
}
function mktList(all){
  let rows=mktSearch(all).filter(p=>{
    const catOk=mkt.cat==='Semua'||p.category===mkt.cat;
    const condOk=mkt.cond==='Semua'||p.condition===mkt.cond;
    return catOk&&condOk;
  });
  const price=p=>Number(p.price)||0;
  if(mkt.sort==='murah') rows=rows.slice().sort((a,b)=>price(a)-price(b));
  else if(mkt.sort==='mahal') rows=rows.slice().sort((a,b)=>price(b)-price(a));
  else rows=rows.slice().sort((a,b)=>(Number(b.dibuatPada)||0)-(Number(a.dibuatPada)||0));
  return rows;
}
function mktChipsHTML(base){
  const counts=mktCounts(base);
  return mktCats(base).map((c,i)=>`<button class="mk-chip${c===mkt.cat?' active':''}" type="button" aria-pressed="${c===mkt.cat}" onclick="setMarketCat(${i})">${esc(c)}<span class="mk-chip-n">${counts[c]||0}</span></button>`).join('');
}
function mktEmptyHTML(){
  const filtered=!!(mkt.q||mkt.cat!=='Semua'||mkt.cond!=='Semua');
  return `<div class="ym-empty"><b>Barang tidak ditemukan</b><span>${filtered?'Coba kata kunci atau filter lain.':'Belum ada barang di YoMarket.'}</span>${filtered?'<button class="mk-primary btn" type="button" onclick="mktReset()">Hapus filter</button>':''}</div>`;
}
function mktCard(p){
  const own=mktOwn(p);
  return `<article class="ym-card">
    <button class="ym-open" type="button" aria-label="Lihat detail ${esc(p.title)}" onclick="mkdOpen('${esc(p.id)}')"></button>
    <div class="ym-photo">${productMedia(p)}${own?'<span class="mk-mine">Barangmu</span>':''}</div>
    <div class="pcardtags"><span class="mk-tag cond">${esc(p.condition)}</span><span class="mk-tag cat">${esc(p.category)}</span></div>
    <h3 class="ym-name">${esc(p.title)}</h3>
    <p class="ym-loc">${esc(p.location)}</p>
    <div class="ym-foot">
      <div class="price">${rupiah(p.price)}</div>
      ${own?'':`<button class="btn mk-buy" type="button" onclick="buy('${esc(p.id)}')">Beli</button>`}
    </div>
  </article>`;
}
function mktGridHTML(){
  const list=mktList(mktActive(mktItems()));
  return list.map(mktCard).join('')||mktEmptyHTML();
}
function marketRefresh(){
  const input=document.getElementById('ymSearch');
  if(input) mkt.q=input.value;
  const base=mktActive(mktItems());
  const grid=document.getElementById('ymGrid');
  if(grid) grid.innerHTML=mktGridHTML();
  const chips=document.getElementById('ymChips');
  if(chips) chips.innerHTML=mktChipsHTML(base);
  const count=document.getElementById('ymCount');
  if(count) count.textContent=mktList(base).length+' barang';
}
function setMarketCat(i){ mkt.cat=mktCats(mktActive(mktItems()))[i]||'Semua'; render(); }
function setMarketCond(i){ mkt.cond=mktConds(mktActive(mktItems()))[i]||'Semua'; render(); }
function setMarketSort(v){ mkt.sort=v; render(); }
function mktReset(){ mkt={...mkt,q:'',cat:'Semua',cond:'Semua'}; render(); }

function market(){
  mktExpireOrders();
  const base=mktActive(mktItems());
  const cats=mktCats(base),conds=mktConds(base);
  if(!cats.includes(mkt.cat)) mkt.cat='Semua';
  if(!conds.includes(mkt.cond)) mkt.cond='Semua';
  const list=mktList(base);
  return `<div class="sy-page ym-page">
    <div class="mk-toolbar">
      <label class="sy-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
        <input id="ymSearch" type="search" value="${esc(mkt.q)}" placeholder="Cari barang atau lokasi…" aria-label="Cari barang atau lokasi" oninput="marketRefresh()">
      </label>
      ${canSellGoods()?`<button class="btn mk-primary" type="button" onclick="listing()">+ Jual barang</button>`:`<button class="btn ym-selllock" type="button" onclick="listing()" title="Jual barang khusus YoPlus. Upgrade untuk mulai menjual.">+ Jual barang<span class="ym-seltag">YoPlus</span></button>`}
    </div>
    <div class="mk-filterrow">
      <div class="sy-chips mk-chips" id="ymChips" role="group" aria-label="Filter kategori barang">${mktChipsHTML(base)}</div>
      <label class="mk-sortwrap"><span class="mk-sortlbl">Urutkan</span>
        <select class="mk-sort" aria-label="Urutkan barang" onchange="setMarketSort(this.value)">
          <option value="baru"${mkt.sort==='baru'?' selected':''}>Terbaru</option>
          <option value="murah"${mkt.sort==='murah'?' selected':''}>Harga terendah</option>
          <option value="mahal"${mkt.sort==='mahal'?' selected':''}>Harga tertinggi</option>
        </select>
      </label>
    </div>
    ${conds.length>1?`<div class="mk-condrow" role="group" aria-label="Filter kondisi barang">${conds.map((c,i)=>`<button class="mk-chip small${c===mkt.cond?' active':''}" type="button" aria-pressed="${c===mkt.cond}" onclick="setMarketCond(${i})">${esc(c)}</button>`).join('')}</div>`:''}
    <div class="mk-resultline"><span id="ymCount" aria-live="polite">${list.length} barang</span></div>
    <div class="ym-grid" id="ymGrid">${mktGridHTML()}</div>
  </div>`;
}

function mktStatusLabel(s){
  return {aktif:'Tersedia',dipesan:'Sedang dipesan',terjual:'Terjual',nonaktif:'Nonaktif'}[s]||'Tersedia';
}
function mktWhen(ts){
  const n=Number(ts);
  if(!n) return 'Baru saja';
  try{ return new Date(n).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}); }catch(e){ return 'Baru saja'; }
}
function mktSeller(p){
  if(!p||p.penjualId==='me'){
    const nm=state.profile||'Kamu';
    return {id:'me',name:nm,initial:(nm[0]||'K').toUpperCase(),campus:state.campus||'Kampus',verified:state.verified||0,plus:isPremium(),bg:'#dbeafe',ink:'#1d4ed8'};
  }
  const t=tutors.find(x=>x.id===p.penjualId);
  if(t) return {id:t.id,name:t.name,initial:t.initial,campus:t.campus,verified:0,plus:false,bg:t.color,ink:t.ink};
  return {id:p.penjualId||'s1',name:'Penjual',initial:'P',campus:'Kampus',verified:0,plus:false,bg:'#eef2f7',ink:'#3c4d61'};
}
function mktSellerStats(id){
  const rs=[].concat(state.reviews||[]).filter(r=>r&&r.untuk===id).concat(mktReviews().filter(r=>r&&r.untuk===id));
  let sum=0,count=0;
  rs.forEach(r=>{ const v=Number(r.rating)||0; if(v>0){ sum+=v; count++; } });
  const t=tutors.find(x=>x.id===id);
  if(t){
    const bv=parseFloat(String(t.rating||'0').replace(',','.'))||0, bc=Number(t.reviews)||0;
    if(bc>0){ sum+=bv*bc; count+=bc; }
  }
  if(count) return {avg:(sum/count).toFixed(1).replace('.',','),count};
  return {avg:null,count:0};
}
function mktAccent(s){ return 'background:'+s.bg+';color:'+s.ink; }
let mkdLastFocus=null,mkdKey=null;
function mkdOpen(id){
  const p=mktFind(id);
  if(!p) return;
  const own=mktOwn(p),avail=p.status==='aktif',seller=mktSeller(p),st=mktSellerStats(seller.id);
  const rate=st.count?`<b>★ ${st.avg}</b> <span>· ${st.count} ulasan</span>`:'<span>Belum ada ulasan</span>';
  const chatBtn=`<button class="mkd-btn outline" type="button" onclick="mkdChat('${esc(p.id)}')">Chat penjual</button>`;
  let act='';
  if(own) act=`<div class="mkd-note">Ini barangmu. Kamu tidak bisa membeli barangmu sendiri.</div>`;
  else if(!avail) act=`<div class="mkd-note">${p.status==='dipesan'?'Barang ini sedang dipesan orang lain.':'Barang ini sudah tidak tersedia.'}</div>${chatBtn}`;
  else act=`<button class="mkd-btn primary" type="button" data-autofocus onclick="mkdBuy('${esc(p.id)}')">Beli sekarang</button>${chatBtn}`;
  const sticky=(!own&&avail)?`<div class="mkd-sticky"><div class="mkd-stickyprice"><small>Harga</small><b>${rupiah(p.price)}</b></div><button class="mkd-btn primary" type="button" onclick="mkdBuy('${esc(p.id)}')">Beli sekarang</button></div>`:'';
  const html=`<div class="mkd-back" onclick="if(event.target===this)mkdClose()">
    <div class="mkd-panel" role="dialog" aria-modal="true" aria-labelledby="mkdTitle">
      <div class="mkd-top">
        <button class="mkd-backbtn" type="button" onclick="mkdClose()" aria-label="Kembali ke katalog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg><span>Kembali</span></button>
        <button class="close" type="button" onclick="mkdClose()" aria-label="Tutup detail barang">×</button>
      </div>
      <div class="mkd-body">
        <div><div class="mkd-photo">${productMedia(p)}</div></div>
        <div class="mkd-right">
          <div class="mkd-tags"><span class="mk-tag cond">${esc(p.condition)}</span><span class="mk-tag cat">${esc(p.category)}</span></div>
          <h2 class="mkd-name" id="mkdTitle">${esc(p.title)}</h2>
          <div class="mkd-price">${rupiah(p.price)}</div>
          <p class="mkd-desc">${esc(p.desc||'Tidak ada deskripsi.')}</p>
          <div class="mkd-info">
            <div><span>Lokasi</span><b>${esc(p.location||'-')}</b></div>
            <div><span>Diposting</span><b>${mktWhen(p.dibuatPada)}</b></div>
            <div><span>Status</span><b>${mktStatusLabel(p.status)}</b></div>
          </div>
          <div class="mkd-seller">
            <div class="mkd-av" style="${mktAccent(seller)}">${esc(seller.initial)}</div>
            <div class="mkd-sellermain"><b class="mkd-sellername">${esc(seller.name)}</b><span class="mkd-sellersub">${esc(seller.campus)}</span><span class="mkd-sellerrate">${rate}</span></div>
            <div class="mkd-sellerbadges">${seller.verified>=5?'<span class="mkd-pill ok">Terverifikasi</span>':''}${seller.plus?'<span class="mkd-pill plus">YoPlus</span>':''}</div>
          </div>
          <div class="mkd-trust">
            <b class="mkd-trusth">Transaksi aman dengan YoSecure</b>
            <div class="mkd-trustrow">${icon('lock')}<span>Dana ditahan sampai kamu menerima barang</span></div>
            <div class="mkd-trustrow">${icon('check')}<span>Cek barang langsung saat bertemu</span></div>
            <div class="mkd-trustrow">${icon('shield')}<span>Laporkan masalah sebelum dana dilepas</span></div>
          </div>
          <div class="mkd-actions">${act}</div>
        </div>
      </div>
      ${sticky}
    </div>
  </div>`;
  mkdLastFocus=document.activeElement;
  const root=document.getElementById('modalroot');
  root.innerHTML=html;
  const f=root.querySelector('[data-autofocus]')||root.querySelector('.mkd-panel button');
  if(f){ try{ f.focus(); }catch(e){} }
  mkdKey=e=>{
    if(e.key==='Escape'){ e.preventDefault(); mkdClose(); return; }
    if(e.key!=='Tab') return;
    const list=[...root.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(el=>!el.disabled&&el.offsetParent!==null);
    if(!list.length) return;
    const first=list[0],last=list[list.length-1];
    if(e.shiftKey&&document.activeElement===first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey&&document.activeElement===last){ e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown',mkdKey,true);
}
function mkdClose(){
  if(mkdKey){ document.removeEventListener('keydown',mkdKey,true); mkdKey=null; }
  document.getElementById('modalroot').innerHTML='';
  const back=mkdLastFocus;
  mkdLastFocus=null;
  if(back&&document.contains(back)){ try{ back.focus(); }catch(e){} }
}
function mkdBuy(id){ mkdClose(); buy(id); }
function mkdChat(id){
  const p=mktFind(id);
  if(!p) return;
  const s=mktSeller(p);
  const ch=demoChats.find(c=>c.n===s.name||String(c.n||'').split(' ')[0]===String(s.name||'').split(' ')[0]);
  mkdClose();
  nav('chat');
  if(ch){ chatId=ch.id; ch.unread=0; render(); toast('Membuka YoChat dengan '+s.name); }
  else toast('YoChat belum mendukung percakapan baru dengan '+s.name);
}

