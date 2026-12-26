/* ===== Shell + field builder form modal (Tawarkan jasa / Ajukan kebutuhan / Jual barang) ===== */
let listingImg = '', fmLastFocus = null, fmObjUrl = '', fmSeq = 0;
function fmCleanup(){ if(fmObjUrl){ try{ URL.revokeObjectURL(fmObjUrl); }catch(e){} fmObjUrl=''; } }
function fmMenuName(id){ const s=(typeof services!=='undefined'?services:[]).find(x=>x.id===id); return s?s.name:'YoConnect'; }
function fmId(){ return 'fmf'+(++fmSeq); }
function fmOpen(o){
  fmCleanup(); listingImg=''; fmLastFocus=document.activeElement;
  const pill=o.menu?`<span class="fm-pill">${esc(o.menu)}</span>`:'';
  const root=document.getElementById('modalroot');
  root.innerHTML=`<div class="modalback fm-back" onclick="if(event.target===this)closeModal()"><div class="modal fm" role="dialog" aria-modal="true" aria-labelledby="fmTitle">
    <div class="fm-hd"><div><div class="fm-titleline"><h2 class="fm-title" id="fmTitle">${esc(o.title)}</h2>${pill}</div><p class="fm-sub">${esc(o.sub)}</p></div><button class="fm-x" type="button" aria-label="Tutup" onclick="closeModal()">×</button></div>
    ${o.body}</div></div>`;
  const form=root.querySelector('.fm-form');
  if(form){
    form.addEventListener('input',fmOnInput);
    form.addEventListener('change',fmOnChange);
    form.addEventListener('click',fmOnClick);
    form.addEventListener('dragover',fmOnDragOver);
    form.addEventListener('dragleave',fmOnDragLeave);
    form.addEventListener('drop',fmOnDrop);
  }
  const first=form&&form.querySelector('input:not([type=hidden]):not([type=file]),textarea,select');
  if(first) setTimeout(()=>{ try{ first.focus({preventScroll:true}); }catch(e){ first.focus(); } },0);
}
function fmText(o){
  const id=fmId(), c=o.max?`<small class="fm-count" data-max="${o.max}">${String(o.val||'').length}/${o.max}</small>`:'';
  return `<div class="fm-f"><div class="fm-lb"><label for="${id}">${esc(o.label)}</label>${c}</div>
  <div class="fm-in"><input class="fm-input" id="${id}" name="${o.name}"${o.max?` maxlength="${o.max}"`:''}${o.req?` data-req data-err="${esc(o.err||'Wajib diisi.')}"`:''} value="${esc(o.val||'')}" placeholder="${esc(o.ph||'')}" autocomplete="off"></div>
  <span class="fm-er" role="alert"></span></div>`;
}
function fmTextarea(o){
  const id=fmId(), c=o.max?`<small class="fm-count" data-max="${o.max}">${String(o.val||'').length}/${o.max}</small>`:'';
  return `<div class="fm-f"><div class="fm-lb"><label for="${id}">${esc(o.label)}</label>${c}</div>
  <div class="fm-in"><textarea class="fm-input" id="${id}" name="${o.name}" rows="3"${o.max?` maxlength="${o.max}"`:''}${o.req?` data-req data-err="${esc(o.err||'Wajib diisi.')}"`:''} placeholder="${esc(o.ph||'')}">${esc(o.val||'')}</textarea></div>
  <span class="fm-er" role="alert"></span></div>`;
}
function fmMoney(o){
  const id=fmId(), val=Number(o.val||0);
  return `<div class="fm-f"><div class="fm-lb"><label for="${id}">${esc(o.label)}</label></div>
  <div class="fm-in"><span class="fm-aff">Rp</span><input class="fm-input" id="${id}" inputmode="numeric" value="${val.toLocaleString('id-ID')}" autocomplete="off" data-req data-money data-err="${esc(o.err||'Masukkan nilai yang valid.')}">${o.suffix?`<span class="fm-aff">${esc(o.suffix)}</span>`:''}</div>
  <input type="hidden" name="${o.name}" value="${val}"><span class="fm-er" role="alert"></span></div>`;
}
function fmSelect(o){
  const id=fmId();
  return `<div class="fm-f"><div class="fm-lb"><label for="${id}">${esc(o.label)}</label></div>
  <div class="fm-in fm-sel"><select class="fm-input" id="${id}" name="${o.name}">${o.opts.map(x=>`<option${x===o.val?' selected':''}>${esc(x)}</option>`).join('')}</select></div>
  <span class="fm-er" role="alert"></span></div>`;
}
function fmChips(o){
  return `<div class="fm-f"><div class="fm-lb"><span>${esc(o.label)}</span></div>
  <div class="fm-cats" role="group" aria-label="${esc(o.label)}"><input type="hidden" name="${o.name}" value="${esc(o.val)}">${o.opts.map(x=>`<button type="button" class="fm-cat${x===o.val?' on':''}" data-c="${esc(x)}" aria-pressed="${x===o.val}">${esc(x)}</button>`).join('')}</div>
  <span class="fm-er" role="alert"></span></div>`;
}
function fmFile(o){
  return `<div class="fm-f"><div class="fm-lb"><span>${esc(o.label)}</span><small class="fm-hint">${esc(o.hint)}</small></div>
  <label class="fm-drop"><input class="fm-sr" type="file" name="img" accept="image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif" data-req data-file>
    <span class="fm-dz"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5M7 9l5-5 5 5M4 19h16"/></svg><span><b>Pilih foto</b><small>atau tarik dan lepas ke sini</small></span></span>
    <span class="fm-pv"><img alt="Pratinjau foto"><span class="fm-pvinfo"><b class="fm-fn"></b><small class="fm-fs"></small></span><em>Ganti</em></span>
  </label><span class="fm-er" role="alert"></span></div>`;
}
function fmBad(f,msg){ if(!f) return; f.classList.add('bad'); const er=f.querySelector('.fm-er'); if(er&&msg) er.textContent=msg; }
function fmGood(f){ if(!f) return; f.classList.remove('bad'); const er=f.querySelector('.fm-er'); if(er) er.textContent=''; }
function fmCount(inp){
  const f=inp.closest('.fm-f'), c=f&&f.querySelector('.fm-count'); if(!c) return;
  c.textContent=inp.value.length+'/'+Number(c.dataset.max||inp.maxLength||0);
}
function fmMoneyInput(inp){
  const d=inp.value.replace(/\D/g,'').slice(0,9);
  inp.value=d?Number(d).toLocaleString('id-ID'):'';
  const h=inp.closest('.fm-f').querySelector('input[type=hidden]'); if(h) h.value=d;
}
function fmOnInput(e){
  const t=e.target;
  if(!t.classList||!t.classList.contains('fm-input')) return;
  if(t.hasAttribute('data-money')) fmMoneyInput(t);
  fmCount(t);
  fmGood(t.closest('.fm-f'));
}
function fmOnChange(e){
  if(e.target&&e.target.type==='file') fmFileHandle(e.target);
  else fmGood(e.target.closest&&e.target.closest('.fm-f'));
}
function fmOnClick(e){
  const c=e.target.closest&&e.target.closest('.fm-cat'); if(!c) return;
  const g=c.closest('.fm-cats'); if(!g) return;
  g.querySelectorAll('.fm-cat').forEach(b=>{ const on=b===c; b.classList.toggle('on',on); b.setAttribute('aria-pressed',String(on)); });
  const h=g.querySelector('input[type=hidden]'); if(h) h.value=c.dataset.c;
  fmGood(c.closest('.fm-f'));
}
function fmOnDragOver(e){ const z=e.target.closest&&e.target.closest('.fm-drop'); if(z){ e.preventDefault(); z.classList.add('over'); } }
function fmOnDragLeave(e){ const z=e.target.closest&&e.target.closest('.fm-drop'); if(z) z.classList.remove('over'); }
function fmOnDrop(e){
  const z=e.target.closest&&e.target.closest('.fm-drop'); if(!z) return;
  e.preventDefault(); z.classList.remove('over');
  const inp=z.querySelector('input[type=file]'), f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
  if(f&&inp) fmFileHandle(inp,f);
}
function fmFileHandle(inp,file){
  const drop=inp.closest('.fm-drop'), wrap=inp.closest('.fm-f'), er=wrap&&wrap.querySelector('.fm-er');
  const f=file||(inp.files&&inp.files[0]);
  listingImg='';
  if(fmObjUrl){ try{ URL.revokeObjectURL(fmObjUrl); }catch(e){} fmObjUrl=''; }
  if(drop){
    drop.classList.remove('has');
    const img=drop.querySelector('img'); if(img) img.removeAttribute('src');
  }
  if(!f) return;
  if(!/^image\/(jpeg|png|webp|avif)$/.test(f.type)){ inp.value=''; fmBad(wrap,'Format harus JPG, PNG, atau WEBP.'); return; }
  if(f.size>5*1024*1024){ inp.value=''; fmBad(wrap,'Ukuran foto maksimal 5 MB.'); return; }
  fmGood(wrap);
  const rd=new FileReader();
  rd.onload=()=>{ listingImg=String(rd.result||''); };
  rd.readAsDataURL(f);
  fmObjUrl=URL.createObjectURL(f);
  if(!drop) return;
  drop.querySelector('img').src=fmObjUrl;
  drop.querySelector('.fm-fn').textContent=f.name;
  drop.querySelector('.fm-fs').textContent=f.size>=1048576?(f.size/1048576).toFixed(1)+' MB':Math.max(1,Math.round(f.size/1024))+' KB';
  drop.classList.add('has');
}
function fmValidate(form){
  let first=null;
  form.querySelectorAll('[data-req]').forEach(el=>{
    const f=el.closest('.fm-f'); if(!f) return;
    let bad=false, msg=el.dataset.err||'Wajib diisi.';
    if(el.hasAttribute('data-file')){ bad=!listingImg; msg='Foto barang wajib diunggah.'; }
    else if(el.hasAttribute('data-money')){ const h=f.querySelector('input[type=hidden]'); bad=!h||String(h.value)===''; msg=el.dataset.err||'Masukkan nilai yang valid.'; }
    else bad=!String(el.value||'').trim();
    if(bad){ fmBad(f,msg); if(!first) first=el; } else fmGood(f);
  });
  if(first){ try{ first.focus({preventScroll:false}); }catch(e){ first.focus(); } return false; }
  return true;
}
function fmBusy(btn,on){
  if(!btn) return;
  if(on){ btn.dataset.label=btn.textContent; btn.disabled=true; btn.textContent='Memproses…'; }
  else { btn.disabled=false; btn.textContent=btn.dataset.label||btn.textContent; }
}

