document.documentElement.dataset.theme=localStorage.studioTheme||'dark';
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const items=arr=>arr.join('');
const number=x=>Number(x||0).toLocaleString();
const when=t=>new Date(t*1000).toLocaleString();
const button=(text,action,arg='',cls='')=>`<button type="button" class="${cls}" data-do="${action}" data-key="${esc(arg)}">${esc(text)}</button>`;
const option=(value,text,selected=false)=>`<option value="${esc(value)}" ${selected?'selected':''}>${esc(text)}</option>`;
const icon=(key,state='idle')=>`<samros-agent agent="${esc(key)}" state="${state}" track="pointer"></samros-agent>`;
const navIcons='house messages-square bell list-checks bot layers calendar-days workflow chart-column-big folder-open monitor brain store unplug activity'.split(' ');
const screens={Home:'◉',Chat:'◌',Inbox:'✉',Tasks:'✓',Agents:'✦',Channels:'▤',Calendar:'▦',Automations:'↻',Analytics:'◫',Library:'▣',Computer:'⌘',Memory:'◇',Marketplace:'⊞',Connections:'⌁',Activity:'≡'};
const groups={Home:'Workspace',Channels:'Distribution',Library:'Resources',Connections:'Settings'};
let roles,S,tab='Home',cid=0,current='sam',toast,watch,ticket=0,offset=0;
const show=t=>{$('notice').textContent=t;$('notice').hidden=false;clearTimeout(toast);toast=setTimeout(()=>$('notice').hidden=true,5000);};
const modal=html=>{$('detail').innerHTML=`<div class="stack">${html}</div>`;document.querySelector('dialog').showModal();};
const close=()=>document.querySelector('dialog').close();
const roleOptions=key=>items(Object.entries(roles).map(([k,r])=>option(k,r.name+' · '+r.title,key===k)));
const pane=(heading,body)=>`<section class="panel stack"><h3>${heading}</h3>${body}</section>`;
const tag=s=>`<span class="tag">${esc(s)}</span>`;
const link=(name,label)=>`<a class="btn" href="#${name}">${label} ↗</a>`;
const stats=values=>`<div class="numbers">${items(values.map(([k,v])=>`<div class="stat"><small>${k}</small><b>${number(v)}</b></div>`))}</div>`;
const channel=id=>S.channels.find(c=>c.id===id)?.name||'Personal';
const tally=state=>S.totals.find(r=>r.state===state)?.n||0;
const localDate=(d=new Date())=>new Date(d-d.getTimezoneOffset()*60000).toISOString();
const val=id=>$(id).value.trim();
const crew=()=>`<div class="crew">${items(Object.entries(roles).map(([k,r])=>`<button data-do="talk" data-key="${k}">${icon(k,S.jobs.some(j=>j.role===k&&j.state==='running')?'working':'idle')}${r.name}</button>`))}</div>`;
async function api(op,data={}){
 const res=await fetch('/desk',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cid,op,...data})});
 if(!res.ok)throw Error('Local service unavailable. Reopen SAMROS.');
 const d=await res.json();if(d.error)throw Error(d.error);return d;
}
function jobs(list){
 return list.length?items(list.map(j=>`<button data-do="inspect" data-key="${j.id}" class="cell">${icon(j.role,j.state==='running'?'working':'idle')}<span>${esc(j.brief.slice(0,100))}<small>${esc(roles[j.role]?.name||j.role)} · ${esc(channel(j.cid))} · ${when(j.created)}</small></span>${tag(j.decision&&j.decision!=='pending'?j.decision:j.state)}</button>`)):'<p>Nothing here yet. Send a brief to start.</p>';
}
function agenda(list){
 return list.length?items(list.map(p=>`<div class="cell"><span>${esc(p.brief)}<small>${esc(channel(p.cid))} · ${when(p.due)} ${p.repeat_days?' · every '+p.repeat_days+'d':''}</small></span>${tag(p.state)}${['scheduled','running'].includes(p.state)?button('Stop','cancel',p.id):''}</div>`)):'<p>No scheduled briefs.</p>';
}
const flows={solo:'Selected specialist',cut:'Clip a video · 5 agents',launch:'Plan a launch · 4 agents',learn:'Research · 3 agents',finish:'Polish an edit · 4 agents'};
function composer(schedule=false){
 return pane(schedule?'New automation':'Talk to your team',`<label>1. Choose a channel<select id="target">${items(S.channels.map(c=>option(c.id,c.platform+' / '+c.name,c.id===(cid||1))))}</select></label>
 <label>2. Who should work on it?<select id="flow">${items(Object.entries(flows).map(([k,v])=>option(k,v)))}</select></label>
 <label id="agentLabel">Agent<select id="role">${roleOptions(current)}</select></label>
 <textarea id="brief" aria-label="Your brief" placeholder="3. Describe the draft you want…" maxlength="10000"></textarea>
 ${schedule?`<label>4. First run · local time<input id="due" type="datetime-local" value="${localDate(new Date(Date.now()+3600000)).slice(0,16)}"></label><label>Repeat<select id="repeat">${option(0,'Once')+option(1,'Daily')+option(7,'Weekly')+option(30,'Every 30 days')}</select></label>`:''}
 <div class="between"><p>${esc(S.engine)} · Drafts only</p>${button(schedule?'Schedule':'Assign ↑','send','','primary')}</div>`);
}
function render(){
 const pending=S.jobs.filter(j=>j.state==='done'&&j.decision==='pending');
 const overview=stats([['Channels',cid?1:S.channels.length],['Queued',tally('queued')],['In progress',tally('running')],['Completed',tally('done')]]);
 const plans=S.plans.filter(p=>p.state==='scheduled').sort((a,b)=>a.due-b.due);
 switch(tab){
 case 'Home':return `<div class="panel lead"><div class="stack"><small>${esc(S.engine)} / Local studio</small><h2>Hey, I’m Sam.<br><i>What’s next?</i></h2><p>Start with a brief. I’ll organize the work and pass each draft to the next specialist.</p><div class="row">${link('Agents','Meet the team')}${link('Calendar','Schedule a brief')}</div></div>${icon('sam',tally('running')?'working':'idle')}</div>${overview}
 <div class="split">${pane('Recent work',jobs(S.jobs.slice(0,4)))}${pane('Next up',agenda(plans.slice(0,4))+link('Inbox',pending.length+' need review'))}</div>${pane('Your crew',crew())}`;
 case 'Chat':return discussion();
 case 'Inbox':return notificationList()+pane('Drafts for review',jobs(pending))+pane('Phone and bridge replies',jobs(S.jobs.filter(j=>!['web','studio'].includes(j.source))));
 case 'Tasks':return overview+pane('Recent 100 tasks',jobs(S.jobs));
 case 'Agents':return `<div class="cards">${items(Object.entries(roles).map(([k,r])=>pane(r.name,icon(k,'working')+`<small>${esc(r.title)}</small><p>${esc(r.task)}</p>${button('Message '+r.name,'talk',k)}`)))}</div>`;
 case 'Channels':return pane('Register channels',`<p>Import channel names, one per line. This creates local workspaces. Account access is managed in Connections.</p><select id="platform">${items(['YouTube','Instagram','TikTok','LinkedIn','Facebook','Podcast','Other'].map(p=>option(p,p)))}</select><textarea id="names" placeholder="Channel names"></textarea>${button('Import channels','channels')}`)+pane('Batch drafts',`<p>Review the filtered channel names below. Run one local assignment per channel at one-minute intervals. No uploads.</p><select id="batchrole">${roleOptions('sam')}</select><textarea id="batchbrief" placeholder="Common brief for the filtered channels"></textarea>${button('Review batch','batch')}`)+pane('Directory · '+S.channels.length,'<input id="find" type="search" placeholder="Filter channels"><div id="directory"></div>');
 case 'Calendar':return planner();
 case 'Automations':return `<div class="between"><p>${S.waiting} scheduled across all channels · showing up to 200 plans. Pausing stops new steps. Queued work can finish.</p>${button(S.paused?'Resume all schedules':'Pause all schedules','pause')}</div><div class="split">${composer(true)}${pane('Draft schedule',`<p>This computer must be awake. Schedules never publish automatically.</p>${agenda(S.plans.slice().sort((a,b)=>a.due-b.due))}`)}</div>`;
 case 'Analytics':{
 const series=S.metrics.slice(0,14).reverse(),max=Math.max(...series.map(r=>r.views),1);
 const total=k=>series.reduce((a,b)=>a+b[k],0);
 return pane('Video log · '+(cid?esc(channel(cid)):'All channels'),stats([['Videos',S.videos.length],['Logged views',S.videos.reduce((n,v)=>n+v.views,0)],['Channels',new Set(S.videos.map(v=>v.cid)).size]])+link('Calendar','View publications'))+stats([['Daily views',total('views')],['Engagements',total('engaged')],['Days reported',series.length],['Completed drafts',tally('done')]])+
 pane('Views · latest 14 reported days',series.length?`<div class="bars">${items(series.map(r=>`<div><small>${number(r.views)}</small><i style="height:${r.views/max*80}%"></i><small>${r.day.slice(5)}</small></div>`))}</div>`:'<p>Add daily readings to chart channel performance.</p>')+
 pane('Daily reading',`<p>Choose a channel above. Saving again replaces the reading for that day.</p><div class="row"><input id="day" type="date" value="${localDate().slice(0,10)}"><input id="views" type="number" min="0" placeholder="Views"><input id="engaged" type="number" min="0" placeholder="Engagements">${button('Save','metric')}</div>`);
 }
 case 'Memory':return pane('Approved channel preferences',`<p>Choose one channel above. Only its workflow receives this style note. Leave blank to forget.</p><textarea id="style" maxlength="1800" placeholder="Preferred terminology, pacing, tone…">${esc(S.style)}</textarea>${button('Save memory','style')}`);
 case 'Library':case 'Computer':return pane('Local files',`<p>Place media or text in this folder. Only selected files in this directory can be processed.</p><pre>${esc(S.library)}</pre>${button('Refresh','refresh')}${items(S.files.map(f=>`<div class="cell"><span>${esc(f.name)}<small>${number(f.bytes)} bytes</small></span>${button('Open tools','tools',f.name)}</div>`))}`)+pane('Computer tools',`<p>${S.ffmpeg?'FFmpeg available':'Install FFmpeg for media tools'} · Inspect streams, trim up to ten minutes, crop vertically, extract WAV or read a text brief. Source files stay intact.</p>`);
 case 'Marketplace':return pane('Skill library',`<p>Choose an agent and review a Markdown skill before adding it. Only the first 3,000 characters go into local prompts. No scripts run.</p><select id="skillRole">${roleOptions(current)}</select><div class="row">${button('Refresh online catalog','catalog')}${button('Show bundled guides','bundled')}${button('My private guides','private')}</div><div id="catalog"></div><input id="skillName" placeholder="Skill name"><textarea id="body" placeholder="Paste a reviewed SKILL.md here"></textarea>${button('Install for this agent','install')}`)+pane('Active guides',items(S.guides.map(g=>`<div class="between">${esc(g.role+' · '+g.name)}${button('Remove','remove',JSON.stringify(g))}</div>`))||'<p>Built-in role instructions are always available.</p>');
 case 'Connections':return connections();
 case 'Activity':return pane('Recent device activity',items(S.events.map(e=>`<div class="cell"><span>${esc(e.action)} · ${esc(e.item)}<small>${when(e.at)}</small></span></div>`))||'<p>No actions yet.</p>');
 }
}
function directory(){
 const matches=S.channels.filter(c=>(c.platform+' '+c.name).toLowerCase().includes(val('find').toLowerCase()));
 $('directory').innerHTML=`<div class="between"><p>${matches.length} channels</p><div class="row">${offset?button('Previous','page',-50):''}${offset+50<matches.length?button('More','page',50):''}</div></div>`+items(matches.slice(offset,offset+50).map(c=>`<div class="cell">${avatar(c)}<span>${esc(c.name)}<small>${esc(c.platform)}</small></span>${(c.platform==='Instagram'?button('Sync views','syncInstagram',c.id):'')+button('Logo','logo',c.id)+button('Open','scope',c.id)}</div>`));
}
async function draw(){
 const id=++ticket;
 clearInterval(watch);
 tab=Object.hasOwn(screens,location.hash.slice(1))?location.hash.slice(1):'Home';
 const data=await api('state');
 if(id!==ticket)return;
 S=data;
 $('title').textContent=tab;
 $('location').textContent=cid?channel(cid):'All channels';
 $('menu').innerHTML=items(Object.entries(screens).map(([k,v])=>(groups[k]?`<small>${groups[k]}</small>`:'')+`<a href="#${k}" class="${k===tab?'active':''}">${glyph(navIcons[Object.keys(screens).indexOf(k)])}${k}${k==='Inbox'&&S.alerts.length?'<em>'+S.alerts.length+'</em>':''}</a>`));
 $('channel').innerHTML=option(0,'All channels')+items(S.channels.map(c=>option(c.id,c.name+' · '+c.platform,c.id===cid)));
 document.body.classList.toggle('inchat',tab==='Chat');
 $('view').innerHTML=render();initStudio();
 if($('find')){offset=0;directory();$('find').oninput=()=>{offset=0;directory();};}
 if($('flow'))$('flow').onchange=()=>{$('agentLabel').hidden=val('flow')!=='solo';};
 if(['Chat','Tasks','Home','Inbox'].includes(tab)){
   let busy=false;
   watch=setInterval(async()=>{
     if(busy||document.hidden||document.querySelector('dialog').open)return;
     busy=true;
     try{
       const next=await api('state');
       if(id!==ticket)return;
       if(JSON.stringify(next.jobs)!==JSON.stringify(S.jobs)||JSON.stringify(next.plans)!==JSON.stringify(S.plans)){
         S=next;
         if(tab==='Chat'){
           await feed();
           const link=document.querySelector('nav a[href="#Inbox"]');
           link.querySelector('em')?.remove();
           if(S.alerts.length)link.insertAdjacentHTML('beforeend','<em>'+S.alerts.length+'</em>');
         }else $('view').innerHTML=render();
       }
     }catch{show('Workspace offline');}finally{busy=false;}
   },2500);
 }
}
async function go(page){
 close();
 if(tab===page)await draw();else location.hash=page;
}
async function action(op,key,b){
 if('openRoom makeRoom createRoom submitChat chooseBrain setBrain service markAll readAlert date month addVideo saveVideo removeVideo logo saveLogo'.split(' ').includes(op))return studioAction(op,key);
 if(op==='syncInstagram'){
   if(!confirm('Refresh recent video views for '+channel(+key)+' using its configured Instagram account?'))return;
   const r=await api(op,{cid:+key});cid=+key;show(r.result);return go('Calendar');
 }
 if(op==='refresh')return draw();
 if(op==='scope'){cid=+key;return go('Home');}
 if(op==='page'){offset=Math.max(0,offset+Number(key));return directory();}
 if(op==='talk'){current=room=key;return go('Chat');}
 if(op==='inspect'){
   const j=S.jobs.find(x=>x.id===key);
   return modal(`<div class="row">${icon(j.role,j.state==='running'?'working':'idle')}<h2>${esc(j.role)} · ${esc(j.state)}</h2></div><p>${esc(channel(j.cid))} · ${when(j.created)}</p><pre>${esc(j.brief)}</pre><pre>${esc(j.result)}</pre><div class="row">${j.state==='done'?button('Export text','export',key)+button('Follow up','reply',key)+(j.cid?button('Approve draft','approve',key)+button('Reject','reject',key):''):''}</div><p>Approval is local and does not publish anything.</p>`);
 }
 if(op==='reply'){
   const j=S.jobs.find(x=>x.id===key);current=room=j.role;cid=j.cid||1;
   close();history.replaceState(null,'','#Chat');await draw();
   $('brief').value='Previous draft:\n'+j.result.slice(0,6500)+'\n\nMy next request:\n';$('brief').focus();return;
 }
 if(op==='tools')return modal(`<h3>${esc(key)}</h3><div class="row">${button('Inspect media','probe',key)}${button('Read text','read',key)}</div><div class="row"><label>Start seconds<input id="start" type="number" value="0"></label><label>End seconds<input id="end" type="number" value="15"></label></div><div class="row">${button('Trim','cut',key)}${button('9:16 crop','vertical',key)}${button('Extract WAV','audio',key)}</div><pre id="output"></pre>`);
 if(['cut','vertical','audio','probe','read'].includes(op)){
   $('output').textContent='Working…';
   const r=await api(op,{name:key,start:val('start'),end:val('end')});
   if($('output'))$('output').textContent=r.result;
   return;
 }
 if(op==='pause'){await api('pause',{value:!S.paused});return draw();}
 if(op==='batch'){
   const list=S.channels.filter(c=>c.id!==1&&(c.platform+' '+c.name).toLowerCase().includes(val('find').toLowerCase()));
   if(!list.length||!val('batchbrief'))throw Error('Enter a brief and choose channels.');
   if(!confirm('Schedule '+list.length+' independent drafts for '+val('batchrole')+'? First channels: '+list.slice(0,5).map(c=>c.name).join(', ')))return;
   const res=await api('batch',{cid:list[0].id,channels:list.map(c=>c.id),brief:val('batchbrief'),crew:[val('batchrole')]});
   cid=0;show(res.result);return go('Automations');
 }
 if(op==='send'){
   const paths={solo:[val('role')],cut:['sam','kiro','rhea','echo','tavi'],launch:['sam','mira','lyra','sora'],learn:['sam','vela','pax'],finish:['sam','basso','luma','tavi']};
   const target=+val('target');
   if(!val('brief'))throw Error('Enter a brief first.');
   await api('plan',{cid:target,crew:paths[val('flow')],brief:val('brief'),due:$('due')?Date.parse(val('due'))/1000:0,repeat:$('repeat')?+val('repeat'):0});
   cid=target;show('Brief saved. You can leave this screen.');return go(tab);
 }
 if(op==='mcp'){
   const r=await api('mcp');
   $('servers').innerHTML=items(r.tools.map(t=>`<details><summary>${esc(t.server+' / '+t.name)}</summary><p>${esc(t.description)}</p><pre>${esc(JSON.stringify(t.schema,null,2))}</pre><textarea placeholder="JSON arguments">{}</textarea>${button('Review tool call','call',JSON.stringify([t.server,t.name]))}<pre></pre></details>`))||'<p>No trusted servers configured.</p>';return;
 }
 if(op==='call'){
   const [server,name]=JSON.parse(key);const raw=b.previousElementSibling.value;
   if(!confirm('Run '+server+' / '+name+' with these arguments? This may change external data.\n'+raw))return;
   const result=await api('call',{server,name,args:JSON.parse(raw)});
   b.nextElementSibling.textContent=result.result;return;
 }
 if(['catalog','bundled','private'].includes(op)){
   const list=await api(op,{role:val('skillRole')});if(!list.entries.length)show('No matching guides for this role.');
   $('catalog').innerHTML=items(list.entries.map((e,i)=>button(e.name,'pick',i)));
   $('catalog').entries=list.entries;return;
 }
 if(op==='pick'){
   const e=$('catalog').entries[+key];
   $('skillName').value=e.name;$('body').value=e.body;return;
 }
 if(['style','metric'].includes(op)&&!cid)throw Error('Select a channel first.');
 let args={id:key};
 if(op==='metric')args={day:val('day'),views:val('views'),engaged:val('engaged')};
 if(op==='style')args={value:val('style')};
 if(op==='channels'){
   const list=val('names').split('\n'),platform=val('platform');
   for(let i=0;i<list.length;i+=800)await api('channels',{names:list.slice(i,i+800).join('\n'),platform});
   show('Channel directory updated');return draw();
 }
 if(op==='engine')args={value:key};
 if(op==='remove')args=JSON.parse(key);
 if(op==='install')args={role:val('skillRole'),name:val('skillName'),body:val('body')};
 if(['approve','reject'].includes(op)){args.value=op==='approve'?'approved':'rejected';op='decision';}
 const r=await api(op,args);if(op==='export'&&tab==='Chat')return show(r.result);show(['channels','export'].includes(op)?r.result:'Saved');close();await draw();
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-do]');if(!b)return;
 b.disabled=true;
 try{await action(b.dataset.do,b.dataset.key,b);}catch(err){if($('output'))$('output').textContent=err.message;else show(err.message);}finally{b.disabled=false;}
});
$('channel').onchange=async e=>{cid=+e.target.value;await draw();};
$('mode').onclick=()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';localStorage.studioTheme=document.documentElement.dataset.theme;};
window.onhashchange=()=>draw().catch(e=>show(e.message));
window.addEventListener('DOMContentLoaded',()=>fetch('bots/roles.json').then(r=>r.json()).then(r=>{roles=r;return draw();}).catch(()=>{$('title').textContent='Start the desktop service to open your studio.';}));
