'use strict';
const brand=(name)=>glyph(name,'ico brand '+name);
const brainsList=[['ChatGPT','openai','https://chatgpt.com/'],['Claude','claude-color','https://console.anthropic.com/'],['Perplexity','perplexity-color','https://www.perplexity.ai/settings/api'],['Grok','grok','https://console.x.ai/'],['Ollama','ollama','https://ollama.com/']];
function modelIcon(k){return brand(({codex:'openai',claude:'claude-color',grok:'grok',perplexity:'perplexity-color',local:'ollama',default:'ollama'})[k.split('/')[0]]||'brain')}
function modelOptions(k){return items(Object.entries(options).map(([id,name])=>option(id,name,id===k)))}
function modelMenu(){
 return `<h2>Choose a model</h2><p>For new direct and group messages. Remote providers receive your recent conversation and channel preferences.</p><div class="modelList">${items(Object.entries(options).map(([k,n])=>`<button data-do="setBrain" data-key="${esc(k)}">${modelIcon(k)} ${esc(n)} ${k===S.brain?'✓':''}</button>`))}</div><h3>Add providers</h3>${providersUI()}`
}
function providersUI(){return `<div class="services">${items(brainsList.map(([name,id,url],i)=>`<button data-do="vProvider" class="service" data-key="${i}">${brand(id)}<span>${name}<small>${i===0?'Sign in via Codex':i===4?'On this computer':'API access'}</small></span></button>`))}</div>`}
function appConnect(key){
 const [name,id,type]=services[key],matched=S.accounts.filter(a=>a.service===name),ready=name==='Instagram'?S.ready.Instagram:S.ready.Google;
 let body='';
 if(type==='creator'){
  const ig=name==='Instagram';
  body=(ready?button('Sign in with '+(ig?'Instagram':'Google'),'vAuth',name,'primary'):`<h3>App registration required</h3><p>${ig?'Connect a Creator or Business account using Instagram Login. SAMROS needs a registered Meta application and HTTPS return address before it can open the account chooser.':'This installation needs a Google Desktop OAuth client. Save the client configuration at ~/.samros/google-client.json, then refresh Connections.'}</p><a class="btn" href="${ig?'https://developers.facebook.com/apps/':'https://console.cloud.google.com/auth/clients'}">Open ${ig?'Meta':'Google'} developer console ↗</a>`)+`<p>${ig?'Read profile and video insights. Publishing is a separate permission.':name==='YouTube'?'Read your channel identity. Uploads require a separate permission.':'This requests access to '+esc(name)+' through Google.'}</p>`;
 }else if(name==='Discord'){
 body=`<p>Install a bot in a server you manage. A Discord login alone cannot receive private messages for SAMROS.</p><label>Discord application ID<input id="discordId" inputmode="numeric" value="${esc(S.ready.Discord)}"></label><a id="invite" class="btn" href="https://discord.com/developers/applications">Open Discord developer portal ↗</a><p>After installation the DM bridge needs your allowed user ID and bot token. Keep the token outside chat.</p>`;
 }else if(type==='bridge'){
 body=`<p>${name==='Telegram'?'Create your bot with BotFather, then run the local Telegram bridge with your allowed sender ID.':'The Cloud API requires a Meta business number and webhook. Connect your provider account first.'}</p><a class="btn" href="${name==='Telegram'?'https://t.me/BotFather':'https://developers.facebook.com/apps/'}">Open ${name} ↗</a>`;
 }else body='<p>This adapter runs in Hermes. Configure it in the Hermes gateway. Messages remain in that separate service.</p><a class="btn" href="https://hermesagent.com/docs/user-guide/messaging/">Hermes gateway ↗</a>';
 modal(`<h2>${brand(id)} ${esc(name)}</h2>${items(matched.map(a=>tag('Authorized · '+a.label)))}${body}`);
 if($('discordId')){
  const update=()=>{const v=val('discordId'),ok=/^\d{15,22}$/.test(v);$('invite').href=ok?'https://discord.com/oauth2/authorize?client_id='+v+'&scope=bot%20applications.commands&permissions=0':'https://discord.com/developers/applications';$('invite').textContent=ok?'Install in Discord ↗':'Open Discord developer portal ↗'};
  $('discordId').oninput=update;update();
 }
}
let wf={nodes:[],trigger:null,name:'',query:''};
const plus=op=>`<button class="nodeplus" data-do="${op}" aria-label="${op==='vTrigger'?'Select trigger':'Add step'}">${glyph('plus')}</button>`;
function board(){
 const t=wf.trigger;
 const node=(i,ic,title,sub)=>`<button class="node" data-do="${i<0?'vTrigger':'vEdit'}" data-key="${i}">${ic}<span>${esc(title)}<small>${esc(sub)}</small></span>${glyph('chevron-down')}</button>`;
 const draft=wf.nodes.map((n,i)=>'<div class="wire"></div>'+node(i,n.kind==='draft'?modelIcon(n.model):glyph(n.kind==='video'?'clapperboard':'send'),n.kind==='video'?'Render a vertical clip':n.kind==='review'?'Send to publishing review':roles[n.role].name+' · '+(options[n.model]||n.model),n.task||n.file||'Manual approval · no auto-post')).join('');
 return `<div class="between"><div class="row">${tag(S.waiting+' scheduled')}${button(S.paused?'Resume':'Pause','pause')}${button('Schedule list','vList')}</div><div class="row">${button('Reset','vReset')}${t&&wf.nodes.length?button('Schedule workflow','vRun','','primary'):''}</div></div>
 <div class="mesh board"><div class="steps">${t?node(-1,glyph('clock-3'),['Once','Daily'][+t.repeat]||(+t.repeat===7?'Weekly':'Every 30 days'),channel(t.cid)+' · '+t.when.replace('T',' '))+draft+'<div class="wire"></div>'+plus('vStep'):plus('vTrigger')+'<p>Choose a trigger</p>'}</div></div>
 <div class="assist">${glyph('wand-sparkles')}<input id="wish" value="${esc(wf.query)}" placeholder="Describe a workflow, like “Draft a Reel script every Friday at 9 AM”"><select id="designer" aria-label="Workflow designer model">${modelOptions(S.brain)}</select>${button('Build','vBuild','','primary')}</div><p>Review every step before scheduling. Video steps use local footage. Posting requires a person.</p>`
}
function stepForm(i,kind){
 const n=wf.nodes[i]||{};
 const form=kind==='video'?`<label>Source video<select id="source">${items(S.files.filter(f=>/\.(mp4|mov|webm)$/i.test(f.name)).map(f=>option(f.name,f.name,n.file===f.name)))}</select></label><p>Center crop to 9:16 from the start of a video in Library.</p><label>Seconds<input type="number" id="seconds" value="${n.length||30}"></label>`:kind==='draft'?`<label>Agent<select id="worker">${roleOptions(n.role||'sam')}</select></label><label>Model<select id="model">${modelOptions(n.model||S.brain)}</select></label><textarea id="task" maxlength="2500" placeholder="What should this step produce?">${esc(n.task)}</textarea>`:'<p>Put the preceding work in the review queue. A person must approve and publish.</p>';
 modal(`<h2>Step ${i+1}</h2>${form}${button('Save step','vSaveStep',kind+':'+i,'primary')}${wf.nodes[i]?button('Remove','vDrop',i):''}`);
}
function emptyChannels(){
 return `<div class="mesh empty">${glyph('layers')}<h2>No channels yet</h2><p>Add a workspace or connect an authorized account.</p><div class="row">${button('＋ Add channels','vChannels','','primary')}${link('Connections','Connect account')}</div></div>`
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
 const grid=document.querySelector('.mesh');
 if(grid)grid.onpointermove=e=>{const rect=grid.getBoundingClientRect();grid.style.setProperty('--x',e.clientX-rect.left+'px');grid.style.setProperty('--y',e.clientY-rect.top+'px')};
 if($('usage'))usage().catch(()=>show('Usage unavailable'));
 if($('wish'))$('wish').oninput=()=>wf.query=val('wish');
 if($('brief')&&tab==='Chat')$('brief').oninput=()=>document.querySelectorAll('.roomtitle samros-agent,.welcome samros-agent').forEach(a=>a.setAttribute('state',val('brief')?'listening':'idle'));
 if(!Object.keys(options).length)api('brains').then(r=>{options=r.options;if($('designer'))$('designer').innerHTML=modelOptions(S.brain)}).catch(()=>{});
}
async function vAction(op,k){
 const refresh=()=>{close();return draw()};
 switch(op){
 case 'vAuth':show('Complete authorization in the provider window.');try{const r=await api('connect',{service:k});show(r.result);return refresh()}catch(e){close();throw e}
 case 'vProvider':{
 const [n,id,url]=brainsList[+k];
 return modal(`<h2>${brand(id)} ${n}</h2>${+k===0?button('Sign in with ChatGPT','vAuth',n,'primary'):+k===4?'<p>Start Ollama to list installed models in chat.</p>':`<p>Use a provider API key and model ID. Your consumer subscription balance is separate. This session keeps the key in memory until the app quits.</p><input type="password" id="secret" autocomplete="off" placeholder="API key"><input id="remoteModel" placeholder="Model ID">${button('Add to chat','vRemote',n.toLowerCase(),'primary')}`}<a href="${url}">Open ${n} ↗</a>`)}
 case 'vRemote':await api('remote',{provider:k,model:val('remoteModel'),secret:val('secret')});options=(await api('brains')).options;return studioAction('chooseBrain')
 case 'vMail':{
 const mail=await api('connect',{service:'Gmail inbox'});$('mail').innerHTML=items(mail.mail.map(v=>`<div class="cell"><span>${esc(v.Subject)}<small>${esc(v.From)}</small></span></div>`))||'No messages';return}
 case 'vContact':{
 const c=S.contacts.find(r=>r.id===k)||{};return modal(`<h2>Contact</h2><input id="cn" value="${esc(c.name)}" placeholder="Name"><input id="ce" value="${esc(c.email)}" placeholder="Email"><select id="cs">${items(['Lead','Active','Past'].map(x=>option(x,x,x===c.stage)))}</select>${button('Save','vContactSave',k)}`)}
 case 'vContactSave':await api('newContact',{id:k,name:val('cn'),email:val('ce'),stage:val('cs')});return refresh();
 case 'vThread':room=S.threads[k].room;cid=S.threads[k].cid;return go('Chat');
 case 'vChannels':return modal(channelForm());
 case 'vList':return modal('<h2>Scheduled workflows</h2>'+agenda(S.plans.filter(p=>['scheduled','running'].includes(p.state))));
 case 'vTrigger':{
 const t=wf.trigger||{};return modal(`<h2>Time trigger</h2><label>Channel<select id="target">${channelOptions(t.cid||cid||1)}</select></label><label>First run<input type="datetime-local" id="startAt" value="${t.when||localDate(new Date(Date.now()+3600000)).slice(0,16)}"></label><select id="cadence">${items([[0,'Once'],[1,'Daily'],[7,'Weekly'],[30,'Every 30 days']].map(([i,v])=>option(i,v,i===t.repeat)))}</select>${button('Save trigger','vTime','','primary')}`)}
 case 'vTime':if(!val('startAt'))throw Error('Choose a date');wf.trigger={cid:+val('target'),when:val('startAt'),repeat:+val('cadence')};return refresh();
 case 'vStep':return modal('<h2>Add a step</h2>'+button('AI · Write or research supplied material','vKind','draft')+button('Video · Render a vertical clip','vKind','video')+button('Publishing · Request review','vKind','review'));
 case 'vKind':return stepForm(wf.nodes.length,k);
 case 'vEdit':return stepForm(+k,wf.nodes[k].kind);
 case 'vDrop':wf.nodes.splice(+k,1);return refresh();
 case 'vSaveStep':{
 const [kind,i]=k.split(':');if(kind==='draft'&&!val('task')||kind==='video'&&!val('source'))throw Error('Enter a task or choose a video from Library');
 wf.nodes[+i]=kind==='draft'?{kind,model:val('model'),role:val('worker'),task:val('task')}:kind==='video'?{kind,file:val('source'),length:+val('seconds')}:{kind};return refresh();}
 case 'vReset':wf={nodes:[],trigger:null,name:'',query:''};return refresh();
 case 'vRun':{
 const t=wf.trigger;if(!confirm('Schedule '+wf.nodes.length+' steps for '+channel(t.cid)+'? Selected cloud models receive tasks, earlier outputs and channel preferences.'))return;
 await api('workflow',{nodes:wf.nodes,cid:t.cid,due:Date.parse(t.when)/1000,repeat:t.repeat,brief:wf.name||wf.nodes[0].task||'Video workflow'});cid=t.cid;show('Workflow scheduled');return vAction('vReset');}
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
