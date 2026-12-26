/* ---------- Profile sheet: peek ⇄ full ---------- */
let sheet={open:false,who:'me',id:null,expanded:false,tab:'tentang'};
const chevUp=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>`;
const chevDown=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

function sheetTutor(id){ return [...tutors,...(state.offers||[])].find(x=>x.id===id)||null; }

function sheetPerson(){
  if(sheet.who==='tutor'){
    const t=sheetTutor(sheet.id);
    if(!t) return null;
    const x=tutorExtra[t.id]||{};
    const pid=pemanduIdByNama(t.name);
    const ring=pemanduRingkas(pid,t.name);
    const reviewList=reviewListFor(pid,t.name,ring.baseN,ring.baseR,ring.extra);
    return {kind:'tutor',id:t.id,initial:t.initial||'?',name:t.name,campus:t.campus,major:x.major||'',sem:x.sem,title:t.title,desc:t.desc||'',rate:t.rate||0,rating:ring.rating,reviews:ring.count,reviewList,skills:x.skills||[],cat:catMap[t.cat]||catMap.study,bgc:t.color||'#e4edff',ink:t.ink||'#235fdd'};
  }
  const nm=String(state.profile||'A').trim();
  return {kind:'me',initial:(nm[0]||'A').toUpperCase(),name:state.profile,campus:state.campus,plan:isPremium()?'YoPlus':'YoFree',verified:state.verified||0,orders:state.orders||[],bgc:'#dbeafe',ink:'#1d4ed8'};
}

function openSheet(who,id){
  if(who==='me'&&state.guest){ auth(); return; }
  sheet={open:true,who,id:id||null,expanded:false,tab:'tentang'};
  document.body.classList.add('sheetopen');
  renderSheet();
}
function closeSheet(){
  sheet.open=false;
  document.body.classList.remove('sheetopen');
  renderSheet();
}
function expandSheet(){ if(!sheet.open) return; sheet.expanded=true; renderSheet(); }
function collapseSheet(){ if(!sheet.open) return; sheet.expanded=false; renderSheet(); }
function sheetBack(){ closeSheet(); goBack(); }
function sheetTab(t){ sheet.tab=t; renderSheet(); }

function sheetBadge(p){
  return p.kind==='tutor'
    ? `<span class="vbadge">${icon('shield')}<span>Verified</span></span>`
    : `<span class="pill ${p.plan==='YoPlus'?'gold':'gray'}">${esc(p.plan)}</span>`;
}

