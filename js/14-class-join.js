/* ---------- Alur gabung kelas & ajukan diri kelompok ---------- */
let matchOrders=[];
let moSeq=0;
function hideToast(){ const el=document.getElementById('toast'); if(el){ el.classList.add('hidden'); clearTimeout(window.tt); } }
function toastLink(t,label,action){
  const el=document.getElementById('toast');
  el.innerHTML=`<span>${esc(t)}</span><button class="toastlink" type="button" onclick="hideToast();${action}">${esc(label)}</button>`;
  el.classList.remove('hidden');
  clearTimeout(window.tt);
  window.tt=setTimeout(()=>el.classList.add('hidden'),6000);
}
function moPill(st){
  if(st==='Diterima'||st==='Disetujui'||st==='Selesai') return 'teal';
  if(st==='Menunggu konfirmasi'||st==='Menunggu persetujuan') return 'gold';
  if(st==='Ditolak'||st==='Dibatalkan') return 'red';
  return 'gray';
}
function myGroupOrder(g){
  return matchOrders.find(o=>o.kind==='group'&&o.key===g.t&&(o.status==='Menunggu persetujuan'||o.status==='Disetujui'));
}
function openTeamRoom(timId){
  const t=matchTimById(timId);
  if(!t){ toast('Tim tidak ditemukan.'); return; }
  if(!roomTeamAkses(t)){ toast('Ruang tim hanya untuk ketua dan anggota.'); return; }
  roomTeamId=String(timId); roomTab='ringkasan';
  nav('teamroom');
}
function setTeamTab(t){ roomTab=['ringkasan','obrolan','anggota','tugas'].indexOf(t)>=0?t:'ringkasan'; render(); }
function teamPermintaan(){
  matchTab='permintaan';
  nav('match');
}
function teamTugasToggle(id){
  const res=matchToggleTugas(id);
  if(!res.ok){ toast(res.msg); return; }
  if(page==='teamroom') render();
}
function teamTugasTambah(ev,timId){
  if(ev) ev.preventDefault();
  const inp=document.getElementById('roomTugasIn');
  if(!inp) return;
  const res=matchTambahTugas(timId,inp.value);
  if(!res.ok){ toast(res.msg); return; }
  inp.value='';
  render();
  const again=document.getElementById('roomTugasIn');
  if(again) again.focus();
}
function teamRoom(){
  const db=matchLoad();
  const t=db.tim.find(x=>x.id===roomTeamId);
  if(!t) return roomDenied('Tim tidak ditemukan','Tim ini mungkin sudah tidak tersedia.');
  if(!roomTeamAkses(t)) return roomDenied('Kamu tidak punya akses','Ruang tim hanya bisa dibuka oleh ketua dan anggota tim ini.');
  const ketua=t.ketuaId===matchMe();
  const anggota=matchAnggota(t);
  const peran=(Array.isArray(t.peranDicari)?t.peranDicari:[]).filter(Boolean);
  const sisa=matchPeranTersisa(t);
  const permintaan=ketua?db.lamaran.filter(l=>l.timId===t.id&&l.status==='menunggu').length:0;
  const ringkas=`<div class="room-grid2">
    <div class="room-card">
      <h3>Tentang tim</h3>
      <p class="room-note-soft" style="margin-top:0">${esc(t.deskripsi||'Belum ada deskripsi.')}</p>
      <div class="room-rows">
        <div class="room-row"><span>Ketua</span><span class="val">${esc(t.ketua)}</span></div>
        <div class="room-row"><span>Anggota</span><span class="val">${anggota.length} orang</span></div>
        <div class="room-row"><span>Masih dicari</span><span class="val">${sisa>0?sisa+' orang':'Lengkap'}</span></div>
        <div class="room-row"><span>Tenggat</span><span class="val">${esc(t.tenggatTeks||'-')}</span></div>
      </div>
    </div>
    <div class="room-card">
      <h3>Peran dicari</h3>
      <div class="mt-roles">${peran.length?peran.map(p=>`<span class="mt-chip">${esc(p)}</span>`).join(''):'<span class="mt-chip">Lengkap</span>'}</div>
      <p class="room-note-soft">Pelamar baru akan muncul di Permintaan bergabung dan perlu disetujui ketua.</p>
    </div>
  </div>`;
  const anggotaBody=`<div class="room-card"><h3>Anggota (${anggota.length})</h3>
    <div class="room-people">
      ${[{userId:t.ketuaId,peran:'Ketua'}].concat(anggota.filter(a=>a.userId!==t.ketuaId)).map(a=>{
        const mine=a.userId===matchMe();
        const u=matchUser(a.userId);
        const nm=mine?'Kamu':(u.nama||'Anggota');
        return `<div class="room-person">
          <span class="room-av" aria-hidden="true">${esc(roomInit(nm))}</span>
          <span class="nm"><b>${esc(nm)}</b><small>${esc(u.fakultas||'Anggota')}</small></span>
          <span class="mt-tag">${esc(a.peran||'Anggota')}</span>
        </div>`;
      }).join('')}
    </div>
  </div>`;
  const daftarTugas=matchTugas(t.id);
  const tugasBody=`<div class="room-card"><h3>Tugas</h3>
    <div class="room-tasks">
      ${daftarTugas.length?daftarTugas.map(x=>`<button class="room-task${x.selesai?' done':''}" type="button" onclick="teamTugasToggle('${x.id}')" aria-pressed="${x.selesai}">
        <span class="room-box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7"></path></svg></span>
        <span class="lbl">${esc(x.judul)}</span>
      </button>`).join(''):'<p class="room-note-soft" style="margin-top:0">Belum ada tugas. Tambahkan tugas pertama.</p>'}
    </div>
    <form class="room-taskform" onsubmit="teamTugasTambah(event,'${t.id}')">
      <input id="roomTugasIn" type="text" maxlength="80" autocomplete="off" placeholder="Tambah tugas baru…" aria-label="Tambah tugas baru">
      <button class="btn" type="submit">Tambah</button>
    </form>
  </div>`;
  const tabs=[['ringkasan','Ringkasan'],['obrolan','Obrolan'],['anggota','Anggota ('+anggota.length+')'],['tugas','Tugas']];
  let body;
  if(roomTab==='obrolan') body=roomChatHTML('tim',t.id);
  else if(roomTab==='anggota') body=anggotaBody;
  else if(roomTab==='tugas') body=tugasBody;
  else body=ringkas;
  return `<div class="mt"><div class="mt-d">
    <div class="room-top">
      <button class="room-back" type="button" onclick="roomBack()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 6-6 6 6 6"></path></svg>Kembali</button>
      <div class="room-titlerow">
        <h2 class="room-title">${esc(t.judul)}</h2>
        ${ketua?`<button class="room-reqbtn" type="button" onclick="teamPermintaan()">${icon('user')}Permintaan${permintaan>0?`<span class="mt-dot" aria-label="${permintaan} permintaan baru">${permintaan}</span>`:''}</button>`:''}
      </div>
      <div class="room-meta">
        <span class="mt-tag">${esc(t.kategori||'Lomba')}</span>
        ${groupBadge(t.tenggatTeks)}
        <span class="mt-badge ${ketua?'blue':'ok'}">${ketua?'Kamu ketua':'Kamu anggota'}</span>
      </div>
    </div>
    <div class="mt-tabs" role="tablist" aria-label="Ruang tim">
      ${tabs.map(([key,label])=>`<button type="button" role="tab" aria-selected="${roomTab===key}" class="mt-tab${roomTab===key?' on':''}" onclick="setTeamTab('${key}')">${label}</button>`).join('')}
    </div>
    ${body}
  </div></div>`;
}
function classActionBtn(k){
  if(k.pemanduId&&k.pemanduId===matchMe()) return `<button class="mt-primary" type="button" disabled>Pemandu</button>`;
  if(matchRegSaya(k.id)) return `<button class="mt-primary" type="button" onclick="openClassRoom('${k.id}')">Masuk kelas</button>`;
  if(kelasPeserta(k)>=k.kapasitas) return `<button class="mt-primary" type="button" disabled>Penuh</button>`;
  return `<button class="mt-primary" type="button" onclick="openJoinClass('${k.id}')">Gabung kelas</button>`;
}
function openClassRoom(kelasId){
  roomClassId=String(kelasId||''); roomTab='ringkasan';
  nav('classroom');
}
function roomBack(){ goBack(); }
function setRoomTab(t){ roomTab=['ringkasan','obrolan','peserta','ulasan','materi'].indexOf(t)>=0?t:'ringkasan'; render(); }
function roomDenied(judul,pesan){
  return `<div class="mt"><div class="mt-d">
    <div class="room-top">
      <button class="room-back" type="button" onclick="roomBack()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 6-6 6 6 6"></path></svg>Kembali</button>
    </div>
    <div class="room-denied" role="alert">
      <b>${esc(judul)}</b>
      <p>${esc(pesan)}</p>
      <button class="btn" type="button" onclick="nav('match')">Ke YoMatch &amp; Kelas</button>
    </div>
  </div></div>`;
}
function roomPesanList(tipe,id){
  const list=matchPesan(tipe,id);
  if(!list.length) return `<div class="room-chat-empty">Belum ada pesan. Sapa anggota lain!</div>`;
  return list.map(p=>{
    const own=p.pengirimId===matchMe();
    const u=matchUser(p.pengirimId);
    return `<div class="room-msg${own?' own':''}">
      ${own?'':`<span class="av" aria-hidden="true">${esc(roomInit(u.nama))}</span>`}
      <div class="room-bubble">
        ${own?'':`<span class="who">${esc(u.nama)}</span>`}
        <span>${esc(p.teks)}</span>
        <span class="tm">${esc(roomTime(p.dibuatPada))}</span>
      </div>
    </div>`;
  }).join('');
}
function roomChatHTML(tipe,id){
  return `<div class="room-chat">
    <div class="room-chat-scroll" id="roomChatScroll">${roomPesanList(tipe,id)}</div>
    <form class="room-chat-form" onsubmit="kirimPesanGrup(event,'${tipe}','${id}')">
      <input id="roomChatIn" type="text" maxlength="200" autocomplete="off" placeholder="Tulis pesan…" aria-label="Tulis pesan">
      <button class="btn" type="submit">Kirim</button>
    </form>
  </div>`;
}
function kirimPesanGrup(ev,tipe,id){
  if(ev) ev.preventDefault();
  const inp=document.getElementById('roomChatIn');
  if(!inp) return;
  const teks=inp.value.trim();
  if(!teks) return;
  const res=matchKirimPesan(tipe,id,teks);
  if(!res.ok){ toast(res.msg); return; }
  inp.value='';
  const box=document.getElementById('roomChatScroll');
  if(box){ box.innerHTML=roomPesanList(tipe,id); box.scrollTop=box.scrollHeight; }
  inp.focus();
}
function konfirmasiKeluarKelas(kelasId){
  const db=matchLoad();
  const k=db.kelas.find(x=>x.id===kelasId); if(!k) return;
  const reg=matchRegSaya(kelasId); if(!reg){ toast('Kamu belum terdaftar di kelas ini.'); return; }
  fmLastFocus=document.activeElement;
  modal('Keluar dari kelas?',`
    <p class="mt-joinsub">Kamu akan kehilangan akses ke ruang kelas.</p>
    <div class="mt-joincard"><b>${esc(k.judul)}</b><span>${esc(k.jadwalTeks)} · Pemandu: ${esc(k.pemandu)}</span></div>
    <p class="mt-joinnote">Dana sebesar <b>${rupiah(k.harga)}</b> akan dikembalikan sebelum sesi dimulai (simulasi).</p>
    <div class="mt-joinfoot">
      <button class="btn ghost" type="button" onclick="closeModal()">Batal</button>
      <button class="btn mt-cta" type="button" data-autofocus onclick="keluarKelas('${kelasId}')">Ya, keluar</button>
    </div>`,'mt-modal');
  modalFocus();
}
function keluarKelas(kelasId){
  const res=matchKeluarKelas(kelasId);
  closeModal();
  if(!res.ok){ toast(res.msg); return; }
  roomClassId=''; matchTab='saya';
  nav('match');
  toast('Kamu keluar dari kelas. Dana dikembalikan.');
}
function classRoom(){
  const db=matchLoad();
  const k=db.kelas.find(x=>x.id===roomClassId);
  if(!k) return roomDenied('Kelas tidak ditemukan','Kelas ini mungkin sudah tidak tersedia.');
  if(!roomKelasAkses(k)) return roomDenied('Kamu tidak punya akses','Ruang kelas hanya bisa dibuka oleh peserta dan pemandu kelas ini.');
  const n=kelasPeserta(k), kurang=Math.max(0,k.minimum-n), daftar=matchRegSaya(k.id), pemandu=k.pemanduId===matchMe();
  const st=kelasHitungStatus(k), konfirm=st==='terkonfirmasi'||st==='berjalan'||st==='selesai';
  const reg=daftar;
  const ulasanList=ulasanKelas(k.id), sudahUlas=!!ulasanSaya(k.id);
  const bisaUlas=reg&&!pemandu&&!sudahUlas&&st==='selesai';
  const pStat=pemanduRingkas(k.pemanduId,k.pemandu);
  const stLabel={terbuka:'Menunggu peserta',terkonfirmasi:'Terkonfirmasi',berjalan:'Berjalan',selesai:'Selesai'}[st]||'Menunggu peserta';
  const danaTeks=reg?(reg.dana==='dikembalikan'?'Dikembalikan':reg.dana==='dilepas'?'Dilepas ke pemandu':'Ditahan YoSecure'):'—';
  const steps=['Terbuka','Terkonfirmasi','Berjalan','Selesai'];
  const idx=st==='terkonfirmasi'?1:st==='berjalan'?2:st==='selesai'?3:0;
  const timeline=`<div class="room-card"><h3>Status kelas</h3>
    <ol class="room-steps">${steps.map((s,i)=>{
      const cls=i<idx?'done':(i===idx?'now':'');
      return `<li class="room-step ${cls}"><span class="room-dot"></span><span class="lbl">${s}</span></li>`;
    }).join('')}</ol>
    <p class="room-note-soft">Dana dilepas ke pemandu setelah sesi ditandai selesai.</p>
    ${pemandu&&(st==='terkonfirmasi'||st==='berjalan')?`<button class="mt-primary" type="button" style="margin-top:12px" onclick="tandaiSelesaiKelas('${k.id}')">Tandai sesi selesai</button>`:''}
  </div>`;
  const ctaUlasan=st==='selesai'&&(bisaUlas||sudahUlas)?`<div class="room-card" style="margin-bottom:14px">
    <div class="mt-ulcta" style="margin-bottom:0;padding:0;border:0;background:none">
      <div class="tx">
        <b>${sudahUlas?'Terima kasih!':'Bagaimana sesinya?'}</b>
        <small>${sudahUlas?'Kamu sudah mengulas kelas ini.':'Beri ulasan untuk '+esc(k.pemandu)+'.'}</small>
      </div>
      ${bisaUlas?`<button class="mt-primary mt-mini" type="button" onclick="openUlasanKelas('${k.id}')">Beri ulasan</button>`:`<button class="mt-outline mt-mini" type="button" onclick="setRoomTab('ulasan')">Lihat ulasan</button>`}
    </div>
  </div>`:'';
  const ringkas=ctaUlasan+`<div class="room-grid2">
    <div class="room-card">
      <h3>Detail kelas</h3>
      <div class="room-rows">
        <div class="room-row"><span>Jadwal</span><span class="val">${esc(k.jadwalTeks)}</span></div>
        <div class="room-row"><span>Lokasi</span><span class="val">${esc(k.lokasi)}</span></div>
        <div class="room-row"><span>Pemandu</span><span class="val">${esc(k.pemandu)}</span></div>
        <div class="room-row"><span>Peserta</span><span class="val">${n}/${k.kapasitas} · minimum ${k.minimum}</span></div>
        <div class="room-row"><span>Biaya</span><span class="val">${rupiah(k.harga)}</span></div>
        <div class="room-row"><span>Status dana</span><span class="ok">${danaTeks}</span></div>
      </div>
      ${kurang>0?`<p class="room-note">Butuh ${kurang} peserta lagi sebelum H-1 agar kelas terkonfirmasi. Jika tidak tercapai, dana dikembalikan.</p>`:''}
      ${daftar?`<button class="room-leave" type="button" onclick="konfirmasiKeluarKelas('${k.id}')">Keluar dari kelas</button>`:''}
    </div>
    ${timeline}
  </div>`;
  const peserta=`<div class="room-card"><h3>Peserta (${n})</h3>
    <div class="room-people">
      <div class="room-person">
        <span class="room-av" aria-hidden="true">${esc(roomInit(k.pemandu))}</span>
        <span class="nm"><b>${esc(k.pemandu)}</b><small>${esc(matchUser(k.pemanduId).fakultas||'Pemandu')}${pStat.count?' · ★ '+esc(pStat.rating)+' ('+pStat.count+')':''}</small></span>
        <span class="mt-tag">Pemandu</span>
      </div>
      ${db.pendaftaran.filter(p=>p.kelasId===k.id&&p.status==='aktif').map(p=>{
        const mine=p.userId===matchMe();
        const nm=mine?'Kamu':(p.nama||matchUser(p.userId).nama);
        const fk=p.fakultas||matchUser(p.userId).fakultas||'';
        return `<div class="room-person">
          <span class="room-av" aria-hidden="true">${esc(roomInit(nm))}</span>
          <span class="nm"><b>${esc(nm)}</b><small>${esc(fk||'Peserta')}</small></span>
        </div>`;
      }).join('')}
    </div>
  </div>`;
  const materiList=db.materi.filter(m=>m.kelasId===k.id);
  const materi=`<div class="room-card"><h3>Materi</h3>
    <div class="room-files">
      ${materiList.map(m=>`<div class="room-file">
        <span class="fi"><b>${esc(m.nama)}</b><small>${esc(m.ukuran)} · diunggah pemandu</small></span>
        <button class="btn ghost" type="button" onclick="${m.url?`window.open('${esc(m.url)}','_blank')`:`toast('Unduhan tersedia di aplikasi sebenarnya.')`}">Unduh</button>
      </div>`).join('')}
      <div class="room-file">
        <span class="fi"><b>Rekaman sesi (setelah kelas)</b><small>Tersedia setelah sesi ditandai selesai</small></span>
        <button class="btn ghost" type="button" disabled>Belum ada</button>
      </div>
    </div>
  </div>`;
  const tabs=[['ringkasan','Ringkasan'],['obrolan','Obrolan'],['peserta','Peserta ('+n+')'],['ulasan','Ulasan ('+ulasanList.length+')'],['materi','Materi']];
  let body;
  if(roomTab==='obrolan') body=roomChatHTML('kelas',k.id);
  else if(roomTab==='peserta') body=peserta;
  else if(roomTab==='ulasan') body=ulasanKelasHTML(k);
  else if(roomTab==='materi') body=materi;
  else body=ringkas;
  return `<div class="mt"><div class="mt-d">
    <div class="room-top">
      <button class="room-back" type="button" onclick="roomBack()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 6-6 6 6 6"></path></svg>Kembali</button>
      <h2 class="room-title">${esc(k.judul)}</h2>
      <div class="room-meta">
        <span class="mt-tag">${esc(k.kategori)}</span>
        <span class="mt-badge ${konfirm?'ok':'warn'}">${stLabel}</span>
        <span class="mt-badge info">${esc(k.jadwalTeks)}</span>
      </div>
    </div>
    <div class="mt-tabs" role="tablist" aria-label="Ruang kelas">
      ${tabs.map(([key,label])=>`<button type="button" role="tab" aria-selected="${roomTab===key}" class="mt-tab${roomTab===key?' on':''}" onclick="setRoomTab('${key}')">${label}</button>`).join('')}
    </div>
    ${body}
  </div></div>`;
}
