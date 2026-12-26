/* ---------- Bio profil (hanya akun sendiri) ---------- */
const BIO_KEY='yoBioV1';
let myBio=(()=>{ try { const v=JSON.parse(localStorage.getItem(BIO_KEY)); return v&&typeof v.me==='string'?v.me:''; } catch(e){ return ''; } })();
function saveBio(){ try { localStorage.setItem(BIO_KEY,JSON.stringify({me:myBio})); } catch(e){ toast('Bio tidak tersimpan.'); } }
function bioOf(p){ return p.kind==='me'?myBio:(p.desc||''); }

function togglePhotoMenu(e){
  if(e) e.stopPropagation();
  const m=document.getElementById('flmenu');
  if(m) m.classList.toggle('open');
}
document.addEventListener('click',e=>{
  const m=document.getElementById('flmenu');
  if(m&&m.classList.contains('open')&&!m.contains(e.target)&&!e.target.closest('.fl-cam')) m.classList.remove('open');
});
function startBioEdit(){
  const v=document.getElementById('bioview'), f=document.getElementById('bioedit'), i=document.getElementById('bioinput');
  if(!f||!i||!v) return;
  i.value=myBio||''; v.hidden=true; f.hidden=false; countBio(); i.focus();
}
function countBio(){ const i=document.getElementById('bioinput'), c=document.getElementById('biocount'); if(i&&c) c.textContent=i.value.length+'/160'; }
function cancelBioEdit(){ const v=document.getElementById('bioview'), f=document.getElementById('bioedit'); if(!f||!v) return; f.hidden=true; v.hidden=false; }
function saveBioEdit(){ const i=document.getElementById('bioinput'); if(!i) return; myBio=(i.value||'').trim().slice(0,160); saveBio(); renderSheet(); toast('Bio diperbarui.'); }

function selfProfileCard(p){
  const cover=coverOf(p);
  const bio=String(myBio||'Pengelola akun kampus').trim();
  const tags=(getPortfolio(yocUser()).karya||[]).map(x=>x.category).filter((v,i,a)=>v&&a.indexOf(v)===i).slice(0,3);
  const parts=String(state.campus||'').split('·').map(s=>s.trim()).filter(Boolean);
  const role=state.admin?'Admin':'Anggota';
  const inst=parts.filter(x=>!['admin','anggota'].includes(x.toLowerCase())).join(' · ')||'YoConnect';
  const star=`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.1 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>`;
  return `<div class="sheetbody pf-body">
    <article class="pf-card">
      <div class="pf-cover"${cover?` style="background-image:url('${cover}')"`:''}>
        <button class="pf-coverbtn" type="button" onclick="pickPhoto('cover')" aria-label="Ganti sampul">${icon('image')}<span>Ganti sampul</span></button>
        <button class="pf-close" type="button" onclick="closeSheet()" aria-label="Tutup">×</button>
      </div>
      <div class="pf-main">
        <div class="pf-head">
          <div class="pf-avwrap">
            <div class="pf-av">${avatarHTML(p)}</div>
            <button class="pf-cam" type="button" onclick="pickPhoto('avatar')" aria-label="Ganti foto profil">${icon('camera')}</button>
          </div>
          <div class="pf-id">
            <div class="pf-namerow">
              <h3 class="pf-name">${esc(p.name)}</h3>
              ${isPremium()?`<span class="pf-plus">${star}YoPlus</span>`:''}
              ${pilotIsActive()?`<span class="pf-pilot">${icon('shield')}Pilot UNRI</span>`:''}
            </div>
            <p class="pf-role">${esc(role)} · ${esc(inst)}</p>
          </div>
        </div>
        <div class="pf-about">
          <p class="pf-bio">${esc(bio)}</p>
          ${tags.length?`<div class="pf-tags">${tags.map(t=>`<span class="pf-tag">${esc(t)}</span>`).join('')}</div>`:''}
        </div>
        <div class="pf-stats">
          <div class="pf-stat"><b>${portofolio.terbit?'Terbit':'Draf'}</b><span>CV</span></div>
          <div class="pf-div" aria-hidden="true"></div>
          <div class="pf-stat"><b>${(p.orders||[]).length}</b><span>Pesanan</span></div>
        </div>
        <div class="pf-actions">
          ${state.admin?`<button class="pf-btn secondary" type="button" onclick="closeSheet();location.hash='#/admin'">Panel admin</button>`:''}
          <button class="pf-btn primary" type="button" onclick="closeSheet();nav('plus')">${isPremium()?'Kelola langganan':(ypExpired()?'Perpanjang YoPlus':'Upgrade ke YoPlus')}</button>
          <button class="pf-btn secondary" type="button" onclick="expandSheet()">Profil lengkap</button>
        </div>
      </div>
    </article>
  </div>`;
}

