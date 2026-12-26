/* ---------- Tema terang / gelap ---------- */
const THEME_KEY='yoThemeV1';
function storedTheme(){ try{ const s=localStorage.getItem(THEME_KEY); return (s==='dark'||s==='light')?s:null; }catch(e){ return null; } }
function systemTheme(){ return matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'; }
function applyTheme(t){
  const dark=t==='dark';
  document.documentElement.dataset.theme=dark?'dark':'light';
  const m=document.querySelector('meta[name="theme-color"]');
  if(m) m.setAttribute('content',dark?'#0f0f10':'#102b46');
  document.querySelectorAll('.themebtn').forEach(b=>{
    b.innerHTML=icon(dark?'sun':'moon');
    b.setAttribute('aria-label',dark?'Aktifkan mode terang':'Aktifkan mode gelap');
    b.setAttribute('title',dark?'Mode terang':'Mode gelap');
  });
}
function toggleTheme(){
  const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
  try{ localStorage.setItem(THEME_KEY,next); }catch(e){}
  applyTheme(next);
}
try{
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change',e=>{ if(!storedTheme()) applyTheme(e.matches?'dark':'light'); });
}catch(e){}
applyTheme(storedTheme()||systemTheme());

/* rute awal dibaca setelah semua fungsi terdefinisi (yoplusRoute ada di 20-public-cv.js) */
page=yoplusRoute()||page;

start().then(function(){ sbRestore(); });

