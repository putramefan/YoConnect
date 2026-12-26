/* ---------- YoMatch & Kelas: data + aturan bisnis (SIMULASI) ---------- */
const MATCH_KEY='yoMatchV1';
const MATCH_ME='me';
let matchTab='jelajah';
let matchDB=null;
let roomClassId='', roomTeamId='', roomTab='ringkasan';
const MATCH_USERS={
  u_nadia:['Nadia P.','FMIPA'],u_ardi:['Ardi K.','Teknik'],u_maya:['Maya S.','FKIP'],
  u_fikri:['Fikri M.','FISIP'],u_alya:['Alya F.','Pertanian'],u_bima:['Bima K.','FEB'],
  u_dimas:['Dimas R.','FEB'],u_intan:['Intan M.','FEB'],u_fikrih:['Fikri H.','Teknik'],u_salsa:['Salsa N.','FMIPA'],
  u_k1:['Rani','FMIPA'],u_k2:['Bagas','Teknik'],u_k3:['Sinta','FKIP'],u_k4:['Yoga','FMIPA'],u_k5:['Mira','FEB'],u_k6:['Dewi','FKIP'],
  u_e1:['Dimas','FEB'],u_e2:['Intan','FEB'],u_e3:['Raka','Teknik'],u_e4:['Sari','FEB'],
  u_t1:['Alya','FKIP'],u_t2:['Bima','Teknik'],u_t3:['Citra','FEB'],u_t4:['Farhan','FKIP'],u_t5:['Gita','FMIPA']
};
function matchUser(id){
  if(id===matchMe()) return {id,nama:matchMyName(),fakultas:matchMyFakultas()};
  const u=MATCH_USERS[id];
  return {id,nama:u?u[0]:'Anggota',fakultas:u?u[1]:''};
}
let userGroups=[];
function matchMe(){ return MATCH_ME; }function matchMyName(){ return String((state&&state.profile)||'Kamu'); }
function matchMyFakultas(){ const p=String((state&&state.campus)||'').split('·').map(s=>s.trim()).filter(Boolean); return p.length>1?p[p.length-1]:(p[0]||'Universitas Riau'); }
const matchFee=harga=>Math.round((Number(harga)||0)*ESCROW_FEE);
// DATA CONTOH — hanya dipakai saat penyimpanan masih kosong, tidak menimpa data lama.
function matchSeed(){
  const now=Date.now(), hari=864e5;
  const reg=(kelasId,userId,nama,fakultas,hariLalu)=>({id:'reg_'+kelasId+'_'+userId,kelasId,userId,nama,fakultas,status:'aktif',dana:'ditahan',dibuatPada:now-(hariLalu||0)*hari});
  const kelas=[
    {id:'k_kalkulus',judul:'Kalkulus Dasar — Kelas Kolektif',kategori:'Akademik',jadwalTeks:'Sabtu · 10.00',jadwalAt:null,pemanduId:'u_nadia',pemandu:'Nadia P.',lokasi:'Perpustakaan Pusat, Ruang Diskusi 2',kapasitas:8,minimum:5,harga:25000,status:'terkonfirmasi'},
    {id:'k_excel',judul:'Excel untuk Skripsi',kategori:'Keterampilan',jadwalTeks:'Minggu · 13.00',jadwalAt:null,pemanduId:'u_ardi',pemandu:'Ardi K.',lokasi:'Laboratorium Komputer Fakultas',kapasitas:6,minimum:4,harga:20000,status:'terkonfirmasi'},
    {id:'k_toefl',judul:'TOEFL Reading Sprint',kategori:'Akademik',jadwalTeks:'Rabu · 19.00',jadwalAt:null,pemanduId:'u_maya',pemandu:'Maya S.',lokasi:'Sesi daring · tautan dibagikan H-1',kapasitas:8,minimum:6,harga:30000,status:'terbuka'},
    {id:'k_aljabar',judul:'Aljabar Linear Intensif',kategori:'Akademik',jadwalTeks:'Sabtu lalu · 10.00',jadwalAt:now-3*hari,pemanduId:'u_nadia',pemandu:'Nadia P.',lokasi:'Perpustakaan Pusat, Ruang Diskusi 2',kapasitas:8,minimum:5,harga:25000,status:'selesai'},
    {id:'k_statistika',judul:'Statistika Deskriptif',kategori:'Akademik',jadwalTeks:'Hari ini · 15.30',jadwalAt:now-40*60e3,pemanduId:MATCH_ME,pemandu:matchMyName(),lokasi:'Ruang Diskusi 1',kapasitas:6,minimum:3,harga:15000,status:'berjalan'}
  ];
  const pendaftaran=[
    reg('k_kalkulus','u_k1','Rani','FMIPA',6),reg('k_kalkulus','u_k2','Bagas','Teknik',6),reg('k_kalkulus','u_k3','Sinta','FKIP',5),
    reg('k_kalkulus','u_k4','Yoga','FMIPA',5),reg('k_kalkulus','u_k5','Mira','FEB',4),reg('k_kalkulus','u_k6','Dewi','FKIP',4),
    reg('k_excel','u_e1','Dimas','FEB',6),reg('k_excel','u_e2','Intan','FEB',5),reg('k_excel','u_e3','Raka','Teknik',4),reg('k_excel','u_e4','Sari','FEB',3),
    reg('k_excel',MATCH_ME,matchMyName(),matchMyFakultas(),2),
    reg('k_toefl','u_t1','Alya','FKIP',5),reg('k_toefl','u_t2','Bima','Teknik',4),reg('k_toefl','u_t3','Citra','FEB',3),
    reg('k_toefl','u_t4','Farhan','FKIP',2),reg('k_toefl','u_t5','Gita','FMIPA',1),
    reg('k_aljabar',MATCH_ME,matchMyName(),matchMyFakultas(),9),reg('k_aljabar','u_k1','Rani','FMIPA',9),reg('k_aljabar','u_k2','Bagas','Teknik',9),
    reg('k_statistika','u_k3','Sinta','FKIP',2),reg('k_statistika','u_k4','Yoga','FMIPA',2),reg('k_statistika','u_k5','Mira','FEB',1)
  ];
  pendaftaran.filter(p=>p.kelasId==='k_aljabar').forEach(p=>p.dana='dilepas');
  const materi=[];
  kelas.forEach(k=>{ materi.push({id:'mat_'+k.id+'_1',kelasId:k.id,nama:'Slide pertemuan 1.pdf',ukuran:'2,4 MB',url:''}); materi.push({id:'mat_'+k.id+'_2',kelasId:k.id,nama:'Latihan soal.xlsx',ukuran:'180 KB',url:''}); });
  const tim=[
    {id:'t_pkm',judul:'PKM AI untuk Pertanian',kategori:'PKM',lombaId:'cp5',ketuaId:'u_fikri',ketua:'Fikri M.',deskripsi:'Membangun model prediksi panen berbasis citra untuk kelompok tani.',tenggatTeks:'Sisa 9 hari',butuh:2,peranDicari:['Analis data','Penulis'],anggota:[{userId:'u_fikri',peran:'Ketua',sejak:now-21*hari}],status:'terbuka'},
    {id:'t_bpc',judul:'Business Plan Competition',kategori:'Lomba bisnis',lombaId:'cp2',ketuaId:'u_dimas',ketua:'Dimas R.',deskripsi:'Menyusun business plan untuk kompetisi tingkat nasional.',tenggatTeks:'Sisa 14 hari',butuh:1,peranDicari:['Keuangan','Riset pasar'],anggota:[{userId:'u_dimas',peran:'Ketua',sejak:now-10*hari}],status:'terbuka'},
    {id:'t_debat',judul:'Debat Piala Rektor',kategori:'Debat',lombaId:'cp4',ketuaId:'u_alya',ketua:'Alya F.',deskripsi:'Persiapan British Parliamentary untuk Piala Rektor.',tenggatTeks:'Sisa 21 hari',butuh:1,peranDicari:['Case builder'],anggota:[{userId:'u_alya',peran:'Ketua',sejak:now-14*hari}],status:'terbuka'},
    {id:'t_hack',judul:'Tim Hackathon Kampus',kategori:'Lomba',lombaId:'cp3',ketuaId:MATCH_ME,ketua:matchMyName(),deskripsi:'Bangun solusi digital untuk layanan kampus dalam 36 jam.',tenggatTeks:'Sisa 5 hari',butuh:2,peranDicari:['Pengembang','Desainer UI'],anggota:[{userId:MATCH_ME,peran:'Ketua',sejak:now-2*hari},{userId:'u_bima',peran:'Strategi produk',sejak:now-1*hari}],status:'terbuka'}
  ];
  const lamaran=[
    {id:'l_fikrih',timId:'t_hack',pelamarId:'u_fikrih',nama:'Fikri H.',fakultas:'Teknik',peran:'Pengembang',pesan:'Terbiasa membuat aplikasi web dengan React dan sudah dua kali ikut hackathon.',status:'menunggu',dibuatPada:now-2*3600e3},
    {id:'l_salsa',timId:'t_hack',pelamarId:'u_salsa',nama:'Salsa N.',fakultas:'FMIPA',peran:'Desainer UI',pesan:'Bisa membuat desain antarmuka di Figma dan prototipe cepat.',status:'menunggu',dibuatPada:now-26*3600e3}
  ];
  const tugas=[
    {id:'tg_hack_1',timId:'t_hack',judul:'Siapkan repo dan struktur proyek',selesai:true},
    {id:'tg_hack_2',timId:'t_hack',judul:'Rancang alur demo aplikasi',selesai:false},
    {id:'tg_hack_3',timId:'t_hack',judul:'Siapkan slide pitching',selesai:false}
  ];
  const pesan=[
    {id:'pm_kalkulus_1',ruangTipe:'kelas',ruangId:'k_kalkulus',pengirimId:'u_nadia',teks:'Halo semua, kita mulai Sabtu pukul 10.00 di Ruang Diskusi 2.',dibuatPada:now-2*3600e3},
    {id:'pm_kalkulus_2',ruangTipe:'kelas',ruangId:'k_kalkulus',pengirimId:'u_nadia',teks:'Bawa catatan turunan minggu lalu ya.',dibuatPada:now-90*60e3},
    {id:'pm_excel_1',ruangTipe:'kelas',ruangId:'k_excel',pengirimId:'u_ardi',teks:'File latihan sudah aku siapkan di tab Materi.',dibuatPada:now-3*3600e3},
    {id:'pm_toefl_1',ruangTipe:'kelas',ruangId:'k_toefl',pengirimId:'u_maya',teks:'Sesi daring, tautan aku bagikan H-1.',dibuatPada:now-5*3600e3},
    {id:'pm_hack_1',ruangTipe:'tim',ruangId:'t_hack',pengirimId:'u_bima',teks:'Draf alur demo sudah aku taruh di tugas. Tolong dicek ya.',dibuatPada:now-4*3600e3},
    {id:'pm_hack_2',ruangTipe:'tim',ruangId:'t_hack',pengirimId:MATCH_ME,teks:'Siap, malam ini aku review. Besok kita bagi bagian.',dibuatPada:now-3*3600e3},
    {id:'pm_pkm_1',ruangTipe:'tim',ruangId:'t_pkm',pengirimId:'u_fikri',teks:'Dataset citra sudah siap. Analis data bisa mulai eksplorasi minggu ini.',dibuatPada:now-8*3600e3}
  ];
  const ulasan=[
    {id:'ul_alj_rani',kelasId:'k_aljabar',pemanduId:'u_nadia',olehId:'u_k1',nama:'Rani',rating:5,komentar:'Penjelasan eliminasi Gauss-nya runtut dan sabar, latihan soalnya mirip ujian.',dibuatPada:now-3*hari+4*3600e3},
    {id:'ul_alj_bagas',kelasId:'k_aljabar',pemanduId:'u_nadia',olehId:'u_k2',nama:'Bagas',rating:4,komentar:'Sesi tepat waktu. Contoh soal determinan banyak, sayang ruangannya agak ramai.',dibuatPada:now-3*hari+5*3600e3}
  ];
  return {versi:3,kelas,pendaftaran,materi,tim,lamaran,tugas,pesan,ulasan};
}
function matchNormalize(db){
  const o=db&&typeof db==='object'?db:{};
  o.kelas=(Array.isArray(o.kelas)?o.kelas:[]).map((k,i)=>{
    const kap=Number(k.kapasitas??k.cap)||6;
    return {id:String(k.id||('k_'+i)),judul:String(k.judul||k.t||'Kelas'),kategori:String(k.kategori||k.cat||'Akademik'),jadwalTeks:String(k.jadwalTeks||k.when||'-'),jadwalAt:k.jadwalAt||null,pemanduId:String(k.pemanduId||''),pemandu:String(k.pemandu||k.host||'Pemandu'),lokasi:String(k.lokasi||'-'),kapasitas:kap,minimum:Number(k.minimum)||Math.max(1,Math.ceil(kap*0.6)),harga:Number(k.harga??k.price)||0,status:['terbuka','terkonfirmasi','berjalan','selesai','dibatalkan'].includes(k.status)?k.status:'terbuka',selesaiPada:k.selesaiPada?Number(k.selesaiPada):undefined};
  });
  o.pendaftaran=(Array.isArray(o.pendaftaran)?o.pendaftaran:[]).map((p,i)=>({id:String(p.id||('reg_'+i)),kelasId:String(p.kelasId||''),userId:String(p.userId||('u_'+i)),nama:String(p.nama||''),fakultas:String(p.fakultas||''),status:p.status==='keluar'?'keluar':'aktif',dana:['ditahan','dilepas','dikembalikan'].includes(p.dana)?p.dana:'ditahan',dibuatPada:Number(p.dibuatPada)||Date.now()}));
  o.materi=Array.isArray(o.materi)?o.materi:[];
  o.tim=(Array.isArray(o.tim)?o.tim:[]).map((t,i)=>{
    const peran=(Array.isArray(t.peranDicari)?t.peranDicari:[]).map(p=>typeof p==='string'?p:String(p&&p.nama||'')).filter(Boolean);
    const butuhAwal=Number(t.butuh);
    const butuh=isFinite(butuhAwal)?Math.max(0,butuhAwal):(Array.isArray(t.peranDicari)?t.peranDicari.reduce((a,p)=>a+(typeof p==='object'?(Number(p&&p.jumlah)||0):1),0):0);
    return {id:String(t.id||('t_'+i)),judul:String(t.judul||t.t||'Kelompok'),kategori:String(t.kategori||'Lomba'),lombaId:t.lombaId?String(t.lombaId):'',ketuaId:String(t.ketuaId||''),ketua:String(t.ketua||'Ketua'),deskripsi:String(t.deskripsi||''),tenggatTeks:String(t.tenggatTeks||t.note||''),butuh,peranDicari:peran,anggota:Array.isArray(t.anggota)?t.anggota:[],status:['terbuka','penuh','selesai'].includes(t.status)?t.status:'terbuka'};
  });
  o.lamaran=(Array.isArray(o.lamaran)?o.lamaran:[]).map((l,i)=>({id:String(l.id||('l_'+i)),timId:String(l.timId||''),pelamarId:String(l.pelamarId||''),nama:String(l.nama||'Pelamar'),fakultas:String(l.fakultas||''),peran:String(l.peran||''),pesan:String(l.pesan||''),status:['menunggu','diterima','ditolak','dibatalkan'].includes(l.status)?l.status:'menunggu',dibuatPada:Number(l.dibuatPada)||Date.now(),diprosesPada:l.diprosesPada?Number(l.diprosesPada):undefined}));
  o.tugas=Array.isArray(o.tugas)?o.tugas:[];
  o.pesan=Array.isArray(o.pesan)?o.pesan:[];
  o.ulasan=(Array.isArray(o.ulasan)?o.ulasan:[]).map((u,i)=>({id:String(u.id||('ul_'+i)),kelasId:String(u.kelasId||''),pemanduId:String(u.pemanduId||''),olehId:String(u.olehId||''),nama:String(u.nama||'Peserta'),rating:Math.max(1,Math.min(5,Math.round(Number(u.rating)||0)||5)),komentar:String(u.komentar||'').trim().slice(0,200),dibuatPada:Number(u.dibuatPada)||Date.now()}));
  return matchMigrasiUlasan(o);
}
/* Data lama (versi 2) belum punya kelas selesai & ulasan: tambahkan contoh
   supaya alur ulasan bisa dicoba tanpa menghapus data pengguna. */
