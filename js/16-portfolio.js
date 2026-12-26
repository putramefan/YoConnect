/* ---------- YoPortfolio: editor per bagian (modal seragam .fm) ---------- */
function poMonth(o){
  const id=fmId();
  return `<div class="fm-f"><div class="fm-lb"><label for="${id}">${esc(o.label)}</label></div>
    <div class="fm-in"><input class="fm-input" type="month" id="${id}" name="${esc(o.name)}" value="${esc(o.val||'')}"${o.req?` data-req data-err="${esc(o.err||'Wajib diisi.')}"`:''}${o.dis?' disabled':''}></div>
    <span class="fm-er" role="alert"></span></div>`;
}
function poCheckNow(o){
  return `<div class="fm-f"><div class="fm-lb"><span>Status</span></div>
    <label class="po-cbx"><input type="checkbox"${o.val?' checked':''} onchange="poNowToggle(this)"><span>${esc(o.label)}</span></label>
    <input type="hidden" name="now" value="${o.val?'1':''}"><span class="fm-er" role="alert"></span></div>`;
}
function poNowToggle(cbx){
  const form=cbx.closest('form'); if(!form) return;
  const h=form.querySelector('input[type=hidden][name=now]'); if(h) h.value=cbx.checked?'1':'';
  const inp=form.querySelector('input[name=selesai]');
  if(inp){ inp.disabled=cbx.checked; if(cbx.checked) inp.value=''; const f=inp.closest('.fm-f'); if(f) fmGood(f); }
}
function poActions(saveLabel){
  return `<div class="fm-actions"><button type="button" class="fm-btn" onclick="closeModal()">Batal</button><button type="submit" class="fm-btn fm-primary">${esc(saveLabel||'Simpan')}</button></div>`;
}
function poEditInfo(){
  const k=portofolio.kontak||{};
  fmOpen({
    title:'Info diri', sub:'Perbarui headline dan kontak yang tampil di CV.',
    body:`<form class="fm-form" onsubmit="poSaveInfo(event)">
      ${fmText({label:'Headline',name:'headline',val:portofolio.headline,max:80,req:true,err:'Headline wajib diisi.',ph:'Mahasiswa Agroteknologi · Universitas Riau'})}
      <div class="fm-f po-ro"><div class="fm-lb"><span>Nama</span></div><div class="fm-in"><input class="fm-input" value="${esc(state.profile||'')}" disabled aria-label="Nama akun"></div><small class="fm-hint">Diatur di Profil saya.</small></div>
      ${fmText({label:'Alamat',name:'alamat',val:k.alamat,max:120,ph:'Kota, provinsi'})}
      ${fmText({label:'Telepon',name:'telepon',val:k.telepon,max:30,ph:'08xx-xxxx-xxxx'})}
      ${fmText({label:'Email',name:'email',val:k.email,max:80,ph:'nama@kampus.ac.id'})}
      ${fmText({label:'LinkedIn',name:'linkedin',val:k.linkedin,max:120,ph:'linkedin.com/in/…'})}
      ${poActions()}
    </form>`
  });
}
function poSaveInfo(e){
  e.preventDefault();
  if(!fmValidate(e.target)) return;
  const f=new FormData(e.target);
  const s=v=>String(f.get(v)||'').trim();
  portofolio.headline=s('headline');
  portofolio.kontak={alamat:s('alamat'),telepon:s('telepon'),email:s('email'),linkedin:s('linkedin')};
  poSave(); closeModal(); render(); toast('Perubahan tersimpan');
}
function poEditRingkasan(){
  fmOpen({
    title:'Ringkasan', sub:'Ceritakan singkat profil, minat, dan kekuatanmu.',
    body:`<form class="fm-form" onsubmit="poSaveRingkasan(event)">
      ${fmTextarea({label:'Ringkasan',name:'ringkasan',val:portofolio.ringkasan,max:400,ph:'Maksimal 400 karakter.'})}
      ${poActions()}
    </form>`
  });
}
function poSaveRingkasan(e){
  e.preventDefault();
  portofolio.ringkasan=String(new FormData(e.target).get('ringkasan')||'').trim();
  poSave(); closeModal(); render(); toast('Perubahan tersimpan');
}
function poItemRow(title,sub,key,id,fnList){
  return `<div class="po-item"><div class="po-item-main"><b>${esc(title)}</b><small>${esc(sub)}</small></div>
    <div class="po-item-act"><button type="button" class="po-mini" onclick="${fnList}('${esc(String(id))}')">Edit</button><button type="button" class="po-mini po-mini-del" onclick="poDelItem('${key}','${esc(String(id))}')">Hapus</button></div></div>`;
}
function poExpList(){
  const list=poSorted(Array.isArray(portofolio.pengalaman)?portofolio.pengalaman:[]);
  fmOpen({
    title:'Pengalaman', sub:'Kelola pengalaman kerja, organisasi, dan riset.',
    body:`<div class="fm-form">
      <div class="po-items">${list.length?list.map(x=>poItemRow(x.judul,poRange(x.mulai,x.selesai),'pengalaman',x.id,'poExpForm')).join(''):'<p class="po-empty">Belum ada pengalaman.</p>'}</div>
      <button type="button" class="fm-btn po-addrow" onclick="poExpForm()">+ Tambah pengalaman</button>
      <div class="fm-actions"><button type="button" class="fm-btn fm-primary" onclick="closeModal()">Selesai</button></div>
    </div>`
  });
}
function poExpForm(id){
  const arr=Array.isArray(portofolio.pengalaman)?portofolio.pengalaman:[];
  const it=id?arr.find(x=>x.id===id):null;
  const d=it||{judul:'',organisasi:'',mulai:'',selesai:null,poin:[]};
  const now=!d.selesai;
  fmOpen({
    title:it?'Edit pengalaman':'Tambah pengalaman', sub:'Isi posisi, organisasi, dan rentang waktunya.',
    body:`<form class="fm-form" onsubmit="poSaveExp(event,${it?`'${esc(String(it.id))}'`:'null'})">
      ${fmText({label:'Judul / posisi',name:'judul',val:d.judul,max:80,req:true,err:'Judul wajib diisi.',ph:'Asisten Laboratorium'})}
      ${fmText({label:'Organisasi',name:'organisasi',val:d.organisasi,max:100,req:true,err:'Organisasi wajib diisi.',ph:'Laboratorium Ilmu Tanah, Universitas Riau'})}
      <div class="po-row2">
        ${poMonth({label:'Mulai',name:'mulai',val:d.mulai,req:true,err:'Waktu mulai wajib diisi.'})}
        ${poMonth({label:'Selesai',name:'selesai',val:d.selesai||'',dis:now})}
      </div>
      ${poCheckNow({label:'Masih berjalan',val:now})}
      ${fmTextarea({label:'Poin-poin',name:'poin',val:(d.poin||[]).join('\n'),max:600,ph:'Satu poin per baris, maksimal 5 poin.'})}
      ${poActions()}
    </form>`
  });
}
function poSaveExp(e,id){
  e.preventDefault();
  const form=e.target;
  if(!fmValidate(form)) return;
  const f=new FormData(form);
  const mulai=String(f.get('mulai')||'');
  const now=!!f.get('now');
  const selesai=now?'':String(f.get('selesai')||'');
  let ok=true;
  const fSelesai=form.querySelector('input[name=selesai]').closest('.fm-f');
  if(!now&&!selesai){ fmBad(fSelesai,'Isi waktu selesai atau centang masih berjalan.'); ok=false; }
  if(mulai&&selesai&&selesai<mulai){ fmBad(fSelesai,'Selesai tidak boleh sebelum mulai.'); ok=false; }
  if(!ok) return;
  const poin=String(f.get('poin')||'').split('\n').map(s=>s.trim()).filter(Boolean).slice(0,5);
  const rec={id:id||('e'+Date.now().toString(36)),judul:String(f.get('judul')||'').trim(),organisasi:String(f.get('organisasi')||'').trim(),mulai,selesai:now?null:selesai,poin};
  if(!Array.isArray(portofolio.pengalaman)) portofolio.pengalaman=[];
  const i=portofolio.pengalaman.findIndex(x=>x.id===rec.id);
  if(i>=0) portofolio.pengalaman[i]=rec; else portofolio.pengalaman.push(rec);
  poSave(); closeModal(); render(); toast('Perubahan tersimpan');
}
function poEduList(){
  const list=poSorted(Array.isArray(portofolio.pendidikan)?portofolio.pendidikan:[]);
  fmOpen({
    title:'Pendidikan', sub:'Kelola riwayat pendidikan formal.',
    body:`<div class="fm-form">
      <div class="po-items">${list.length?list.map(x=>poItemRow(x.gelar,poRange(x.mulai,x.selesai),'pendidikan',x.id,'poEduForm')).join(''):'<p class="po-empty">Belum ada pendidikan.</p>'}</div>
      <button type="button" class="fm-btn po-addrow" onclick="poEduForm()">+ Tambah pendidikan</button>
      <div class="fm-actions"><button type="button" class="fm-btn fm-primary" onclick="closeModal()">Selesai</button></div>
    </div>`
  });
}
function poEduForm(id){
  const arr=Array.isArray(portofolio.pendidikan)?portofolio.pendidikan:[];
  const it=id?arr.find(x=>x.id===id):null;
  const d=it||{gelar:'',institusi:'',mulai:'',selesai:null,catatan:[]};
  const now=!d.selesai;
  fmOpen({
    title:it?'Edit pendidikan':'Tambah pendidikan', sub:'Isi gelar, institusi, dan rentang waktunya.',
    body:`<form class="fm-form" onsubmit="poSaveEdu(event,${it?`'${esc(String(it.id))}'`:'null'})">
      ${fmText({label:'Gelar / jurusan',name:'gelar',val:d.gelar,max:100,req:true,err:'Gelar wajib diisi.',ph:'Sarjana Agroteknologi'})}
      ${fmText({label:'Institusi',name:'institusi',val:d.institusi,max:100,ph:'Universitas Riau'})}
      <div class="po-row2">
        ${poMonth({label:'Mulai',name:'mulai',val:d.mulai,req:true,err:'Waktu mulai wajib diisi.'})}
        ${poMonth({label:'Selesai',name:'selesai',val:d.selesai||'',dis:now})}
      </div>
      ${poCheckNow({label:'Masih berjalan',val:now})}
      ${fmTextarea({label:'Catatan',name:'catatan',val:(d.catatan||[]).join('\n'),max:600,ph:'Satu catatan per baris, mis. IPK atau mata kuliah pilihan.'})}
      ${poActions()}
    </form>`
  });
}
function poSaveEdu(e,id){
  e.preventDefault();
  const form=e.target;
  if(!fmValidate(form)) return;
  const f=new FormData(form);
  const mulai=String(f.get('mulai')||'');
  const now=!!f.get('now');
  const selesai=now?'':String(f.get('selesai')||'');
  let ok=true;
  const fSelesai=form.querySelector('input[name=selesai]').closest('.fm-f');
  if(!now&&!selesai){ fmBad(fSelesai,'Isi waktu selesai atau centang masih berjalan.'); ok=false; }
  if(mulai&&selesai&&selesai<mulai){ fmBad(fSelesai,'Selesai tidak boleh sebelum mulai.'); ok=false; }
  if(!ok) return;
  const catatan=String(f.get('catatan')||'').split('\n').map(s=>s.trim()).filter(Boolean);
  const rec={id:id||('d'+Date.now().toString(36)),gelar:String(f.get('gelar')||'').trim(),institusi:String(f.get('institusi')||'').trim(),mulai,selesai:now?null:selesai,catatan};
  if(!Array.isArray(portofolio.pendidikan)) portofolio.pendidikan=[];
  const i=portofolio.pendidikan.findIndex(x=>x.id===rec.id);
  if(i>=0) portofolio.pendidikan[i]=rec; else portofolio.pendidikan.push(rec);
  poSave(); closeModal(); render(); toast('Perubahan tersimpan');
}
function poDelItem(key,id){
  portofolio[key]=(portofolio[key]||[]).filter(x=>x.id!==id);
  poSave(); render();
  if(key==='pengalaman') poExpList(); else poEduList();
  toast('Data dihapus.');
}
function poSkillRow(k){
  return `<div class="po-srow">
    <div class="fm-in"><input class="fm-input po-sin-label" name="label" list="poSkillLabels" placeholder="Label" value="${esc(k&&k.label||'')}" autocomplete="off" aria-label="Label keterampilan"></div>
    <div class="fm-in"><input class="fm-input" name="isi" placeholder="Isi" value="${esc(k&&k.isi||'')}" autocomplete="off" aria-label="Isi keterampilan"></div>
    <button type="button" class="po-sdel" aria-label="Hapus baris" onclick="this.closest('.po-srow').remove()">×</button>
  </div>`;
}
function poSkillForm(){
  const list=Array.isArray(portofolio.keterampilan)?portofolio.keterampilan:[];
  fmOpen({
    title:'Keterampilan', sub:'Tambahkan baris keahlian, bahasa, sertifikasi, atau penghargaan.',
    body:`<form class="fm-form" onsubmit="poSaveSkills(event)">
      <div id="poSkillRows" class="po-items">${list.length?list.map(poSkillRow).join(''):poSkillRow()}</div>
      <datalist id="poSkillLabels"><option>Bahasa pemrograman</option><option>Alat</option><option>Bahasa</option><option>Sertifikasi</option><option>Penghargaan</option></datalist>
      <button type="button" class="fm-btn po-addrow" onclick="poAddSkillRow()">+ Tambah baris</button>
      ${poActions()}
    </form>`
  });
}
function poAddSkillRow(){
  const box=document.getElementById('poSkillRows'); if(!box) return;
  box.insertAdjacentHTML('beforeend',poSkillRow());
  const rows=box.querySelectorAll('.po-srow');
  const last=rows[rows.length-1];
  const inp=last&&last.querySelector('input[name=label]');
  if(inp) inp.focus();
}
function poSaveSkills(e){
  e.preventDefault();
  const rows=[...e.target.querySelectorAll('.po-srow')].map(r=>({
    label:String(r.querySelector('input[name=label]').value||'').trim(),
    isi:String(r.querySelector('input[name=isi]').value||'').trim()
  })).filter(r=>r.label&&r.isi);
  portofolio.keterampilan=rows.map((r,i)=>({id:'k'+Date.now().toString(36)+i,label:r.label,isi:r.isi}));
  poSave(); closeModal(); render(); toast('Perubahan tersimpan');
}

