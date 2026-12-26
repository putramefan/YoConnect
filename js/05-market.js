/* ---------- YoMarket: penyimpanan + aturan transaksi terpusat ---------- */
const MKT_KEY='yoMarketV1';
function mktStore(){
  let o=null;
  try{ o=JSON.parse(localStorage.getItem(MKT_KEY)); }catch(e){ o=null; }
  if(!o||typeof o!=='object') o={};
  return {
    orders:Array.isArray(o.orders)?o.orders:[],
    reviews:Array.isArray(o.reviews)?o.reviews:[],
    reports:Array.isArray(o.reports)?o.reports:[],
    status:(o.status&&typeof o.status==='object'&&!Array.isArray(o.status))?o.status:{}
  };
}
function mktSave(s){ try{ localStorage.setItem(MKT_KEY,JSON.stringify(s)); }catch(e){} }
function mktStatusMap(){ return mktStore().status; }
function mktFee(price){ return Math.round((Number(price)||0)*ESCROW_FEE); }
function mktOrders(){ return mktStore().orders; }
function mktOrder(id){ return mktOrders().find(o=>o.id===id)||null; }