async function requestService(cat,coll=false){
  fmOpen({
    title:'Ajukan kebutuhan', sub:'Ceritakan apa yang kamu cari dan anggaranmu.', menu:fmMenuName(cat),
    body:`<form class="fm-form" novalidate onsubmit="sendReq(event,'${cat}')">
      ${fmText({label:'Topik / kebutuhan',name:'topic',ph:'Contoh: Belajar SPSS untuk skripsi',max:80,req:true,err:'Topik atau kebutuhan wajib diisi.'})}
      ${fmMoney({label:'Anggaran',name:'budget',val:50000,err:'Masukkan anggaran yang valid.'})}
      <div class="fm-actions"><button type="button" class="fm-btn" onclick="closeModal()">Batal</button><button type="submit" class="fm-btn fm-primary">Simpan permintaan</button></div>
    </form>`
  });
}
async function sendReq(e,cat){
  e.preventDefault();
  if(!fmValidate(e.target)) return;
  let f=Object.fromEntries(new FormData(e.target)); f.budget=Number(f.budget); f.cat=cat;
  const b=e.target.querySelector('.fm-primary'); fmBusy(b,true);
  try{ let out=await api('request',f); state={...defaults,...out}; closeModal(); render(); toast('Permintaan tersimpan.'); }
  catch(err){ fmBusy(b,false); toast(err.message); }
}
async function offer(cat){
  fmOpen({
    title:'Tawarkan jasa', sub:'Isi detail layananmu, lalu publikasikan.', menu:fmMenuName(cat),
    body:`<form class="fm-form" novalidate onsubmit="sendOffer(event,'${cat}')">
      ${fmText({label:'Judul layanan',name:'title',ph:'Contoh: Bimbingan Kalkulus Dasar',max:60,req:true,err:'Judul layanan wajib diisi.'})}
      ${fmMoney({label:'Tarif per sesi',name:'rate',val:50000,suffix:'/ sesi',err:'Masukkan tarif yang valid.'})}
      ${fmTextarea({label:'Deskripsi singkat',name:'desc',ph:'Ceritakan apa yang kamu ajarkan dan untuk siapa.',max:160,req:true,err:'Deskripsi wajib diisi.'})}
      <div class="fm-actions"><button type="button" class="fm-btn" onclick="closeModal()">Batal</button><button type="submit" class="fm-btn fm-primary">Publikasikan</button></div>
    </form>`
  });
}
async function sendOffer(e,cat){
  e.preventDefault();
  if(!fmValidate(e.target)) return;
  let f=Object.fromEntries(new FormData(e.target)); f.rate=Number(f.rate); f.cat=cat;
  const b=e.target.querySelector('.fm-primary'); fmBusy(b,true);
  try{ let out=await api('offer',f); state={...defaults,...out}; closeModal(); render(); toast('Jasa dipublikasikan.'); }
  catch(err){ fmBusy(b,false); toast(err.message); }
}

