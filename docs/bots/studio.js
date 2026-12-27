'use strict';
const glyph=(id,cls='ico')=>`<i aria-hidden="true" class="${cls}" style="--icon:url('/bots/icons/${id}.svg')"></i>`;
let room='sam',day=localDate().slice(0,10),options={},threadKey='',lastFeed='';
const brainName=()=>options[S.brain]||({codex:'ChatGPT · Codex',default:S.engine+' · studio',custom:'Custom AI'}[S.brain]||S.brain);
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
 <section class="conversation"><div class="between roomtitle"><div class="row">${team?glyph('users'):icon(room)}<div><h3>${esc(name)}</h3><p>${team?members(team).map(k=>roles[k].name).join(' → '):esc(roles[room].title)} · ${esc(channel(cid||1))}</p></div></div>
 ${button(brainName(),'chooseBrain')}</div>
 <div id="feed"></div>
 <div class="write"><textarea maxlength="10000" id="brief" rows="2" aria-label="Message" placeholder="Message ${esc(name)}…"></textarea><div class="between"><small>${S.paused?'Schedules paused · messages will wait':team?'One response per member in order':'Enter to send · Shift + Enter for a new line'}</small><button class="primary" data-do="submitChat">Send ${glyph('send-horizontal')}</button></div></div></section></div>`;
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
   if(!m.role)return s+`<p>${esc(m.status)} · ${when(m.due)}</p>`;
   return s+`<div class="response">${icon(m.role,m.state==='running'?'thinking':'idle')}<div><b>${esc(roles[m.role].name)}</b><small>${when(m.due)}</small><div class="reply">${esc(m.result||(m.state==='running'?'Thinking…':m.state)).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>')}</div>${m.state==='done'?button('Save to library','export',m.job):''}</div></div>`;
 }))||`<div class="welcome">${icon(roles[room]?room:'sam')}<h2>${roles[room]?'Hey, I’m '+esc(roles[room].name)+'.':esc(S.rooms.find(r=>r.id===room).name)}</h2><p>${roles[room]?esc(roles[room].task):'Send a message to start collaborating.'}</p></div>`;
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
 ...Object.entries({'Slack':'hash','WeChat':'wechat','WeCom':'messages-square','Signal':'signal','Google Chat':'googlechat','Microsoft Teams':'video','Matrix':'matrix','Mattermost':'mattermost','LINE':'line','SMS':'smartphone','BlueBubbles':'message-circle','Email':'mail','IRC':'hash','ntfy':'ntfy','SimpleX':'network','Photon':'radio','Webhook':'webhook','A2A':'cable','Buzz':'radio','Raft':'network'}).map(([a,b])=>[a,b,'hermes'])];
function connections(){
 return pane('AI brain',`<div class="between"><h2>${esc(brainName())}</h2>${button('Choose brain','chooseBrain','','primary')}</div><p>Direct and group chats use this provider. Scheduled drafts run through ${esc(S.engine)} locally. Cloud chats send your message, channel name, style and recent conversation to the selected provider. Private guide files stay local.</p><div class="row">${button('Use Ollama for schedules','engine','ollama')}${S.hermes?button('Use Hermes for schedules','engine','hermes'):''}</div>`)+
 pane('Connections',`<input id="searchApps" type="search" placeholder="Search messaging, social and productivity apps…"><div class="services">${items(services.map(([name,id,type],i)=>`<button class="service" data-do="service" data-key="${i}" style="--h:${(i*57+303)%360}">${glyph(id)}<span>${name}<small>${type==='creator'?'MCP · setup required':type==='bridge'?'Phone bridge · setup':name.startsWith('We')?'Hermes plugin · external':'Hermes gateway · external'}</small></span></button>`))}</div>`)+
 pane('Local MCP tools',`<p>Only run tools from servers you trust.</p>${button('Discover configured tools','mcp')}<div id="servers"></div>`);
}
function initStudio(){
 if($('feed')){
   feed().catch(e=>show(e.message));
   $('brief').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();document.querySelector('[data-do="submitChat"]').click();}};
   $('brief').focus();
 }
 if($('searchApps'))$('searchApps').oninput=()=>document.querySelectorAll('.service').forEach(b=>b.style.display=b.innerText.toLowerCase().includes(val('searchApps').toLowerCase())?'':'none');
}
async function studioAction(op,key){
 switch(op){
 case 'openRoom':room=key;return draw();
 case 'makeRoom':return modal(`<h2>New group</h2><input id="roomName" placeholder="Group name" maxlength="60"><p>Select your team in speaking order.</p><div id="speakers"></div><div class="services">${items(Object.entries(roles).map(([id,r])=>`<label class="row"><input type="checkbox" name="crew" value="${id}">${icon(id)}${r.name}</label>`))}</div>${button('Create group','createRoom','','primary')}`);
 case 'createRoom':room=(await api('room',{name:val('roomName'),crew:[...document.querySelectorAll('[name=crew]:checked')].sort((a,b)=>+a.dataset.order- +b.dataset.order).map(e=>e.value)})).id;close();return draw();
 case 'submitChat':{
   if(!val('brief'))return;
   const input=$('brief');await api('message',{room,brief:input.value});input.value='';await feed();if($('feed'))$('feed').scrollTop=$('feed').scrollHeight;input.focus();return;
 }
 case 'chooseBrain':
 options=(await api('brains')).options;
 return modal(`<h2>Choose a chat brain</h2><p>ChatGPT uses Codex on this computer. Cloud models receive recent chat context and channel style. Your provider’s usage limits apply.</p>${items(Object.entries(options).map(([id,n])=>button((id===S.brain?'✓  ':'')+(id==='default'?'Studio default · '+S.engine:n),'setBrain',id)))}<p>To add another model, install it in Ollama or configure an HTTPS provider with an OpenAI-compatible chat endpoint.</p><a href="https://github.com/bandaripavanbabu/samros-bots#chat-providers">Provider setup ↗</a>`);
 case 'setBrain':{
 const draft=$('brief')?.value;await api('brain',{value:key});close();await draw();if(draft&&$('brief'))$('brief').value=draft;return;
 }
 case 'service':{
 const [name,id,type]=services[+key];
 const guide=name==='Instagram'?'Use a professional Instagram account. Authorize your Meta app with Instagram Login and grant basic access and content publishing. Configure IG_USER_ID, IG_GRAPH_VERSION and IG_TOKEN outside SAMROS. Add creator_tools.py to MCP, then discover tools. Prepare a Reel with a reachable HTTPS video, check its status and confirm the destination ID before publishing. For read-only views, use the username as the channel name. Follow the Instagram instructions for the per-channel environment variables, then choose Sync views in Channels.':type==='creator'?'Authorize a Google Desktop OAuth client and configure creator_tools.py as a local MCP server.':type==='bridge'?'Run the matching SAMROS bridge with your allowed sender ID and provider credentials. Keep your computer awake.':'This is an external Hermes integration. Set it up in the Hermes gateway. Messages there do not sync into SAMROS chats.';
 const url=name==='Instagram'?'https://github.com/bandaripavanbabu/samros-bots#instagram':type==='hermes'?'https://hermesagent.com/docs/user-guide/messaging/'+(name==='WeChat'?'weixin':''):'https://github.com/bandaripavanbabu/samros-bots#'+(type==='bridge'?'phone-bridges':'optional-mcp-tools');
 return modal(`<h2>${glyph(id)} ${name}</h2><p>${guide}</p><a href="${url}">Open setup guide ↗</a>`);}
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
