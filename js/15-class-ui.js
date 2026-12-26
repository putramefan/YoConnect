/* ---------- Ulasan: render tab + modal ---------- */
function ulasanKelasHTML(k){
  const pemandu=k.pemanduId===matchMe();
  const reg=matchRegSaya(k.id);
  const list=ulasanKelas(k.id);
  const sudah=!!ulasanSaya(k.id);
  const bisa=!!reg&&!pemandu&&!sudah&&kelasHitungStatus(k)==='selesai';
  const pStat=pemanduRingkas(k.pemanduId,k.pemandu);
  const dist=[5,4,3,2,1].map(n=>({n,c:list.filter(u=>Number(u.rating)===n).length}));
  const max=Math.max(1,...dist.map(d=>d.c));
  const avg=angka1(ulasanRata(list));
  const cta=bisa
    ? `<div class="mt-ulcta"><div class="tx"><b>Bagaimana sesinya?</b><small>Beri ulasan untuk ${esc(k.pemandu)}.</small></div><button class="mt-primary mt-mini" type="button" onclick="openUlasanKelas('${k.id}')">Beri ulasan</button></div>`
    : (sudah?`<div class="mt-ulcta"><div class="tx"><b>Terima kasih!</b><small>Kamu sudah mengulas kelas ini.</small></div></div>`:'');
  const head=`<div class="mt-revcard" style="margin-bottom:14px">
    <div class="mt-ulasum">
      <div class="mt-ulavg">${list.length?avg:'–'}<small>${list.length} ulasan</small></div>
      <div class="mt-dist">${dist.map(d=>`<div class="mt-dist-row"><b>${d.n}</b><span class="mt-dist-bar"><i style="width:${Math.round(d.c/max*100)}%"></i></span><span>${d.c}</span></div>`).join('')}</div>
    </div>
    <p class="mt-ulnote" style="margin:12px 0 0">${pStat.count?`Rating pemandu ${esc(k.pemandu)}: ★ ${esc(pStat.rating)} dari ${pStat.count} ulasan.`:'Rating pemandu belum tersedia.'}</p>
  </div>`;
  const rows=list.length
    ? `<div class="mt-revcard">${list.map(u=>`<div class="mt-rev">
        <span class="room-av" aria-hidden="true">${esc(roomInit(u.nama))}</span>
        <div class="body">
          <div class="mt-tagrow"><b>${esc(u.nama)}</b><span class="stars">★ ${angka1(u.rating)}</span></div>
          <p>${esc(u.komentar||'Tanpa komentar.')}</p>
          <small>${esc(matchAgo(u.dibuatPada))}</small>
        </div>
      </div>`).join('')}</div>`
    : `<div class="mt-revcard"><p class="mt-ulnote" style="margin:0">Belum ada ulasan. ${kelasHitungStatus(k)==='selesai'?'Ulasan peserta akan muncul di sini.':'Ulasan muncul setelah sesi selesai.'}</p></div>`;
  return cta+head+rows;
}
let ulasanStar=0;
function ulasanPaint(){
  const row=document.getElementById('ulStarRow');
  if(!row) return;
  Array.prototype.forEach.call(row.querySelectorAll('.mko-star'),b=>{
    const n=Number(b.dataset.n)||0;
    b.classList.toggle('on',n<=ulasanStar);
    b.setAttribute('aria-checked',String(n===ulasanStar));
  });
  const go=document.getElementById('ulGo'); if(go) go.textContent=ulasanStar?'Kirim ulasan':'Pilih rating';
  const er=document.getElementById('ulErr'); if(er&&ulasanStar){ er.hidden=true; er.textContent=''; }
}
function ulasanPilihStar(n){ ulasanStar=Math.max(1,Math.min(5,Number(n)||0)); ulasanPaint(); }
function hitungUlasan(el){ const o=document.getElementById('ulCount'); if(o&&el) o.textContent=String(el.value||'').length+'/200'; }
function openUlasanKelas(kelasId){
  const db=matchLoad();
  const k=db.kelas.find(x=>x.id===kelasId);
  if(!k) return;
  if(kelasHitungStatus(k)!=='selesai'){ toast('Ulasan bisa dikirim setelah sesi selesai.'); return; }
  if(k.pemanduId===matchMe()){ toast('Kamu pemandu kelas ini.'); return; }
  if(!matchRegSaya(kelasId)){ toast('Hanya peserta kelas yang bisa mengulas.'); return; }
  if(ulasanSaya(kelasId)){ toast('Kamu sudah mengulas kelas ini.'); return; }
  ulasanStar=0;
  fmLastFocus=document.activeElement;
  modal('Beri ulasan',`
    <div class="mt-join">
      <p class="mt-joinsub">Nilai sesi ${esc(k.judul)} bersama ${esc(k.pemandu)}.</p>
      <span class="mt-fieldlbl">Rating</span>
      <div class="mko-starrow" id="ulStarRow" role="radiogroup" aria-label="Rating bintang">
        ${[1,2,3,4,5].map(n=>`<button class="mko-star" type="button" role="radio" aria-checked="false" aria-label="${n} bintang" data-n="${n}" onclick="ulasanPilihStar(${n})">★</button>`).join('')}
      </div>
      <label class="mt-fieldlbl" for="ulCmt">Ulasan <span style="font-weight:600;color:var(--muted)">(opsional)</span></label>
      <textarea class="mt-tin" id="ulCmt" maxlength="200" placeholder="Bagikan pengalamanmu…" oninput="hitungUlasan(this)"></textarea>
      <div class="mt-countline"><span id="ulCount">0/200</span></div>
      <p class="mt-err" id="ulErr" role="alert" hidden></p>
      <div class="mt-joinfoot">
        <button class="btn ghost" type="button" onclick="closeModal()">Batal</button>
        <button class="btn mt-cta" type="button" id="ulGo" data-autofocus onclick="kirimUlasanKelas('${k.id}')">Pilih rating</button>
      </div>
    </div>`,'mt-modal');
  ulasanPaint();
  modalFocus();
}
function kirimUlasanKelas(kelasId){
  if(ulasanStar<1){
    const er=document.getElementById('ulErr');
    if(er){ er.hidden=false; er.textContent='Pilih rating bintang dulu.'; }
    return;
  }
  const cmt=document.getElementById('ulCmt');
  const res=matchTambahUlasan(kelasId,ulasanStar,cmt?cmt.value:'');
  if(!res.ok){
    const er=document.getElementById('ulErr');
    if(er){ er.hidden=false; er.textContent=res.msg; }
    return;
  }
  closeModal();
  if(page==='classroom'){ roomTab='ulasan'; render(); }
  toast('Ulasan terkirim. Terima kasih!');
}
function tandaiSelesaiKelas(kelasId){
  const res=matchSelesaiKelas(kelasId);
  if(!res.ok){ toast(res.msg); return; }
  if(page==='classroom') render();
  toast('Sesi ditandai selesai. Dana dilepas ke pemandu.');
}
function openJoinClass(kelasId){
  const db=matchLoad();
  const k=db.kelas.find(x=>x.id===kelasId); if(!k) return;
  if(matchRegSaya(k.id)){ toast('Kamu sudah terdaftar di kelas ini.'); return; }
  if(kelasPeserta(k)>=k.kapasitas){ toast('Kelas ini sudah penuh.'); return; }
  const biaya=matchFee(k.harga), total=k.harga+biaya;
  fmLastFocus=document.activeElement;
  modal('Gabung kelas',`
    <div class="mt-join">
      <p class="mt-joinsub">Periksa rincian lalu bayar.</p>
      <div class="mt-joincard"><b>${esc(k.judul)}</b><span>Pemandu: ${esc(k.pemandu)} · ${esc(k.jadwalTeks)}</span></div>
      <div class="mt-joinrows">
        <div><span>Biaya per orang</span><b>${rupiah(k.harga)}</b></div>
        <div><span>Biaya YoSecure (2%)</span><b>${rupiah(biaya)}</b></div>
        <div class="total"><span>Total</span><b>${rupiah(total)}</b></div>
      </div>
      <p class="mt-joinnote">Dana ditahan YoSecure dan baru dilepas ke pemandu setelah sesi selesai. Jika peserta minimum tidak tercapai, dana dikembalikan.</p>
      <p class="mt-err" id="mtJoinErr" role="alert" hidden></p>
      <div class="mt-joinfoot">
        <button class="btn ghost" type="button" onclick="closeModal()">Batal</button>
        <button class="btn mt-cta" type="button" id="mtJoinPay" data-autofocus onclick="joinClassSubmit('${k.id}')">Bayar dan gabung (simulasi)</button>
      </div>
    </div>`, 'mt-modal');
  modalFocus();
}
function joinClassSubmit(kelasId){
  const btn=document.getElementById('mtJoinPay');
  if(btn){ btn.disabled=true; btn.textContent='Memproses…'; }
  setTimeout(()=>{
    const res=matchGabungKelas(kelasId);
    if(!res.ok){
      const err=document.getElementById('mtJoinErr');
      if(err){ err.hidden=false; err.textContent=res.msg; }
      if(btn){
        if(res.msg==='Kelas ini sudah penuh.'){ btn.textContent='Penuh'; btn.disabled=true; }
        else { btn.textContent='Bayar dan gabung (simulasi)'; btn.disabled=false; }
      }
      return;
    }
    if(page==='match') render();
    matchJoinSuccess(res);
  },600);
}
function matchJoinSuccess(res){
  const k=res.kelas;
  const ok=res.status==='terkonfirmasi';
  document.getElementById('modalroot').innerHTML=`<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal mt-modal" role="dialog" aria-modal="true" aria-label="Berhasil bergabung">
    <div class="mt-success">
      <span class="mt-check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7"></path></svg></span>
      <h2>Kamu sudah bergabung</h2>
      <p>${ok?`Kelas terkonfirmasi. Sampai jumpa di ${esc(k.jadwalTeks)}.`:`Butuh ${res.butuh} peserta lagi agar kelas terkonfirmasi. Dana tetap ditahan.`}</p>
      <div class="mt-successact">
        <button class="btn ghost" type="button" onclick="closeModal()">Nanti</button>
        <button class="btn mt-cta" type="button" data-autofocus onclick="closeModal();openClassRoom('${k.id}')">Masuk kelas</button>
      </div>
    </div>
  </div></div>`;
  modalFocus();
}
function groupActionBtn(g){
  const t=matchTimById(g.id);
  if(!t) return '';
  if(t.status==='penuh'||matchPeranTersisa(t)<=0) return `<button class="mt-primary" type="button" disabled>Lengkap</button>`;
  if(matchIsAnggota(t)) return `<button class="mt-primary" type="button" onclick="openTeamRoom('${t.id}')">Buka grup</button>`;
  if(matchLamaranSaya(t.id)) return `<button class="mt-primary" type="button" disabled>Menunggu persetujuan</button>`;
  return `<button class="mt-primary" type="button" onclick="openJoinGroup('${t.id}')">Ajukan diri</button>`;
}
function pilihPeran(btn){
  const box=btn&&btn.closest?btn.closest('.mt-picks'):null;
  if(!box) return;
  Array.prototype.forEach.call(box.querySelectorAll('.mt-pick'),b=>b.setAttribute('aria-pressed',b===btn?'true':'false'));
  const err=document.getElementById('mtRoleErr'); if(err) err.hidden=true;
}
function hitungPesan(el){
  const out=document.getElementById('mtPesanCount'); if(out&&el) out.textContent=String(el.value||'').length+'/120';
}
function openJoinGroup(timId){
  const t=matchTimById(timId); if(!t) return;
  if(matchIsAnggota(t)){ toast('Kamu sudah anggota tim ini.'); return; }
  if(matchLamaranSaya(t.id)){ toast('Lamaranmu masih menunggu persetujuan.'); return; }
  if(t.status==='penuh'||matchPeranTersisa(t)<=0){ toast('Tim ini sudah penuh.'); return; }
  const peran=(Array.isArray(t.peranDicari)?t.peranDicari:[]).filter(Boolean);
  fmLastFocus=document.activeElement;
  modal('Ajukan diri',`
    <div class="mt-join">
      <p class="mt-joinsub">Kirim lamaran ke ${esc(t.judul)}.</p>
      <span class="mt-fieldlbl" id="mtRoleLbl">Peran yang kamu ambil</span>
      <div class="mt-picks" role="group" aria-labelledby="mtRoleLbl">
        ${peran.map(p=>`<button class="mt-pick" type="button" aria-pressed="false" onclick="pilihPeran(this)">${esc(p)}</button>`).join('')}
      </div>
      <p class="mt-err" id="mtRoleErr" role="alert" hidden>Pilih salah satu peran.</p>
      <label class="mt-fieldlbl" for="mtPesanIn">Pesan untuk ketua <span style="font-weight:600;color:var(--muted)">(opsional)</span></label>
      <textarea class="mt-tin" id="mtPesanIn" maxlength="120" placeholder="Ceritakan singkat kontribusimu…" oninput="hitungPesan(this)"></textarea>
      <div class="mt-countline"><span id="mtPesanCount">0/120</span></div>
      <div class="mt-joinfoot">
        <button class="btn ghost" type="button" onclick="closeModal()">Batal</button>
        <button class="btn mt-cta" type="button" data-autofocus onclick="kirimLamaran('${t.id}')">Kirim lamaran</button>
      </div>
    </div>`,'mt-modal');
  modalFocus();
}
function kirimLamaran(timId){
  const box=document.querySelector('#modalroot .mt-picks');
  const pick=box?box.querySelector('.mt-pick[aria-pressed="true"]'):null;
  if(!pick){
    const err=document.getElementById('mtRoleErr'); if(err) err.hidden=false;
    return;
  }
  const peran=pick.textContent.trim();
  const inp=document.getElementById('mtPesanIn');
  const res=matchAjukanDiri(timId,peran,inp?inp.value:'');
  if(!res.ok){ toast(res.msg); return; }
  if(page==='match') render();
  const t=res.tim;
  document.getElementById('modalroot').innerHTML=`<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal mt-modal" role="dialog" aria-modal="true" aria-label="Lamaran terkirim">
    <div class="mt-success">
      <span class="mt-check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7"></path></svg></span>
      <h2>Lamaran terkirim</h2>
      <p>Ketua akan meninjau lamaranmu. Kamu bisa memantau statusnya di Kelas &amp; tim saya.</p>
      <div class="mt-successact">
        <button class="btn mt-cta" type="button" data-autofocus onclick="closeModal()">Oke</button>
      </div>
    </div>
  </div></div>`;
  modalFocus();
  void t;
}
function cancelOrder(id){
  const o=matchOrders.find(x=>x.id===id); if(!o) return;
  if(o.status!=='Menunggu konfirmasi'){ toast('Pesanan sudah diproses, tidak bisa dibatalkan.'); return; }
  o.status='Dibatalkan';
  if(page==='orders'||page==='match') render();
  toast('Pesanan dibatalkan.');
}
function ensureOrderChat(o){
  if(o.chatId&&demoChats.find(c=>c.id===o.chatId)) return o.chatId;
  const id='g_'+o.id;
  if(demoChats.find(c=>c.id===id)){ o.chatId=id; return id; }
  const nm=o.title||'Grup';
  const i=nm.trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase()||'GR';
  const palette=[['#dff5f0','#087e83'],['#e7efff','#1d4ed8'],['#fde8e8','#b91c1c'],['#fef3c7','#b45309']];
  const pi=Math.max(0,matchOrders.indexOf(o))%palette.length;
  const bg=palette[pi][0], ink=palette[pi][1];
  const first=o.kind==='class'?(o.host||'Pemandu'):'Ketua kelompok';
  const welcome=o.kind==='class'
    ? `Kamu sudah tergabung di grup kelas ${nm}. Jadwal: ${o.when}.`
    : `Kamu tergabung di grup ${nm}. Peranmu: ${o.role}.`;
  demoChats.push({id,n:nm,i,last:welcome,t:'Baru',unread:0,bg,ink,group:true,members:[first,'Kamu'],msgs:[
    {me:false,from:first,t:welcome,at:'Baru saja'}
  ]});
  o.chatId=id;
  return id;
}
function openOrderChat(id){
  const o=matchOrders.find(x=>x.id===id); if(!o) return;
  const ok=o.kind==='class'?(o.status==='Diterima'||o.status==='Berjalan'):(o.status==='Disetujui');
  if(!ok){ toast('Kamu belum bisa masuk grup ini.'); return; }
  const cid=ensureOrderChat(o);
  o.inChat=true;
  closeModal();
  if(page!=='chat') nav('chat');
  chatOpen(cid);
}
function orderCard(o){
  const isClass=o.kind==='class';
  const st=o.status;
  const canCancel=isClass&&st==='Menunggu konfirmasi';
  const canGroup=isClass?(st==='Diterima'||st==='Berjalan'):st==='Disetujui';
  const canReview=st==='Selesai'&&!o.reviewed;
  const rows=isClass
    ? `<div class="orderline"><span class="muted">Jadwal</span><b>${esc(o.when||'-')}</b></div>
       <div class="orderline"><span class="muted">Pemandu</span><span>${esc(o.host||'-')}</span></div>
       <div class="orderline"><span class="muted">Biaya</span><span>${rupiah(o.price||0)}/orang</span></div>`
    : `<div class="orderline"><span class="muted">Peran</span><span>${esc(o.role||'-')}</span></div>
       ${o.message?`<div class="orderline"><span class="muted">Pesan</span><span>${esc(o.message)}</span></div>`:''}`;
  const actions=[];
  if(canCancel) actions.push(`<button class="btn ghost" type="button" onclick="cancelOrder('${o.id}')">Batalkan</button>`);
  if(canGroup) actions.push(`<button class="btn" type="button" onclick="openOrderChat('${o.id}')">${o.inChat?'Buka grup':'Gabung grup YoChat'}</button>`);
  if(canReview) actions.push(`<button class="btn soft" type="button" onclick="reviewOrder('${o.id}')">Beri ulasan</button>`);
  return `<div class="card">
    <span class="pill ${moPill(st)}" style="width:fit-content">${esc(st)}</span>
    <h3 style="margin:8px 0 4px">${esc(o.title)}</h3>
    <p class="small muted" style="margin:0 0 8px">${isClass?'Kelas kolektif':'Kelompok mencari anggota'}</p>
    ${rows}
    ${actions.length?`<div class="row" style="gap:10px;margin-top:16px;padding-top:14px;border-top:1px solid var(--line);flex-wrap:wrap;justify-content:flex-end">${actions.join('')}</div>`:''}
  </div>`;
}
function reviewOrder(id){
  const o=matchOrders.find(x=>x.id===id); if(!o) return;
  modal('Beri ulasan',`<form onsubmit="submitReview(event,'${id}')">
    <label class="field">Nilai<select name="rating">${[5,4,3,2,1].map(n=>`<option value="${n}">${n} bintang</option>`).join('')}</select></label>
    <label class="field">Ulasan<textarea name="text" rows="3" maxlength="200" placeholder="Bagikan pengalamanmu…"></textarea></label>
    <div class="row" style="gap:10px;margin-top:4px;flex-wrap:wrap">${btn('Kirim ulasan','','')}<button class="btn ghost" type="button" onclick="closeModal()">Batal</button></div>
  </form>`);
}
function submitReview(e,id){
  e.preventDefault();
  const o=matchOrders.find(x=>x.id===id); if(!o) return;
  const f=new FormData(e.target);
  o.reviewed=true; o.rating=Number(f.get('rating'))||5;
  o.reviewText=(f.get('text')||'').toString().trim();
  closeModal();
  if(page==='orders') render();
  toast('Ulasan terkirim.');
}
function groupBadge(note){
  const s=String(note||'').trim();
  if(!s) return '';
  const m=s.match(/Sisa\s*(\d+)\s*hari/i);
  if(m) return `<span class="mt-badge ${Number(m[1])<=7?'warn':'ok'}">${esc(s)}</span>`;
  return `<span class="mt-badge info">${esc(s)}</span>`;
}
function matchSayaPage(){
  const kelas=matchKelasSaya();
  const tims=matchTimSaya();
  const kelasBody=kelas.length?`<div class="mt-list">${kelas.map(k=>{
    const st=kelasHitungStatus(k);
    const isHost=k.pemanduId===matchMe();
    const reg=matchRegSaya(k.id);
    const sudah=!!ulasanSaya(k.id);
    const badge=st==='selesai'?['ok','Selesai']:st==='berjalan'?['blue','Berjalan']:st==='terkonfirmasi'?['ok','Terkonfirmasi']:['warn','Menunggu peserta'];
    const canUlas=st==='selesai'&&!!reg&&!isHost&&!sudah;
    return `<div class="mt-rowcard">
      <div class="body">
        <div class="mt-tagrow"><span class="mt-tag">${esc(k.kategori)}</span><span class="mt-badge ${badge[0]}">${badge[1]}</span>${isHost?`<span class="mt-badge blue">Pemandu</span>`:''}</div>
        <b>${esc(k.judul)}</b>
        <small>Pemandu: ${esc(k.pemandu)} · ${esc(k.jadwalTeks)}${sudah?' · sudah kamu ulas':''}</small>
      </div>
      <div class="acts">${canUlas?`<button class="mt-primary mt-mini" type="button" onclick="openUlasanKelas('${k.id}')">Beri ulasan</button>`:''}<button class="${canUlas?'mt-outline':'mt-primary'} mt-mini" type="button" onclick="openClassRoom('${k.id}')">Masuk kelas</button></div>
    </div>`;
  }).join('')}</div>`:`<div class="mt-empty"><b>Kamu belum mengikuti kelas.</b><p>Cari kelas kolektif lalu gabung bersama mahasiswa lain.</p><div style="margin-top:14px"><button class="mt-outline" type="button" onclick="setMatchTab('jelajah')">Cari kelas</button></div></div>`;
  const timBody=tims.length?`<div class="mt-list">${tims.map(it=>{
    const t=it.tim;
    const chip=it.ketua?['blue','Ketua']:(it.menunggu?['warn','Menunggu persetujuan']:['ok','Anggota']);
    return `<div class="mt-rowcard">
      <div class="body">
        <div class="mt-tagrow"><span class="mt-tag">${esc(t.kategori||'Lomba')}</span><span class="mt-badge ${chip[0]}">${chip[1]}</span></div>
        <b>${esc(t.judul)}</b>
        <small>Ketua: ${esc(t.ketua)}${it.menunggu?` · peran: ${esc(it.peran)}`:''}</small>
        ${it.ketua&&it.permintaan>0?`<small style="font-weight:800;color:var(--ink)">${it.permintaan} permintaan baru</small>`:''}
      </div>
      <div class="acts">${it.menunggu
        ? `<button class="mt-outline mt-mini" type="button" style="color:var(--yo-err);border-color:var(--yo-err)" onclick="batalLamaran('${it.lamaranId}')">Batalkan</button>`
        : `<button class="mt-primary mt-mini" type="button" onclick="openTeamRoom('${t.id}')">Buka ruang tim</button>`}</div>
    </div>`;
  }).join('')}</div>`:`<div class="mt-empty"><b>Kamu belum bergabung ke tim mana pun.</b><p>Cari tim yang sedang mencari anggota.</p><div style="margin-top:14px"><button class="mt-outline" type="button" onclick="setMatchTab('jelajah')">Cari tim</button></div></div>`;
  return `<div class="mt-sec">
      <div class="mt-sechead">
        <div class="mt-sectitle">Kelas saya <span class="mt-count">${kelas.length}</span></div>
        <div class="mt-secnote">Kelas yang kamu ikuti.</div>
      </div>
      ${kelasBody}
    </div>
    <div class="mt-sec">
      <div class="mt-sechead">
        <div class="mt-sectitle">Tim saya <span class="mt-count">${tims.length}</span></div>
        <div class="mt-secnote">Tim yang kamu pimpin atau ikuti.</div>
      </div>
      ${timBody}
    </div>`;
}
function matchPermintaanPage(){
  const db=matchLoad();
  const led=db.tim.filter(t=>t.ketuaId===matchMe());
  if(!led.length) return `<div class="mt-empty"><b>Kamu belum memimpin tim.</b><p>Buat kelompok untuk mulai menerima anggota.</p><div style="margin-top:14px"><button class="mt-outline" type="button" onclick="createGroup()">+ Buat kelompok</button></div></div>`;
  const list=matchPermintaanList();
  const body=list.length?`<div class="mt-list">${list.map(l=>{
    const t=db.tim.find(x=>x.id===l.timId)||{judul:'Tim'};
    const full=t.status==='penuh'||matchPeranTersisa(t)<=0;
    return `<div class="mt-rowcard" style="align-items:flex-start">
      <span class="room-av" aria-hidden="true">${esc(roomInit(l.nama))}</span>
      <div class="body">
        <div class="mt-tagrow"><b style="font-size:14px">${esc(l.nama)}</b><span style="color:var(--muted);font-size:12px">· ${esc(l.fakultas||'')}</span><span class="mt-reqtime">${esc(matchAgo(l.dibuatPada))}</span></div>
        <small>Melamar: ${esc(l.peran)} · ${esc(t.judul)}</small>
        ${l.pesan?`<p class="mt-quote">“${esc(l.pesan)}”</p>`:''}
      </div>
      <div class="acts">
        ${full?'<span class="mt-badge info">Tim sudah penuh</span>':''}
        <button class="mt-primary mt-mini" type="button" ${full?'disabled':''} onclick="terimaLamaran('${l.id}')">Terima</button>
        <button class="mt-outline mt-mini" type="button" onclick="tolakLamaran('${l.id}')">Tolak</button>
      </div>
    </div>`;
  }).join('')}</div>`:`<div class="mt-empty"><b>Tidak ada permintaan baru.</b><p>Lamaran baru dari calon anggota akan muncul di sini.</p></div>`;
  return `<div class="mt-sec">
    <div class="mt-sechead">
      <div class="mt-sectitle">Permintaan bergabung <span class="mt-count">${list.length}</span></div>
      <div class="mt-secnote">Untuk tim yang kamu pimpin.</div>
    </div>
    ${body}
  </div>`;
}
function terimaLamaran(id){
  const res=matchTerimaLamaran(id);
  if(!res.ok){ toast(res.msg); return; }
  render();
  toast((res.nama||'Pelamar')+' bergabung ke '+res.tim.judul);
}
function tolakLamaran(id){
  const res=matchTolakLamaran(id);
  if(!res.ok){ toast(res.msg); return; }
  render();
  toast('Permintaan '+(res.nama||'pelamar')+' ditolak');
}
function batalLamaran(id){
  const res=matchBatalLamaran(id);
  if(!res.ok){ toast(res.msg); return; }
  render();
  toast('Lamaran dibatalkan.');
}
function matchPage(){
  const db=matchLoad();
  const kelas=db.kelas.filter(k=>k.status!=='dibatalkan');
  const seats=kelas.reduce((a,k)=>a+kelasPeserta(k),0);
  const avg=kelas.length?Math.round(kelas.reduce((a,k)=>a+k.harga,0)/kelas.length):0;
  const groups=matchGroups();
  const ini=n=>String(n||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
  const jelajah=`<div class="mt-toolbar">
      <div class="mt-pills">
        <span class="mt-pill"><b>${kelas.length}</b> kelas aktif</span>
        <span class="mt-pill"><b>${seats}</b> peserta</span>
        <span class="mt-pill"><b>${rupiah(avg)}</b> rata-rata/orang</span>
      </div>
      <button class="mt-primary mt-btn-lg" type="button" onclick="requestService('study',true)">Ajukan kebutuhan</button>
    </div>
    <div class="mt-sec">
      <div class="mt-sechead">
        <div class="mt-sectitle">Kelas kolektif <span class="mt-count">${kelas.length}</span></div>
        <div class="mt-secnote">Biaya dibagi rata sesuai jumlah peserta.</div>
      </div>
      <div class="mt-grid">${kelas.map(k=>{
        const n=kelasPeserta(k), sisa=Math.max(0,k.kapasitas-n), kurang=Math.max(0,k.minimum-n), daftar=matchRegSaya(k.id);
        return `<article class="mt-card">
          <div class="mt-top">
            <div class="mt-tagrow"><span class="mt-tag">${esc(k.kategori)}</span>${daftar?'<span class="mt-tag ok">Terdaftar</span>':''}</div>
            <span class="mt-when">${esc(k.jadwalTeks)}</span>
          </div>
          <h3 class="mt-title">${esc(k.judul)}</h3>
          <div class="mt-guide"><span class="mt-av">${esc(ini(k.pemandu))}</span><span>Pemandu: ${esc(k.pemandu)}</span></div>
          <div class="mt-prog">
            <div class="mt-progrow"><span>${n}/${k.kapasitas} peserta</span><span>${sisa>0?`Sisa ${sisa} kursi`:'Penuh'}</span></div>
            <div class="mt-bar"><span style="width:${Math.min(100,Math.round(n/k.kapasitas*100))}%"></span></div>
            <div class="mt-hint${kurang===0?' ok':''}">${kurang===0?'✓ Kelas terkonfirmasi':`Butuh ${kurang} peserta lagi agar terkonfirmasi`}</div>
          </div>
          <div class="mt-foot">
            <div class="mt-price"><b>${rupiah(k.harga)}</b><small>/orang</small></div>
            ${classActionBtn(k)}
          </div>
        </article>`;
      }).join('')}</div>
    </div>
    <div class="mt-sec">
      <div class="mt-sechead">
        <div class="mt-sectitle">Kelompok mencari anggota <span class="mt-count">${groups.length}</span></div>
        <div class="mt-secnote">Bergabung untuk lomba dan tugas besar.</div>
      </div>
      <div class="mt-grid">${groups.map((g,i)=>`
        <article class="mt-card">
          <div class="mt-top"><span class="mt-tag">${esc(g.kategori||'Lomba')}</span>${groupBadge(g.note)}</div>
          <h3 class="mt-title">${esc(g.t)}</h3>
          ${lombaChip(g.lombaId,'mt-for')}
          <div class="mt-roles">${(g.roles||[]).map(r=>`<span class="mt-chip">${esc(r)}</span>`).join('')}</div>
          <div class="mt-foot">
            <div class="mt-need">Butuh <b>${esc(g.need)}</b></div>
            ${groupActionBtn(g)}
          </div>
        </article>`).join('')}
        ${groups.length<3?`
        <article class="mt-card mt-dashed">
          <h3 class="mt-title">Punya ide tim sendiri?</h3>
          <p class="mt-desc">Buat kelompok dan cari anggota yang cocok untuk lomba atau tugas besarmu.</p>
          <button class="mt-outline" type="button" onclick="createGroup()">+ Buat kelompok</button>
        </article>`:''}
      </div>
    </div>`;
  const placeholder=matchTab==='saya'
    ? matchSayaPage()
    : (matchTab==='permintaan' ? matchPermintaanPage() : '');
  return `<div class="mt">
    <div class="mt-d">
      ${matchTabs()}
      ${matchTab==='jelajah'?jelajah:placeholder}
    </div>
  </div>`;
}

let hubFilter='Semua';
function setHubFilter(v){ hubFilter=v; render(); }
function lombaChip(lombaId,cls){
  const c=comps.find(x=>x.id===String(lombaId||''));
  if(!c) return '';
  return `<button class="${cls}" type="button" onclick="event.stopPropagation();compDetail('${c.id}')">Untuk: ${esc(c.title)}</button>`;
}
function hubRow(c){
  const fund=/pendanaan/i.test(c.prize||'');
  const val=fund?String(c.prize).replace(/^Pendanaan\s*/i,''):c.prize;
  return `<div class="hub-tr hub-row">
    <div class="hub-ico">${icon('trophy')}</div>
    <div class="hub-name">
      <p class="hub-title" title="${esc(c.title)}">${esc(c.title)}</p>
      <p class="hub-host">${esc(c.host)}</p>
    </div>
    <span class="hub-tag">${esc(c.level)}</span>
    <div class="hub-prize"><b>${esc(val)}</b><small>${fund?'Pendanaan':'Hadiah'}</small></div>
    <span class="hub-team">${esc(c.team)}</span>
    <div class="hub-dead"><span class="hub-dl${c.days<=7?' urg':''}">${compShort(c.days)} · ${c.days} hari lagi</span></div>
    <button class="hub-btn hub-btn-s" type="button" onclick="compDetail('${c.id}')">Lihat detail</button>
  </div>`;
}
function teamInitials(host){
  const n=String(host||'').split('·')[0].trim().split(/\s+/).filter(Boolean);
  return ((n[0]||'?')[0]+((n[1]||'')[0]||'')).toUpperCase();
}
function groupActionBtnHub(g){ return groupActionBtn(g).replace('mt-primary','hub-btn hub-btn-s'); }
function teamCard(t){
  const d=parseInt(String(t.note).replace(/\D+/g,''),10)||0;
  const u=compUrg(d);
  const lp=t.lombaId?(comps.find(c=>c.id===t.lombaId)):null;
  return `<article class="hub-card">
    <div class="hub-cardtop">
      <span class="hub-tag">${esc(t.kategori||'Lomba')}</span>
      <span class="dl ${u.cls}">${esc(t.note||'')}</span>
    </div>
    <h3 class="hub-cardtitle">${esc(t.t)}</h3>
    ${lombaChip(t.lombaId,'hub-for')}
    <div class="hub-who"><span class="hub-av">${esc(teamInitials(t.ketua))}</span>${esc(t.ketua)}</div>
    <div class="hub-roles">${(t.roles||[]).map(r=>`<span class="hub-role">${esc(r)}</span>`).join('')}</div>
    <div class="hub-cardfoot">
      <span class="hub-need">Butuh <b>${t.butuhN>0?t.butuhN+' orang':'Lengkap'}</b></span>
      ${groupActionBtnHub(t)}
    </div>
  </article>`;
}
function hubPage(){
  const levels=['Semua','Nasional','Regional','Internal'];
  const list=hubFilter==='Semua'?comps:comps.filter(c=>c.level===hubFilter);
  const next=Math.min(...comps.map(c=>c.days));
  const teams=matchTimJelajah();
  const rows=[...list].sort((a,b)=>a.days-b.days);
  const desktop=`
    <div class="hub-bar">
      <div class="hub-stats">
        <span class="hub-stat"><b>${comps.length}</b>lomba dibuka</span>
        <span class="hub-stat"><b>${next} hari</b>ke deadline terdekat</span>
        <span class="hub-stat"><b>${teams.length}</b>tim merekrut</span>
        <span class="hub-stat"><b>Rp67 jt</b>total hadiah</span>
      </div>
      <button class="hub-btn" type="button" onclick="toast('Pencarian tim dibuka — simulasi.')">Cari tim</button>
    </div>
    <section class="hub-sec">
      <div class="hub-shead">
        <h2 class="hub-stitle">Lomba terbuka <span class="hub-count">${rows.length}</span></h2>
        <p class="hub-note">Urut berdasarkan deadline terdekat.</p>
      </div>
      <div class="hub-chips">${levels.map(l=>`<button class="hub-chip ${hubFilter===l?'on':''}" type="button" onclick="setHubFilter('${l}')">${l}</button>`).join('')}</div>
      <div class="hub-table">
        <div class="hub-tr hub-th"><span></span><span>Lomba</span><span>Tingkat</span><span>Hadiah</span><span>Tim</span><span>Deadline</span><span></span></div>
        ${rows.map(hubRow).join('')||'<div class="hub-empty">Belum ada lomba di level ini.</div>'}
      </div>
    </section>
    <section class="hub-sec">
      <div class="hub-shead">
        <h2 class="hub-stitle">Tim sedang merekrut <span class="hub-count">${teams.length}</span></h2>
        <button class="hub-link" type="button" onclick="nav('match');setMatchTab('jelajah')">Lihat semua →</button>
      </div>
      <div class="hub-grid">${teams.map(teamCard).join('')||'<div class="hub-empty">Belum ada tim yang sedang merekrut.</div>'}</div>
    </section>
    <p class="hub-note-foot">Semua lomba dan tim di halaman ini adalah data simulasi.</p>
  `;
  return `<div class="hub-d">
    <div class="hub-pagehead">
      <div class="eyebrow">Kompetisi &amp; tim</div>
      <h2>Competition Hub</h2>
      <p>Ikuti lomba, temukan rekan satu tim, dan pantau deadline pendaftaran.</p>
    </div>
    ${desktop}
  </div>`;
}

const CS_ID='cs';
const csKB=[
  {k:/(halo|hai|hi|hello|pagi|siang|sore|malam|assalam)/,t:'Halo! Aku CS Asisten YoConnect. Ada yang bisa aku bantu hari ini? Kamu bisa tanya soal pesanan, paket, verifikasi, atau kendala akun.'},
  {k:/(harga|tarif|biaya|bayar|tagihan|paket|plus|premium|langganan)/,t:'Paket YoConnect: Free Rp0 (fitur dasar), YoPlus Rp29.000/bulan kalau ditagih bulanan, atau Rp24.000/bulan kalau ditagih tahunan (Rp288.000/tahun). Semua transaksi sesi tetap lewat YoSecure.'},
  {k:/(verifikasi|verified|kyc|tahap)/,t:'Verifikasi punya 5 tahap: identitas, kampus, keahlian, rekening, lalu wawancara singkat. Statusnya bisa kamu lihat di Profil → Profil lengkap → Verifikasi.'},
  {k:/(pesan sesi|booking|jadwal|atur sesi|reschedule|ganti jadwal)/,t:'Untuk pesan sesi: buka profil talenta, tekan "Pesan sesi", lalu pilih jadwal. Mau ganti jadwal? Sepakati dulu lewat chat dengan talentanya, lalu konfirmasi ulang di Pesanan.'},
  {k:/(refund|batal|pembatalan|uang kembali|sengketa|komplain)/,t:'Pembatalan dan refund diproses lewat YoSecure. Buka Pesanan → pilih transaksi → Ajukan bantuan, maksimal 3×24 jam setelah sesi. Dana ditahan sampai sengketa selesai.'},
  {k:/(portofolio|karya|sertifikat)/,t:'Buka YoPortfolio, lengkapi CV, lalu pilih Publikasikan CV. CV yang terbit tampil di halaman YoPortfolio dan profilmu sesuai pengaturan visibilitas.'},
  {k:/(jadi talenta|penyedia|mengajar|tutor|daftar talenta)/,t:'Untuk jadi talenta: selesaikan verifikasi 5 tahap, lengkapi layanan dan tarif, lalu aktifkan status penyedia jasa. Setelah aktif, profilmu muncul di pencarian talenta.'},
  {k:/(foto|sampul|avatar|profil)/,t:'Ganti foto atau sampul lewat Profil → Profil lengkap → ikon kamera di avatar. Ukuran disarankan persegi, minimal 400×400 px.'},
  {k:/(admin|error|bug|kendala|gagal|tidak bisa|tidak muncul)/,t:'Maaf atas kendalanya. Tolong sebutkan halaman yang bermasalah dan apa yang terjadi, nanti aku teruskan ke tim admin untuk dicek.'},
  {k:/(terima kasih|makasih|thanks|oke|sip|baik)/,t:'Sama-sama! Kalau ada yang lain, tulis saja di sini ya, aku aktif 24 jam.'}
];
const csFallbacks=[
  'Aku catat ya. Boleh dijelaskan sedikit lebih detail supaya aku bisa arahkan ke menu yang tepat?',
  'Untuk hal itu, aku bisa bantu arahkan. Kamu mau tanya soal pesanan, paket, verifikasi, atau akun?',
  'Baik, aku bantu teruskan ke tim admin kalau perlu tindak lanjut manual. Ada detail tambahan?'
];
let csTurn=0;
function csAnswer(v){
  const text=String(v||'');
  const hit=csKB.find(r=>r.k.test(text.toLowerCase()));
  if(hit) return hit.t;
  csTurn=(csTurn+1)%csFallbacks.length;
  return csFallbacks[csTurn];
}
let csTimer=null;
function csAutoReply(v){
  const c=demoChats.find(x=>x.id===CS_ID);
  if(!c) return;
  clearTimeout(csTimer);
  c.typing=true;
  if(page==='chat'){ render(); const b=document.querySelector('.chatbody'); if(b) b.scrollTop=b.scrollHeight; }
  csTimer=setTimeout(()=>{
    const t=csAnswer(v);
    c.typing=false;
    c.msgs.push({me:false,t:t,at:'Baru saja'});
    c.last=t; c.t='Baru saja';
    if(chatId!==CS_ID) c.unread=(c.unread||0)+1;
    if(page==='chat'){ render(); const b=document.querySelector('.chatbody'); if(b) b.scrollTop=b.scrollHeight; }
  },900+Math.min(1500,String(v||'').length*22));
}

const demoChats=[
  {id:CS_ID,n:'CS Asisten',i:'CS',last:'Halo! Ada yang bisa aku bantu?',t:'24 jam',unread:0,pin:true,bot:true,bg:'#e7efff',ink:'#1d4ed8',msgs:[
    {me:false,t:'Halo! Aku CS Asisten YoConnect. Aku membalas otomatis dan aktif 24 jam.',at:'Sekarang'},
    {me:false,t:'Tanya saja soal paket, verifikasi, pesanan, atau kendala akun.',at:'Sekarang'}
  ]},
  {id:'c1',n:'Nadia P.',i:'NP',last:'Nanti aku kirim catatan kalkulusnya ya.',t:'09.24',unread:0,bg:'#dce8ff',ink:'#235fdd',msgs:[
    {me:false,t:'Halo, sesi besok jam 10 masih jalan?',at:'09.10'},
    {me:true,t:'Jalan. Mau bahas turunan atau integral?',at:'09.12'},
    {me:false,t:'Integral dulu, lanjut latihan soal.',at:'09.20'},
    {me:false,t:'Nanti aku kirim catatan kalkulusnya ya.',at:'09.24'}
  ]},
  {id:'c2',n:'Ardi K.',i:'AK',last:'File Excel-nya sudah aku unggah.',t:'Kemarin',unread:0,bg:'#e0edfa',ink:'#2461a1',msgs:[
    {me:false,t:'File Excel-nya sudah aku unggah.',at:'Kemarin'},
    {me:true,t:'Terima kasih, aku cek malam ini.',at:'Kemarin'}
  ]},
  {id:'c3',n:'Tim PKM Pertanian',i:'TP',last:'Rina: aku bisa bantu bagian analisis datanya.',t:'Sen',unread:1,bg:'#dff5f0',ink:'#087e83',group:true,members:['Fikri','Alya','Rina','Bagas'],msgs:[
    {me:false,from:'Fikri',t:'kita butuh satu analis data lagi.',at:'Senin'},
    {me:false,from:'Alya',t:'aku tanya teman satu angkatan ya.',at:'Senin'},
    {me:false,from:'Alya',t:'nanti aku kabari kalau sudah dapat.',at:'Senin'},
    {me:false,from:'Rina',t:'aku bisa bantu bagian analisis datanya.',at:'Senin'}
  ]}
];
let chatId='c1';
let chatPaneOpen=false;

function chatOpen(id){
  chatId=id;
  const c=demoChats.find(x=>x.id===id);
  if(c) c.unread=0;
  const mob=matchMedia('(max-width:900px)').matches;
  if(mob&&!chatPaneOpen){
    chatPaneOpen=true;
    try{ history.pushState({yoChat:1},''); }catch(e){}
  }
  render();
}

function chatBack(){
  if(history.state&&history.state.yoChat){ history.back(); return; }
  chatPaneOpen=false;
  render();
}

addEventListener('popstate',()=>{
  if(!chatPaneOpen) return;
  chatPaneOpen=false;
  if(page==='chat') render();
});
const quickReplies=[
  ['Ajukan bimbingan','Halo Kak, saya tertarik mengajukan Kakak sebagai pembimbing saya. Apakah Kakak bersedia?'],
  ['Tanya jadwal','Halo Kak, kapan jadwal Kakak yang kosong?'],
  ['Tanya tarif','Boleh tahu tarif dan durasi per sesinya, Kak?'],
  ['Terima kasih','Baik, terima kasih banyak, Kak.']
];
const csQuick=[
  ['Paket & harga','Berapa harga paket YoPlus?'],
  ['Verifikasi','Bagaimana tahap verifikasi?'],
  ['Pesanan','Saya mau tanya soal pesanan sesi.'],
  ['Kendala akun','Aku punya kendala di akun.']
];

function tickHTML(st){
  if(!st) return '';
  return `<span class="tick${st==='read'?' read':''}">${st==='sent'?'✓':'✓✓'}</span>`;
}

function paintTick(i,st){
  const rows=document.querySelectorAll('.chatbody .msgrow[data-i="'+i+'"]');
  const row=rows[rows.length-1];
  const el=row&&row.querySelector('.tick');
  if(!el) return;
  el.textContent=st==='sent'?'✓':'✓✓';
  el.classList.toggle('read',st==='read');
}

function quickFill(t){
  const el=document.getElementById('chatin');
  if(!el) return;
  el.value=t;
  growChat(el);
  el.focus();
  try{ el.setSelectionRange(t.length,t.length); }catch(e){}
}

function growChat(el){
  if(!el) return;
  const cs=getComputedStyle(el);
  const lh=parseFloat(cs.lineHeight)||20;
  const pad=(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0);
  const max=lh*4+pad;
  el.style.height='auto';
  const h=Math.min(el.scrollHeight,max);
  el.style.height=Math.max(h,lh+pad)+'px';
  el.style.overflowY=el.scrollHeight>max?'auto':'hidden';
}

function chatSend(e){
  if(e&&e.preventDefault) e.preventDefault();
  const inp=document.getElementById('chatin');
  if(!inp) return;
  const v=(inp.value||'').trim();
  if(!v) return;
  const c=demoChats.find(x=>x.id===chatId);
  if(!c) return;
  c.msgs.push({me:true,t:v,at:'Baru saja',st:'sent'});
  const idx=c.msgs.length-1;
  inp.value='';
  inp.style.height='';
  render();
  const body=document.querySelector('.chatbody');
  if(body) body.scrollTop=body.scrollHeight;
  setTimeout(()=>{
    const m=c.msgs[idx];
    if(!m||!m.me) return;
    m.st='delivered';
    paintTick(idx,'delivered');
  },700);
  setTimeout(()=>{
    const m=c.msgs[idx];
    if(!m||!m.me) return;
    m.st='read';
    paintTick(idx,'read');
  },1900);
  if(c.bot) csAutoReply(v);
}
function chatPage(){
  teamChatSyncAll();
  const c=demoChats.find(x=>x.id===chatId)||demoChats[0];
  return `
    <div class="chatwrap ${chatPaneOpen?'thread-open':''}">
      <div class="chatlist">${demoChats.map(x=>`
        <button class="chatitem ${x.id===c.id?'on':''}${x.pin?' pinned':''}" onclick="chatOpen('${x.id}')">
          <div class="portrait" style="background:${x.bg};color:${x.ink}">${x.i}</div>
          <div style="min-width:0;flex:1">
            <div class="name-line"><b>${x.n}</b>${x.pin?`<span class="pinmark" title="Disematkan">${icon('pin')}Pin</span>`:''}</div>
            <span>${x.last}</span>
          </div>
          <div style="flex:none;text-align:right">
            <div class="small muted" style="font-size:10.5px">${x.t}</div>
            ${x.unread?`<span class="pill" style="background:#e7efff;color:#1d4ed8;margin-top:6px">${x.unread}</span>`:''}
          </div>
        </button>`).join('')}</div>
      <div class="chatthread">
        <div class="chattop">
          <button class="chat-back" type="button" onclick="chatBack()" aria-label="Kembali ke daftar chat">‹</button>
          <div class="portrait" style="width:34px;height:34px;font-size:12px;border-radius:999px;background:${c.bg};color:${c.ink}">${c.i}</div>
          <div class="chatheadid"><b style="font-size:13.5px">${c.n}</b><div class="small muted chatheadsub">${c.bot?'Asisten otomatis · aktif 24 jam':c.group?`${c.members.length} anggota · ${c.members.join(', ')}`:'Balasan biasanya cepat'}</div></div>
          <span class="pill teal" style="margin-left:auto">${c.bot?'Asisten otomatis':'YoSecure'}</span>
        </div>
        <div class="chatbody">${c.msgs.map((m,i)=>{
          const prev=i>0?c.msgs[i-1]:null;
          const same=!!(c.group&&!m.me&&prev&&!prev.me&&prev.from===m.from&&m.from);
          const tonename=n=>'tone-'+(((c.members||[]).indexOf(n)+4)%4);
          const ini=n=>String(n||'').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
          return `<div class="msgrow ${m.me?'me':''} ${same?'cont':''} ${c.group&&!m.me?tonename(m.from):''}" data-i="${i}">
            ${c.group&&!m.me?`<span class="mav${same?' mav-gap':''}" aria-hidden="true">${same?'':esc(ini(m.from))}</span>`:''}
            <div class="msg ${m.me?'me':''}">${c.group&&!m.me&&!same?`<span class="mname">${esc(m.from)}</span>`:''}${esc(m.t)}<small>${m.at}${m.me?tickHTML(m.st||'read'):''}</small></div>
          </div>`;
        }).join('')}${c.typing?`<div class="msgrow"><div class="msg typing" aria-label="${esc(c.n)} sedang mengetik"><i></i><i></i><i></i></div></div>`:''}</div>
        ${c.bot?`<div class="quickrow" aria-label="Pesan cepat">${csQuick.map(([l,t])=>`<button class="qchip" type="button" data-text="${esc(t)}" onclick="quickFill(this.dataset.text)">${l}</button>`).join('')}</div>`:(c.group?'':`<div class="quickrow" aria-label="Pesan cepat">${quickReplies.map(([l,t])=>`<button class="qchip" type="button" data-text="${esc(t)}" onclick="quickFill(this.dataset.text)">${l}</button>`).join('')}</div>`)}
        <form class="chatform" onsubmit="chatSend(event)">
          <textarea id="chatin" rows="1" placeholder="Tulis pesan…" autocomplete="off" aria-label="Tulis pesan" oninput="growChat(this)" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();chatSend(event);}"></textarea>
          <button class="btn" type="submit">Kirim</button>
        </form>
      </div>
    </div>
  `;
}
/* ---------- YoPortfolio: satu toko data per pengguna ----------
   Semua data portofolio disimpan pada satu objek per akun:
     yoc_data:<username> = { portofolio: <objek CV>, karya: [ ... ] }
   Fitur lain boleh menambah bagiannya sendiri di objek yang sama.
   getPortfolio/savePortfolio adalah satu-satunya jalur akses data.
   Kunci lama (yoPortofolioV1, yoPortfolioWorksV1) hanya dibaca sekali oleh
   migrasi untuk akun admin, lalu tidak pernah dibaca lagi. */
const YOC_PREFIX='yoc_data:';
const LEGACY_PORT_KEY='yoPortofolioV1';
const LEGACY_WORKS_KEY='yoPortfolioWorksV1';
function yocSlug(s){ return String(s||'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'')||'akun'; }
function yocUser(){
  const nm=String((state&&state.profile)||'').trim();
  if(!nm||nm==='Pengguna Demo') return 'akun';
  return yocSlug(nm);
}
function yocRead(username){
  try{
    const v=JSON.parse(localStorage.getItem(YOC_PREFIX+username));
    return (v&&typeof v==='object'&&!Array.isArray(v))?v:{};
  }catch(e){ return {}; }
}
function getPortfolio(username){
  const u=username||yocUser();
  const d=yocRead(u);
  if(!Array.isArray(d.karya)) d.karya=[];
  return d;
}
function savePortfolio(username, items){
  const u=username||yocUser();
  try{ localStorage.setItem(YOC_PREFIX+u, JSON.stringify(items||{})); return true; }
  catch(e){ return false; }
}
function migratePortfolioOnce(){
  try{
    if(localStorage.getItem(YOC_PREFIX+'admin')) return; /* toko admin sudah ada */
    const oldCv=localStorage.getItem(LEGACY_PORT_KEY);
    const oldWorks=localStorage.getItem(LEGACY_WORKS_KEY);
    if(!oldCv&&!oldWorks) return;
    const data={};
    if(oldCv){ const v=JSON.parse(oldCv); if(v&&typeof v==='object') data.portofolio=v; }
    if(oldWorks){ const v=JSON.parse(oldWorks); if(Array.isArray(v)) data.karya=v; }
    if(Object.keys(data).length) savePortfolio('admin',data);
  }catch(e){}
}
migratePortfolioOnce();
function worksList(){ const d=getPortfolio(yocUser()); return Array.isArray(d.karya)?d.karya:[]; }
function worksSave(list){ const u=yocUser(); const d=getPortfolio(u); d.karya=Array.isArray(list)?list:[]; savePortfolio(u,d); }
const PO_AKSEN=['#0b4a8f','#0f766e','#6d28d9','#b45309','#1f2937'];
const PO_BULAN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
function poSeed(){
  const nm=(state&&state.profile&&state.profile!=='Pengguna Demo')?state.profile:'';
  const kampus=(state&&state.campus)?String(state.campus).replace(/\s*·.*$/,''):'';
  return {
    headline:kampus?'Mahasiswa · '+kampus:'Mahasiswa',
    kontak:{alamat:'',telepon:'',email:'',linkedin:''},
    ringkasan:'',
    pengalaman:[],
    pendidikan:[],
    keterampilan:[],
    tampilan:{aksen:'#0b4a8f',tampilkanFoto:true},
    visibilitas:'publik',
    terbit:false
  };
}
function poLoad(){
  try{
    const v=getPortfolio(yocUser()).portofolio;
    if(v&&typeof v==='object'){
      const s=poSeed();
      return {...s,...v,kontak:{...s.kontak,...(v.kontak||{})},tampilan:{...s.tampilan,...(v.tampilan||{})}};
    }
  }catch(e){}
  return poSeed();
}
let portofolio=poLoad();
function reloadPortofolio(){ portofolio=poLoad(); }
function poBulan(v){
  if(!v) return '';
  const p=String(v).split('-');
  const i=parseInt(p[1],10)-1;
  return (PO_BULAN[i]||p[1])+' '+p[0];
}
function poRange(a,b){ return poBulan(a)+' – '+(b?poBulan(b):'Sekarang'); }
function poSorted(list){ return [...(list||[])].sort((a,b)=>String(b.mulai||'').localeCompare(String(a.mulai||''))); }
function poVisLabel(v){ return v==='privat'?'Hanya saya':v==='pengguna'?'Pengguna YoConnect':'Publik'; }
function poChecks(p){
  const filled=v=>!!(v&&String(v).trim());
  const skills=Array.isArray(p.keterampilan)?p.keterampilan:[];
  return [
    {label:'Ringkasan',ok:filled(p.ringkasan)},
    {label:'Pengalaman',ok:(p.pengalaman||[]).length>0},
    {label:'Pendidikan',ok:(p.pendidikan||[]).length>0},
    {label:'Keterampilan',ok:skills.length>0},
    {label:'Sertifikasi dan penghargaan',ok:skills.some(k=>/sertifikasi|penghargaan/i.test(String(k.label||'')))},
    {label:'Kontak dan tautan',ok:filled(p.kontak&&p.kontak.email)&&filled(p.kontak&&p.kontak.telepon)},
    {label:'Foto profil',ok:!!photos.av.me}
  ];
}
function poSetAksen(c){ portofolio.tampilan.aksen=c; poSave(); render(); }
function poSetVis(v){ portofolio.visibilitas=v; poSave(); render(); }
function poPickPhoto(){
  const input=document.createElement('input');
  input.type='file';
  input.accept='image/*';
  input.onchange=()=>{
    const file=input.files&&input.files[0];
    if(!file) return;
    readImage(file,480,url=>{
      photos.av.me=url;
      savePhotos();
      portofolio.tampilan.tampilkanFoto=true;
      poSave(); render(); refreshSelfAvatar();
      toast('Foto profil diperbarui.');
    });
  };
  input.click();
}
function poBagikan(){
  const link=location.origin+location.pathname;
  const done=()=>toast('Tautan portofolio disalin');
  const fallback=()=>{
    try{
      const ta=document.createElement('textarea');
      ta.value=link; ta.style.position='fixed'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      done();
    }catch(e){ toast('Tautan: '+link); }
  };
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(link).then(done,fallback);
  } else fallback();
}
function poPdf(){
  if(poEdit){ poEdit=false; render(); }
  setTimeout(()=>{ try{ window.print(); }catch(e){ toast('Peramban tidak mendukung cetak.'); } },80);
}
let poEdit=false;
function poToggleEdit(){ poEdit=!poEdit; render(); }
function poPublish(){
  portofolio.terbit=true;
  portofolio.terbitAt=Date.now();
  poSave(); render();
  toast('CV diterbitkan. Tampil sesuai pengaturan visibilitas.');
}
function poUnpublish(){
  portofolio.terbit=false;
  poSave(); render();
  toast('Publikasi CV ditarik.');
}
function poSave(){
  const u=yocUser();
  const d=getPortfolio(u);
  d.portofolio=portofolio;
  if(!savePortfolio(u,d)) toast('Data portofolio tidak tersimpan.');
}
let poDelIndex=-1,poDelTimer=null;
function poDelAsk(i){
  if(poDelIndex===i){ clearTimeout(poDelTimer); poDelIndex=-1; delPortfolio(i); return; }
  poDelIndex=i; render();
  clearTimeout(poDelTimer);
  poDelTimer=setTimeout(()=>{ poDelIndex=-1; if(page==='portfolio') render(); },3000);
}

let poWorkEditIdx=-1;
function poWorkListHTML(){
  const list=worksList();
  if(!list.length) return `<p class="cv-empty">Belum ada karya. <button class="cv-addbtn" type="button" onclick="addPortfolio()">+ Tambah karya</button></p>`;
  return `<div class="po-items">${list.map((x,i)=>`<div class="po-item">
    <div class="po-item-main"><b>${esc(x.title||'Karya')}</b><small>${esc([x.category,x.desc].filter(Boolean).join(' · '))}${x.link?` · ${esc(x.link)}`:''}</small></div>
    <div class="po-item-act"><button type="button" class="po-mini" onclick="poWorkEdit(${i})">Ubah</button><button type="button" class="po-mini po-mini-del" onclick="poDelAsk(${i})">${poDelIndex===i?'Yakin?':'Hapus'}</button></div>
  </div>`).join('')}</div>`;
}
function poWorkEdit(i){ poWorkEditIdx=i; addPortfolio(i); }
function portfolioPage(){
  const p=portofolio;
  const checks=poChecks(p);
  const pct=Math.round(checks.filter(c=>c.ok).length/checks.length*100);
  const nm=state.profile||'Pengguna';
  const initial=(nm.trim()[0]||'?').toUpperCase();
  const aksen=/^#[0-9a-f]{6}$/i.test(p.tampilan.aksen||'')?p.tampilan.aksen:'#0b4a8f';
  const photo=p.tampilan.tampilkanFoto?(photos.av.me||''):'';
  const empty=(fn,label)=>`<p class="cv-empty">Belum ada data. <button class="cv-addbtn" type="button" onclick="${fn}">+ ${label||'Tambah'}</button></p>`;
  const h2=(title,fn)=>`<div class="cv-h2row"><h2 class="cv-h2">${title}</h2>${poEdit?`<button class="cv-addbtn" type="button" onclick="${fn}">Edit</button>`:''}</div>`;
  const exp=poSorted(Array.isArray(p.pengalaman)?p.pengalaman:[]);
  const edu=poSorted(Array.isArray(p.pendidikan)?p.pendidikan:[]);
  const skills=Array.isArray(p.keterampilan)?p.keterampilan:[];
  return `<div class="po" style="--cv:${esc(aksen)}">
    <div class="po-head">
      <div class="eyebrow">Portofolio profesional</div>
      <h2>YoPortfolio</h2>
      <p>Portofolio profesional dan kompetensi terverifikasi.</p>
    </div>
    <div class="po-toolbar">
      <div class="po-stats">
        <span class="po-stat"><b>${pct}%</b> profil lengkap</span>
        <span class="po-stat"><b>${state.verified||0}/5</b> verifikasi</span>
        <span class="po-stat">Terlihat: <b>${poVisLabel(p.visibilitas)}</b></span>
      </div>
      <div class="po-actions">
        <button class="po-btn" type="button" onclick="poBagikan()">Bagikan</button>
        <button class="po-btn" type="button" onclick="poPdf()">Unduh PDF</button>
        <button class="po-btn" type="button" onclick="poToggleEdit()">${poEdit?'Selesai':'Edit portofolio'}</button>
        ${p.terbit
          ? `<button class="po-btn po-live" type="button" onclick="poUnpublish()">CV terbit · Tarik</button>`
          : `<button class="po-btn po-primary" type="button" onclick="poPublish()">Publikasikan CV</button>`}
      </div>
    </div>
    ${poEdit?'<div class="po-banner" role="status"><b>Mode edit aktif.</b> Pilih bagian yang ingin diubah.</div>':''}
    <div class="po-grid">
      <article class="cv">
        ${poEdit?'<button class="cv-addbtn cv-edit-info" type="button" onclick="poEditInfo()">Edit info</button>':''}
        <div class="cv-head">
          <div class="cv-photo-wrap">
            ${photo?`<img class="cv-photo" src="${photo}" alt="Foto profil ${esc(nm)}">`:`<div class="cv-photo-fb" aria-hidden="true">${esc(initial)}</div>`}
            ${poEdit?`<button class="cv-photobtn" type="button" onclick="poPickPhoto()">${photo?'Ganti foto':'Tambah foto'}</button>`:''}
          </div>
          <div class="cv-id">
            <h1 class="cv-name">${esc(nm)}</h1>
            <p class="cv-headline">${esc(p.headline)}</p>
            <div class="cv-kv">
              <div class="cv-kvrow"><b>Alamat:</b><span>${esc(p.kontak.alamat||'–')}</span></div>
              <div class="cv-kvrow"><b>Telepon:</b><span>${esc(p.kontak.telepon||'–')}</span></div>
              <div class="cv-kvrow"><b>Email:</b><span>${esc(p.kontak.email||'–')}</span></div>
              <div class="cv-kvrow"><b>LinkedIn:</b><span>${esc(p.kontak.linkedin||'–')}</span></div>
            </div>
          </div>
        </div>

        <section class="cv-sec">
          ${h2('Ringkasan','poEditRingkasan()')}
          ${p.ringkasan?`<p class="cv-sum">${esc(p.ringkasan)}</p>`:empty('poEditRingkasan()')}
        </section>

        <section class="cv-sec">
          ${h2('Pengalaman','poExpList()')}
          ${exp.length?exp.map(x=>`<div class="cv-item">
            <div class="cv-itemhead"><p class="cv-itemtitle">${esc(x.judul)}</p><span class="cv-date">${poRange(x.mulai,x.selesai)}</span></div>
            ${x.organisasi?`<p class="cv-org">${esc(x.organisasi)}</p>`:''}
            ${(x.poin||[]).length?`<ul class="cv-points">${x.poin.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
          </div>`).join(''):empty('poExpList()','Tambah pengalaman')}
        </section>

        <section class="cv-sec">
          ${h2('Pendidikan','poEduList()')}
          ${edu.length?edu.map(x=>`<div class="cv-item">
            <div class="cv-itemhead"><p class="cv-itemtitle">${esc(x.gelar)}</p><span class="cv-date">${poRange(x.mulai,x.selesai)}</span></div>
            ${x.institusi?`<p class="cv-org">${esc(x.institusi)}</p>`:''}
            ${(x.catatan||[]).length?`<ul class="cv-points">${x.catatan.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
          </div>`).join(''):empty('poEduList()','Tambah pendidikan')}
        </section>

        <section class="cv-sec">
          ${h2('Keterampilan','poSkillForm()')}
          ${skills.length?`<ul class="cv-skill">${skills.map(k=>`<li><b>${esc(k.label)}:</b> ${esc(k.isi)}</li>`).join('')}</ul>`:empty('poSkillForm()','Tambah keterampilan')}
        </section>

        <section class="cv-sec">
          <div class="cv-h2row"><h2 class="cv-h2">Proyek &amp; karya</h2><button class="cv-addbtn" type="button" onclick="addPortfolio()">+ Tambah karya</button></div>
          ${poWorkListHTML()}
        </section>

        <section class="cv-sec">
          <div class="cv-h2row"><h2 class="cv-h2">Portofolio terbit</h2></div>
          ${p.terbit
            ? `<p class="cv-sum">CV kamu sudah terbit dan tampil di halaman ini. Terlihat oleh: <b>${poVisLabel(p.visibilitas)}</b>.${p.terbitAt?` Terakhir diperbarui ${new Date(p.terbitAt).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}.`:''}</p>`
            : '<p class="cv-empty">CV belum diterbitkan. Lengkapi data lalu pilih <b>Publikasikan CV</b> agar CV tampil di sini.</p>'}
        </section>
      </article>

      <aside class="po-side">
        <div class="po-card">
          <div class="po-cardhead"><h2 class="po-cardtitle">Kelengkapan profil</h2><span class="po-pct">${pct}%</span></div>
          <div class="po-bar" role="img" aria-label="Kelengkapan profil ${pct}%"><span style="width:${pct}%"></span></div>
          <ul class="po-check">
            ${checks.map(c=>`<li class="${c.ok?'on':''}"><span class="dot">${c.ok?icon('check'):''}</span>${c.label}</li>`).join('')}
          </ul>
        </div>
        <div class="po-card">
          <p class="po-label">Warna aksen</p>
          <div class="po-swatches">
            ${PO_AKSEN.map(c=>`<button class="po-sw ${c===p.tampilan.aksen?'on':''}" type="button" style="background:${c}" aria-label="Warna aksen ${c}" aria-pressed="${c===p.tampilan.aksen}" onclick="poSetAksen('${c}')"></button>`).join('')}
          </div>
          <p class="po-label">Siapa yang bisa melihat</p>
          <div class="po-segs">
            ${[['publik','Publik'],['pengguna','Pengguna YoConnect'],['privat','Hanya saya']].map(([v,l])=>`<button class="po-seg ${p.visibilitas===v?'on':''}" type="button" aria-pressed="${p.visibilitas===v}" onclick="poSetVis('${v}')">${l}</button>`).join('')}
          </div>
        </div>
      </aside>
    </div>
  </div>`;
}