function tutorProfileCard(p){
  const tags=(p.skills||[]).slice(0,3);
  const sub=[p.campus,p.sem?'Semester '+p.sem:''].filter(Boolean).join(' · ');
  return `<div class="sheetbody pf-body">
    <article class="pf-card">
      <div class="pf-cover pf-cover-tutor">
        <button class="pf-close pf-close-lg" type="button" onclick="closeSheet()" aria-label="Tutup">×</button>
      </div>
      <div class="pf-main">
        <div class="pf-head">
          <div class="pf-avwrap">
            <div class="pf-av" style="background:${p.bgc};color:${p.ink}">${avatarHTML(p)}</div>
          </div>
          <div class="pf-id">
            <div class="pf-namerow">
              <h3 class="pf-name">${esc(p.name)}</h3>
              <span class="pf-verified">${icon('check')}Verified</span>
            </div>
            <p class="pf-role">${esc(sub||'Talenta YoConnect')}</p>
          </div>
        </div>
        <div class="pf-about">
          <p class="pf-bio">${esc(p.title||'Talenta YoConnect')}</p>
          ${tags.length?`<div class="pf-tags">${tags.map(t=>`<span class="pf-tag">${esc(t)}</span>`).join('')}</div>`:''}
        </div>
        <div class="pf-stats">
          <div class="pf-stat"><b>★ ${esc(p.rating||'–')}</b><span>Rating</span></div>
          <div class="pf-div" aria-hidden="true"></div>
          <div class="pf-stat"><b>${p.reviews||0}</b><span>Ulasan</span></div>
          <div class="pf-div" aria-hidden="true"></div>
          <div class="pf-stat"><b>${ringkas(p.rate||0)}</b><span>Per sesi</span></div>
        </div>
        <div class="pf-actions pf-actions-eq">
          <button class="pf-btn primary" type="button" onclick="book('${p.id}')">Pesan sesi</button>
          <button class="pf-btn secondary" type="button" onclick="expandSheet()">Profil lengkap</button>
        </div>
      </div>
    </article>
  </div>`;
}

function sheetPeek(p){
  if(p.kind==='me') return selfProfileCard(p);
  return tutorProfileCard(p);
}


