/* ---------- YoMarket: pelacak pesanan (tabs + filter + detail) ---------- */
const MKT_ORD_STATUS={
  menunggu_konfirmasi:{label:'Menunggu konfirmasi',cls:'wait'},
  siap_bertemu:{label:'Siap bertemu',cls:'ready'},
  selesai:{label:'Selesai',cls:'done'},
  dibatalkan:{label:'Dibatalkan',cls:'cancel'},
  sengketa:{label:'Sengketa',cls:'dispute'}
};
function mktOrderBadge(s){ const m=MKT_ORD_STATUS[s]||{label:String(s||'-'),cls:'wait'}; return `<span class="mko-badge ${m.cls}">${esc(m.label)}</span>`; }
function mktOrderRole(o){ return o&&o.penjualId==='me'?'jual':'beli'; }
function mktOrderItem(o){ return o?mktFind(o.barangId):null; }
function mktOrderTitle(o){ const p=mktOrderItem(o); return p&&p.title?p.title:'Barang'; }
function mktOrderTotal(o){ return (Number(o.hargaSaatBeli)||0)+(Number(o.biayaYoSecure)||0); }
function mktWhenFull(v){ const d=new Date(v); if(isNaN(d.getTime())) return '-'; try{ return d.toLocaleString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}); }catch(e){ return '-'; } }
function mktWhenShort(v){ const d=new Date(v); if(isNaN(d.getTime())) return '-'; try{ return d.toLocaleDateString('id-ID',{day:'numeric',month:'short'})+' - '+d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}); }catch(e){ return '-'; } }
function mktOrderOther(o,role){
  if(role==='beli') return mktSeller({penjualId:o.penjualId});
  const nm=o.pembeliNama||'Pembeli';
  return {id:o.pembeliId||'pembeli',name:nm,initial:(nm[0]||'P').toUpperCase(),campus:o.pembeliKampus||'Kampus',verified:0,plus:false,bg:'#dbeafe',ink:'#1d4ed8'};
}
let mktOrdFilter='semua', mkoLastFocus=null, mkoKey=null;

function orders(){
  mktExpireOrders();
  orderSync();
  const escRows=escOrders();
  const provider=providerAccount();
  const tab=(ordersTab==='incoming'&&provider)?'incoming':(ordersTab==='jual'?'jual':'beli');
  const tabs=`<div class="mko-tabs" role="tablist" aria-label="Jenis pesanan">
    <button type="button" role="tab" aria-selected="${tab==='beli'}" class="mko-tab${tab==='beli'?' on':''}" onclick="setOrdersTab('beli')">Pembelian</button>
    <button type="button" role="tab" aria-selected="${tab==='jual'}" class="mko-tab${tab==='jual'?' on':''}" onclick="setOrdersTab('jual')">Penjualan</button>
    ${provider?`<button type="button" role="tab" aria-selected="${tab==='incoming'}" class="mko-tab${tab==='incoming'?' on':''}" onclick="setOrdersTab('incoming')">Pesanan masuk</button>`:''}
  </div>`;
  if(tab==='incoming'){
    return `<div class="sy-page mko-page">
      ${tabs}
      ${escRows.length?`<div class="esc-band"><h3>Pesanan masuk</h3><span class="esc-sim">SIMULASI</span></div><div class="grid cards">${escRows.map(incomingCard).join('')}</div>`:`<div class="mko-empty"><b>Belum ada pesanan masuk</b><span>Sesi YoSecure yang masuk akan tampil di sini.</span></div>`}
    </div>`;
  }
  const roleRows=mktOrders().filter(o=>mktOrderRole(o)===tab);
  if(mktOrdFilter!=='semua'&&!roleRows.some(o=>o.status===mktOrdFilter)) mktOrdFilter='semua';
  const rows=mktOrdFilter==='semua'?roleRows:roleRows.filter(o=>o.status===mktOrdFilter);
  const chips=mktOrdChipsHTML(roleRows);
  const cards=rows.length?`<div class="mko-grid">${rows.map(mktOrderCard).join('')}</div>`:`<div class="mko-empty"><b>${tab==='beli'?'Belum ada pembelian':'Belum ada penjualan'}</b><span>${tab==='beli'?'Barang yang kamu pesan lewat YoMarket akan muncul di sini.':'Barang yang kamu jual akan muncul di sini setelah ada pembeli.'}</span></div>`;
  const legacy=(tab==='beli'&&state.orders.length)?`<div class="mko-legacy"><h3>Riwayat lama</h3>${state.orders.map(o=>`<div class="mko-legrow"><div class="mko-legmain"><b>${esc(o.title)}</b><span>${esc(o.detail||'')}</span></div><div class="mko-legright"><span class="mko-badge done">Selesai</span><strong>${rupiah((Number(o.amount)||0)+(Number(o.fee)||0))}</strong></div></div>`).join('')}</div>`:'';
  return `<div class="sy-page mko-page">
    <div class="mko-head"><h1 class="mko-h1">Pesanan saya</h1>${tabs}</div>
    ${roleRows.length?`<div class="mko-chips" role="group" aria-label="Filter status pesanan">${chips}</div>`:''}
    ${cards}
    ${legacy}
  </div>`;
}

