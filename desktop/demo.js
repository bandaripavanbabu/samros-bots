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
