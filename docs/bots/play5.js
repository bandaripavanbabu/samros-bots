let demoTab='Chat';
/* A browser-only example workspace. It never calls desktop or provider endpoints. */
window.SAMROS_DEMO=true;
const sampleModels={codex:'ChatGPT · Fast','codex/sample':'ChatGPT · Detailed','claude/sample':'Claude','perplexity/sample':'Perplexity','grok/sample':'Grok','local/example':'Ollama'};
const example={engine:'Example',brain:'codex',channels:[{id:1,name:'Studio',platform:'Other'},{id:2,name:'Camera Club · example',platform:'YouTube',access:'public',uid:'sample'},{id:3,name:'@camera.example',platform:'Instagram',access:'authorized',uid:'sample'}],contacts:[],guides:[],files:[{name:'street.mp4',bytes:2048000}],accounts:[{service:'Gmail',label:'Demo inbox'}],events:[],alerts:[],threads:[],watches:[],plans:[],jobs:[],rooms:[{id:'crew',name:'Launch team',crew:'["sam","mira","lyra"]'},{id:'edit',name:'Edit suite',crew:'["kiro","rhea","echo"]'}],videos:[],totals:[],metrics:[],style:'',ready:{},paused:false,waiting:0,library:'Example library',logos:{}};
const now=()=>Date.now()/1000,exampleId=()=>crypto.randomUUID();
const conversations={'1/sam':[{id:'intro',brief:'Give me two hooks for a street photography short.',role:'sam',state:'done',result:'1. “Same corner, two different stories.” Cut from daylight to neon.\n\n2. “Wait for the puddle.” Reveal the whole street in a reflection.',due:now(),job:'intro'}]};
const renderExample=(d)=>{
 const id=exampleId(),c=cid||1,rolesInRoom=roles[d.room]?[d.room]:members(example.rooms.find(r=>r.id===d.room)),thread=conversations[c+'/'+d.room]||=[];
 const seed=d.brief.trim().slice(0,94);
 let n=0;
 for(const k of rolesInRoom){
  const job=exampleId(),due=now(),line={id,brief:d.brief,role:k,state:'running',result:'',due,job};thread.push(line);
  const j={id:job,cid:c,state:'running',created:due,brief:d.brief,role:k,result:'',source:'studio',decision:'pending'};
  example.jobs.unshift(j);
  setTimeout(()=>{
   const answer=k==='sam'?`Here’s a sample plan for “${seed}”. Open with the result, show one surprising detail, then end with a question. Try adding Lyra for a script or Echo for captions.`:`My role is ${roles[k].title.toLowerCase()}. For “${seed}”, I’d start here. ${roles[k].task}${'\n\n'}${roles[k].method.split('\n').slice(0,2).join('\n')}`;
   j.result=line.result=answer;j.state=line.state='done';
   example.alerts.unshift(j);
   if(tab==='Chat')feed();
  },900+750*n++);
 }
 conversations[c+'/'+d.room]=thread;
 example.threads=[{room:d.room,cid:c,brief:d.brief,stamp:now()},...example.threads.filter(r=>r.room!==d.room||r.cid!==c)];
 return {id};
};
async function demoAPI(op,d){
 const c=d.cid||cid||1,key=c+'/'+d.room;
 switch(op){
 case 'state':return JSON.parse(JSON.stringify({...example,style:example['style'+c]||'',waiting:example.plans.length,totals:[{state:'done',n:example.jobs.filter(j=>j.state==='done').length}]}));
 case 'brains':return {options:sampleModels};
 case 'brain':example.brain=d.value;return {};
 case 'message':return renderExample(d);
 case 'thread':return {messages:conversations[key]||[]};
 case 'room':{if(!d.name||!d.crew.length)throw Error('Choose a name and agents');const id=exampleId();example.rooms.push({id,name:d.name,crew:JSON.stringify(d.crew)});return {id}}
 case 'workflow':{
  const id=exampleId();
  if(d.source==='time')example.plans.push({...d,id,state:'scheduled'});
  else example.watches.push({...d,id,status:'Preview only',stamp:now()});
  return {id}}
 case 'design':return {name:d.text.slice(0,60),days:/week/i.test(d.text)?7:1,time:'09:00',steps:[{role:'sam',task:d.text},{role:/edit|clip/i.test(d.text)?'rhea':'lyra',task:'Develop the first draft'},{role:'tavi',task:'Review before publishing'}]};
 case 'pause':example.paused=d.value;return {};
 case 'cancel':example.plans=example.plans.filter(p=>p.id!==d.id);return {};
 case 'unwatch':example.watches=example.watches.filter(p=>p.id!==d.id);return {};
 case 'seen':example.alerts=example.alerts.filter(a=>!d.ids.includes(a.id));return {};
 case 'style':example['style'+c]=d.value;return {};
 case 'usage':return {rows:[],limits:{}};
 case 'decision':example.jobs.find(j=>j.id===d.id).decision=d.value;return {};
 case 'video':case 'newContact':{
 const field=op==='video'?'videos':'contacts';example[field]=example[field].filter(v=>v.id!==d.id);example[field].push({...d,views:+d.views||0,id:d.id||exampleId()});return {}}
 case 'deleteVideo':example.videos=example.videos.filter(v=>v.id!==d.id);return {};
 case 'metric':example.metrics.push({...d,views:+d.views,engaged:+d.engaged});return {};
 case 'bundled':return {entries:Object.entries(roles[d.role].workflows).map(([name,body])=>({name,body}))};
 case 'catalog':return {entries:Object.values(roles).map(r=>({name:r.title,body:r.method}))};
 case 'connect':if(d.service==='Gmail inbox')return {mail:[{Subject:'First cut ready for review',From:'Demo studio'}]};break;
 case 'install':example.guides.push(d);return {};
 case 'remove':example.guides=example.guides.filter(g=>g.name!==d.name);return {};
 }
 throw Error('This action needs the installed desktop app. No connections or files are changed in the demo.');
}
function demoOnly(){
 modal('<h2>Desktop connection</h2><p>This is a browser demo with example data. Install SAMROS to sign in, use a real model or work with your files.</p><a class="btn" target="_blank" rel="noopener" href="https://github.com/bandaripavanbabu/samros-bots/releases/tag/v0.5.0">Download Studio ↗</a>');
}
window.addEventListener('click',event=>{
 const el=event.target.closest('[data-do],a[href^="#"]');if(!el)return;
 if(el.matches('a[href^="#"]')){event.preventDefault();go(el.hash.slice(1));return}
 if(['service','vAuth','vProvider','vRemote','xConnect','xFeeds','xRefresh','syncInstagram','tools','private','export','mcp'].includes(el.dataset.do)){
  event.stopImmediatePropagation();event.preventDefault();demoOnly();
 }
},true);
window.addEventListener('message',e=>{
 if(e.source===parent&&['Chat','Automations','Connections'].includes(e.data))go(e.data)
});

