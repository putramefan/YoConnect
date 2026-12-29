/* ---------- Ulasan + laporan ---------- */
const MKO_REPORT_CATS=['Barang tidak sesuai','Barang rusak / kurang','Penjual tidak hadir','Pembeli tidak hadir','Penipuan','Lainnya'];
function mktReviews(){ return mktStore().reviews; }
function mktReviewForOrder(orderId){ return mktReviews().find(r=>r&&r.orderId===orderId)||null; }
function mktReportForOrder(orderId){ return mktStore().reports.find(r=>r&&r.orderId===orderId)||null; }
function mktAddReview(orderId,rating,komentar){
  const s=mktStore(),o=s.orders.find(x=>x.id===orderId);
  if(!o) throw new Error('Pesanan tidak ditemukan.');
  if(o.status!=='selesai') throw new Error('Ulasan hanya untuk pesanan selesai.');
  if(s.reviews.some(r=>r&&r.orderId===orderId)) throw new Error('Pesanan ini sudah kamu ulas.');
  const val=Math.max(1,Math.min(5,Math.round(Number(rating)||0)));
  s.reviews.push({id:'RV-'+Date.now().toString(36).toUpperCase(),orderId,untuk:o.penjualId,oleh:'me',rating:val,komentar:String(komentar||'').trim().slice(0,200),waktu:Date.now()});
  mktSave(s);
  return val;
}
function mktAddReport(orderId,kategori,detail,oleh){
  const s=mktStore();
  if(s.reports.some(r=>r&&r.orderId===orderId)) return null;
  const r={id:'RP-'+Date.now().toString(36).toUpperCase(),orderId,oleh:oleh||'me',kategori:String(kategori||'Lainnya').slice(0,60),detail:String(detail||'').trim().slice(0,120),waktu:Date.now(),status:'menunggu'};
  s.reports.push(r);
  mktSave(s);
  return r;
}
const MKT_NEXT={menunggu_konfirmasi:['siap_bertemu','dibatalkan'],siap_bertemu:['selesai','dibatalkan','sengketa']};
function mkTx(orderId,to,opt={}){
  const s=mktStore(),o=s.orders.find(x=>x.id===orderId);
  if(!o) throw new Error('Pesanan tidak ditemukan.');
  if(!(MKT_NEXT[o.status]||[]).includes(to)) throw new Error('Perubahan status tidak valid.');
  if(to==='dibatalkan'&&!String(opt.alasan||'').trim()) throw new Error('Alasan pembatalan wajib diisi.');
  o.status=to;
  if(to==='selesai'){ o.dana='dilepas'; s.status[o.barangId]='terjual'; }
  else if(to==='dibatalkan'){ o.dana='dikembalikan'; s.status[o.barangId]='aktif'; o.alasanBatal=String(opt.alasan||'').trim(); }
  else if(to==='sengketa'){ o.dana='ditahan'; }
  o.timeline=Array.isArray(o.timeline)?o.timeline:[];
  o.timeline.push({status:to,waktu:Date.now(),oleh:opt.oleh||'sistem'});
  mktSave(s);
  return o;
}
function mktExpireOrders(){
  const s=mktStore(),now=Date.now();
  let changed=false;
  s.orders.forEach(o=>{
    if(o.status!=='menunggu_konfirmasi'||!o.kedaluwarsaPada||now<=o.kedaluwarsaPada) return;
    o.status='dibatalkan';
    o.dana='dikembalikan';
    o.alasanBatal='Melewati 24 jam tanpa konfirmasi penjual.';
    o.timeline=Array.isArray(o.timeline)?o.timeline:[];
    o.timeline.push({status:'dibatalkan',waktu:now,oleh:'sistem'});
    s.status[o.barangId]='aktif';
    changed=true;
  });
  if(changed) mktSave(s);
}
function mktCreateOrder(d){
  mktExpireOrders();
  const p=mktFind(d.barangId);
  if(!p) throw new Error('Barang tidak ditemukan.');
  if(mktOwn(p)) throw new Error('Kamu tidak bisa membeli barangmu sendiri.');
  if(p.status!=='aktif') throw new Error('Barang ini sudah tidak tersedia.');
  const when=Date.parse(d.waktuTemu);
  if(!d.titikTemu) throw new Error('Pilih titik temu.');
  if(!d.waktuTemu||isNaN(when)) throw new Error('Pilih waktu bertemu.');
  if(when<Date.now()) throw new Error('Waktu bertemu tidak boleh di masa lalu.');
  const now=Date.now();
  const o={
    id:'MK-'+now.toString(36).toUpperCase()+Math.floor(Math.random()*90+10),
    barangId:p.id,pembeliId:'me',penjualId:p.penjualId,
    hargaSaatBeli:Number(p.price)||0,biayaYoSecure:mktFee(p.price),
    titikTemu:d.titikTemu,waktuTemu:new Date(when).toISOString(),catatan:String(d.catatan||'').slice(0,120),
    status:'menunggu_konfirmasi',dana:'ditahan',
    timeline:[{status:'menunggu_konfirmasi',waktu:now,oleh:'pembeli'}],
    dibuatPada:now,kedaluwarsaPada:now+ESCROW_HOLD_MS
  };
  const s=mktStore();
  s.orders.unshift(o);
  s.status[p.id]='dipesan';
  mktSave(s);
  return o;
}
function mkDateISO(d){
  const p=n=>String(n).padStart(2,'0');
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
}
function mkFieldBad(id,msg){
  const el=document.getElementById(id);
  if(!el) return;
  fmBad(el.closest('.fm-f'),msg);
  try{ el.focus(); }catch(e){}
}
function mktCheckout(id){
  const p=mktFind(id);
  if(!p) return;
  if(mktOwn(p)){ toast('Kamu tidak bisa membeli barangmu sendiri.'); return; }
  if(p.status!=='aktif'){ toast('Barang ini sudah tidak tersedia.'); return; }
  const price=Number(p.price)||0,fee=mktFee(price);
  const today=mkDateISO(new Date()),max=mkDateISO(new Date(Date.now()+7*86400000));
  const places=['Perpustakaan Pusat','Gerbang utama Kampus Bina Widya','Area FKIP','Area FMIPA','Area FEB','Area Teknik','Area Pertanian','Area FISIP','Area FH','Area Kedokteran','Area Keperawatan','Area Faperika'];
  const seller=mktSeller(p);
  const thumb=p.img?`<img src="${esc(p.img)}" alt="">`:`<span class="mkco-art">${productArt(p)}</span>`;
  fmOpen({
    title:'Beli barang', sub:'COD aman, dana ditahan YoSecure.', menu:'YoMarket',
    body:`<form class="fm-form" novalidate onsubmit="submitCheckout(event,'${esc(p.id)}')">
      <div class="mkco-item">
        <div class="mkco-thumb">${thumb}</div>
        <div class="mkco-main"><b>${esc(p.title)}</b><span>Penjual: ${esc(seller.name)}</span><strong>${rupiah(price)}</strong></div>
      </div>
      ${fmSelect({label:'Titik temu',name:'titikTemu',opts:places,val:places[0]})}
      <div class="mkco-grid">
        <div class="fm-f"><div class="fm-lb"><label for="mkDate">Tanggal bertemu</label></div>
          <div class="fm-in"><input class="fm-input" id="mkDate" name="date" type="date" min="${today}" max="${max}" data-req data-err="Pilih tanggal bertemu."></div>
          <span class="fm-er" role="alert"></span></div>
        <div class="fm-f"><div class="fm-lb"><label for="mkTime">Jam bertemu</label></div>
          <div class="fm-in"><input class="fm-input" id="mkTime" name="time" type="time" step="900" data-req data-err="Pilih jam bertemu."></div>
          <span class="fm-er" role="alert"></span></div>
      </div>
      ${fmTextarea({label:'Catatan untuk penjual (opsional)',name:'catatan',max:120,ph:'Contoh: ketemu di lobi perpustakaan.'})}
      <div class="mkco-pay">
        <div><span>Harga barang</span><b>${rupiah(price)}</b></div>
        <div><span>Biaya perlindungan YoSecure</span><b>${rupiah(fee)}</b></div>
        <div class="total"><span>Total</span><b>${rupiah(price+fee)}</b></div>
        <p>Dana ditahan YoSecure dan baru dilepas ke penjual setelah kamu menekan "Barang diterima".</p>
      </div>
      <div class="fm-actions"><button type="button" class="fm-btn" onclick="closeModal()">Batal</button><button type="submit" class="fm-btn fm-primary">Bayar dan pesan (simulasi)</button></div>
    </form>`
  });
}
function submitCheckout(e,id){
  e.preventDefault();
  if(!fmValidate(e.target)) return;
  const btn=e.target.querySelector('.fm-primary');
  if(btn&&btn.disabled) return;
  const f=Object.fromEntries(new FormData(e.target));
  if(!f.date){ mkFieldBad('mkDate','Pilih tanggal bertemu.'); return; }
  if(!f.time){ mkFieldBad('mkTime','Pilih jam bertemu.'); return; }
  const when=Date.parse(String(f.date)+'T'+String(f.time)+':00');
  if(isNaN(when)){ mkFieldBad('mkDate','Tanggal atau jam tidak valid.'); return; }
  if(when<Date.now()){ mkFieldBad('mkTime','Waktu bertemu tidak boleh di masa lalu.'); return; }
  fmBusy(btn,true);
  try{
    const ord=mktCreateOrder({barangId:id,titikTemu:f.titikTemu,waktuTemu:new Date(when).toISOString(),catatan:f.catatan});
    // Integrasi ledger (aman-gagal): catat Biaya YoSecure dari pesanan ini.
    // Kalau ledger gagal, alur checkout pengguna tidak boleh rusak.
    try{
      const p=mktFind(id);
      const seller=p?mktSeller(p):null;
      tambahTransaksi({
        tanggal:new Date().toISOString(),
        jenis:'Biaya YoSecure',
        pihakId:ord.pembeliId, pihakNama:state.profile||'Pembeli',
        lawanId:ord.penjualId, lawanNama:(seller&&seller.name)||'Penjual',
        refId:ord.id,
        keterangan:'Pesanan YoMarket · '+String((p&&p.title)||'barang').slice(0,60),
        nominal:ord.biayaYoSecure,
        status:'Selesai'
      });
    }catch(e){}
    closeModal();
    render();
    toast('Pesanan dibuat. Menunggu konfirmasi penjual.');
    nav('orders');
  }catch(err){ fmBusy(btn,false); toast(err.message); }
}