function profileTabs(){
  const p=providerAccount();
  if(!p) return '';
  const saldo=profileTab==='saldo';
  return `<div class="pfp-tabs" role="tablist" aria-label="Profil saya">
    <button type="button" role="tab" aria-selected="${!saldo}" class="pfp-tab${saldo?'':' on'}" onclick="setProfileTab('profil')">Profil</button>
    <button type="button" role="tab" aria-selected="${saldo}" class="pfp-tab${saldo?' on':''}" onclick="setProfileTab('saldo')">Saldo &amp; pencairan</button>
  </div>`;
}
function profile(){
  if(state.guest)return `<div class="card" style="max-width:400px;margin:40px auto"><h2>Masuk ke YoConnect</h2><p class="muted">Gunakan akun demo untuk menyimpan aktivitas.</p>${btn('Masuk / Daftar','auth()','')}</div>`;
  const prov=providerAccount();
  const head=`<div class="pfp-head">
    <div class="pfp-headtext"><h2 class="pfp-title">Profil saya</h2><p class="pfp-desc">Kelola informasi akun Anda.</p></div>
    ${profileTabs()}
  </div>`;
  if(prov&&profileTab==='saldo'){
    return `<div class="pfp">
      ${head}
      <div class="pfp-wallet">${wallet()}</div>
    </div>`;
  }
  const premium=isPremium(), days=ypDaysLeft(), until=ypUntilRaw();
  const pct=days>0?Math.max(4,Math.min(100,Math.round(days/365*100))):0;
  const plusBadge=premium?'<span class="pfp-badge plus">YoPlus</span>':(ypExpired()?'<span class="pfp-badge">YoPlus berakhir</span>':'<span class="pfp-badge">YoFree</span>');
  const plusWhen=premium
    ? `Aktif sampai ${esc(ypDateShort(until))}`
    : (ypExpired()?`Berakhir ${esc(ypDateShort(until))}`:'Belum berlangganan.');
  const badge=state.admin
    ? '<span class="pfp-badge ok">Admin</span>'
    : (providerReady()?'<span class="pfp-badge ok">Penyedia terverifikasi</span>':`<span class="pfp-badge">Verifikasi ${state.verified||0}/5</span>`);
  return `<div class="pfp">
    ${head}
    <div class="pfp-grid${prov?'':' solo'}">
      <div class="pfp-card">
        <div class="pfp-id">
          <div class="pfp-av">${selfAvatarHTML()}</div>
          <div class="pfp-idmain">
            <div class="pfp-namerow"><h3 class="pfp-name">${esc(state.profile)}</h3>${badge}</div>
            <p class="pfp-meta">${esc(state.campus)}</p>
          </div>
        </div>
        <div class="pfp-div"></div>
        <div class="pfp-plus">
          <div class="pfp-plushead">${plusBadge}<span class="pfp-pluswhen">${plusWhen}</span></div>
          ${premium?`<div class="pfp-prog" role="img" aria-label="Sisa ${days} hari dari 365 hari"><i style="width:${pct}%"></i></div>
          <div class="pfp-progfoot"><span>Sisa ${days} hari</span><span>${pct}% masa aktif</span></div>`:''}
          <button class="pfp-btn" type="button" onclick="nav('plus')">${premium?'Kelola langganan':(ypExpired()?'Perpanjang YoPlus':'Upgrade ke YoPlus')}</button>
        </div>
        <div class="pfp-actions">
          <button class="pfp-btn accent" type="button" onclick="nav('portfolio')">Kelola portofolio</button>
          <div class="pfp-div"></div>
          <button class="pfp-btn danger" type="button" onclick="logoutConfirm()">Keluar</button>
        </div>
      </div>
      ${prov?`<div class="pfp-card">
        <div class="pfp-cardhead"><h3 class="pfp-h3">Rekening pencairan</h3><p class="pfp-sub">Kelola rekening dan lihat saldo hasil sesi di tab Saldo &amp; pencairan.</p></div>
        <div class="pfp-empty">
          <span class="pfp-emptyic">${icon('wallet')}</span>
          <b>Rekening belum ditampilkan</b>
          <span>Buka saldo &amp; pencairan untuk menambah rekening bank atau e-wallet.</span>
        </div>
        <button class="pfp-btn block" type="button" onclick="openWalletTab()">Buka saldo &amp; pencairan</button>
      </div>`:''}
    </div>
  </div>`;
}