function matchMigrasiUlasan(o){
  if(!Array.isArray(o.ulasan)) o.ulasan=[];
  const now=Date.now(), hari=864e5;
  if(!o.kelas.some(k=>k.id==='k_aljabar')){
    o.kelas.push({id:'k_aljabar',judul:'Aljabar Linear Intensif',kategori:'Akademik',jadwalTeks:'Sabtu lalu · 10.00',jadwalAt:now-3*hari,pemanduId:'u_nadia',pemandu:'Nadia P.',lokasi:'Perpustakaan Pusat, Ruang Diskusi 2',kapasitas:8,minimum:5,harga:25000,status:'selesai'});
    [['me',matchMyName(),matchMyFakultas()],['u_k1','Rani','FMIPA'],['u_k2','Bagas','Teknik']].forEach(u=>{
      o.pendaftaran.push({id:'reg_k_aljabar_'+u[0],kelasId:'k_aljabar',userId:u[0],nama:u[1],fakultas:u[2],status:'aktif',dana:'dilepas',dibuatPada:now-9*hari});
    });
    o.ulasan.push(
      {id:'ul_alj_rani',kelasId:'k_aljabar',pemanduId:'u_nadia',olehId:'u_k1',nama:'Rani',rating:5,komentar:'Penjelasan eliminasi Gauss-nya runtut dan sabar, latihan soalnya mirip ujian.',dibuatPada:now-3*hari+4*3600e3},
      {id:'ul_alj_bagas',kelasId:'k_aljabar',pemanduId:'u_nadia',olehId:'u_k2',nama:'Bagas',rating:4,komentar:'Sesi tepat waktu. Contoh soal determinan banyak, sayang ruangannya agak ramai.',dibuatPada:now-3*hari+5*3600e3}
    );
  }
  if(!o.kelas.some(k=>k.id==='k_statistika')){
    o.kelas.push({id:'k_statistika',judul:'Statistika Deskriptif',kategori:'Akademik',jadwalTeks:'Hari ini · 15.30',jadwalAt:now-40*60e3,pemanduId:'me',pemandu:matchMyName(),lokasi:'Ruang Diskusi 1',kapasitas:6,minimum:3,harga:15000,status:'berjalan'});
    [['u_k3','Sinta','FKIP'],['u_k4','Yoga','FMIPA'],['u_k5','Mira','FEB']].forEach(u=>{
      o.pendaftaran.push({id:'reg_k_statistika_'+u[0],kelasId:'k_statistika',userId:u[0],nama:u[1],fakultas:u[2],status:'aktif',dana:'ditahan',dibuatPada:now-2*hari});
    });
  }
  return o;
}
function matchSave(){ try{ localStorage.setItem(MATCH_KEY,JSON.stringify(matchDB)); }catch(e){ toast('Data kelas tidak tersimpan di perangkat ini.'); } }
function matchLoad(){
  if(matchDB) return matchDB;
  let raw=null;
  try{ raw=JSON.parse(localStorage.getItem(MATCH_KEY)); }catch(e){ raw=null; }
  matchDB=(raw&&Array.isArray(raw.kelas)&&raw.kelas.length&&Number(raw.versi)>=2)?matchNormalize(raw):matchNormalize(matchSeed());
  matchLazyCancel();
  matchDB.kelas.forEach(k=>{
    if(k.status==='dibatalkan'||k.status==='selesai') return;
    const st=kelasHitungStatus(k);
    if(st!==k.status){ if(st==='selesai') kelasLepasDana(k); k.status=st; }
  });
  matchSave();
  return matchDB;
}
function kelasPeserta(k){ const db=matchDB||{pendaftaran:[]}; return db.pendaftaran.filter(p=>p.kelasId===k.id&&p.status==='aktif').length; }
function matchLazyCancel(){
  if(!matchDB) return;
  const now=Date.now(); let changed=false;
  matchDB.kelas.forEach(k=>{
    if(!k.jadwalAt) return;
    if(k.status==='dibatalkan'||k.status==='selesai'||k.status==='berjalan') return;
    if(now<Number(k.jadwalAt)-864e5||kelasPeserta(k)>=k.minimum) return;
    k.status='dibatalkan';
    matchDB.pendaftaran.forEach(p=>{ if(p.kelasId===k.id&&p.status==='aktif') p.dana='dikembalikan'; });
    changed=true;
  });
  if(changed) matchSave();
}
function kelasHitungStatus(k){
  if(!k) return 'terbuka';
  if(k.status==='dibatalkan'||k.status==='selesai') return k.status;
  if(k.jadwalAt){
    const at=Number(k.jadwalAt)||0, now=Date.now();
    if(at&&now>=at+2*3600e3) return 'selesai';
    if(at&&now>=at) return 'berjalan';
  }
  return kelasPeserta(k)>=k.minimum?'terkonfirmasi':'terbuka';
}
function kelasLepasDana(k){
  if(!k||k.selesaiPada) return;
  k.selesaiPada=Date.now();
  if(!matchDB) return;
  matchDB.pendaftaran.forEach(p=>{ if(p.kelasId===k.id&&p.status==='aktif'&&p.dana==='ditahan') p.dana='dilepas'; });
}
function kelasSyncStatus(k){ const st=kelasHitungStatus(k); if(k.status!==st){ if(st==='selesai') kelasLepasDana(k); k.status=st; } return st; }
function matchRegSaya(kelasId){ return matchLoad().pendaftaran.find(p=>p.kelasId===kelasId&&p.userId===matchMe()&&p.status==='aktif')||null; }
function matchGabungKelas(kelasId){
  const db=matchLoad();
  const k=db.kelas.find(x=>x.id===kelasId);
  if(!k) return {ok:false,msg:'Kelas tidak ditemukan.'};
  if(k.pemanduId&&k.pemanduId===matchMe()) return {ok:false,msg:'Kamu pemandu kelas ini.'};
  const st=kelasHitungStatus(k);
  if(st!=='terbuka'&&st!=='terkonfirmasi') return {ok:false,msg:'Kelas ini tidak menerima pendaftaran.'};
  if(matchRegSaya(kelasId)) return {ok:false,msg:'Kamu sudah terdaftar di kelas ini.'};
  if(kelasPeserta(k)>=k.kapasitas) return {ok:false,msg:'Kelas ini sudah penuh.'};
  db.pendaftaran.push({id:'reg_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),kelasId,userId:matchMe(),nama:matchMyName(),fakultas:matchMyFakultas(),status:'aktif',dana:'ditahan',dibuatPada:Date.now()});
  const status=kelasSyncStatus(k);
  matchSave();
  return {ok:true,kelas:k,status,butuh:Math.max(0,k.minimum-kelasPeserta(k))};
}
function matchTimJelajah(){
  const db=matchLoad();
  return db.tim.filter(t=>t.status!=='selesai'&&t.ketuaId!==matchMe()).map(t=>{
    const butuh=Math.max(0,Number(t.butuh)||0);
    const roles=(Array.isArray(t.peranDicari)?t.peranDicari:[]).filter(Boolean);
    return {id:t.id,t:t.judul,judul:t.judul,kategori:t.kategori||'Lomba',lombaId:t.lombaId||'',ketua:t.ketua||'Ketua',roles,need:butuh>0?butuh+' orang':'Lengkap',butuhN:butuh,note:t.tenggatTeks||''};
  });
}
function matchGroups(){ return matchTimJelajah(); }
function matchPermintaanBaru(){
  const db=matchLoad();
  const ids=db.tim.filter(t=>t.ketuaId===matchMe()).map(t=>t.id);
  return db.lamaran.filter(l=>ids.includes(l.timId)&&l.status==='menunggu').length;
}
function matchTimById(id){ return matchLoad().tim.find(t=>t.id===id)||null; }
function matchAnggota(t){ return Array.isArray(t&&t.anggota)?t.anggota:[]; }
function matchIsAnggota(t){ return matchAnggota(t).some(a=>a.userId===matchMe()); }
function matchLamaranSaya(timId){ return matchLoad().lamaran.find(l=>l.timId===timId&&l.pelamarId===matchMe()&&l.status==='menunggu')||null; }
function matchPeranTersisa(t){ return Math.max(0,Number(t&&t.butuh)||0); }
function matchAjukanDiri(timId,peran,pesan){
  const db=matchLoad();
  const t=db.tim.find(x=>x.id===timId);
  if(!t) return {ok:false,msg:'Tim tidak ditemukan.'};
  if(t.ketuaId===matchMe()) return {ok:false,msg:'Kamu ketua tim ini.'};
  if(matchIsAnggota(t)) return {ok:false,msg:'Kamu sudah anggota tim ini.'};
  if(matchLamaranSaya(timId)) return {ok:false,msg:'Lamaranmu masih menunggu persetujuan.'};
  if(t.status==='penuh'||matchPeranTersisa(t)<=0) return {ok:false,msg:'Tim ini sudah penuh.'};
  const dicari=(Array.isArray(t.peranDicari)?t.peranDicari:[]).filter(Boolean);
  if(!dicari.includes(peran)) return {ok:false,msg:'Peran itu sudah tidak tersedia.'};
  const p={nama:peran};
  const l={id:'l_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),timId,pelamarId:matchMe(),nama:matchMyName(),fakultas:matchMyFakultas(),peran:p.nama,pesan:String(pesan||'').trim().slice(0,120),status:'menunggu',dibuatPada:Date.now()};
  db.lamaran.push(l);
  matchSave();
  return {ok:true,lamaran:l,tim:t};
}
function matchTerimaLamaran(lamaranId){
  const db=matchLoad();
  const l=db.lamaran.find(x=>x.id===lamaranId);
  if(!l) return {ok:false,msg:'Permintaan tidak ditemukan.'};
  const t=db.tim.find(x=>x.id===l.timId);
  if(!t) return {ok:false,msg:'Tim tidak ditemukan.'};
  if(t.ketuaId!==matchMe()) return {ok:false,msg:'Hanya ketua tim yang bisa menerima.'};
  if(l.status!=='menunggu') return {ok:false,msg:'Permintaan ini sudah diproses.'};
  if(matchPeranTersisa(t)<=0) return {ok:false,msg:'Tim sudah penuh.'};
  l.status='diterima'; l.diprosesPada=Date.now();
  t.anggota=matchAnggota(t).concat([{userId:l.pelamarId,peran:l.peran,sejak:Date.now()}]);
  t.butuh=Math.max(0,matchPeranTersisa(t)-1);
  t.status=t.butuh<=0?'penuh':'terbuka';
  matchSave();
  return {ok:true,tim:t,nama:l.nama};
}
function matchTolakLamaran(lamaranId){
  const db=matchLoad();
  const l=db.lamaran.find(x=>x.id===lamaranId);
  if(!l) return {ok:false,msg:'Permintaan tidak ditemukan.'};
  const t=db.tim.find(x=>x.id===l.timId);
  if(!t||t.ketuaId!==matchMe()) return {ok:false,msg:'Hanya ketua tim yang bisa menolak.'};
  if(l.status!=='menunggu') return {ok:false,msg:'Permintaan ini sudah diproses.'};
  l.status='ditolak'; l.diprosesPada=Date.now();
  matchSave();
  return {ok:true,nama:l.nama};
}
function matchBatalLamaran(lamaranId){
  const db=matchLoad();
  const l=db.lamaran.find(x=>x.id===lamaranId);
  if(!l||l.pelamarId!==matchMe()) return {ok:false,msg:'Lamaran tidak ditemukan.'};
  if(l.status!=='menunggu') return {ok:false,msg:'Lamaran ini sudah diproses.'};
  l.status='dibatalkan'; l.diprosesPada=Date.now();
  matchSave();
  return {ok:true};
}
function matchTugas(timId){
  const db=matchLoad();
  const t=db.tim.find(x=>x.id===timId);
  if(!t||!roomTeamAkses(t)) return [];
  return db.tugas.filter(x=>x.timId===timId);
}
function matchTambahTugas(timId,judul){
  const db=matchLoad();
  const t=db.tim.find(x=>x.id===timId);
  if(!t) return {ok:false,msg:'Tim tidak ditemukan.'};
  if(!roomTeamAkses(t)) return {ok:false,msg:'Hanya anggota tim yang bisa menambah tugas.'};
  const j=String(judul||'').trim().slice(0,80);
  if(!j) return {ok:false,msg:'Tugas tidak boleh kosong.'};
  const tugas={id:'tg_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),timId,judul:j,selesai:false};
  db.tugas.push(tugas);
  matchSave();
  return {ok:true,tugas};
}
function matchToggleTugas(tugasId){
  const db=matchLoad();
  const tugas=db.tugas.find(x=>x.id===tugasId);
  if(!tugas) return {ok:false,msg:'Tugas tidak ditemukan.'};
  const t=db.tim.find(x=>x.id===tugas.timId);
  if(!t||!roomTeamAkses(t)) return {ok:false,msg:'Hanya anggota tim yang bisa mengubah tugas.'};
  tugas.selesai=!tugas.selesai;
  matchSave();
  return {ok:true,tugas};
}
function matchKelasSaya(){
  const db=matchLoad();
  return db.kelas.filter(k=>k.status!=='dibatalkan'&&(!!matchRegSaya(k.id)||k.pemanduId===matchMe()));
}
function matchTimSaya(){
  const db=matchLoad();
  const out=[];
  db.tim.forEach(t=>{
    if(t.status==='selesai') return;
    if(t.ketuaId===matchMe()){ out.push({tim:t,peran:'Ketua',ketua:true,permintaan:db.lamaran.filter(l=>l.timId===t.id&&l.status==='menunggu').length}); return; }
    const a=matchAnggota(t).find(x=>x.userId===matchMe());
    if(a){ out.push({tim:t,peran:a.peran||'Anggota',ketua:false,permintaan:0}); return; }
    const l=matchLamaranSaya(t.id);
    if(l) out.push({tim:t,peran:l.peran,ketua:false,permintaan:0,lamaranId:l.id,menunggu:true});
  });
  return out;
}
function matchAgo(ts){
  const d=Number(ts)||0, now=Date.now(), m=Math.round((now-d)/60000);
  if(!d||m<1) return 'Baru saja';
  if(m<60) return m+' menit lalu';
  const h=Math.round(m/60); if(h<24) return h+' jam lalu';
  const day=Math.round(h/24); if(day===1) return 'Kemarin';
  if(day<7) return day+' hari lalu';
  return roomTime(d);
}
function matchPermintaanList(){
  const db=matchLoad();
  const ids=db.tim.filter(t=>t.ketuaId===matchMe()).map(t=>t.id);
  return db.lamaran.filter(l=>ids.includes(l.timId)&&l.status==='menunggu').sort((a,b)=>b.dibuatPada-a.dibuatPada);
}
function matchKeluarKelas(kelasId){
  const db=matchLoad();
  const k=db.kelas.find(x=>x.id===kelasId);
  if(!k) return {ok:false,msg:'Kelas tidak ditemukan.'};
  const reg=db.pendaftaran.find(p=>p.kelasId===kelasId&&p.userId===matchMe()&&p.status==='aktif');
  if(!reg) return {ok:false,msg:'Kamu belum terdaftar di kelas ini.'};
  if(k.jadwalAt&&Date.now()>=Number(k.jadwalAt)) return {ok:false,msg:'Sesi sudah dimulai, kamu tidak bisa keluar.'};
  reg.status='keluar'; reg.dana='dikembalikan';
  const status=kelasSyncStatus(k);
  matchSave();
  return {ok:true,status,harga:k.harga};
}
function roomKelas(id){ return matchLoad().kelas.find(x=>x.id===id)||null; }function roomKelasAkses(k){ if(!k) return false; if(k.pemanduId===matchMe()) return true; return !!matchRegSaya(k.id); }
function roomTeamAkses(t){ if(!t) return false; if(t.ketuaId===matchMe()) return true; return Array.isArray(t.anggota)&&t.anggota.some(a=>a.userId===matchMe()); }