async function listing(){
  if(!canSellGoods()){ toast('Jual barang di YoMarket khusus YoPlus. Pilot UNRI hanya bisa membeli.'); return; }
  fmOpen({
    title:'Jual barang', sub:'Tambahkan listing baru ke YoMarket.', menu:'YoMarket',
    body:`<form class="fm-form" novalidate onsubmit="sendListing(event)">
      ${fmText({label:'Nama barang',name:'title',ph:'Contoh: Buku Kalkulus Purcell edisi 9',max:60,req:true,err:'Nama barang wajib diisi.'})}
      ${fmSelect({label:'Kategori',name:'category',opts:['Buku','Elektronik','Perlengkapan kos','Produk kreatif'],val:'Buku'})}
      ${fmChips({label:'Kondisi',name:'condition',opts:['Preloved','Baru'],val:'Preloved'})}
      ${fmFile({label:'Foto barang',hint:'wajib · JPG / PNG / WEBP, maks 5 MB'})}
      ${fmMoney({label:'Harga',name:'price',val:50000,err:'Masukkan harga yang valid.'})}
      ${fmText({label:'Lokasi',name:'location',val:'Kampus Bina Widya',req:true,err:'Lokasi wajib diisi.'})}
      <div class="fm-actions"><button type="button" class="fm-btn" onclick="closeModal()">Batal</button><button type="submit" class="fm-btn fm-primary">Tambahkan listing</button></div>
    </form>`
  });
}

