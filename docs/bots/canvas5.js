'use strict';
const sourceMeta={
 time:['clock-3','Schedule','At a time you choose'],YouTube:['youtube','YouTube','New public upload'],
 Instagram:['instagram','Instagram','New video or Reel'],gmail:['gmail','Gmail','New inbox message'],
 library:['folder-open','Library','New file on this computer'],draft:['sparkles','AI assistant','Generate text with an agent'],
 video:['clapperboard','Video editor','Render a 9:16 clip'],review:['send','Publishing review','Queue for human review'],
 google:['google','Google sign-in','Authorize a YouTube channel'],feed:['youtube','Public YouTube feed','Track uploads without account access']
};
const connected=()=>S.channels.filter(c=>c.access);
const srcIcon=k=>brand(sourceMeta[k]?.[0]||'activity');
const srcTitle=k=>sourceMeta[k]?.[1]||k;
const cmd=(op,key,iconName,label,sub='')=>`<button class="appChoice" data-do="${op}" data-key="${esc(key)}">${brand(iconName)}<span>${esc(label)}${sub?`<small>${esc(sub)}</small>`:''}</span>${glyph('chevron-right')}</button>`;
const choice=(op,key,detail)=>cmd(op,key,sourceMeta[key][0],sourceMeta[key][1],detail||sourceMeta[key][2]);
function pickApps(mode){
 const trigger=mode==='trigger';
 const list=trigger?['time','YouTube','Instagram','gmail','library']:['draft','YouTube','Instagram','gmail','video','review'];
 modal(`<h2>${trigger?'Choose a trigger':'Add an action'}</h2><label class="filterIcon">${glyph('search')}<input id="nodeSearch" type="search" placeholder="Find an app or event"></label><div class="pickGrid">${list.map(k=>choice(trigger?'xEvent':'xAction',k,trigger?'':({YouTube:'Get latest uploads or draft metadata',Instagram:'Get recent videos or draft a caption',gmail:'Get inbox headers or draft an email'})[k])).join('')}</div>${trigger?'':'<small>AI providers</small><div class="pickGrid">'+brainsList.map(([n,id],i)=>cmd('xBrainStep',i,id,n,'Write with this provider')).join('')+'</div>'}`);
 $('nodeSearch').oninput=()=>document.querySelectorAll('.pickGrid .appChoice').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(val('nodeSearch').toLowerCase()));
 $('nodeSearch').focus();
}
function sourcesFor(k){
 return k==='gmail'?S.accounts.filter(a=>a.service==='Gmail').map(a=>({id:1,name:a.label})):k==='library'?[{id:1,name:'Local library'}]:connected().filter(c=>c.platform===k);
}
function setupSource(k,kind,index){
 const src=sourcesFor(k),isEvent=kind==='event',currentId=isEvent?wf.trigger?.cid:wf.nodes[index]?.cid;
 const message=isEvent?sourceMeta[k][2]:({YouTube:'Read recent video titles and links',Instagram:'Read recent video captions and links',gmail:'Read sender and subject headers'})[k];
 modal(`<h2>${srcIcon(k)} ${srcTitle(k)}</h2><h3>${message}</h3>${src.length?`<label>Source<select id="srcAccount">${items(src.map(c=>option(c.id,c.name,c.id===(currentId||cid))))}</select></label><p>${isEvent?'Checks every 10 minutes while SAMROS is open. Existing items are skipped.':'The selected metadata becomes available to later steps.'} ${k==='gmail'?'Includes sender and subject, never the body.':''}</p>${button(isEvent?'Use trigger':'Save action','xUseSource',[k,kind,index].join(':'),'primary')}`:`<p>Connect a source to continue. Your workflow will stay here.</p>`}${k!=='library'?button('Connect '+srcTitle(k),'xConnect',k):''}${kind==='read'&&wf.nodes[index]?button('Remove action','vDrop',index):''}`);
}
function appActions(k){
 const [id,name]=sourceMeta[k],data={gmail:['Read recent inbox headers','Write an email draft'],YouTube:['Read latest public uploads','Write a title and description'],Instagram:['Read recent video captions','Write a Reel caption']}[k];
 modal(`<h2>${brand(id)} ${name}</h2>${cmd('xRead',k,'refresh-cw',data[0],'Use connected data in the next step')}${cmd('xWrite',k,'sparkles',data[1],'Choose an agent and model')}${cmd('vKind','review','send','Send for review','No automatic sending or publishing')}`);
}
function triggerNode(t){
 const k=t.source||'time';
 return [srcIcon(k),k==='time'?['Once','Daily'][+t.repeat]||(+t.repeat===7?'Weekly':'Every 30 days'):srcTitle(k),k==='time'?channel(t.cid)+' · '+t.when.replace('T',' '):sourceMeta[k][2]+(t.cid===1?'':' · '+channel(t.cid))];
}
function graph(){
 const t=wf.trigger;
 const node=(i,ic,title,sub)=>`<button class="node" data-do="${i<0?'vTrigger':'vEdit'}" data-key="${i}">${ic}<span><small>${i<0?'TRIGGER':'ACTION '+(i+1)}</small>${esc(title)}<small>${esc(sub)}</small></span>${glyph('chevron-right')}</button>`;
 const draft=wf.nodes.map((n,i)=>{
 let info=n.kind==='draft'?[n.app?srcIcon(n.app):modelIcon(n.model),roles[n.role].name+' · '+(options[n.model]||n.model),n.task]:n.kind==='read'?[srcIcon(n.source),srcTitle(n.source),'Read recent items · '+channel(n.cid)]:[srcIcon(n.kind),srcTitle(n.kind),n.file||sourceMeta[n.kind][2]];
 return '<div class="wire"></div>'+node(i,...info);
 }).join('');
 return `<div class="canvasTop"><div class="row"><h2>Automations</h2>${button('Workflows · '+(S.waiting+S.watches.length),'vList')}</div><div class="row">${button(S.paused?'Resume':'Pause','pause')}${button('Reset','vReset')}${t&&wf.nodes.length?button(t.source&&t.source!=='time'?'Watch for events':'Schedule','vRun','','primary'):''}</div></div>
 <div class="board"><div class="steps">${t?node(-1,...triggerNode(t))+draft+'<div class="wire"></div>'+plus('vStep'):plus('vTrigger')+'<p>Choose a trigger</p>'}</div></div>
 <div class="assist">${glyph('wand-sparkles')}<input id="wish" value="${esc(wf.query)}" placeholder="Describe the workflow you want…" autocomplete="off"><label class="inlineModel">${modelIcon(wf.designer||S.brain)}<select id="designer" aria-label="Workflow designer model">${modelOptions(wf.designer||S.brain)}</select>${glyph('chevron-down')}</label><button data-do="vBuild" aria-label="Build workflow" class="primary">${glyph('send-horizontal')}</button></div>`;
}
function workflowList(){
 modal('<h2>Workflows</h2><h3>Event triggers</h3>'+(S.watches.map(w=>`<div class="cell">${srcIcon(w.source)}<span>${srcTitle(w.source)} · ${esc(channel(w.cid))}<small>${esc(w.status)} · ${when(w.stamp)}</small></span>${button('Stop','xStop',w.id)}</div>`).join('')||'<p>No active event triggers</p>')+'<h3>Scheduled runs</h3>'+agenda(S.plans.filter(p=>['scheduled','running'].includes(p.state))));
}
function channelDirectory(){
 const list=connected(),auth=list.filter(c=>c.access==='authorized').length;
 return `<div class="between"><p>${auth} authorized · ${list.length-auth} public feeds</p>${button('＋ Connect channel','vChannels','','primary')}</div>${list.length?pane('Connected sources','<input id="find" type="search" placeholder="Find a channel"><div id="directory"></div>'):`<div class="empty"><h2>Connect a channel</h2><p>Authorize an account or track public YouTube uploads.</p><div class="linkCards">${sourceCards()}</div></div>`}`;
}
function sourceCards(){return choice('xConnect','YouTube','Sign in with Google')+choice('xConnect','Instagram','Sign in with Instagram')+choice('xFeeds','feed')}
function sourceList(){
 const list=connected().filter(c=>(c.platform+' '+c.name).toLowerCase().includes(val('find').toLowerCase()));
 $('directory').innerHTML=`<div class="between"><p>${list.length} ${list.length===1?"source":"sources"}</p><div>${offset?button('Previous','page',-50):''}${offset+50<list.length?button('More','page',50):''}</div></div>`+items(list.slice(offset,offset+50).map(c=>`<div class="cell">${srcIcon(c.platform)}<span>${esc(c.name)}<small>${esc(c.platform)} · ${c.access==='authorized'?'Authorized account':'Public feed · read only'} · ${esc(c.uid)}</small></span>${button('Refresh',c.platform==='Instagram'?'syncInstagram':'xRefresh',c.id)}${button('Open','scope',c.id)}</div>`))
}
async function canvasAction(op,k){
 switch(op){
 case 'xEvent':return k==='time'?vAction('vTimeForm'):setupSource(k,'event',0);
 case 'xAction':return ['YouTube','Instagram','gmail'].includes(k)?appActions(k):vAction('vKind',k);
 case 'xRead':return setupSource(k,'read',wf.nodes.length);
 case 'xWrite':
 stepForm(wf.nodes.length,'draft');$('task').dataset.app=k;
 $('task').value=({YouTube:'Draft a YouTube title, description and three hook options using supplied material.',Instagram:'Draft a concise Reel caption and call to action for Instagram.',gmail:'Draft a clear email subject and body. Do not send.'})[k];return;
 case 'xBrainStep':{
 const prefix=['codex','claude','perplexity','grok','local'][+k];
 const m=Object.keys(options).find(v=>v.split('/')[0]===prefix);
 if(!m)return vAction('vProvider',k);
 stepForm(wf.nodes.length,'draft');$('model').value=m;return;}
 case 'xUseSource':{
 const [source,kind,i]=k.split(':');const id=+val('srcAccount');
 if(kind==='event')wf.trigger={source,cid:id,when:localDate().slice(0,16),repeat:0};else wf.nodes[+i]={kind,source,cid:id};
 close();return draw();}
 case 'xStop':await api('unwatch',{id:k});close();return draw();
 case 'xConnect':return appConnect(({Instagram:0,YouTube:1,gmail:2})[k]);
 case 'xFeeds':return modal(`<h2>${srcIcon('YouTube')} Track YouTube</h2><p>One public URL, @handle or channel ID per line. Only verified feeds are added. This does not grant account access.</p><textarea id="feeds" placeholder="https://www.youtube.com/@YourChannel"></textarea><p id="progress"></p>${button('Verify and import','xTrack','','primary')}`);
 case 'xTrack':{
 const list=val('feeds').split('\n').map(n=>n.trim()).filter(Boolean),failed=[];let count=0;
 if(!list.length)throw Error('Enter a channel first');
 for(let i=0;i<list.length;i+=16){
 $('progress').textContent='Checking '+(i+1)+'–'+Math.min(i+16,list.length)+' of '+list.length;
 const r=await api('trackFeed',{values:list.slice(i,i+16).join('\n')});count+=r.count;failed.push(...r.failed);
 if(!$('progress'))return draw();
 }
 if(failed.length){$('feeds').value=failed.join('\n');$('progress').textContent=count+' verified · '+failed.length+' unavailable. Check the remaining links.';await draw();return}
 close();show(count+(count===1?' public feed verified':' public feeds verified'));return draw();}
 case 'xRefresh':{const r=await api('refreshFeed',{cid:+k});cid=+k;show(r.result);return go('Calendar');}
 case 'xMoreModels':return studioAction('chooseBrain');
 }
}
function initCanvas(){
 const populate=()=>{
 for(const [id,key] of [['designer',wf.designer||S.brain],['chatModel',S.brain]]){
  const s=$(id);if(!s)continue;
  if(!options[key])s.innerHTML=option(key,brainName(),true)+modelOptions(key);else s.innerHTML=modelOptions(key);
  s.onchange=async()=>{
   if(id==='designer'){wf.designer=s.value;s.parentElement.firstElementChild.outerHTML=modelIcon(s.value);return}
   const old=S.brain;s.disabled=true;
   try{await api('brain',{value:s.value});S.brain=s.value;s.parentElement.firstElementChild.outerHTML=modelIcon(s.value);$('brief').focus()}catch(e){s.value=old;show(e.message)}finally{s.disabled=false}
  }
 }
 };
 if($('chatModel')||$('designer')){
  if(Object.keys(options).length)populate();else api('brains').then(r=>{options=r.options;populate()}).catch(()=>show('Model list unavailable'));
 }
 if($('wish'))$('wish').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)document.querySelector('[data-do=vBuild]').click()};
 if(tab==='Automations'&&wf.nodes.length)requestAnimationFrame(()=>{const board=document.querySelector('.board');if(board)board.scrollTop=board.scrollHeight});
}