function setMktOrdFilter(f){ mktOrdFilter=f; render(); }
function mktOrdCounts(rows){ const out={semua:rows.length}; Object.keys(MKT_ORD_STATUS).forEach(k=>{ out[k]=rows.filter(o=>o.status===k).length; }); return out; }
function mktOrdChipsHTML(rows){
  const c=mktOrdCounts(rows);
  return [['semua','Semua']].concat(Object.keys(MKT_ORD_STATUS).map(k=>[k,MKT_ORD_STATUS[k].label]))
    .filter(([k])=>k==='semua'||c[k]>0)
    .map(([k,l])=>`<button class="mk-chip small${mktOrdFilter===k?' active':''}" type="button" aria-pressed="${mktOrdFilter===k}" onclick="setMktOrdFilter('${k}')">${esc(l)}<span class="mk-chip-n">${c[k]||0}</span></button>`).join('');
}
function mktOrderCard(o){
  const role=mktOrderRole(o),p=mktOrderItem(o),other=mktOrderOther(o,role);
  const thumb=p?(p.img?`<img src="${esc(p.img)}" alt="">`:`<span class="mkco-art">${productArt(p)}</span>`):'<span class="mkco-art"></span>';
  return `<article class="mko-card">
    <div class="mko-cardtop">
      <div class="mko-thumb">${thumb}</div>
      <div class="mko-main">
        <div class="mko-cardline"><h3 class="mko-title">${esc(mktOrderTitle(o))}</h3>${mktOrderBadge(o.status)}</div>
        <p class="mko-sub">${role==='beli'?'Penjual':'Pembeli'}: ${esc(other.name)}</p>
        <p class="mko-sub">${esc(o.titikTemu||'-')}</p>
      </div>
    </div>
    <div class="mko-row"><span>Waktu temu</span><b>${esc(mktWhenShort(o.waktuTemu))}</b></div>
    <div class="mko-row"><span>Total bayar</span><b>${rupiah(mktOrderTotal(o))}</b></div>
    ${o.status==='menunggu_konfirmasi'?`<p class="mko-warn">Batal otomatis ${esc(mktWhenShort(new Date(o.kedaluwarsaPada).toISOString()))} bila penjual belum konfirmasi.</p>`:''}
    ${o.status==='dibatalkan'&&o.alasanBatal?`<p class="mko-sub">Alasan: ${esc(o.alasanBatal)}</p>`:''}
    <div class="mko-cardfoot"><span class="mko-id">${esc(o.id)}</span><button class="mko-detail" type="button" onclick="mkoOpen('${esc(o.id)}')">Lihat detail</button></div>
  </article>`;
}
