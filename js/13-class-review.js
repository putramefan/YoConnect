/* ---------- Ulasan kelas: data + agregat pemandu ---------- */
function ulasanKelas(kelasId){ return matchLoad().ulasan.filter(u=>u.kelasId===kelasId).sort((a,b)=>b.dibuatPada-a.dibuatPada); }
function ulasanSaya(kelasId){ return matchLoad().ulasan.find(u=>u.kelasId===kelasId&&u.olehId===matchMe())||null; }
function ulasanRata(list){ const n=Array.isArray(list)?list.length:0; if(!n) return 0; return list.reduce((a,u)=>a+Number(u&&u.rating)||0,0)/n; }
function angka1(n){ return (Math.round((Number(n)||0)*10)/10).toFixed(1).replace('.',','); }
function ulasanPemandu(pemanduId){ return matchLoad().ulasan.filter(u=>u.pemanduId===pemanduId); }
function pemanduIdByNama(nama){
  const id=Object.keys(MATCH_USERS).find(k=>MATCH_USERS[k][0]===String(nama||''));
  if(id) return id;
  const k=matchLoad().kelas.find(x=>x.pemandu===String(nama||''));
  return k?k.pemanduId:'';
}
function pemanduRingkas(pemanduId,nama){
  const all=[...(tutors||[]),...(Array.isArray(state.offers)?state.offers:[])];
  const t=all.find(x=>x.name===String(nama||''))||null;
  const baseN=t?Number(t.reviews)||0:0;
  const baseR=t?parseFloat(String(t.rating||'0').replace(',', '.'))||0:0;
  const extra=String(pemanduId||'')?ulasanPemandu(pemanduId):[];
  const count=baseN+extra.length;
  const sum=baseR*baseN+extra.reduce((a,u)=>a+(Number(u.rating)||0),0);
  return {rating:count?angka1(sum/count):'–',count,baseN,baseR,extra};
}
/* Kartu ulasan profil: ulasan kelas (nyata) dulu, lalu entri base deterministik.
   Nama/komentar/tanggal bervariasi, skor mendekati baseR — angka konsisten dgn count. */
