// The original renderer stays on Grrape. No third-party scripts run inside the desktop workspace.
const actor=(name,state='idle')=>{
  const el=document.createElement('samros-agent');
  el.setAttribute('agent',name);el.setAttribute('state',state);el.setAttribute('track','pointer');
  el.setAttribute('label',name);return el;
};
function activateCrew(){
  const stage=document.querySelector('.orb');
  if(!stage)return;
  document.querySelectorAll('[data-agent-id]').forEach(el=>el.replaceWith(actor(el.dataset.agentId)));  const sam=actor('sam','idle');
  sam.id='producer';
  stage.querySelector('canvas')?.replaceWith(sam);
  const row=document.querySelector('#parade');
  const preview=document.querySelector('#preview');
  function focus(id){
    sam.setAttribute('agent',id);
    sam.setAttribute('state','working');
    const info=window.SamrosAgents.agents.find(a=>a.id===id);
    document.querySelector('.caption').textContent=info.name+' / '+info.role;
    preview.textContent='Showing '+info.name+' · '+info.role;
    row.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id));
  }
  for(const item of window.SamrosAgents.agents){
    const b=document.createElement('button');
    b.dataset.id=item.id;b.setAttribute('aria-pressed',item.id==='sam');
    b.append(actor(item.id),item.name);b.onclick=()=>focus(item.id);row.append(b);
  }
  document.querySelectorAll('.moves button').forEach(b=>b.onclick=()=>sam.setAttribute('state',b.dataset.move));
  document.querySelector('#wake').onclick=()=>{focus('sam');sam.setAttribute('state','wake');};
}
if(document.querySelector('.orb')){
  const script=document.createElement('script');
  script.src=location.hostname.endsWith('github.io')?'https://grrape.com/web/samros-agents.js?v=be58de00d2':'bots/characters.js';
  script.referrerPolicy='no-referrer';
  script.onload=activateCrew;
  script.onerror=()=>{document.querySelector('#preview').textContent='Character engine unavailable. Explore all roles below.';document.querySelector('.moves').hidden=true;};
  document.head.append(script);
}
