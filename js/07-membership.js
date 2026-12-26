/* ---------- Keanggotaan (pricing) ---------- */
let billing='monthly';
function setBilling(v){ if(billing===v) return; billing=v; render(); }

const tick=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12.6 4.8 4.8L20 6.6"/></svg>`;
const tierIco={
  free:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="3.5" r="1.85"/><path d="M12 5.35v15.3"/><circle cx="12" cy="10.4" r="1.28"/><path d="M12 11.7 7.4 15.7"/><circle cx="6.3" cy="16.6" r="1.35"/></svg>`,
  plus:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="3.5" r="1.85"/><path d="M12 5.35v15.3"/><circle cx="12" cy="9.6" r="1.28"/><path d="M12 10.9 7.4 14.6"/><circle cx="6.3" cy="15.5" r="1.35"/><path d="M12 13.4 16.6 17.2"/><circle cx="17.7" cy="18.1" r="1.35"/></svg>`,
  campus:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="3.5" r="1.85"/><path d="M12 5.35v15.3"/><path d="M12 8.6 7.2 11.9"/><circle cx="6.1" cy="12.7" r="1.3"/><path d="M12 8.6 16.8 11.9"/><circle cx="17.9" cy="12.7" r="1.3"/><path d="M12 14.3 7.4 17.4"/><circle cx="6.3" cy="18.2" r="1.3"/><path d="M12 14.3 16.6 17.4"/><circle cx="17.7" cy="18.2" r="1.3"/></svg>`
};

function featList(list){
  return `<ul class="tier-feats">${list.map(f=>{
    const o=typeof f==='string'?{t:f}:f;
    return `<li${o.dim?' class="dim"':''}>${tick}<span>${o.t}</span></li>`;
  }).join('')}</ul>`;
}

function billToggle(monthly){
  return `<div class="mb-seg">
    <button class="mb-segbtn${monthly?' on':''}" type="button" onclick="setBilling('monthly')" aria-pressed="${monthly}">Bulanan</button>
    <button class="mb-segbtn${monthly?'':' on'}" type="button" onclick="setBilling('yearly')" aria-pressed="${!monthly}">Tahunan <span class="mb-save">Hemat 17%</span></button>
  </div>`;
}

function cmpCell(v){
  if(v==='yes') return `<span class="mb-ck">${tick}</span>`;
  if(v==='no') return `<span class="mb-no">—</span>`;
  return `<span>${esc(v)}</span>`;
}

function cmpTable(){
  const rows=[
    ['Dasar'],
    ['Pencarian & pemesanan jasa','yes','yes'],
    ['Menawarkan jasa, setelah verifikasi','yes','yes'],
    ['Membeli barang di YoMarket','yes','yes'],
    ['YoSecure & YoResolution','yes','yes'],
    ['Jual & produktivitas'],
    ['Menjual barang di YoMarket tanpa komisi','no','yes'],
    ['YoWorkspace, jadwal & target','no','yes'],
    ['Competition Hub & pencarian tim','no','yes'],
    ['YoInsight & portofolio bergambar','no','yes'],
    ['Webinar pengembangan kompetensi','no','yes'],
    ['Tampil lebih menonjol'],
    ['Badge YoPlus di profil & layanan','no','yes'],
    ['Prioritas seat kelas kolektif','no','yes'],
    ['Dukungan'],
    ['Tingkat dukungan','Standar','Prioritas']
  ];
  return `<section class="mb-section">
    <div class="mb-secthead"><h2>Bandingkan fasilitas</h2><p>Hak dasar dan keamanan tidak bergantung pada langganan.</p></div>
    <p class="mb-pilotnote"><b>Pilot UNRI:</b> YoWorkspace dan Competition Hub gratis 1 bulan. Setelah itu kembali ke YoFree.</p>
    <div class="mb-table">
      <div class="mb-tr th"><span>Fasilitas</span><span>YoFree</span><span class="hot mb-tint">YoPlus</span></div>
      ${rows.map(r=>r.length===1
        ? `<div class="mb-tr gr"><span>${esc(r[0])}</span><span></span><span></span></div>`
        : `<div class="mb-tr"><span>${esc(r[0])}</span><span>${cmpCell(r[1])}</span><span class="mb-tint">${cmpCell(r[2])}</span></div>`
      ).join('')}
    </div>
  </section>`;
}

function plusPerks(){
  const feats=[
    'Semua manfaat YoFree: mencari dan memesan jasa, menawarkan jasa, membeli di YoMarket, YoSecure dan YoResolution',
    'Hak jual barang di YoMarket, tanpa komisi',
    'YoWorkspace: jadwal dan target',
    'Competition Hub, agenda dan pencarian tim',
    'YoInsight dan portofolio profesional bergambar',
    'Badge YoPlus di profil dan layanan'
  ];
  modal('Semua manfaat YoPlus',`
    <p class="small muted" style="margin:0 0 12px">Manfaat YoFree tetap berlaku. Yang ditambahkan di YoPlus:</p>
    <ul class="mb-ft" style="padding-top:0;border-top:0">${feats.map(f=>`<li>${tick}<span>${esc(f)}</span></li>`).join('')}</ul>
    <div class="row" style="gap:10px;margin-top:18px;flex-wrap:wrap"><button class="btn" type="button" onclick="closeModal()">Tutup</button></div>
  `);
}
function confirmDowngrade(){
  modal('Turunkan ke YoFree',`
    <p class="small muted" style="margin:0">Paket YoPlus berhenti dan akun kembali ke YoFree. Kamu bisa berlangganan lagi kapan saja.</p>
    <div class="row" style="gap:10px;margin-top:18px;flex-wrap:wrap">
      <button class="btn" type="button" onclick="yoplusCancel();closeModal()">Ya, turunkan</button>
      <button class="btn ghost" type="button" onclick="closeModal()">Batal</button>
    </div>
  `);
}
function plus(){
  const monthly=billing==='monthly';
  const plan=ypPlan(monthly?'bulanan':'tahunan')||{id:monthly?'bulanan':'tahunan',price:monthly?29000:288000,months:monthly?1:12};
  const active=isPremium();
  const expired=ypExpired();
  const perMonth=Math.round(plan.price/plan.months);
  const freeFeats=['Mencari dan memesan jasa','Menawarkan jasa setelah verifikasi gratis','Akses membeli di YoMarket','YoSecure dan YoResolution','Rating serta dashboard dasar'];
  const plusFeats=[
    {t:'Hak jual barang di YoMarket, tanpa komisi'},
    {t:'YoWorkspace: jadwal dan target'},
    {t:'Competition Hub, agenda dan pencarian tim'},
    {t:'YoInsight dan portofolio profesional bergambar'},
    {t:'Badge YoPlus di profil dan layanan',tag:'BARU'}
  ];
  return `<div class="mb-page">
    <div class="mb-top">
      <div class="mb-topbar">
        <button class="mb-back" type="button" onclick="goBack()" aria-label="Kembali"><span>${icon('arrow')}</span>Kembali</button>
        <span class="mb-sim">SIMULASI HARGA</span>
      </div>
      <div class="mb-head">
        <h2>Keanggotaan YoConnect</h2>
        <p>Belajar, mengajar, dan berdagang dalam satu ekosistem. Tidak ada komisi penghasilan.</p>
      </div>
    </div>
    <div class="mb-billrow">${billToggle(monthly)}</div>
    <div class="mb-plans">
      <div class="mb-plan">
        <div class="mb-planhead"><h3>YoFree</h3>${active?'':'<span class="mb-cur">Paket aktif</span>'}</div>
        <p class="mb-sub">Kenali YoConnect</p>
        <div class="mb-price"><b>Rp0</b></div>
        <p class="mb-note">/ bulan · selamanya</p>
        <ul class="mb-ft">${freeFeats.map(f=>`<li>${tick}<span>${f}</span></li>`).join('')}</ul>
        ${active
          ? `<button class="mb-cta outline" type="button" onclick="confirmDowngrade()">Turunkan ke YoFree</button>`
          : `<button class="mb-cta outline" type="button" disabled>Paket aktif</button>`}
      </div>
      <div class="mb-plan hl">
        <div class="mb-planhead"><h3>YoPlus</h3>${active?`<span class="mb-cur">Paket aktif · ${esc(ypDateShort(ypUntilRaw()))}</span>`:''}</div>
        <p class="mb-sub">Jual, kelola, tampil menonjol, dan bangun portofolio</p>
        <div class="mb-price"><b>${ypRp(plan.price)}</b></div>
        <p class="mb-note">${monthly?'/ bulan · ditagih bulanan':`/ 12 bulan · setara ${ypRp(perMonth)}/bulan`}</p>
        <p class="mb-ftlead">Semua manfaat YoFree, ditambah:</p>
        <ul class="mb-ft">${plusFeats.map(f=>`<li>${tick}<span>${esc(f.t)}${f.tag?`<span class="mb-new">${f.tag}</span>`:''}</span></li>`).join('')}</ul>
        <button class="mb-more" type="button" onclick="plusPerks()">Lihat semua manfaat</button>
        ${active
          ? `<button class="mb-cta" type="button" disabled>Paket aktif</button>`
          : `<button class="mb-cta" type="button" onclick="yoplusChoose('${esc(plan.id)}')">${expired?'Perpanjang':'Aktifkan YoPlus'}</button>`}
      </div>
    </div>
    ${cmpTable()}
  </div>`;
}