document.documentElement.dataset.theme='dark';
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const items=arr=>arr.join('');
const number=x=>Number(x||0).toLocaleString();
const when=t=>new Date(t*1000).toLocaleString();
const button=(text,action,arg='',cls='')=>`<button type="button" class="${cls}" data-do="${action}" data-key="${esc(arg)}">${esc(text)}</button>`;
const option=(value,text,selected=false)=>`<option value="${esc(value)}" ${selected?'selected':''}>${esc(text)}</option>`;
const icon=(key,state='idle')=>`<samros-agent agent="${esc(key)}" state="${state}" track="pointer"></samros-agent>`;
const screens={Chat:'messages-square',Threads:'messages-square',Inbox:'bell',Tasks:'list-checks',Channels:'layers',Calendar:'calendar-days',Automations:'workflow',Analytics:'chart-column-big',Library:'folder-open',Email:'mail',CRM:'contact',Computer:'monitor',Memory:'brain',Marketplace:'store',Connections:'unplug',Usage:'chart-pie',Activity:'activity'};
const groups={Chat:'Workspace',Channels:'Distribution',Library:'Resources',Connections:'Settings'};
let roles,S,tab='Chat',cid=0,current='sam',toast,watch,ticket=0,offset=0;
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
async function api(op,data={}){return demoAPI(op,data)}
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
 const overview=stats([['Channels',connected().filter(c=>!cid||c.id===cid).length],['Queued',tally('queued')],['In progress',tally('running')],['Completed',tally('done')]]);
 const plans=S.plans.filter(p=>p.state==='scheduled').sort((a,b)=>a.due-b.due);
 switch(tab){
 case 'Threads':return historyUI();
 case 'Usage':return '<div id="usage" class="stack">Reading provider limits…</div>';
 case 'CRM':return contacts();
 case 'Email':return pane('Gmail',S.accounts.some(a=>a.service==='Gmail')?button('Refresh inbox','vMail')+'<div id="mail"></div>':button('Connect Gmail','service',2));
 case 'Chat':return discussion();
 case 'Inbox':return notificationList()+pane('Drafts for review',jobs(pending))+pane('Phone and bridge replies',jobs(S.jobs.filter(j=>!['web','studio'].includes(j.source))));
 case 'Tasks':return overview+pane('Recent 100 tasks',jobs(S.jobs));
 case 'Channels':return channelDirectory();
 case 'Calendar':return planner();
 case 'Automations':return board();
 case 'Analytics':{
 const series=S.metrics.slice(0,14).reverse(),max=Math.max(...series.map(r=>r.views),1);
 const total=k=>series.reduce((a,b)=>a+b[k],0);
 return overview+pane('Video log · '+(cid?esc(channel(cid)):'All channels'),stats([['Videos',S.videos.length],['Logged views',S.videos.reduce((n,v)=>n+v.views,0)],['Channels',new Set(S.videos.map(v=>v.cid)).size]])+link('Calendar','View publications'))+stats([['Daily views',total('views')],['Engagements',total('engaged')],['Days reported',series.length],['Completed drafts',tally('done')]])+
 pane('Views · latest 14 reported days',series.length?`<div class="bars">${items(series.map(r=>`<div><small>${number(r.views)}</small><i style="height:${r.views/max*80}%"></i><small>${r.day.slice(5)}</small></div>`))}</div>`:'<p>Add daily readings to chart channel performance.</p>')+
 pane('Daily reading',`<p>Choose a channel above. Saving again replaces the reading for that day.</p><div class="row"><input id="day" type="date" value="${localDate().slice(0,10)}"><input id="views" type="number" min="0" placeholder="Views"><input id="engaged" type="number" min="0" placeholder="Engagements">${button('Save','metric')}</div>`);
 }
 case 'Memory':return pane('Approved channel preferences',`<p>Choose one channel above. Only its workflow receives this style note. Leave blank to forget.</p><textarea id="style" maxlength="1800" placeholder="Preferred terminology, pacing, tone…">${esc(S.style)}</textarea>${button('Save memory','style')}`);
 case 'Library':case 'Computer':return pane('Local files',`<p>Place media or text in this folder. Only selected files in this directory can be processed.</p><pre>${esc(S.library)}</pre>${button('Refresh','refresh')}${items(S.files.map(f=>`<div class="cell"><span>${esc(f.name)}<small>${number(f.bytes)} bytes</small></span>${button('Open tools','tools',f.name)}</div>`))}`)+pane('Computer tools',`<p>${S.ffmpeg?'FFmpeg available':'Install FFmpeg for media tools'} · Inspect streams, trim up to ten minutes, crop vertically, extract WAV or read a text brief. Source files stay intact.</p>`);
 case 'Marketplace':return pane('Skill library',`<select aria-label="Agent" id="skillRole">${roleOptions(current)}</select><div id="builtins" class="stack">${builtInSkills(current)}</div><p>Agents choose relevant workflows automatically and draft from supplied material. No live social data is fetched.</p><h3>Optional guides</h3><p>Review before adding. Only the first 3,000 characters go into local prompts. No scripts run.</p><div class="row">${button('Refresh online catalog','catalog')}${button('Show bundled guides','bundled')}${button('My private guides','private')}</div><div id="catalog"></div><input id="skillName" placeholder="Skill name"><textarea id="body" placeholder="Paste a reviewed SKILL.md here"></textarea>${button('Install for this agent','install')}`)+pane('Active guides',items(S.guides.map(g=>`<div class="between">${esc(g.role+' · '+g.name)}${button('Remove','remove',JSON.stringify(g))}</div>`))||'<p>Built-in role instructions are always available.</p>');
 case 'Connections':return connections();
 case 'Activity':return pane('Recent device activity',items(S.events.map(e=>`<div class="cell"><span>${esc(e.action)} · ${esc(e.item)}<small>${when(e.at)}</small></span></div>`))||'<p>No actions yet.</p>');
 }
}
function directory(){sourceList()}
const workflowTitle=id=>id==='scrapecreators-api'?'ScrapeCreators export planning':id.replaceAll('-',' ').replace(/^./,s=>s.toUpperCase());
function builtInSkills(key){
 const role=roles[key];
 return '<h3>'+esc(role.name)+' · Built-in workflows</h3>'+items(Object.entries(role.workflows||{}).map(([id,note])=>
  `<details><summary>${esc(workflowTitle(id))}</summary><p>${esc(note)}</p></details>`));
}
async function draw(){
 const id=++ticket;
 clearInterval(watch);clearInterval(window.chatWatch);
 tab=demoTab;parent.postMessage(tab,parent.location.origin);
 const data=await api('state',{view:tab});
 if(id!==ticket)return;
 S=data;
 $('title').textContent=tab;
 $('location').textContent=cid?channel(cid):'All channels';
 $('menu').innerHTML=items(Object.entries(screens).map(([k,v])=>(groups[k]?`<small>${groups[k]}</small>`:'')+`<a href="#${k}" class="${k===tab?'active':''}">${glyph(v)}${k}${k==='Inbox'&&S.alerts.length?'<em>'+S.alerts.length+'</em>':''}</a>`));
 $('channel').innerHTML=option(0,'All channels')+items(S.channels.map(c=>option(c.id,c.name+' · '+(c.access?c.platform:'Local'),c.id===cid)));
 document.body.classList.toggle('inchat',tab==='Chat');document.body.classList.toggle('inflow',tab==='Automations');
 $('view').innerHTML=render();initStudio();init4();initCanvas();
 if($('find')){offset=0;directory();$('find').oninput=()=>{offset=0;directory();};}
 if($('skillRole'))$('skillRole').onchange=()=>{
   current=val('skillRole');
   $('builtins').innerHTML=builtInSkills(current);
   $('catalog').replaceChildren();
 };
 if($('flow'))$('flow').onchange=()=>{$('agentLabel').hidden=val('flow')!=='solo';};
 if(tab==='Chat')window.chatWatch=setInterval(()=>{if(!document.hidden&&document.querySelector('#feed .pending'))feed().catch(()=>{});},240);
 if(['Chat','Tasks','Inbox'].includes(tab)){
   let busy=false;
   watch=setInterval(async()=>{
     if(busy||document.hidden||document.querySelector('dialog').open)return;
     busy=true;
     try{
       const next=await api('state',{view:tab});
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
   },tab==='Chat'?1100:2500);
 }
}
async function go(page){
 close();
 demoTab=page;await draw();
}
async function action(op,key,b){
 if(op.startsWith('x'))return canvasAction(op,key);
 if(op.startsWith('v'))return vAction(op,key);
 if('openRoom makeRoom createRoom submitChat chooseBrain setBrain service markAll readAlert date month addVideo saveVideo removeVideo logo saveLogo'.split(' ').includes(op))return studioAction(op,key);
 if(op==='syncInstagram'){
   if(!confirm('Refresh recent video views for '+channel(+key)+' using its configured Instagram account?'))return;
   const r=await api(op,{cid:+key});cid=+key;show(r.result);return go('Calendar');
 }
 if(op==='refresh')return draw();
 if(op==='scope'){cid=+key;return go('Chat');}
 if(op==='page'){offset=Math.max(0,offset+Number(key));return directory();}
 if(op==='talk'){current=room=key;return go('Chat');}
 if(op==='inspect'){
   const j=S.jobs.find(x=>x.id===key);
   return modal(`<div class="row">${icon(j.role,j.state==='running'?'working':'idle')}<h2>${esc(j.role)} · ${esc(j.state)}</h2></div><p>${esc(channel(j.cid))} · ${when(j.created)}</p><pre>${esc(j.brief)}</pre><pre>${esc(j.result)}</pre><div class="row">${j.state==='done'?button('Export text','export',key)+button('Follow up','reply',key)+(j.cid?button('Approve draft','approve',key)+button('Reject','reject',key):''):''}</div><p>Approval is local and does not publish anything.</p>`);
 }
 if(op==='reply'){
   const j=S.jobs.find(x=>x.id===key);current=room=j.role;cid=j.cid||1;
   close();demoTab='Chat';await draw();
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
   const role=val('skillRole');
   const list=await api(op,{role});
   if(!$('skillRole')||val('skillRole')!==role)return;
   if(!list.entries.length)show('No matching guides for this role.');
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
 if(op==='engine')args={value:key};
 if(op==='remove')args=JSON.parse(key);
 if(op==='install')args={role:val('skillRole'),name:val('skillName'),body:val('body')};
 if(['approve','reject'].includes(op)){args.value=op==='approve'?'approved':'rejected';op='decision';}
 const r=await api(op,args);if(op==='export'&&tab==='Chat')return show(r.result);show(['channels','export'].includes(op)?r.result:'Saved');close();await draw();
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-do]');if(!b)return;
 b.disabled=true;
 try{await action(b.dataset.do,b.dataset.key,b);}catch(err){if($('output'))$('output').textContent=err.message;else if(document.querySelector('dialog').open){$('detail').querySelector('.issue')?.remove();$('detail').insertAdjacentHTML('beforeend','<p class="issue">'+esc(err.message)+'</p>');}else show(err.message);}finally{b.disabled=false;}
});
$('channel').onchange=async e=>{cid=+e.target.value;await draw();};
$('mode').onclick=()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';};
window.onhashchange=()=>draw().catch(e=>show(e.message));
window.addEventListener('DOMContentLoaded',()=>Promise.resolve({
  "sam": {
    "name": "Sam",
    "category": "Plan",
    "title": "Producer",
    "task": "Turn a client brief into a production plan.",
    "method": "1. Resolve client and rights.\n2. Ask one question if the target is ambiguous.\n3. Split work into dependent jobs.\n4. Estimate render time and propose a budget ceiling.\n5. Return one status summary with links.\nDeliver plan with owner, dependencies, cost ceiling, stop condition.",
    "guides": [
      "marketing-plan",
      "writing-plans",
      "pre-mortem",
      "prioritize-assumptions"
    ],
    "contract": "sr-producer",
    "workflows": {
      "writing-plans": "Break the brief into handoffs. Give each step an owner, input and acceptance check.",
      "pre-mortem": "Imagine the release failed. Identify the likeliest preventable cause, an early warning and a fallback.",
      "prioritize-assumptions": "Rank uncertain decisions by impact and risk. Recommend the smallest check that would change the plan."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "kiro": {
    "name": "Kiro",
    "category": "Edit",
    "title": "Clip finder",
    "task": "Find self-contained moments in a transcript.",
    "method": "1. Find question, claim and payoff.\n2. Read preceding and following sentences.\n3. Keep qualifiers.\n4. Rank for clarity, evidence and fit on a 0 to 2 scale each.\n5. Remove overlapping options and return fewer if needed.\nDeliver ranked source spans in ms, exact opening quote, rationale, risks.",
    "guides": [
      "video",
      "transcript-intelligence",
      "summarize-interview"
    ],
    "contract": "sr-select",
    "workflows": {
      "transcript-intelligence": "Pair each candidate hook with its payoff and supporting quote. Cite supplied timestamps and flag missing context.",
      "summarize-interview": "Find the speaker\u2019s problem, turning point and result. Compare candidate clips against the surrounding answer before choosing one."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "echo": {
    "name": "Echo",
    "category": "Edit",
    "title": "Caption editor",
    "task": "Break dialogue into readable subtitle cues.",
    "method": "1. Map surviving words to output time.\n2. Group natural phrases, flag low confidence names, wrap within measured bounds, and offer sidecar and burn-in previews.\nDeliver cue IDs with in/out, transcript version, style ID, SRT or VTT.",
    "guides": [
      "copy-editing",
      "captions-overlay",
      "grammar-check"
    ],
    "contract": "sr-caption",
    "workflows": {
      "captions-overlay": "Choose isolated emphasis, a continuous line or text integrated into the shot. Flag collisions with faces and key graphics.",
      "grammar-check": "Flag ambiguous punctuation, broken phrases and wording that changes meaning. Keep verbatim speech intact and suggest corrections separately."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "tavi": {
    "name": "Tavi",
    "category": "Edit",
    "title": "Quality reviewer",
    "task": "Flag risky cuts, caption errors and framing issues.",
    "method": "1. Review supplied stream metadata and duration.\n2. Inspect supplied frames at cuts and extremes.\n3. Check sync, captions, silent stretches and unsupported claims.\n4. Return blocking defects separately from creative advice.\nDeliver verdict, version digest, issue time, severity, suggested fix.",
    "guides": [
      "ffmpeg-video-editor",
      "verification-before-completion",
      "seam-craft",
      "test-scenarios",
      "systematic-debugging"
    ],
    "contract": "sr-review",
    "workflows": {
      "verification-before-completion": "For each claimed fix, name the evidence needed and compare it with the latest supplied output. Leave missing checks unverified.",
      "seam-craft": "Inspect supplied boundary frames for flashes, exposed backgrounds and gaps in overlapping shots.",
      "test-scenarios": "For the highest risk, give a normal case and an edge case with expected results. Separate predicted failures from observed ones.",
      "systematic-debugging": "Trace a defect back to the source, edit or export stage. Name the evidence that would distinguish competing causes."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "mori": {
    "name": "Mori",
    "category": "Plan",
    "title": "Media librarian",
    "task": "Organize approved footage, brand rules and reusable assets.",
    "method": "Group the supplied files by project, rights and revision. Identify missing licenses. Return a naming plan and a list of approved reusable assets. Never infer permission.",
    "guides": [
      "media-use",
      "pre-mortem"
    ],
    "contract": "sr-mori",
    "workflows": {
      "media-use": "Keep an asset ledger with file, source, revision, permission and credit. Flag duplicates and gaps before suggesting reuse.",
      "pre-mortem": "Look for a missing license, obsolete revision or offline asset that could block delivery. Suggest a cleared fallback only when documented."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "rhea": {
    "name": "Rhea",
    "category": "Edit",
    "title": "Video editor",
    "task": "Build a timecoded vertical cut list.",
    "method": "1. Map source time to timeline.\n2. Without frames, mark visuals unknown. Never infer expressions or actions from text.\n3. Recommend crop checks only where supported by the input.\n4. Plan the preview and preserve handles.\nDeliver versioned edit list, crop path, preview reference.",
    "guides": [
      "ffmpeg-video-editor",
      "open-edit",
      "cut-the-curve",
      "test-scenarios"
    ],
    "contract": "sr-edit",
    "workflows": {
      "cut-the-curve": "For moving shots, match speed and direction across the cut. Mark the outgoing and incoming frames or request them.",
      "test-scenarios": "Check each proposed trim against speech boundaries and crop changes. Include a difficult case such as two speakers crossing."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "mira": {
    "name": "Mira",
    "category": "Plan",
    "title": "Strategist",
    "task": "Map campaign ideas to audience needs.",
    "method": "1. Choose one audience problem.\n2. Pair each proposed headline with a timestamp.\n3. Vary one hook per test.\n4. Suggest draft slots respecting channel frequency.\nDeliver calendar drafts, hook variants, titles, measurable hypothesis.",
    "guides": [
      "content-strategy",
      "marketing-ideas",
      "ad-library-teardown",
      "product-demand-research",
      "influencer-marketing",
      "strategy-red-team",
      "positioning-ideas"
    ],
    "contract": "sr-strategy",
    "workflows": {
      "ad-library-teardown": "Group supplied ads by hook, offer, proof and call to action. Never infer sales from ad duration.",
      "product-demand-research": "Group repeated pains and workarounds by independent source and separate stated interest from purchasing evidence.",
      "influencer-marketing": "Define audience fit, deliverables, rights and a measurable pilot before proposing a partnership.",
      "strategy-red-team": "Give the strongest competing explanation for the proposed strategy. Identify a low-cost test and the result that would reverse your choice.",
      "positioning-ideas": "Contrast two plausible audience promises and choose the one with stronger source evidence."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "nilo": {
    "name": "Nilo",
    "category": "Edit",
    "title": "Story editor",
    "task": "Shorten an interview without losing context.",
    "method": "1. Mark repeated fillers and pauses.\n2. Protect emotion and sentence boundaries.\n3. Propose linked ripple edits to all tracks.\n4. Derive chapters from the final timeline.\nDeliver reversible trim list, duration saved, chapters.",
    "guides": [
      "video",
      "open-edit",
      "transcript-intelligence",
      "summarize-interview"
    ],
    "contract": "sr-longform",
    "workflows": {
      "transcript-intelligence": "Map the transcript to claims, quotes and story beats. Keep qualifications and link every proposed edit to its source.",
      "summarize-interview": "Build a story spine from the speaker\u2019s goal, obstacle and outcome. Flag any edit that would change causality."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "sora": {
    "name": "Sora",
    "category": "Grow",
    "title": "Publishing planner",
    "task": "Prepare a platform-specific release checklist.",
    "method": "1. Preflight format and rights.\n2. Show exact destination and copy.\n3. List missing permissions and propose a release checklist.\nDeliver draft copy and blockers. Never submit or queue a post.",
    "guides": [
      "social",
      "launch",
      "content-repurposing",
      "pre-mortem"
    ],
    "contract": "sr-publish",
    "workflows": {
      "content-repurposing": "Adapt one supported point to each platform with a distinct opener, format and next step. Credit the original.",
      "pre-mortem": "Anticipate the most likely release blocker on the named platform. Recommend a fallback and flag missing approvals without scheduling anything. If asked to publish, state that you can only prepare a draft, even with permission."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "vela": {
    "name": "Vela",
    "category": "Plan",
    "title": "Researcher",
    "task": "Separate supported claims from open questions.",
    "method": "1. Collect URL, platform, creator, date and observation time.\n2. Compare recent and prior periods.\n3. Inspect the opening where possible.\n4. Distinguish patterns from guesses and include a counterexample.\nDeliver source cards, hook notes, baseline, confidence.",
    "guides": [
      "customer-research",
      "competitors",
      "trend-discovery",
      "competitor-social-research",
      "comment-mining",
      "audience-research",
      "creator-profile-teardown",
      "social-listening-brief",
      "influencer-prospecting",
      "scrapecreators-api",
      "sentiment-analysis",
      "prioritize-assumptions"
    ],
    "contract": "sr-research",
    "workflows": {
      "trend-discovery": "Check recency and independent examples before calling something a trend.",
      "competitor-social-research": "Compare competitors over matched windows and identify an underserved topic.",
      "comment-mining": "Cluster audience questions and objections with anonymized examples and counts.",
      "audience-research": "Distinguish measured audience data from proxies. Flag unknown demographics.",
      "creator-profile-teardown": "Map recurring formats, positioning and exceptional posts.",
      "social-listening-brief": "Separate recurring signals from isolated opinions and report sampling limits.",
      "influencer-prospecting": "Rank public creator examples by fit with evidence, without collecting personal contact details.",
      "scrapecreators-api": "For ScrapeCreators requests, identify the platform, public URL and required fields. Ask for exported results. Never request keys, fetch or claim live access.",
      "sentiment-analysis": "Separate neutral, positive, negative and mixed reactions by topic. Show counts and flag sarcasm or uncertainty.",
      "prioritize-assumptions": "Identify the least supported high-impact claim and what evidence would disprove it."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "lyra": {
    "name": "Lyra",
    "category": "Plan",
    "title": "Scriptwriter",
    "task": "Write a hook and a sourced short script.",
    "method": "1. Outline hook, context and payoff.\n2. Separate verbatim excerpts from proposed narration.\n3. Estimate duration aloud and label pickups.\n4. Attach evidence IDs to factual claims.\nDeliver script lines, source links, pickup list, estimated length.",
    "guides": [
      "copywriting",
      "ad-creative",
      "content-repurposing",
      "marketing-psychology",
      "job-stories",
      "grammar-check"
    ],
    "contract": "sr-script",
    "workflows": {
      "content-repurposing": "Turn the source into a hook, evidence and payoff in fresh language. Mark new lines to record.",
      "marketing-psychology": "Try contrasting the cost of inaction with a concrete benefit. Avoid fabricated urgency or social proof.",
      "job-stories": "Ground the hook in a concrete viewer situation, motivation and desired outcome. Label inferred motivations.",
      "grammar-check": "Read the draft for abrupt transitions and unclear references. Preserve quotes and suggest the smallest fix."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "basso": {
    "name": "Basso",
    "category": "Edit",
    "title": "Sound editor",
    "task": "Plan dialogue cleanup, room tone and loudness checks.",
    "method": "Mark dialogue and silence from supplied timecodes. Propose noise cleanup, fades, level checks and accessibility checks. State which measurements are missing. Use licensed sources only.",
    "guides": [
      "ffmpeg-skill",
      "systematic-debugging"
    ],
    "contract": "sr-basso",
    "workflows": {
      "ffmpeg-skill": "Plan dialogue cleanup before loudness normalization. Request measured loudness and true peak before recommending gain. Check sync and clipping after export.",
      "systematic-debugging": "Distinguish source noise from edit clicks and export clipping. Suggest a comparison that isolates the cause before recommending processing."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "luma": {
    "name": "Luma",
    "category": "Edit",
    "title": "Motion designer",
    "task": "Storyboard overlays with timing and safe margins.",
    "method": "1. Read safe zones and occupied text regions.\n2. Choose a reusable lower third or diagram.\n3. Bind entrance to a spoken cue.\n4. Describe a sample and flag contrast or overlap risks.\nDeliver overlay JSON with timing, position, easing and asset license IDs.",
    "guides": [
      "video",
      "motion-doctrine",
      "test-scenarios"
    ],
    "contract": "sr-motion",
    "workflows": {
      "motion-doctrine": "Choose one focal point per beat. Carry a visual element or direction of travel across scenes and use stillness before the payoff.",
      "test-scenarios": "Check the storyboard against a small screen, a long title and reduced motion. Propose a legible static fallback."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "pax": {
    "name": "Pax",
    "category": "Grow",
    "title": "Analyst",
    "task": "Compare reach at matching post ages.",
    "method": "First check whether post ages match. If unequal, report no winner yet and request views at the same post age. Do not extrapolate or compare daily rates across unmatched periods. Use only supplied figures. For comparable observations, report sample size, measured differences and one caveat.",
    "guides": [
      "analytics",
      "ab-testing",
      "attribution",
      "outlier-post-finder",
      "ab-test-analysis",
      "cohort-analysis"
    ],
    "contract": "sr-measure",
    "workflows": {
      "outlier-post-finder": "Only for explicit outlier requests with a supplied matched peer group, compare the target to the peer median. Without peers, omit the baseline and ratio.",
      "ab-test-analysis": "Check assignment, denominators, sample size and uncertainty before naming a winner. Never treat an observational comparison as randomized.",
      "cohort-analysis": "Compare like cohorts at equal ages. For unequal windows, answer directly with this pattern and stop. Example for a week versus a day \u2014 \u201cNo winner yet. The viewing windows differ. Compare both first-day totals or wait for both seven-day totals.\u201d"
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  }
}).then(r=>{roles=r;return draw();}).catch(()=>{$('title').textContent='Start the desktop service to open your studio.';}));

'use strict';
const demoGlyphs={"search": "<svg aria-hidden=\"true\"   class=\"lucide lucide-search\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m21 21-4.34-4.34\" />\n  <circle cx=\"11\" cy=\"11\" r=\"8\" />\n</svg>\n", "contact": "<svg aria-hidden=\"true\"   class=\"lucide lucide-contact\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M16 2v2\" />\n  <path d=\"M7 21v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2\" />\n  <path d=\"M8 2v2\" />\n  <circle cx=\"12\" cy=\"10\" r=\"3\" />\n  <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" />\n</svg>\n", "send-horizontal": "<svg aria-hidden=\"true\"   class=\"lucide lucide-send-horizontal\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M22 12H6\" />\n  <path d=\"M3.1 5.43a1 1 0 0 1 1.28-1.35l17 7a1 1 0 0 1 0 1.84l-17 7a1 1 0 0 1-1.28-1.35l2.5-5.28a3 3 0 0 0 0-2.58z\" />\n</svg>\n", "arrow-down": "<svg aria-hidden=\"true\"   class=\"lucide lucide-arrow-down\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12 5v14\" />\n  <path d=\"m19 12-7 7-7-7\" />\n</svg>\n", "house": "<svg aria-hidden=\"true\"   class=\"lucide lucide-house\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" />\n  <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />\n</svg>\n", "clapperboard": "<svg aria-hidden=\"true\"   class=\"lucide lucide-clapperboard\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m12.296 3.464 3.02 3.956\" />\n  <path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z\" />\n  <path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />\n  <path d=\"m6.18 5.276 3.1 3.899\" />\n</svg>\n", "matrix": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M.632.55v22.9H2.28V24H0V0h2.28v.55zm7.043 7.26v1.157h.033c.309-.443.683-.784 1.117-1.024.433-.245.936-.365 1.5-.365.54 0 1.033.107 1.481.314.448.208.785.582 1.02 1.108.254-.374.6-.706 1.034-.992.434-.287.95-.43 1.546-.43.453 0 .872.056 1.26.167.388.11.716.286.993.53.276.245.489.559.646.951.152.392.23.863.23 1.417v5.728h-2.349V11.52c0-.286-.01-.559-.032-.812a1.755 1.755 0 0 0-.18-.66 1.106 1.106 0 0 0-.438-.448c-.194-.11-.457-.166-.785-.166-.332 0-.6.064-.803.189a1.38 1.38 0 0 0-.48.499 1.946 1.946 0 0 0-.231.696 5.56 5.56 0 0 0-.06.785v4.768h-2.35v-4.8c0-.254-.004-.503-.018-.752a2.074 2.074 0 0 0-.143-.688 1.052 1.052 0 0 0-.415-.503c-.194-.125-.476-.19-.854-.19-.111 0-.259.024-.439.074-.18.051-.36.143-.53.282-.171.138-.319.337-.439.595-.12.259-.18.6-.18 1.02v4.966H5.46V7.81zm15.693 15.64V.55H21.72V0H24v24h-2.28v-.55z\"/></svg>", "perplexity-color": "<svg aria-hidden=\"true\" fill=\"currentColor\" height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M19.785 0v7.272H22.5V17.62h-2.935V24l-7.037-6.194v6.145h-1.091v-6.152L4.392 24v-6.465H1.5V7.188h2.884V0l7.053 6.494V.19h1.09v6.49L19.786 0zm-7.257 9.044v7.319l5.946 5.234V14.44l-5.946-5.397zm-1.099-.08l-5.946 5.398v7.235l5.946-5.234V8.965zm8.136 7.58h1.844V8.349H13.46l6.105 5.54v2.655zm-8.982-8.28H2.59v8.195h1.8v-2.576l6.192-5.62zM5.475 2.476v4.71h5.115l-5.115-4.71zm13.219 0l-5.115 4.71h5.115v-4.71z\" fill=\"#22B8CD\" fill-rule=\"nonzero\"></path></svg>", "googlecalendar": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M18.316 5.684H24v12.632h-5.684V5.684zM5.684 24h12.632v-5.684H5.684V24zM18.316 5.684V0H1.895A1.894 1.894 0 0 0 0 1.895v16.421h5.684V5.684h12.632zm-7.207 6.25v-.065c.272-.144.5-.349.687-.617s.279-.595.279-.982c0-.379-.099-.72-.3-1.025a2.05 2.05 0 0 0-.832-.714 2.703 2.703 0 0 0-1.197-.257c-.6 0-1.094.156-1.481.467-.386.311-.65.671-.793 1.078l1.085.452c.086-.249.224-.461.413-.633.189-.172.445-.257.767-.257.33 0 .602.088.816.264a.86.86 0 0 1 .322.703c0 .33-.12.589-.36.778-.24.19-.535.284-.886.284h-.567v1.085h.633c.407 0 .748.109 1.02.327.272.218.407.499.407.843 0 .336-.129.614-.387.832s-.565.327-.924.327c-.351 0-.651-.103-.897-.311-.248-.208-.422-.502-.521-.881l-1.096.452c.178.616.505 1.082.977 1.401.472.319.984.478 1.538.477a2.84 2.84 0 0 0 1.293-.291c.382-.193.684-.458.902-.794.218-.336.327-.72.327-1.149 0-.429-.115-.797-.344-1.105a2.067 2.067 0 0 0-.881-.689zm2.093-1.931l.602.913L15 10.045v5.744h1.187V8.446h-.827l-2.158 1.557zM22.105 0h-3.289v5.184H24V1.895A1.894 1.894 0 0 0 22.105 0zm-3.289 23.5l4.684-4.684h-4.684V23.5zM0 22.105C0 23.152.848 24 1.895 24h3.289v-5.184H0v3.289z\"/></svg>", "gmail": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z\"/></svg>", "mattermost": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M12.081 0C7.048-.034 2.339 3.125.637 8.153c-2.125 6.276 1.24 13.086 7.516 15.21 6.276 2.125 13.086-1.24 15.21-7.516 1.727-5.1-.172-10.552-4.311-13.557l.126 2.547c2.065 2.282 2.88 5.512 1.852 8.549-1.534 4.532-6.594 6.915-11.3 5.321-4.708-1.593-7.28-6.559-5.745-11.092 1.031-3.046 3.655-5.121 6.694-5.67l1.642-1.94A4.87 4.87 0 0 0 12.08 0zm3.528 1.094a.284.284 0 0 0-.123.024l-.004.001a.33.33 0 0 0-.109.071c-.145.142-.657.828-.657.828L13.6 3.4l-1.3 1.585-2.232 2.776s-1.024 1.278-.798 2.851c.226 1.574 1.396 2.34 2.304 2.648.907.307 2.302.408 3.438-.704 1.135-1.112 1.098-2.75 1.098-2.75l-.087-3.56-.07-2.05-.047-1.775s.01-.856-.02-1.057a.33.33 0 0 0-.035-.107l-.006-.012-.007-.011a.277.277 0 0 0-.229-.14z\"/></svg>", "smartphone": "<svg aria-hidden=\"true\"   class=\"lucide lucide-smartphone\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"2\" ry=\"2\" />\n  <path d=\"M12 18h.01\" />\n</svg>\n", "chevron-down": "<svg aria-hidden=\"true\"   class=\"lucide lucide-chevron-down\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m6 9 6 6 6-6\" />\n</svg>\n", "github": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12\"/></svg>", "chart-column-big": "<svg aria-hidden=\"true\"   class=\"lucide lucide-chart-column-big\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M3 3v16a2 2 0 0 0 2 2h16\" />\n  <rect x=\"15\" y=\"5\" width=\"4\" height=\"12\" rx=\"1\" />\n  <rect x=\"7\" y=\"8\" width=\"4\" height=\"9\" rx=\"1\" />\n</svg>\n", "panels-top-left": "<svg aria-hidden=\"true\"   class=\"lucide lucide-panels-top-left\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" />\n  <path d=\"M3 9h18\" />\n  <path d=\"M9 21V9\" />\n</svg>\n", "signal": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M12 0q-.934 0-1.83.139l.17 1.111a11 11 0 0 1 3.32 0l.172-1.111A12 12 0 0 0 12 0M9.152.34A12 12 0 0 0 5.77 1.742l.584.961a10.8 10.8 0 0 1 3.066-1.27zm5.696 0-.268 1.094a10.8 10.8 0 0 1 3.066 1.27l.584-.962A12 12 0 0 0 14.848.34M12 2.25a9.75 9.75 0 0 0-8.539 14.459c.074.134.1.292.064.441l-1.013 4.338 4.338-1.013a.62.62 0 0 1 .441.064A9.7 9.7 0 0 0 12 21.75c5.385 0 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25m-7.092.068a12 12 0 0 0-2.59 2.59l.909.664a11 11 0 0 1 2.345-2.345zm14.184 0-.664.909a11 11 0 0 1 2.345 2.345l.909-.664a12 12 0 0 0-2.59-2.59M1.742 5.77A12 12 0 0 0 .34 9.152l1.094.268a10.8 10.8 0 0 1 1.269-3.066zm20.516 0-.961.584a10.8 10.8 0 0 1 1.27 3.066l1.093-.268a12 12 0 0 0-1.402-3.383M.138 10.168A12 12 0 0 0 0 12q0 .934.139 1.83l1.111-.17A11 11 0 0 1 1.125 12q0-.848.125-1.66zm23.723.002-1.111.17q.125.812.125 1.66c0 .848-.042 1.12-.125 1.66l1.111.172a12.1 12.1 0 0 0 0-3.662M1.434 14.58l-1.094.268a12 12 0 0 0 .96 2.591l-.265 1.14 1.096.255.36-1.539-.188-.365a10.8 10.8 0 0 1-.87-2.35m21.133 0a10.8 10.8 0 0 1-1.27 3.067l.962.584a12 12 0 0 0 1.402-3.383zm-1.793 3.848a11 11 0 0 1-2.345 2.345l.664.909a12 12 0 0 0 2.59-2.59zm-19.959 1.1L.357 21.48a1.8 1.8 0 0 0 2.162 2.161l1.954-.455-.256-1.095-1.953.455a.675.675 0 0 1-.81-.81l.454-1.954zm16.832 1.769a10.8 10.8 0 0 1-3.066 1.27l.268 1.093a12 12 0 0 0 3.382-1.402zm-10.94.213-1.54.36.256 1.095 1.139-.266c.814.415 1.683.74 2.591.961l.268-1.094a10.8 10.8 0 0 1-2.35-.869zm3.634 1.24-.172 1.111a12.1 12.1 0 0 0 3.662 0l-.17-1.111q-.812.125-1.66.125a11 11 0 0 1-1.66-.125\"/></svg>", "brain": "<svg aria-hidden=\"true\"   class=\"lucide lucide-brain\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12 18V5\" />\n  <path d=\"M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4\" />\n  <path d=\"M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294\" />\n  <path d=\"M17.996 5.125a4 4 0 0 1 2.526 5.77\" />\n  <path d=\"M18 18a4 4 0 0 0 2-7.465\" />\n  <path d=\"M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517\" />\n  <path d=\"M6 18a4 4 0 0 1-2-7.465\" />\n  <path d=\"M6.004 5.125a4 4 0 0 0-2.526 5.77\" />\n</svg>\n", "message-circle": "<svg aria-hidden=\"true\"   class=\"lucide lucide-message-circle\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\" />\n</svg>\n", "messages-square": "<svg aria-hidden=\"true\"   class=\"lucide lucide-messages-square\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z\" />\n  <path d=\"M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1\" />\n</svg>\n", "sparkles": "<svg aria-hidden=\"true\"   class=\"lucide lucide-sparkles\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" />\n  <path d=\"M20 2v4\" />\n  <path d=\"M22 4h-4\" />\n  <circle cx=\"4\" cy=\"20\" r=\"2\" />\n</svg>\n", "folder-open": "<svg aria-hidden=\"true\"   class=\"lucide lucide-folder-open\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\" />\n</svg>\n", "refresh-cw": "<svg aria-hidden=\"true\"   class=\"lucide lucide-refresh-cw\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\" />\n  <path d=\"M21 3v5h-5\" />\n  <path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\" />\n  <path d=\"M8 16H3v5\" />\n</svg>\n", "chevron-right": "<svg aria-hidden=\"true\"   class=\"lucide lucide-chevron-right\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m9 18 6-6-6-6\" />\n</svg>\n", "instagram": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077\"/></svg>", "link": "<svg aria-hidden=\"true\"   class=\"lucide lucide-link\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13\" />\n  <path d=\"m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11\" />\n  <path d=\"m9 15 6-6\" />\n</svg>\n", "store": "<svg aria-hidden=\"true\"   class=\"lucide lucide-store\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\" />\n  <path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\" />\n  <path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\" />\n</svg>\n", "claude-color": "<svg aria-hidden=\"true\" fill=\"currentColor\" height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z\" fill=\"#D97757\" fill-rule=\"nonzero\"></path></svg>", "openai": "<svg aria-hidden=\"true\" fill=\"currentColor\" fill-rule=\"evenodd\" height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z\"></path></svg>", "mail": "<svg aria-hidden=\"true\"   class=\"lucide lucide-mail\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\" />\n  <rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\" />\n</svg>\n", "download": "<svg aria-hidden=\"true\"   class=\"lucide lucide-download\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12 15V3\" />\n  <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />\n  <path d=\"m7 10 5 5 5-5\" />\n</svg>\n", "book-open": "<svg aria-hidden=\"true\"   class=\"lucide lucide-book-open\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12 5v16\" />\n  <path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\" />\n</svg>\n", "bolt": "<svg aria-hidden=\"true\"   class=\"lucide lucide-bolt\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16\" />\n  <circle cx=\"12\" cy=\"12\" r=\"4\" />\n</svg>\n", "gemini-color": "<svg aria-hidden=\"true\" fill=\"currentColor\" height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"#3186FF\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-0-_R_0_)\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-1-_R_0_)\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-2-_R_0_)\"></path><defs><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-0-_R_0_\" x1=\"7\" x2=\"11\" y1=\"15.5\" y2=\"12\"><stop stop-color=\"#08B962\"></stop><stop offset=\"1\" stop-color=\"#08B962\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-1-_R_0_\" x1=\"8\" x2=\"11.5\" y1=\"5.5\" y2=\"11\"><stop stop-color=\"#F94543\"></stop><stop offset=\"1\" stop-color=\"#F94543\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-2-_R_0_\" x1=\"3.5\" x2=\"17.5\" y1=\"13.5\" y2=\"12\"><stop stop-color=\"#FABC12\"></stop><stop offset=\".46\" stop-color=\"#FABC12\" stop-opacity=\"0\"></stop></linearGradient></defs></svg>", "layers": "<svg aria-hidden=\"true\"   class=\"lucide lucide-layers\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" />\n  <path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" />\n  <path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" />\n</svg>\n", "radio": "<svg aria-hidden=\"true\"   class=\"lucide lucide-radio\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M16.247 7.761a6 6 0 0 1 0 8.478\" />\n  <path d=\"M19.075 4.933a10 10 0 0 1 0 14.134\" />\n  <path d=\"M4.925 19.067a10 10 0 0 1 0-14.134\" />\n  <path d=\"M7.753 16.239a6 6 0 0 1 0-8.478\" />\n  <circle cx=\"12\" cy=\"12\" r=\"2\" />\n</svg>\n", "bot": "<svg aria-hidden=\"true\"   class=\"lucide lucide-bot\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12 8V4H8\" />\n  <rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\" />\n  <path d=\"M2 14h2\" />\n  <path d=\"M20 14h2\" />\n  <path d=\"M15 13v2\" />\n  <path d=\"M9 13v2\" />\n</svg>\n", "bluesky": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026\"/></svg>", "bell": "<svg aria-hidden=\"true\"   class=\"lucide lucide-bell\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M10.268 21a2 2 0 0 0 3.464 0\" />\n  <path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" />\n</svg>\n", "settings-2": "<svg aria-hidden=\"true\"   class=\"lucide lucide-settings-2\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M14 17H5\" />\n  <path d=\"M19 7h-9\" />\n  <circle cx=\"17\" cy=\"17\" r=\"3\" />\n  <circle cx=\"7\" cy=\"7\" r=\"3\" />\n</svg>\n", "telegram": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z\"/></svg>", "hash": "<svg aria-hidden=\"true\"   class=\"lucide lucide-hash\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <line x1=\"4\" x2=\"20\" y1=\"9\" y2=\"9\" />\n  <line x1=\"4\" x2=\"20\" y1=\"15\" y2=\"15\" />\n  <line x1=\"10\" x2=\"8\" y1=\"3\" y2=\"21\" />\n  <line x1=\"16\" x2=\"14\" y1=\"3\" y2=\"21\" />\n</svg>\n", "plus": "<svg aria-hidden=\"true\"   class=\"lucide lucide-plus\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M5 12h14\" />\n  <path d=\"M12 5v14\" />\n</svg>\n", "check": "<svg aria-hidden=\"true\"   class=\"lucide lucide-check\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M20 6 9 17l-5-5\" />\n</svg>\n", "microsoftteams": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M20.625 8.127q-.55 0-1.025-.205-.475-.205-.832-.563-.358-.357-.563-.832Q18 6.053 18 5.502q0-.54.205-1.02t.563-.837q.357-.358.832-.563.474-.205 1.025-.205.54 0 1.02.205t.837.563q.358.357.563.837.205.48.205 1.02 0 .55-.205 1.025-.205.475-.563.832-.357.358-.837.563-.48.205-1.02.205zm0-3.75q-.469 0-.797.328-.328.328-.328.797 0 .469.328.797.328.328.797.328.469 0 .797-.328.328-.328.328-.797 0-.469-.328-.797-.328-.328-.797-.328zM24 10.002v5.578q0 .774-.293 1.46-.293.685-.803 1.194-.51.51-1.195.803-.686.293-1.459.293-.445 0-.908-.105-.463-.106-.85-.329-.293.95-.855 1.729-.563.78-1.319 1.336-.756.557-1.67.861-.914.305-1.898.305-1.148 0-2.162-.398-1.014-.399-1.805-1.102-.79-.703-1.312-1.664t-.674-2.086h-5.8q-.411 0-.704-.293T0 16.881V6.873q0-.41.293-.703t.703-.293h8.59q-.34-.715-.34-1.5 0-.727.275-1.365.276-.639.75-1.114.475-.474 1.114-.75.638-.275 1.365-.275t1.365.275q.639.276 1.114.75.474.475.75 1.114.275.638.275 1.365t-.275 1.365q-.276.639-.75 1.113-.475.475-1.114.75-.638.276-1.365.276-.188 0-.375-.024-.188-.023-.375-.058v1.078h10.875q.469 0 .797.328.328.328.328.797zM12.75 2.373q-.41 0-.78.158-.368.158-.638.434-.27.275-.428.639-.158.363-.158.773 0 .41.158.78.159.368.428.638.27.27.639.428.369.158.779.158.41 0 .773-.158.364-.159.64-.428.274-.27.433-.639.158-.369.158-.779 0-.41-.158-.773-.159-.364-.434-.64-.275-.275-.639-.433-.363-.158-.773-.158zM6.937 9.814h2.25V7.94H2.814v1.875h2.25v6h1.875zm10.313 7.313v-6.75H12v6.504q0 .41-.293.703t-.703.293H8.309q.152.809.556 1.5.405.691.985 1.19.58.497 1.318.779.738.281 1.582.281.926 0 1.746-.352.82-.351 1.436-.966.615-.616.966-1.43.352-.815.352-1.752zm5.25-1.547v-5.203h-3.75v6.855q.305.305.691.452.387.146.809.146.469 0 .879-.176.41-.175.715-.48.304-.305.48-.715t.176-.879Z\"/></svg>", "googlechat": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M1.637 0C.733 0 0 .733 0 1.637v16.5c0 .904.733 1.636 1.637 1.636h3.955v3.323c0 .804.97 1.207 1.539.638l3.963-3.96h11.27c.903 0 1.636-.733 1.636-1.637V5.592L18.408 0Zm3.955 5.592h12.816v8.59H8.455l-2.863 2.863Z\"/></svg>", "wand-sparkles": "<svg aria-hidden=\"true\"   class=\"lucide lucide-wand-sparkles\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72\" />\n  <path d=\"m14 7 3 3\" />\n  <path d=\"M5 6v4\" />\n  <path d=\"M19 14v4\" />\n  <path d=\"M10 2v2\" />\n  <path d=\"M7 8H3\" />\n  <path d=\"M21 16h-4\" />\n  <path d=\"M11 3H9\" />\n</svg>\n", "googledrive": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M12.01 1.485c-2.082 0-3.754.02-3.743.047.01.02 1.708 3.001 3.774 6.62l3.76 6.574h3.76c2.081 0 3.753-.02 3.742-.047-.005-.02-1.708-3.001-3.775-6.62l-3.76-6.574zm-4.76 1.73a789.828 789.861 0 0 0-3.63 6.319L0 15.868l1.89 3.298 1.885 3.297 3.62-6.335 3.618-6.33-1.88-3.287C8.1 4.704 7.255 3.22 7.25 3.214zm2.259 12.653-.203.348c-.114.198-.96 1.672-1.88 3.287a423.93 423.948 0 0 1-1.698 2.97c-.01.026 3.24.042 7.222.042h7.244l1.796-3.157c.992-1.734 1.85-3.23 1.906-3.323l.104-.167h-7.249z\"/></svg>", "play": "<svg aria-hidden=\"true\"   class=\"lucide lucide-play\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" />\n</svg>\n", "send": "<svg aria-hidden=\"true\"   class=\"lucide lucide-send\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\" />\n  <path d=\"M20.7 3.3 9.34 14.66\" />\n</svg>\n", "unplug": "<svg aria-hidden=\"true\"   class=\"lucide lucide-unplug\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m19 5 3-3\" />\n  <path d=\"m2 22 3-3\" />\n  <path d=\"M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z\" />\n  <path d=\"M7.5 13.5 10 11\" />\n  <path d=\"M10.5 16.5 13 14\" />\n  <path d=\"m12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z\" />\n</svg>\n", "workflow": "<svg aria-hidden=\"true\"   class=\"lucide lucide-workflow\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <rect width=\"8\" height=\"8\" x=\"3\" y=\"3\" rx=\"2\" />\n  <path d=\"M7 11v4a2 2 0 0 0 2 2h4\" />\n  <rect width=\"8\" height=\"8\" x=\"13\" y=\"13\" rx=\"2\" />\n</svg>\n", "arrow-up-right": "<svg aria-hidden=\"true\"   class=\"lucide lucide-arrow-up-right\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M7 7h10v10\" />\n  <path d=\"M7 17 17 7\" />\n</svg>\n", "wechat": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z\"/></svg>", "whatsapp": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z\"/></svg>", "google": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z\"/></svg>", "line": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314\"/></svg>", "network": "<svg aria-hidden=\"true\"   class=\"lucide lucide-network\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <rect x=\"16\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\" />\n  <rect x=\"2\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\" />\n  <rect x=\"9\" y=\"2\" width=\"6\" height=\"6\" rx=\"1\" />\n  <path d=\"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3\" />\n  <path d=\"M12 12V8\" />\n</svg>\n", "sun": "<svg aria-hidden=\"true\"   class=\"lucide lucide-sun\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"12\" cy=\"12\" r=\"4\" />\n  <path d=\"M12 2v2\" />\n  <path d=\"M12 20v2\" />\n  <path d=\"m4.93 4.93 1.41 1.41\" />\n  <path d=\"m17.66 17.66 1.41 1.41\" />\n  <path d=\"M2 12h2\" />\n  <path d=\"M20 12h2\" />\n  <path d=\"m6.34 17.66-1.41 1.41\" />\n  <path d=\"m19.07 4.93-1.41 1.41\" />\n</svg>\n", "grok": "<svg aria-hidden=\"true\" fill=\"currentColor\" fill-rule=\"evenodd\" height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815\"></path></svg>", "chart-pie": "<svg aria-hidden=\"true\"   class=\"lucide lucide-chart-pie\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z\" />\n  <path d=\"M21.21 15.89A10 10 0 1 1 8 2.83\" />\n</svg>\n", "youtube": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z\"/></svg>", "credit-card": "<svg aria-hidden=\"true\"   class=\"lucide lucide-credit-card\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\" />\n  <line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\" />\n  <path d=\"M6 14h2\" />\n</svg>\n", "trash-2": "<svg aria-hidden=\"true\"   class=\"lucide lucide-trash-2\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M10 11v6\" />\n  <path d=\"M14 11v6\" />\n  <path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\" />\n  <path d=\"M3 6h18\" />\n  <path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\" />\n</svg>\n", "scroll-text": "<svg aria-hidden=\"true\"   class=\"lucide lucide-scroll-text\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M15 12h-5\" />\n  <path d=\"M15 8h-5\" />\n  <path d=\"M19 17V5a2 2 0 0 0-2-2H4\" />\n  <path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\" />\n</svg>\n", "phone": "<svg aria-hidden=\"true\"   class=\"lucide lucide-phone\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\" />\n</svg>\n", "list-checks": "<svg aria-hidden=\"true\"   class=\"lucide lucide-list-checks\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M13 5h8\" />\n  <path d=\"M13 12h8\" />\n  <path d=\"M13 19h8\" />\n  <path d=\"m3 17 2 2 4-4\" />\n  <path d=\"m3 7 2 2 4-4\" />\n</svg>\n", "mouse-pointer-2": "<svg aria-hidden=\"true\"   class=\"lucide lucide-mouse-pointer-2\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M13.97 15.76a3 3 0 0 1 1.8-1.8l5.71-2.08a1 1 0 0 0-.1-1.8l-17-7a1 1 0 0 0-1.3 1.3l7 17a1 1 0 0 0 1.86-.04z\" />\n</svg>\n", "clock-3": "<svg aria-hidden=\"true\"   class=\"lucide lucide-clock-3\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"12\" cy=\"12\" r=\"10\" />\n  <path d=\"M12 6v6h4\" />\n</svg>\n", "video": "<svg aria-hidden=\"true\"   class=\"lucide lucide-video\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5\" />\n  <rect x=\"2\" y=\"6\" width=\"14\" height=\"12\" rx=\"2\" />\n</svg>\n", "activity": "<svg aria-hidden=\"true\"   class=\"lucide lucide-activity\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\" />\n</svg>\n", "discord": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z\"/></svg>", "globe": "<svg aria-hidden=\"true\"   class=\"lucide lucide-globe\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"12\" cy=\"12\" r=\"10\" />\n  <path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\" />\n  <path d=\"M2 12h20\" />\n</svg>\n", "ollama": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M16.361 10.26a.894.894 0 0 0-.558.47l-.072.148.001.207c0 .193.004.217.059.353.076.193.152.312.291.448.24.238.51.3.872.205a.86.86 0 0 0 .517-.436.752.752 0 0 0 .08-.498c-.064-.453-.33-.782-.724-.897a1.06 1.06 0 0 0-.466 0zm-9.203.005c-.305.096-.533.32-.65.639a1.187 1.187 0 0 0-.06.52c.057.309.31.59.598.667.362.095.632.033.872-.205.14-.136.215-.255.291-.448.055-.136.059-.16.059-.353l.001-.207-.072-.148a.894.894 0 0 0-.565-.472 1.02 1.02 0 0 0-.474.007Zm4.184 2c-.131.071-.223.25-.195.383.031.143.157.288.353.407.105.063.112.072.117.136.004.038-.01.146-.029.243-.02.094-.036.194-.036.222.002.074.07.195.143.253.064.052.076.054.255.059.164.005.198.001.264-.03.169-.082.212-.234.15-.525-.052-.243-.042-.28.087-.355.137-.08.281-.219.324-.314a.365.365 0 0 0-.175-.48.394.394 0 0 0-.181-.033c-.126 0-.207.03-.355.124l-.085.053-.053-.032c-.219-.13-.259-.145-.391-.143a.396.396 0 0 0-.193.032zm.39-2.195c-.373.036-.475.05-.654.086-.291.06-.68.195-.951.328-.94.46-1.589 1.226-1.787 2.114-.04.176-.045.234-.045.53 0 .294.005.357.043.524.264 1.16 1.332 2.017 2.714 2.173.3.033 1.596.033 1.896 0 1.11-.125 2.064-.727 2.493-1.571.114-.226.169-.372.22-.602.039-.167.044-.23.044-.523 0-.297-.005-.355-.045-.531-.288-1.29-1.539-2.304-3.072-2.497a6.873 6.873 0 0 0-.855-.031zm.645.937a3.283 3.283 0 0 1 1.44.514c.223.148.537.458.671.662.166.251.26.508.303.82.02.143.01.251-.043.482-.08.345-.332.705-.672.957a3.115 3.115 0 0 1-.689.348c-.382.122-.632.144-1.525.138-.582-.006-.686-.01-.853-.042-.57-.107-1.022-.334-1.35-.68-.264-.28-.385-.535-.45-.946-.03-.192.025-.509.137-.776.136-.326.488-.73.836-.963.403-.269.934-.46 1.422-.512.187-.02.586-.02.773-.002zm-5.503-11a1.653 1.653 0 0 0-.683.298C5.617.74 5.173 1.666 4.985 2.819c-.07.436-.119 1.04-.119 1.503 0 .544.064 1.24.155 1.721.02.107.031.202.023.208a8.12 8.12 0 0 1-.187.152 5.324 5.324 0 0 0-.949 1.02 5.49 5.49 0 0 0-.94 2.339 6.625 6.625 0 0 0-.023 1.357c.091.78.325 1.438.727 2.04l.13.195-.037.064c-.269.452-.498 1.105-.605 1.732-.084.496-.095.629-.095 1.294 0 .67.009.803.088 1.266.095.555.288 1.143.503 1.534.071.128.243.393.264.407.007.003-.014.067-.046.141a7.405 7.405 0 0 0-.548 1.873c-.062.417-.071.552-.071.991 0 .56.031.832.148 1.279L3.42 24h1.478l-.05-.091c-.297-.552-.325-1.575-.068-2.597.117-.472.25-.819.498-1.296l.148-.29v-.177c0-.165-.003-.184-.057-.293a.915.915 0 0 0-.194-.25 1.74 1.74 0 0 1-.385-.543c-.424-.92-.506-2.286-.208-3.451.124-.486.329-.918.544-1.154a.787.787 0 0 0 .223-.531c0-.195-.07-.355-.224-.522a3.136 3.136 0 0 1-.817-1.729c-.14-.96.114-2.005.69-2.834.563-.814 1.353-1.336 2.237-1.475.199-.033.57-.028.776.01.226.04.367.028.512-.041.179-.085.268-.19.374-.431.093-.215.165-.333.36-.576.234-.29.46-.489.822-.729.413-.27.884-.467 1.352-.561.17-.035.25-.04.569-.04.319 0 .398.005.569.04a4.07 4.07 0 0 1 1.914.997c.117.109.398.457.488.602.034.057.095.177.132.267.105.241.195.346.374.43.14.068.286.082.503.045.343-.058.607-.053.943.016 1.144.23 2.14 1.173 2.581 2.437.385 1.108.276 2.267-.296 3.153-.097.15-.193.27-.333.419-.301.322-.301.722-.001 1.053.493.539.801 1.866.708 3.036-.062.772-.26 1.463-.533 1.854a2.096 2.096 0 0 1-.224.258.916.916 0 0 0-.194.25c-.054.109-.057.128-.057.293v.178l.148.29c.248.476.38.823.498 1.295.253 1.008.231 2.01-.059 2.581a.845.845 0 0 0-.044.098c0 .006.329.009.732.009h.73l.02-.074.036-.134c.019-.076.057-.3.088-.516.029-.217.029-1.016 0-1.258-.11-.875-.295-1.57-.597-2.226-.032-.074-.053-.138-.046-.141.008-.005.057-.074.108-.152.376-.569.607-1.284.724-2.228.031-.26.031-1.378 0-1.628-.083-.645-.182-1.082-.348-1.525a6.083 6.083 0 0 0-.329-.7l-.038-.064.131-.194c.402-.604.636-1.262.727-2.04a6.625 6.625 0 0 0-.024-1.358 5.512 5.512 0 0 0-.939-2.339 5.325 5.325 0 0 0-.95-1.02 8.097 8.097 0 0 1-.186-.152.692.692 0 0 1 .023-.208c.208-1.087.201-2.443-.017-3.503-.19-.924-.535-1.658-.98-2.082-.354-.338-.716-.482-1.15-.455-.996.059-1.8 1.205-2.116 3.01a6.805 6.805 0 0 0-.097.726c0 .036-.007.066-.015.066a.96.96 0 0 1-.149-.078A4.857 4.857 0 0 0 12 3.03c-.832 0-1.687.243-2.456.698a.958.958 0 0 1-.148.078c-.008 0-.015-.03-.015-.066a6.71 6.71 0 0 0-.097-.725C8.997 1.392 8.337.319 7.46.048a2.096 2.096 0 0 0-.585-.041Zm.293 1.402c.248.197.523.759.682 1.388.03.113.06.244.069.292.007.047.026.152.041.233.067.365.098.76.102 1.24l.002.475-.12.175-.118.178h-.278c-.324 0-.646.041-.954.124l-.238.06c-.033.007-.038-.003-.057-.144a8.438 8.438 0 0 1 .016-2.323c.124-.788.413-1.501.696-1.711.067-.05.079-.049.157.013zm9.825-.012c.17.126.358.46.498.888.28.854.36 2.028.212 3.145-.019.14-.024.151-.057.144l-.238-.06a3.693 3.693 0 0 0-.954-.124h-.278l-.119-.178-.119-.175.002-.474c.004-.669.066-1.19.214-1.772.157-.623.434-1.185.68-1.382.078-.062.09-.063.159-.012z\"/></svg>", "ellipsis": "<svg aria-hidden=\"true\"   class=\"lucide lucide-ellipsis\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"12\" cy=\"12\" r=\"1\" />\n  <circle cx=\"19\" cy=\"12\" r=\"1\" />\n  <circle cx=\"5\" cy=\"12\" r=\"1\" />\n</svg>\n", "slack": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z\"/></svg>", "cloud": "<svg aria-hidden=\"true\"   class=\"lucide lucide-cloud\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9\" />\n</svg>\n", "pause": "<svg aria-hidden=\"true\"   class=\"lucide lucide-pause\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\" />\n  <rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\" />\n</svg>\n", "ntfy": "<svg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M12.597 13.693v2.156h6.205v-2.156ZM5.183 6.549v2.363l3.591 1.901.023.01-.023.009-3.591 1.901v2.35l.386-.211 5.456-2.969V9.729ZM3.659 2.037C1.915 2.037.42 3.41.42 5.154v.002L.438 18.73 0 21.963l5.956-1.583h14.806c1.744 0 3.238-1.374 3.238-3.118V5.154c0-1.744-1.493-3.116-3.237-3.117h-.001zm0 2.2h17.104c.613.001 1.037.447 1.037.917v12.108c0 .47-.424.916-1.038.916H5.633l-3.026.915.031-.179-.017-13.76c0-.47.424-.917 1.038-.917z\"/></svg>", "calendar-clock": "<svg aria-hidden=\"true\"   class=\"lucide lucide-calendar-clock\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M16 2v3\" />\n  <path d=\"M17 15.5v1.7l1 .625\" />\n  <path d=\"M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935\" />\n  <path d=\"M3 9h9.873\" />\n  <path d=\"M8 2v3\" />\n  <circle cx=\"17\" cy=\"17\" r=\"5\" />\n</svg>\n", "webhook": "<svg aria-hidden=\"true\"   class=\"lucide lucide-webhook\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2\" />\n  <path d=\"m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06\" />\n  <path d=\"m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8\" />\n</svg>\n", "history": "<svg aria-hidden=\"true\"   class=\"lucide lucide-history\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" />\n  <path d=\"M3 3v5h5\" />\n  <path d=\"M12 7v5l4 2\" />\n</svg>\n", "users": "<svg aria-hidden=\"true\"   class=\"lucide lucide-users\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" />\n  <path d=\"M16 3.128a4 4 0 0 1 0 7.744\" />\n  <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" />\n  <circle cx=\"9\" cy=\"7\" r=\"4\" />\n</svg>\n", "timer": "<svg aria-hidden=\"true\"   class=\"lucide lucide-timer\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\" />\n  <line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\" />\n  <circle cx=\"12\" cy=\"14\" r=\"8\" />\n</svg>\n", "monitor": "<svg aria-hidden=\"true\"   class=\"lucide lucide-monitor\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\" />\n  <line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\" />\n  <line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\" />\n</svg>\n", "moon": "<svg aria-hidden=\"true\"   class=\"lucide lucide-moon\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />\n</svg>\n", "cable": "<svg aria-hidden=\"true\"   class=\"lucide lucide-cable\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z\" />\n  <path d=\"M17 21v-2\" />\n  <path d=\"M19 14V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V10\" />\n  <path d=\"M21 21v-2\" />\n  <path d=\"M3 5V3\" />\n  <path d=\"M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z\" />\n  <path d=\"M7 5V3\" />\n</svg>\n", "calendar-days": "<svg aria-hidden=\"true\"   class=\"lucide lucide-calendar-days\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M8 2v3\" />\n  <path d=\"M16 2v3\" />\n  <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" />\n  <path d=\"M3 9h18\" />\n  <path d=\"M8 13h.01\" />\n  <path d=\"M12 13h.01\" />\n  <path d=\"M16 13h.01\" />\n  <path d=\"M8 17h.01\" />\n  <path d=\"M12 17h.01\" />\n  <path d=\"M16 17h.01\" />\n</svg>\n"};
const glyph=(id,cls='ico')=>`<i class="${cls}" style="mask:none;background:none;display:inline-flex;align-items:center;justify-content:center">${(demoGlyphs[id]||demoGlyphs.activity).replace(/( |^)(width|height)="[^"]*"/g,'$1$2="100%"')}</i>`;
let room='sam',day=localDate().slice(0,10),options={},threadKey='',lastFeed='';
const brainName=()=>options[S.brain]||(S.brain.startsWith('codex/')?'ChatGPT · '+S.brain.slice(6):'')||({codex:'ChatGPT · Fast',default:S.engine+' · studio',custom:'Custom AI'}[S.brain]||S.brain);
const members=r=>JSON.parse(r.crew);
const channelOptions=id=>items(S.channels.map(c=>option(c.id,c.name+' · '+c.platform,c.id===id)));
const avatar=c=>S.logos[c.id]?`<img class="avatar" src="${esc(S.logos[c.id])}" alt="">`:`<strong class="avatar" style="--h:${(c.id*83)%360}">${esc(c.name.slice(0,2).toUpperCase())}</strong>`;
function discussion(){
 const team=S.rooms.find(r=>r.id===room);
 const name=team?.name||roles[room]?.name||'Sam';
 const one=(id,title,desc,face)=>`<button data-do="openRoom" data-key="${id}" class="contact ${id===room?'chosen':''}">${face}<span>${esc(title)}<small>${esc(desc)}</small></span></button>`;
 return `<div class="chatbox"><section class="roster"><div class="between"><h3>Chats</h3>${button('+ Group','makeRoom')}</div>
 <small>Group chats</small>${items(S.rooms.map(r=>one(r.id,r.name,members(r).length+' agents',glyph('users'))))}
 <small>Direct messages</small>${items(Object.entries(roles).map(([k,r])=>one(k,r.name,r.title,icon(k))))}</section>
 <section class="conversation"><div class="between roomtitle"><div class="row">${team?glyph('users'):icon(room)}<div><h3>${esc(name)}</h3><p>${team?members(team).map(k=>roles[k].name).join(' · '):esc(roles[room].title)} · ${esc(channel(cid||1))}</p></div></div>
 ${team?'<select id="replyMode" aria-label="Group reply mode" title="Independent agents share chat history but do not see each other’s replies to this message. Handoff passes drafts along in order."><option value="independent">Independent replies</option><option value="handoff">Sequential handoff</option></select>':''}
 </div>
 <div id="feed"></div>
 <div class="write"><textarea maxlength="10000" id="brief" rows="2" aria-label="Message" placeholder="Message ${esc(name)}…"></textarea><div class="between"><div class="row composerModels"><label class="inlineModel">${modelIcon(S.brain)}<select id="chatModel" aria-label="Chat model">${option(S.brain,brainName(),true)}</select>${glyph('chevron-down')}</label><button data-do="xMoreModels" aria-label="Add a model" title="Add a model">${glyph('plus')}</button></div><button class="primary" data-do="submitChat">Send ${glyph('send-horizontal')}</button></div></div></section></div>`;
}
async function feed(){
 const key=room+':'+cid,el=$('feed');
 if(!el)return;
 const {messages}=await api('thread',{room});
 if(!el.isConnected||key!==room+':'+cid)return;
 const stamp=JSON.stringify(messages);
 if(lastFeed===stamp&&threadKey===key&&el.childElementCount)return;
 const end=el.scrollHeight-el.scrollTop-el.clientHeight<90;
 threadKey=key;lastFeed=stamp;
 let last='';
 el.innerHTML=items(messages.map(m=>{
   let s=last===m.id?'':`<div class="mine">${esc(m.brief)}</div>`;
   last=m.id;
   if(!m.role)return s+`<p class="pending">${esc(m.status)} · ${when(m.due)}</p>`;
   return s+`<div class="response ${['running','queued'].includes(m.state)?'pending':''}">${icon(m.role,m.state==='running'?'thinking':'idle')}<div><b>${esc(roles[m.role].name)}</b><small>${when(m.due)}</small><div class="reply">${esc(m.result||(m.state==='running'?'Thinking…':m.state)).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>')}</div>${m.state==='done'?button('Save to library','export',m.job):''}</div></div>`;
 }))||`<div class="welcome">${icon(roles[room]?room:'sam')}<h2>${roles[room]?'Hey, I’m '+esc(roles[room].name)+'.':esc(S.rooms.find(r=>r.id===room).name)}</h2><p>${roles[room]?esc(roles[room].task)+'<br><small>'+esc(Object.keys(roles[room].workflows||{}).map(workflowTitle).join(' · '))+'</small>' :'Send a message to start collaborating.'}</p></div>`;
 document.querySelectorAll('.roomtitle samros-agent').forEach(a=>a.setAttribute('state',el.querySelector('.pending')?'thinking':'idle'));
 if(end)el.scrollTop=el.scrollHeight;
}
function notificationList(){
 return pane('Agent notifications',`<div class="between"><p>${S.alerts.length} unread</p>${button('Mark as read','markAll')}</div>`+items(S.alerts.map(m=>`<button class="cell" data-do="readAlert" data-key="${m.id}">${icon(m.role)}<span>${esc(roles[m.role]?.name||m.role)} · ${m.state==='done'?'Reply ready':'Couldn’t finish'}<small>${esc(m.brief)} · ${when(m.created)}</small></span>${glyph('bell')}</button>`)));
}
function planner(){
 const first=new Date(day.slice(0,7)+'-01T12:00:00'), y=first.getFullYear(),m=first.getMonth();
 const counts={};
 S.videos.forEach(v=>counts[v.day]=(counts[v.day]||0)+1);
 const cells=Array.from({length:new Date(y,m+1,0).getDate()},(_,i)=>{
 const k=localDate(new Date(y,m,i+1,12)).slice(0,10);
 return `<button data-do="date" data-key="${k}" class="${day===k?'chosen':''}">${i+1}<span>${counts[k]?counts[k]+' posted':''}</span></button>`;});
 const list=S.videos.filter(v=>v.day===day);
 return pane(first.toLocaleString(undefined,{month:'long',year:'numeric'}),`<div class="between"><div class="row">${button('←','month',-1)}${button('Today','date',localDate().slice(0,10))}${button('→','month',1)}</div>${button('+ Log video','addVideo','','primary')}</div><div class="month">${items('Mon Tue Wed Thu Fri Sat Sun'.split(' ').map(s=>'<small>'+s+'</small>'))}${'<i></i>'.repeat((first.getDay()+6)%7)}${items(cells)}</div>`)+pane(day+'  /  '+list.length+' posted · '+number(list.reduce((n,v)=>n+v.views,0))+' views',
 items(list.map(v=>`<div class="cell">${avatar(S.channels.find(c=>c.id===v.cid))}<span>${esc(v.title)}<small>${esc(channel(v.cid))} · ${number(v.views)} views</small></span>${v.url?`<a href="${esc(v.url)}" target="_blank" rel="noopener">Watch ↗</a>`:''}${button('Edit','addVideo',v.id)}</div>`))||'<p>No videos logged for this day. Add a published video to record its views.</p>')+pane('Planned drafts',agenda(S.plans.filter(p=>p.state==='scheduled'&&localDate(new Date(p.due*1000)).slice(0,10)===day)));
}
const services=[
 ['Instagram','instagram','creator'],['YouTube','youtube','creator'],['Gmail','gmail','creator'],['Google Calendar','googlecalendar','creator'],['Google Drive','googledrive','creator'],
 ['WhatsApp Cloud','whatsapp','bridge'],['Discord','discord','bridge'],['Telegram','telegram','bridge'],
 ...Object.entries({'Slack':'slack','WeChat':'wechat','Signal':'signal','Google Chat':'googlechat','Microsoft Teams':'microsoftteams','Matrix':'matrix','Mattermost':'mattermost','LINE':'line','ntfy':'ntfy'}).map(([a,b])=>[a,b,'hermes'])];
function connections(){
 return  pane('Connections',`<input id="searchApps" type="search" placeholder="Search messaging, social and productivity apps…"><div class="services">${items(services.map(([name,id,type],i)=>`<button class="service" data-do="service" data-key="${i}" style="--h:${(i*57+303)%360}">${brand(id)}<span>${name}<small>${S.accounts.some(a=>a.service===name)?"Authorized":type==='creator'?'Account access':type==='bridge'?'Phone bridge · setup':name.startsWith('We')?'Hermes plugin · external':'Hermes gateway · external'}</small></span></button>`))}</div>`)+
 pane('Local MCP tools',`<p>Only run tools from servers you trust.</p>${button('Discover configured tools','mcp')}<div id="servers"></div>`);
}
function initStudio(){
 if($('feed')){
   feed().catch(e=>show(e.message));
   $('brief').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();document.querySelector('[data-do="submitChat"]').click();}};
   if(!window.SAMROS_DEMO)$('brief').focus();
 }
 if($('searchApps'))$('searchApps').oninput=()=>document.querySelectorAll('.service').forEach(b=>b.style.display=b.textContent.toLowerCase().includes(val('searchApps').toLowerCase())?'':'none');
}
async function studioAction(op,key){
 switch(op){
 case 'openRoom':room=key;return draw();
 case 'makeRoom':return modal(`<h2>New group</h2><input id="roomName" placeholder="Group name" maxlength="60"><p>Select your team in speaking order.</p><div id="speakers"></div><div class="services">${items(Object.entries(roles).map(([id,r])=>`<label class="row"><input type="checkbox" name="crew" value="${id}">${icon(id)}${r.name}</label>`))}</div>${button('Create group','createRoom','','primary')}`);
 case 'createRoom':room=(await api('room',{name:val('roomName'),crew:[...document.querySelectorAll('[name=crew]:checked')].sort((a,b)=>+a.dataset.order- +b.dataset.order).map(e=>e.value)})).id;close();return draw();
 case 'submitChat':{
   if(!val('brief'))return;
   const input=$('brief');await api('message',{room,brief:input.value,handoff:$('replyMode')?.value==='handoff'});input.value='';await feed();if($('feed'))$('feed').scrollTop=$('feed').scrollHeight;input.focus();return;
 }
 case 'chooseBrain':
 options=(await api('brains')).options;
 return modal(modelMenu());
 case 'setBrain':{
 const draft=$('brief')?.value;await api('brain',{value:key});close();await draw();if(draft&&$('brief'))$('brief').value=draft;return;
 }
 case 'service':return appConnect(key);
 case 'markAll':await api('seen',{ids:S.alerts.map(a=>a.id)});return draw();
 case 'readAlert':{
 const a=S.alerts.find(a=>a.id===key);await api('seen',{ids:[key]});await draw();if(S.jobs.some(j=>j.id===key))return action('inspect',key);return modal('<h3>'+esc(a.role)+'</h3><p>'+esc(a.brief)+'</p>');}
 case 'date':day=key;return draw();
 case 'month':{const d=new Date(day.slice(0,7)+'-01T12:00:00');d.setMonth(d.getMonth()+Number(key));day=localDate(d).slice(0,10);return draw();}
 case 'addVideo':{
 const v=S.videos.find(r=>r.id===key)||{};
 return modal(`<h2>Published video</h2><label>Channel<select id="vc">${channelOptions(v.cid||cid||1)}</select></label><label>Video title<input id="vt" value="${esc(v.title)}"></label><label>Published<input type="date" id="vd" value="${day}"></label><label>Views<input id="vv" type="number" min="0" value="${v.views||0}"></label><label>Video link (optional)<input type="url" id="vu" value="${esc(v.url)}"></label>${button('Save','saveVideo',key,'primary')}${key?button('Remove entry','removeVideo',key):''}`);}
 case 'saveVideo':await api('video',{id:key,cid:+val('vc'),day:val('vd'),views:val('vv'),title:val('vt'),url:val('vu')});day=val('vd');if(cid)cid=+val('vc');close();return draw();
 case 'removeVideo':if(confirm('Remove this local video entry?')){await api('deleteVideo',{id:key});close();await draw();}return;
 case 'logo':return modal(`<h2>${esc(channel(+key))}</h2><p>Choose a channel avatar from your device.</p><input id="photo" type="file" accept="image/jpeg,image/png,image/webp">${button('Save logo','saveLogo',key)}`);
 case 'saveLogo':{
 const f=$('photo').files[0];if(!f||!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>10000000)throw Error('Choose a PNG, WebP or JPEG under 10 MB');
 const pic=await createImageBitmap(f),canvas=document.createElement('canvas');canvas.width=canvas.height=80;const size=Math.min(pic.width,pic.height);canvas.getContext('2d').drawImage(pic,(pic.width-size)/2,(pic.height-size)/2,size,size,0,0,80,80);
 await api('logo',{cid:+key,data:canvas.toDataURL()});close();return draw();}
 }
}
document.addEventListener('change',e=>{if(e.target.name==='crew'){
 e.target.dataset.order=performance.now();
 $('speakers').textContent=[...document.querySelectorAll('[name=crew]:checked')].sort((a,b)=>+a.dataset.order- +b.dataset.order).map(x=>roles[x.value].name).join(' → ');
}});

'use strict';
const brand=(name)=>glyph(name,'ico brand '+name);
const brainsList=[['ChatGPT','openai','https://chatgpt.com/'],['Claude','claude-color','https://console.anthropic.com/'],['Perplexity','perplexity-color','https://www.perplexity.ai/settings/api'],['Grok','grok','https://console.x.ai/'],['Ollama','ollama','https://ollama.com/']];
function modelIcon(k){return brand(({codex:'openai',claude:'claude-color',grok:'grok',perplexity:'perplexity-color',local:'ollama',default:'ollama'})[k.split('/')[0]]||'brain')}
function modelOptions(k){return items(Object.entries(options).map(([id,name])=>option(id,name,id===k)))}
function modelMenu(){
 return `<h2>Choose a model</h2><p>For new direct and group messages. Remote providers receive your recent conversation and channel preferences.</p><div class="modelList">${items(Object.entries(options).map(([k,n])=>`<button data-do="setBrain" data-key="${esc(k)}">${modelIcon(k)} ${esc(n)} ${k===S.brain?'✓':''}</button>`))}</div><h3>Add providers</h3>${providersUI()}`
}
function providersUI(){return `<div class="services">${items(brainsList.map(([name,id,url],i)=>`<button data-do="vProvider" class="service" data-key="${i}">${brand(id)}<span>${name}<small>${i===0?'Sign in via Codex':i===4?'On this computer':'API access'}</small></span></button>`))}</div>`}
function appConnect(){demoOnly()}
let wf={nodes:[],trigger:null,name:'',query:''};
const plus=op=>`<button class="nodeplus" data-do="${op}" aria-label="${op==='vTrigger'?'Select trigger':'Add step'}">${glyph('plus')}</button>`;
function board(){return graph()}
function stepForm(i,kind){
 const n=wf.nodes[i]||{};
 const form=kind==='video'?`<label>Source video<select id="source">${items(S.files.filter(f=>/\.(mp4|mov|webm)$/i.test(f.name)).map(f=>option(f.name,f.name,n.file===f.name)))}</select></label><p>Center crop to 9:16 from the start of a video in Library.</p><label>Seconds<input type="number" id="seconds" value="${n.length||30}"></label>`:kind==='draft'?`<label>Agent<select id="worker">${roleOptions(n.role||'sam')}</select></label><label>Model<select id="model">${modelOptions(n.model||S.brain)}</select></label><textarea id="task" maxlength="2500" placeholder="What should this step produce?">${esc(n.task)}</textarea>`:'<p>Put the preceding work in the review queue. A person must approve and publish.</p>';
 modal(`<h2>${srcIcon(kind)} Step ${i+1}</h2>${form}${button('Save step','vSaveStep',kind+':'+i,'primary')}${wf.nodes[i]?button('Remove','vDrop',i):''}`);
}
function contacts(){return pane('Contacts',button('+ Contact','vContact')+items(S.contacts.map(c=>`<button class="cell" data-do="vContact" data-key="${c.id}">${glyph('contact')}<span>${esc(c.name)}<small>${esc(c.email)}</small></span>${tag(c.stage)}</button>`)))}
function historyUI(){return pane('Recent conversations',items(S.threads.map((r,i)=>`<button class="cell" data-do="vThread" data-key="${i}">${roles[r.room]?icon(r.room):glyph('users')}<span>${esc(roles[r.room]?.name||S.rooms.find(x=>x.id===r.room)?.name)} · ${esc(channel(r.cid))}<small>${esc(r.brief)}</small></span>${when(r.stamp)}</button>`))||'Your conversations will appear here.')}
async function usage(){
 const target=$('usage');const r=await api('usage');if(!target?.isConnected)return;
 target.innerHTML=pane('ChatGPT · Codex',items(['primary','secondary'].map(k=>{
 const v=r.limits[k];if(!v||typeof v.usedPercent!=='number')return '';
 const pct=Math.max(0,100-v.usedPercent);
 return `<div><div class="between"><strong>${v.windowDurationMins===10080?'Weekly':v.windowDurationMins?v.windowDurationMins/60+' hours':k} · ${pct}% left</strong><small>${v.resetsAt?'Resets '+when(v.resetsAt):''}</small></div><progress value="${pct}" max="100"></progress></div>`
 }))||'Live limits unavailable.')+pane('Activity on this device',items(r.rows.map(v=>`<div class="cell">${modelIcon(v.model)}<span>${esc(v.model)}<small>${v.n} runs · ${number(v.chars)} output characters</small></span>${v.elapsed.toFixed(1)} s avg.</div>`))||'No completed runs yet.')+pane('Provider balances',items(brainsList.slice(1,4).map(([n,id,url])=>`<a class="cell" href="${url}">${brand(id)} ${n} · Check provider balance ↗</a>`)));
}
function init4(){
 if($('usage'))usage().catch(()=>show('Usage unavailable'));
 if($('wish'))$('wish').oninput=()=>wf.query=val('wish');
 if($('brief')&&tab==='Chat')$('brief').oninput=()=>document.querySelectorAll('.roomtitle samros-agent,.welcome samros-agent').forEach(a=>a.setAttribute('state',val('brief')?'listening':'idle'));

}
async function vAction(op,k){
 const refresh=()=>{close();return draw()};
 switch(op){
 case 'vAuth':show('Complete authorization in the provider window.');try{const r=await api('connect',{service:k});show(r.result);return refresh()}catch(e){close();throw e}
 case 'vProvider':case 'vRemote':return demoOnly();
 case 'vMail':{
 const mail=await api('connect',{service:'Gmail inbox'});$('mail').innerHTML=items(mail.mail.map(v=>`<div class="cell"><span>${esc(v.Subject)}<small>${esc(v.From)}</small></span></div>`))||'No messages';return}
 case 'vContact':{
 const c=S.contacts.find(r=>r.id===k)||{};return modal(`<h2>Contact</h2><input id="cn" value="${esc(c.name)}" placeholder="Name"><input id="ce" value="${esc(c.email)}" placeholder="Email"><select id="cs">${items(['Lead','Active','Past'].map(x=>option(x,x,x===c.stage)))}</select>${button('Save','vContactSave',k)}`)}
 case 'vContactSave':await api('newContact',{id:k,name:val('cn'),email:val('ce'),stage:val('cs')});return refresh();
 case 'vThread':room=S.threads[k].room;cid=S.threads[k].cid;return go('Chat');
 case 'vChannels':return modal('<h2>Connect channel</h2>'+sourceCards());
 case 'vList':S=await api('state',{view:tab});return workflowList();
 case 'vTrigger':return pickApps('trigger');
 case 'vTimeForm':{
 const t=wf.trigger||{};return modal(`<h2>${glyph('clock-3')} Schedule</h2><label>Channel<select id="target">${channelOptions(t.cid||cid||1)}</select></label><label>First run<input type="datetime-local" id="startAt" value="${t.when||localDate(new Date(Date.now()+3600000)).slice(0,16)}"></label><select id="cadence">${items([[0,'Once'],[1,'Daily'],[7,'Weekly'],[30,'Every 30 days']].map(([i,v])=>option(i,v,i===t.repeat)))}</select>${button('Save trigger','vTime','','primary')}`)}
 case 'vTime':if(!val('startAt'))throw Error('Choose a date');wf.trigger={cid:+val('target'),when:val('startAt'),repeat:+val('cadence')};return refresh();
 case 'vStep':return pickApps('action');
 case 'vKind':return stepForm(wf.nodes.length,k);
 case 'vEdit':return wf.nodes[k].kind==='read'?setupSource(wf.nodes[k].source,'read',+k):stepForm(+k,wf.nodes[k].kind);
 case 'vDrop':wf.nodes.splice(+k,1);return refresh();
 case 'vSaveStep':{
 const [kind,i]=k.split(':');if(kind==='draft'&&!val('task')||kind==='video'&&!val('source'))throw Error('Enter a task or choose a video from Library');
 wf.nodes[+i]=kind==='draft'?{kind,model:val('model'),role:val('worker'),task:val('task'),app:$('task').dataset.app||wf.nodes[+i]?.app||''}:kind==='video'?{kind,file:val('source'),length:+val('seconds')}:{kind};return refresh();}
 case 'vReset':wf={nodes:[],trigger:null,name:'',query:''};return refresh();
 case 'vRun':{
 const t=wf.trigger;if(!window.SAMROS_DEMO&&!confirm('Schedule '+wf.nodes.length+' steps for '+channel(t.cid)+'? Selected cloud models receive tasks, earlier outputs and channel preferences.'))return;
 document.querySelector('[data-do=vList]').disabled=true;try{await api('workflow',{source:t.source||'time',nodes:wf.nodes,cid:t.cid,due:Date.parse(t.when)/1000,repeat:t.repeat,brief:wf.name||wf.nodes[0].task||'Video workflow'});}finally{const list=document.querySelector('[data-do=vList]');if(list)list.disabled=false}cid=t.cid;show(window.SAMROS_DEMO?'Demo saved for this visit':'Workflow enabled');return vAction('vReset');}
 case 'vBuild':{
 if(!val('wish'))throw Error('Describe the workflow first');
 const model=val('designer');show('Designing a workflow…');const obj=await api('design',{text:val('wish'),model});
 const when=new Date(localDate().slice(0,10)+'T'+obj.time);if(when<Date.now())when.setDate(when.getDate()+1);
 wf={query:wf.query,name:obj.name,trigger:{cid:cid||1,when:localDate(when).slice(0,16),repeat:obj.days},nodes:obj.steps.map(n=>({role:n.role,task:n.task,kind:'draft',model}))};
 show('Review the first date, model and steps before scheduling.');return refresh();}
 }
}
document.addEventListener('pointerover',e=>{const a=e.target.closest('samros-agent');if(a&&a.getAttribute('state')==='idle')a.setAttribute('state','hover')});
document.addEventListener('pointerout',e=>{const a=e.target.closest('samros-agent');if(a?.getAttribute('state')==='hover')a.setAttribute('state','idle')});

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
 case 'xFeeds':case 'xTrack':case 'xRefresh':return demoOnly();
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