function sheetPane(p){
  const isT=p.kind==='tutor';
  const rows=arr=>`<div class="fl-rows">${arr.map(([k,v])=>`<div class="fl-row"><span>${esc(k)}</span><b>${v}</b></div>`).join('')}</div>`;
  if(sheet.tab==='tentang'){
    if(isT) return `
      <div class="fl-sect"><h4>Tentang</h4>
        <p class="small muted" style="margin:0">Sesi belajar bersama ${esc(p.name)} untuk ${esc(p.cat.label.toLowerCase())}. Harga mulai ${rupiah(p.rate)} per sesi.</p>
        ${rows([['Kategori',esc(p.cat.label)],['Kampus',esc(p.campus)],['Program studi',esc(p.major||'–')],['Semester',p.sem?String(p.sem):'–'],['Harga mulai',rupiah(p.rate)+' / sesi'],['Reputasi','★ '+esc(p.rating)+' · '+p.reviews+' ulasan']])}
      </div>
      <div class="fl-block"><h4>Keahlian</h4><div class="pk-chips">${(p.skills||[]).map(s=>`<span class="skillchip">${esc(s)}</span>`).join('')||'<span class="small muted">Belum diisi.</span>'}</div></div>
      <div class="fl-block"><div class="fl-card"><div class="t">YoVerify <span class="fl-ok">Terverifikasi</span></div><p>Identitas, afiliasi kampus, dan bukti kompetensi sudah diperiksa.</p></div></div>`;
    return `
      <div class="pfx-m">
      <div class="fl-sect"><h4>Tentang</h4>
        <p class="small muted" style="margin:0">Akun pengelola YoConnect di lingkungan kampus. Satu akun untuk belajar, mengajar, dan berdagang.</p>
        ${rows([['Nama',esc(p.name)],['Kampus',esc(p.campus)],['Paket',esc(p.plan)],['Verifikasi',p.verified+'/5 tahap'],['CV',portofolio.terbit?'Terbit':'Draf']])}
      </div>
      <div class="fl-block"><h4>Keamanan akun</h4>
        <div class="fl-card"><div class="t">YoSecure <span class="fl-ok">Aktif</span></div><p>Perlindungan transaksi dan resolusi sengketa.</p></div>
        <div class="fl-card"><div class="t">YoVerify <span class="pill ${p.verified>=5?'teal':'gray'}">${p.verified>=5?'Terverifikasi':'Belum lengkap'}</span></div><p>Status kelayakan sebagai penyedia jasa.</p></div>
      </div>
      </div>
      <div class="pfx-d">
        <section class="pfx-panel">
          <h4>Tentang</h4>
          <p class="pfx-lead">Akun pengelola YoConnect di lingkungan kampus. Satu akun untuk belajar, mengajar, dan berdagang.</p>
          <div class="pfx-grid">
            <div><small>Nama</small><b>${esc(p.name)}</b></div>
            <div><small>Kampus</small><b>${esc(p.campus)}</b></div>
            <div><small>Paket</small><b>${esc(p.plan)}</b></div>
            <div><small>CV</small><b>${portofolio.terbit?'Terbit':'Draf'}</b></div>
            <div class="full"><small>Verifikasi · ${p.verified}/5 tahap</small><div class="pfx-steps" role="img" aria-label="${p.verified} dari 5 tahap verifikasi">${Array.from({length:5},(_,i)=>`<i class="${i<p.verified?'on':''}"></i>`).join('')}</div></div>
          </div>
        </section>
        <h4 class="pfx-h">Keamanan akun</h4>
        <div class="pfx-secgrid">
          <div class="pfx-sec"><span class="pfx-ic">${icon('shield')}</span><div class="pfx-body"><b>YoSecure</b><p>Perlindungan transaksi dan resolusi sengketa.</p></div><span class="pill teal">Aktif</span></div>
          <div class="pfx-sec"><span class="pfx-ic">${icon('check')}</span><div class="pfx-body"><b>YoVerify</b><p>Status kelayakan sebagai penyedia jasa.</p></div><span class="pill ${p.verified>=5?'teal':'gray'}">${p.verified>=5?'Terverifikasi':'Belum lengkap'}</span></div>
        </div>
      </div>`;
  }
  if(sheet.tab==='layanan'){
    if(isT){
      const sess=[['Sesi bimbingan 60 menit',p.rate,'Konsultasi terarah dengan catatan hasil sesi.'],['Sesi kilat 30 menit',Math.round(p.rate*0.6),'Tanya jawab cepat untuk satu topik.']];
      return `<div class="fl-sect"><h4>Layanan tersedia</h4>${sess.map(([t,pr,d])=>`
        <div class="fl-card"><div class="t">${esc(t)} <span class="price small">${rupiah(pr)}</span></div>
        <p>${esc(d)}</p>
        <div style="margin-top:10px">${btn('Pesan sesi',`book('${p.id}')`,'soft')}</div></div>`).join('')}</div>
      <div class="fl-block"><div class="fl-card"><div class="t">YoSecure</div><p>Dana ditahan YoSecure sampai sesi selesai. Komisi platform 0%.</p></div></div>`;
    }
    const links=[['Keanggotaan','Atur paket dan manfaat',"closeSheet();nav('plus')"],['Ruang saya','Jadwal dan target belajar',"closeSheet();nav('workspace')"],['Pesanan saya','Status transaksi',"closeSheet();nav('orders')"],['YoPortfolio','CV terbit dan portofolio',"closeSheet();nav('portfolio')"]];
    return `<div class="fl-sect"><h4>Pintasan</h4>
      <div class="fl-rows">${links.map(([t,d,a])=>`<button class="fl-card" style="text-align:left;width:100%" onclick="${a}"><div class="t">${esc(t)}</div><p>${esc(d)}</p></button>`).join('')}</div>
    </div>`;
  }
  if(sheet.tab==='portofolio'){
    if(isT) return `
      <div class="fl-sect"><h4>Keahlian terverifikasi</h4><div class="pk-chips">${(p.skills||[]).map(s=>`<span class="skillchip">${esc(s)}</span>`).join('')}</div></div>
      <div class="fl-block"><h4>Portofolio</h4><div class="fl-empty" style="margin-top:12px">Talenta ini belum mengunggah karya publik.</div></div>`;
    const cv=portofolio;
    const owner=sheet.who==='me';
    if(!owner&&!cv.terbit) return `<div class="fl-sect"><h4>Portofolio</h4><div class="fl-empty" style="margin-top:12px">Portofolio belum diterbitkan.</div></div>`;
    const karya=worksList();
    const hasData=!!(karya.length||cv.ringkasan||(cv.pengalaman||[]).length||(cv.pendidikan||[]).length||(cv.keterampilan||[]).length||(cv.kontak&&Object.keys(cv.kontak).some(k=>String(cv.kontak[k]||'').trim())));
    if(!hasData) return `<div class="fl-sect"><h4>Portofolio</h4><div class="fl-empty" style="margin-top:12px">Belum ada portofolio. Tambahkan di YoPortfolio.</div><div style="margin-top:14px">${btn('Kelola portofolio',"closeSheet();nav('portfolio')",'soft')}</div></div>`;
    const karyaHTML=karya.length
      ? `<div class="po-items" style="margin-top:12px">${karya.map(x=>`<div class="po-item"><div class="po-item-main"><b>${esc(x.title||'Karya')}</b><small>${esc([x.category,x.desc].filter(Boolean).join(' · '))}${x.link?` · ${esc(x.link)}`:''}</small></div></div>`).join('')}</div>`
      : '';
    const draft=owner&&!cv.terbit?'<p class="cv-empty" style="margin:0 0 10px">Draf, belum diterbitkan</p>':'';
    return `<div class="fl-sect"><h4>Portofolio</h4>
      ${draft}
      <div class="pfp"><div class="fl-block">${cvPreviewHTML()}</div></div>
      ${karyaHTML}
      <div style="margin-top:14px">${btn('Kelola portofolio',"closeSheet();nav('portfolio')",'soft')}</div>
    </div>`;
  }
  if(sheet.tab==='ulasan'){
    if(isT){
      const list=Array.isArray(p.reviewList)?p.reviewList:[];
      const card=r=>`<div class="fl-rev"><div class="fl-rev-top"><div class="portrait" style="width:30px;height:30px;font-size:11px;background:#eef3fa;color:#35526f">${esc(r.i)}</div><b class="small">${esc(r.n)}</b>${r.cls?`<span class="fl-rev-class"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="M3 13l9 5 9-5"/></svg>Kelas</span>`:''}<span class="rating" style="margin-left:auto">★ ${esc(r.s)}</span></div><p class="small muted" style="margin:0">${esc(r.t)}</p><div class="small muted" style="margin-top:6px;font-size:11px">${esc(r.d)}</div></div>`;
      const head=list.slice(0,4), rest=list.slice(4);
      const more=rest.length?`<details class="fl-more"><summary>Tampilkan semua (${list.length})</summary><div class="grid" style="gap:10px;margin-top:10px">${rest.map(card).join('')}</div></details>`:'';
      return `<div class="fl-sect"><div class="row" style="gap:18px;align-items:center">
        <div><div style="font-size:34px;font-weight:850;letter-spacing:-1px;line-height:1">${esc(p.rating)}</div><div class="small muted">${p.reviews} ulasan</div></div>
        <div class="small muted" style="max-width:34ch">Penilaian mahasiswa setelah sesi selesai, dikirim lewat YoSecure.</div>
      </div></div>
      <div class="fl-block"><div class="grid" style="gap:10px">${head.map(card).join('')}</div>${more}</div>`;
    }
    return `<div class="fl-sect"><div class="fl-empty">Ulasan akan muncul setelah kamu menyelesaikan sesi sebagai penyedia jasa.</div></div>`;
  }
  return '';
}