async function sendListing(e){
  e.preventDefault();
  if(!canSellGoods()){ toast('Jual barang di YoMarket khusus YoPlus. Upgrade ke YoPlus untuk mulai menjual.'); nav('plus'); return; }
  if(!fmValidate(e.target)) return;
  const f = Object.fromEntries(new FormData(e.target));
  if (!listingImg) { toast('Lampirkan foto barang dulu (JPG/PNG/WEBP).'); return; }
  const item = {
    id: 'L' + Date.now().toString(36),
    title: f.title,
    category: f.category,
    condition: f.condition,
    price: Number(f.price) || 0,
    location: f.location,
    desc: 'Listing dari pengguna.',
    img: listingImg,
    imgFit: 'contain',
    imgPortrait: true,
    penjualId: 'me',
    status: 'aktif',
    dibuatPada: Date.now()
  };
  state = { ...state, listings: [item, ...(state.listings || [])] };
  closeModal();
  render();
  nav('market');
  toast('Listing ditambahkan.');
}

function addPortfolio(editIdx){
  poWorkEditIdx=(typeof editIdx==='number')?editIdx:-1;
  const w=poWorkEditIdx>=0?(worksList()[poWorkEditIdx]||{}):{};
  const editing=poWorkEditIdx>=0;
  fmOpen({
    title:editing?'Ubah karya':'Tambah karya', sub:'Karya akan tampil di bagian Proyek & karya pada CV.',
    body:`<form class="fm-form" onsubmit="submitPortfolio(event)">
      ${fmText({label:'Judul karya',name:'title',max:80,req:true,err:'Judul wajib diisi.',ph:'Aplikasi Pendeteksi Penyakit Tanaman',val:w.title||''})}
      ${fmSelect({label:'Kategori',name:'category',opts:['UI/UX Design','Riset & Data','Pengembangan Web','Karya Tulis / Esai'],val:w.category||''})}
      ${fmTextarea({label:'Deskripsi singkat',name:'desc',max:160,req:true,err:'Deskripsi wajib diisi.',ph:'Ringkasan karya dalam satu-dua kalimat.',val:w.desc||''})}
      ${fmText({label:'Tautan / link karya',name:'link',val:w.link||'#',max:200,ph:'https://...'})}
      <div class="fm-actions"><button type="button" class="fm-btn" onclick="closeModal()">Batal</button><button type="submit" class="fm-btn fm-primary">Simpan karya</button></div>
    </form>`
  });
}
function submitPortfolio(e){
  e.preventDefault();
  if(!fmValidate(e.target)) return;
  const fd=Object.fromEntries(new FormData(e.target));
  const list=worksList().slice();
  if(poWorkEditIdx>=0&&poWorkEditIdx<list.length) list[poWorkEditIdx]=fd;
  else list.push(fd);
  poWorkEditIdx=-1;
  worksSave(list);
  closeModal();
  render();
  toast('Karya disimpan.');
}
function delPortfolio(i){
  const list=worksList().slice();
  list.splice(i,1);
  worksSave(list);
  render();
  toast('Portofolio dihapus.');
}