function reviewSeedList(pemanduId,nama,baseN,baseR){
  const NAMES=['Rani A.','Bayu S.','Tika M.','Galih P.','Nadia L.','Putri W.','Eko N.','Rina D.','Andi F.','Sari K.','Bima S.','Lina H.','Fajar R.','Dinda M.','Reza P.','Citra T.','Yoga B.','Maya D.','Arif S.','Wulan C.'];
  const TXT=['Penjelasannya runtut dan sabar, latihan soalnya mirip ujian.','Sesi tepat waktu, catatan hasil belajar dikirim setelah sesi.','Membantu banget buat persiapan, sepadan dengan harganya.','Metode ngajarnya jelas, pertanyaan langsung dijawab detail.','Materi terstruktur, contoh soal banyak dan mudah dipahami.','Komunikatif dan enak diajak diskusi, butuh waktu lebih sedikit.','Sabar menunggu sampai aku paham, latihan mandiri dikoreksi.','Persiapan ujian terasa ringan setelah ikut sesi ini.','Cepat tanggap dan selalu siap lembar latihan tambahan.','Penjelasan konsep diulang sampai benar-benar masuk.','Waktu kelas efektif, tidak banyak basa-basi.','Empatik dan tepati janji jadwal, sangat disarankan.','Target kelas tercapai, nilaimu naik signifikan.','Suka cara beliau memecah materi sulit jadi bertahap.','Ramah, detail, dan selalu siap revisi jika belum paham.'];
  let seed=0; const s=String(pemanduId||nama||'x');
  for(let i=0;i<s.length;i++) seed=(seed*31+s.charCodeAt(i))>>>0;
  const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
  const out=[];
  for(let i=0;i<baseN;i++){
    let r=Math.max(3,Math.min(5,Math.round(baseR)));
    if(rnd()<0.35) r=Math.max(3,r-1);
    if(rnd()<0.15) r=Math.min(5,r+1);
    const nv=NAMES[Math.floor(rnd()*NAMES.length)];
    const tv=TXT[Math.floor(rnd()*TXT.length)];
    const days=2+Math.floor(rnd()*80);
    out.push({n:nv,i:roomInit(nv),s:angka1(r),t:tv,d:days+' hari lalu',cls:false});
  }
  return out;
}
function reviewListFor(pemanduId,nama,baseN,baseR,extra){
  const cls=(extra||[]).map(u=>({n:u.nama,i:roomInit(u.nama),s:angka1(u.rating),t:u.komentar||'Tanpa komentar.',d:matchAgo(u.dibuatPada),cls:true}));
  return [...cls,...reviewSeedList(pemanduId,nama,baseN,baseR)];
}
function matchTambahUlasan(kelasId,rating,komentar){
  const db=matchLoad();
  const k=db.kelas.find(x=>x.id===kelasId);
  if(!k) return {ok:false,msg:'Kelas tidak ditemukan.'};
  if(kelasHitungStatus(k)!=='selesai') return {ok:false,msg:'Ulasan bisa dikirim setelah sesi selesai.'};
  if(k.pemanduId===matchMe()) return {ok:false,msg:'Kamu pemandu kelas ini, ulasan dari peserta.'};
  if(!db.pendaftaran.some(p=>p.kelasId===kelasId&&p.userId===matchMe()&&p.status==='aktif')) return {ok:false,msg:'Hanya peserta kelas yang bisa mengulas.'};
  if(ulasanSaya(kelasId)) return {ok:false,msg:'Kamu sudah mengulas kelas ini.'};
  const val=Math.round(Number(rating)||0);
  if(val<1||val>5) return {ok:false,msg:'Pilih rating bintang dulu.'};
  const u={id:'ul_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),kelasId,pemanduId:k.pemanduId,olehId:matchMe(),nama:matchMyName(),rating:val,komentar:String(komentar||'').trim().slice(0,200),dibuatPada:Date.now()};
  db.ulasan.push(u);
  matchSave();
  return {ok:true,ulasan:u};
}
function matchSelesaiKelas(kelasId){
  const db=matchLoad();
  const k=db.kelas.find(x=>x.id===kelasId);
  if(!k) return {ok:false,msg:'Kelas tidak ditemukan.'};
  if(k.pemanduId!==matchMe()) return {ok:false,msg:'Hanya pemandu kelas yang bisa menandai selesai.'};
  if(k.status==='selesai') return {ok:false,msg:'Sesi ini sudah selesai.'};
  if(k.status==='dibatalkan') return {ok:false,msg:'Kelas ini sudah dibatalkan.'};
  const st=kelasHitungStatus(k);
  if(st!=='terkonfirmasi'&&st!=='berjalan') return {ok:false,msg:'Sesi belum bisa ditandai selesai.'};
  k.status='selesai';
  kelasLepasDana(k);
  matchSave();
  return {ok:true,kelas:k};
}
function matchPesan(tipe,id){ return matchLoad().pesan.filter(p=>p.ruangTipe===tipe&&p.ruangId===id).sort((a,b)=>a.dibuatPada-b.dibuatPada); }
function matchKirimPesan(tipe,id,teks){
  const t=String(teks||'').trim().slice(0,200);
  if(!t) return {ok:false,msg:'Pesan tidak boleh kosong.'};
  const db=matchLoad();
  if(tipe==='kelas'){ const k=db.kelas.find(x=>x.id===id); if(!k||!roomKelasAkses(k)) return {ok:false,msg:'Kamu tidak punya akses ke obrolan ini.'}; }
  else if(tipe==='tim'){ const tm=db.tim.find(x=>x.id===id); if(!tm||!roomTeamAkses(tm)) return {ok:false,msg:'Kamu tidak punya akses ke obrolan ini.'}; }
  else return {ok:false,msg:'Ruang tidak dikenal.'};
  const pesan={id:'pm_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),ruangTipe:tipe,ruangId:id,pengirimId:matchMe(),teks:t,dibuatPada:Date.now()};
  db.pesan.push(pesan);
  matchSave();
  return {ok:true,pesan};
}
function roomTime(ts){
  const d=new Date(Number(ts)||Date.now()), n=new Date();
  if(d.toDateString()===n.toDateString()) return String(d.getHours()).padStart(2,'0')+'.'+String(d.getMinutes()).padStart(2,'0');
  const y=new Date(n); y.setDate(n.getDate()-1);
  if(d.toDateString()===y.toDateString()) return 'Kemarin';
  return d.getDate()+'/'+(d.getMonth()+1);
}
function roomInit(n){ return String(n||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase()||'?'; }
function matchTabs(){
  const req=matchPermintaanBaru();
  const tab=(k,label,extra)=>`<button type="button" role="tab" aria-selected="${matchTab===k}" class="mt-tab${matchTab===k?' on':''}" onclick="setMatchTab('${k}')">${label}${extra||''}</button>`;
  return `<div class="mt-tabs" role="tablist" aria-label="YoMatch dan Kelas">
    ${tab('jelajah','Jelajah')}${tab('saya','Kelas &amp; tim saya')}
    ${tab('permintaan','Permintaan',req>0?`<span class="mt-dot" aria-label="${req} permintaan baru">${req}</span>`:'')}
  </div>`;
}
function setMatchTab(t){ matchTab=(t==='saya'||t==='permintaan')?t:'jelajah'; render(); }
function createGroup(){
  modal('Buat kelompok',`<form onsubmit="submitGroup(event)">
    <label class="field">Nama kelompok<input name="name" required maxlength="60" placeholder="mis. Tim PKM AI Pertanian"></label>
    <label class="field">Peran dibutuhkan<input name="roles" placeholder="pisahkan dengan koma, mis. Analis data, Penulis"></label>
    <label class="field">Catatan singkat<input name="note" maxlength="24" placeholder="mis. Sisa 9 hari atau Latihan tiap Selasa"></label>
    <div style="margin-top:16px">${btn('Simpan kelompok','','')}</div>
  </form>`);
}
function submitGroup(e){
  e.preventDefault();
  const f=new FormData(e.target);
  const name=(f.get('name')||'').toString().trim();
  if(!name) return;
  const roles=(f.get('roles')||'').toString().split(',').map(s=>s.trim()).filter(Boolean);
  const note=(f.get('note')||'').toString().trim()||'Baru dibuat';
  const db=matchLoad();
  const tim={id:'t_'+Date.now().toString(36),judul:name,kategori:'Lomba',lombaId:'',ketuaId:matchMe(),ketua:matchMyName(),deskripsi:'Kelompok baru. Lengkapi deskripsi dari ruang tim.',tenggatTeks:note,butuh:roles.length,peranDicari:roles,anggota:[{userId:matchMe(),peran:'Ketua',sejak:Date.now()}],status:roles.length?'terbuka':'penuh'};
  db.tim.push(tim);
  matchSave();
  closeModal();
  if(page==='match'){ matchTab='saya'; render(); }
  toast('Kelompok dibuat.');
}

