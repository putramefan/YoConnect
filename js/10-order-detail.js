/* ---------- Detail pesanan (modal lebar) + konfirmasi aksi ---------- */
function mkoTimeline(o){
  const tl=Array.isArray(o.timeline)&&o.timeline.length?o.timeline:[{status:o.status,waktu:o.dibuatPada,oleh:'pembeli'}];
  return `<ol class="mko-tl">${tl.map((t)=>{
    const m=MKT_ORD_STATUS[t.status]||{label:String(t.status||'-')};
    const who=t.oleh==='penjual'?' - Penjual':t.oleh==='pembeli'?' - Pembeli':t.oleh==='sistem'?' - Sistem':'';
    return `<li class="on now"><b>${esc(m.label)}</b><em>${esc(mktWhenFull(new Date(t.waktu).toISOString()))}${who}</em></li>`;
  }).join('')}</ol>`;
}
function mkoActionButtons(o,role){
  const s=o.status,out=[];
  const id=esc(o.id);
  const push=(label,kind,to,reason)=>out.push(`<button class="mko-actbtn ${kind}" type="button" onclick="mkoAsk('${id}','${to}',${reason?1:0})">${esc(label)}</button>`);
  if(role==='beli'){
    if(s==='menunggu_konfirmasi') push('Batalkan pesanan','danger','dibatalkan',1);
    else if(s==='siap_bertemu'){ push('Barang diterima','primary','selesai',0); push('Ajukan masalah','danger','sengketa',1); }
  }else{
    if(s==='menunggu_konfirmasi'){ push('Terima pesanan','primary','siap_bertemu',0); push('Tolak pesanan','danger','dibatalkan',1); }
  }
  return out.join('');
}
function mkoOpen(id){
  const o=mktOrder(id); if(!o) return;
  mktExpireOrders();
  const fresh=mktOrder(id)||o;
  const role=mktOrderRole(fresh),p=mktOrderItem(fresh),other=mktOrderOther(fresh,role);
  const total=mktOrderTotal(fresh);
  const dana={ditahan:'Dana ditahan YoSecure',dilepas:'Dana dilepas ke penjual',dikembalikan:'Dana dikembalikan ke pembeli'}[fresh.dana]||('Dana: '+(fresh.dana||'-'));
  const danaCls=fresh.dana==='dilepas'?'done':(fresh.dana==='dikembalikan'?'cancel':'wait');
  const thumb=p?(p.img?`<img src="${esc(p.img)}" alt="">`:`<span class="mkco-art">${productArt(p)}</span>`):'<span class="mkco-art"></span>';
  let acts='';
  if(fresh.status!=='dibatalkan'&&fresh.status!=='selesai') acts=mkoActionButtons(fresh,role);
  const review=(fresh.status==='selesai'&&role==='beli')?mktReviewForOrder(fresh.id):null;
  if(fresh.status==='selesai'&&role==='beli'&&!review) acts+=`<button class="mko-actbtn primary" type="button" onclick="mkoReview('${esc(fresh.id)}')">Beri ulasan</button>`;
  const report=mktReportForOrder(fresh.id);
  const html=`<div class="mko-back" onclick="if(event.target===this)mkoClose()">
    <div class="mko-panel" role="dialog" aria-modal="true" aria-labelledby="mkoTitle">
      <div class="mko-panelhd">
        <div class="mko-hdmain"><span class="mko-id">${esc(fresh.id)}</span><h2 class="mko-ptitle" id="mkoTitle">${esc(mktOrderTitle(fresh))}</h2></div>
        <div class="mko-hdright">${mktOrderBadge(fresh.status)}<button class="mko-close" type="button" onclick="mkoClose()" aria-label="Tutup detail pesanan">×</button></div>
      </div>
      <div class="mko-itemsum">
        <div class="mko-thumb">${thumb}</div>
        <div class="mko-main"><b>${esc(mktOrderTitle(fresh))}</b><span>${role==='beli'?'Dibeli dari':'Dipesan oleh'} ${esc(other.name)}</span><strong>${rupiah(fresh.hargaSaatBeli)}</strong></div>
      </div>
      <div class="mko-sec"><h3 class="mko-sech">Pihak lawan</h3>
        <div class="mko-party"><div class="mkd-av" style="${mktAccent(other)}">${esc(other.initial)}</div><div class="mko-main"><b>${esc(other.name)}</b><span>${esc(other.campus)}</span></div></div>
      </div>
      <div class="mko-sec"><h3 class="mko-sech">Jadwal &amp; titik temu</h3>
        <div class="mkd-info"><div><span>Waktu</span><b>${esc(mktWhenFull(fresh.waktuTemu))}</b></div><div><span>Titik temu</span><b>${esc(fresh.titikTemu||'-')}</b></div>${fresh.catatan?`<div><span>Catatan</span><b>${esc(fresh.catatan)}</b></div>`:''}</div>
      </div>
      <div class="mko-sec"><h3 class="mko-sech">Rincian pembayaran</h3>
        <div class="mkco-pay">
          <div><span>Harga barang</span><b>${rupiah(fresh.hargaSaatBeli)}</b></div>
          <div><span>Biaya YoSecure</span><b>${rupiah(fresh.biayaYoSecure)}</b></div>
          <div class="total"><span>Total</span><b>${rupiah(total)}</b></div>
          <div><span>Status dana</span><span class="mko-badge ${danaCls}">${esc(dana)}</span></div>
        </div>
      </div>
      <div class="mko-sec"><h3 class="mko-sech">Riwayat status</h3>${mkoTimeline(fresh)}</div>
      ${review?`<div class="mko-sec"><h3 class="mko-sech">Ulasanmu</h3>
        <div class="mko-review"><div class="mko-rstars" aria-label="Rating ${review.rating} dari 5">${mkoStarsHTML(review.rating)}</div>
          <p>${esc(review.komentar||'Tanpa komentar.')}</p>
          <em>${esc(mktWhenFull(new Date(review.waktu).toISOString()))}</em></div>
      </div>`:''}
      ${report?`<div class="mko-sec"><h3 class="mko-sech">Laporan</h3>
        <div class="mko-report"><span class="mko-badge dispute">Menunggu peninjauan</span>
          <b>${esc(report.kategori)}</b>
          <p>${esc(report.detail)}</p>
          <em>${esc(mktWhenFull(new Date(report.waktu).toISOString()))} - oleh ${report.oleh==='penjual'?'Penjual':'Pembeli'}</em></div>
      </div>`:''}
      ${fresh.status==='menunggu_konfirmasi'?`<p class="mko-warn">Batal otomatis ${esc(mktWhenFull(new Date(fresh.kedaluwarsaPada).toISOString()))} bila penjual belum konfirmasi.</p>`:''}
      ${fresh.status==='dibatalkan'&&fresh.alasanBatal?`<p class="mko-note">Alasan batal: ${esc(fresh.alasanBatal)}</p>`:''}
      <div class="mko-actions">${acts}${role==='beli'?`<button class="mko-actbtn outline" type="button" onclick="mkoChat('${esc(fresh.id)}')">Chat penjual</button>`:''}<button class="mko-actbtn ghost" type="button" onclick="mkoClose()">Tutup</button></div>
      <div id="mkoConfirm" hidden></div>
    </div>
  </div>`;
  mkoLastFocus=document.activeElement;
  const root=document.getElementById('modalroot');
  root.innerHTML=html;
  const f=root.querySelector('.mko-close');
  if(f) try{ f.focus(); }catch(e){}
  mkoKey=e=>{
    if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); const box=document.getElementById('mkoConfirm'); if(box&&!box.hidden){ mkoAskClose(); } else { mkoClose(); } return; }
    if(e.key!=='Tab') return;
    const list=[...root.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(el=>!el.disabled&&el.offsetParent!==null);
    if(!list.length) return;
    const first=list[0],last=list[list.length-1];
    if(e.shiftKey&&document.activeElement===first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey&&document.activeElement===last){ e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown',mkoKey,true);
}
function mkoClose(){
  if(mkoKey){ document.removeEventListener('keydown',mkoKey,true); mkoKey=null; }
  document.getElementById('modalroot').innerHTML='';
  const back=mkoLastFocus; mkoLastFocus=null;
  if(back&&document.contains(back)){ try{ back.focus(); }catch(e){} }
}
function mkoChat(id){
  const o=mktOrder(id); if(!o) return;
  const s=mktSeller({penjualId:o.penjualId});
  const ch=demoChats.find(c=>c.n===s.name||String(c.n||'').split(' ')[0]===String(s.name||'').split(' ')[0]);
  mkoClose();
  nav('chat');
  if(ch){ chatId=ch.id; ch.unread=0; render(); toast('Membuka YoChat dengan '+s.name); }
  else toast('YoChat belum mendukung percakapan baru dengan '+s.name);
}
/* Ulasan: bintang + komentar */
function mkoStarsHTML(n){
  const v=Math.max(0,Math.min(5,Math.round(Number(n)||0)));
  return [1,2,3,4,5].map(i=>`<span class="mko-starro${i<=v?' on':''}" aria-hidden="true">★</span>`).join('');
}
let mkoStarVal=0;
function mkoPaintStars(){
  const row=document.getElementById('mkoStarRow');
  if(!row) return;
  [...row.querySelectorAll('.mko-star')].forEach(b=>{
    const n=Number(b.dataset.n)||0;
    b.classList.toggle('on',n<=mkoStarVal);
    b.setAttribute('aria-checked',String(n===mkoStarVal));
  });
  const go=document.getElementById('mkoRGo');
  if(go) go.textContent=mkoStarVal?'Kirim ulasan':'Pilih rating';
  const er=document.getElementById('mkoSedErr');
  if(er&&mkoStarVal) er.textContent='';
}
function mkoSetStar(n){ mkoStarVal=Math.max(1,Math.min(5,Number(n)||0)); mkoPaintStars(); }
function mkoReview(id){
  const o=mktOrder(id);
  if(!o||o.status!=='selesai') return;
  const box=document.getElementById('mkoConfirm');
  if(!box) return;
  mkoStarVal=0;
  box.hidden=false;
  box.innerHTML=`<div class="mko-cback" onclick="if(event.target===this)mkoAskClose()">
    <div class="mko-cpanel" role="dialog" aria-modal="true" aria-labelledby="mkoRTitle">
      <h3 class="mko-ctitle" id="mkoRTitle">Beri ulasan</h3>
      <p class="mko-cdesc">Nilai transaksi dengan penjual. Ulasan tampil di profil penjual.</p>
      <div class="mko-starrow" id="mkoStarRow" role="radiogroup" aria-label="Rating bintang">${[1,2,3,4,5].map(n=>`<button class="mko-star" type="button" role="radio" aria-checked="false" aria-label="${n} bintang" data-n="${n}" onclick="mkoSetStar(${n})">★</button>`).join('')}</div>
      <span class="mko-err" id="mkoSedErr" role="alert"></span>
      <label class="mko-clbl" for="mkoCmt">Komentar (opsional)</label>
      <textarea class="mko-input" id="mkoCmt" maxlength="200" rows="3" placeholder="Ceritakan pengalaman transaksi, maks. 200 karakter"></textarea>
      <div class="mko-cact"><button class="mko-cbtn" type="button" onclick="mkoAskClose()">Kembali</button><button class="mko-cbtn primary" type="button" id="mkoRGo" onclick="mkoSubmitReview('${esc(id)}')">Pilih rating</button></div>
    </div>
  </div>`;
  const f=document.querySelector('.mko-star');
  if(f) try{ f.focus(); }catch(e){}
}
function mkoSubmitReview(id){
  if(mkoStarVal<1){ const e=document.getElementById('mkoSedErr'); if(e) e.textContent='Pilih rating bintang dulu.'; return; }
  const cmt=document.getElementById('mkoCmt');
  try{
    mktAddReview(id,mkoStarVal,cmt?cmt.value:'');
    mkoAskClose();
    mkoOpen(id);
    toast('Ulasan terkirim. Terima kasih!');
  }catch(e){ toast(e.message); }
}
const MKO_CONFIRM={
  siap_bertemu:{title:'Terima pesanan?',desc:'Pesanan masuk tahap siap bertemu. Pembeli akan melihat jadwal dan titik temu.',btn:'Ya, terima'},
  selesai:{title:'Barang sudah diterima?',desc:'Dana ditahan dilepas ke penjual dan pesanan ditandai selesai. Tindakan tidak bisa dibatalkan.',btn:'Ya, barang diterima'},
  dibatalkan:{title:'Batalkan pesanan?',desc:'Dana dikembalikan ke pembeli dan barang kembali muncul di katalog.',btn:'Ya, batalkan'},
  sengketa:{title:'Kirim laporan?',desc:'Pilih kategori dan tulis kronologi masalah. Dana tetap ditahan YoSecure sampai laporan selesai.',btn:'Kirim laporan'}
};
function mkoAsk(id,to,needReason){
  const m=MKO_CONFIRM[to]||{title:'Lanjutkan?',desc:'',btn:'Ya'};
  const box=document.getElementById('mkoConfirm');
  if(!box) return;
  box.hidden=false;
  box.innerHTML=`<div class="mko-cback" onclick="if(event.target===this)mkoAskClose()">
    <div class="mko-cpanel" role="dialog" aria-modal="true" aria-labelledby="mkoCTitle">
      <h3 class="mko-ctitle" id="mkoCTitle">${esc(m.title)}</h3>
      <p class="mko-cdesc">${esc(m.desc)}</p>
      ${needReason?(to==='sengketa'?`<label class="mko-clbl" for="mkoReason">Kategori masalah</label><select class="mko-input mko-select" id="mkoCat">${MKO_REPORT_CATS.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select><label class="mko-clbl" for="mkoReason">Keterangan (wajib)</label><textarea class="mko-input" id="mkoReason" maxlength="120" rows="3" placeholder="Tulis kronologi singkat, maks. 120 karakter"></textarea><span class="mko-err" id="mkoErr" role="alert"></span>`:`<label class="mko-clbl" for="mkoReason">Alasan (wajib)</label><textarea class="mko-input" id="mkoReason" maxlength="120" rows="3" placeholder="Tulis alasan singkat, maks. 120 karakter"></textarea><span class="mko-err" id="mkoErr" role="alert"></span>`):''}
      <div class="mko-cact"><button class="mko-cbtn" type="button" onclick="mkoAskClose()">Kembali</button><button class="mko-cbtn ${to==='dibatalkan'||to==='sengketa'?'danger':'primary'}" type="button" id="mkoGoBtn">${esc(m.btn)}</button></div>
    </div>
  </div>`;
  const go=document.getElementById('mkoGoBtn');
  if(go) go.onclick=()=>mkoDo(id,to,!!needReason);
  const f=needReason?document.getElementById('mkoReason'):go;
  if(f) try{ f.focus(); }catch(e){}
}
function mkoAskClose(){
  const box=document.getElementById('mkoConfirm');
  if(!box) return;
  box.hidden=true; box.innerHTML='';
}
function mkoDo(id,to,needReason){
  let alasan='',cat='';
  if(needReason){
    const el=document.getElementById('mkoReason');
    const v=el?String(el.value||'').trim():'';
    if(!v){
      if(el){ el.classList.add('bad'); const er=document.getElementById('mkoErr'); if(er) er.textContent='Alasan wajib diisi.'; try{ el.focus(); }catch(e){} }
      return;
    }
    alasan=v;
  }
  if(to==='sengketa'){ const c=document.getElementById('mkoCat'); cat=c?c.value:'Lainnya'; }
  const o=mktOrder(id);
  if(!o) return;
  const oleh=mktOrderRole(o)==='jual'?'penjual':'pembeli';
  try{
    mkTx(id,to,{oleh,alasan});
    if(to==='sengketa') mktAddReport(id,cat,alasan,oleh);
    mkoClose();
    render();
    if(to==='sengketa') mkoOpen(id);
    const msg={siap_bertemu:'Pesanan diterima. Pembeli akan datang sesuai jadwal.',selesai:'Barang diterima. Dana dilepas ke penjual.',dibatalkan:'Pesanan dibatalkan. Dana dikembalikan ke pembeli.',sengketa:'Laporan dikirim. Dana tetap ditahan YoSecure.'}[to]||'Status pesanan diperbarui.';
    toast(msg);
  }catch(e){ toast(e.message); }
}
