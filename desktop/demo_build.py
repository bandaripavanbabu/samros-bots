"""Bundle the desktop views with a local-only example data source for the public site."""
import json,re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
site=root/'docs'
bots=site/'bots'
markup=(site/'desktop.html').read_text()
markup=markup[:markup.index('<link')]+'''<style>'''+''.join((bots/(n+'.css')).read_text() for n in ['tokens','desktop','studio','workbench','canvas5']).replace('./fonts/','bots/fonts/')+'''</style><script defer src="bots/characters.js"></script><script defer src="bots/play5.js"></script>'''+markup[markup.index('</head>'):]
(bots/'embed5.js').write_text('document.querySelector("#playground").srcdoc='+json.dumps(markup)+';\n')
icons={}
for f in (bots/'icons').glob('*.svg'):
    v=f.read_text()
    v=v[v.index('<svg'):].replace('<svg\n','<svg ')
    v=re.sub(r'<title>.*?</title>','',v,flags=re.S)
    if 'fill=' not in v[:v.index('>')]:v=v.replace('<svg ','<svg fill="currentColor" ',1)
    icons[f.stem]=v.replace('<svg ','<svg aria-hidden="true" ',1)
js=(root/'desktop/demo.js').read_text()+'\n'+ '\n'.join((bots/(n+'.js')).read_text() for n in ['desktop','studio','workbench','canvas5'])
a=js.index('async function api(')
js=js[:a]+'async function api(op,data={}){return demoAPI(op,data)}\n'+js[js.index('function jobs(',a):]
a=js.index('const glyph=')
js=js[:a]+'const demoGlyphs='+json.dumps(icons)+''';
const glyph=(id,cls='ico')=>`<i class="${cls}" style="mask:none;background:none;display:inline-flex;align-items:center;justify-content:center">${(demoGlyphs[id]||demoGlyphs.activity).replace(/( |^)(width|height)="[^"]*"/g,'$1$2="100%"')}</i>`;
'''+js[js.index('let room=',a):]
js=js.replace("document.documentElement.dataset.theme=localStorage.studioTheme||'dark'","document.documentElement.dataset.theme='dark'").replace('localStorage.studioTheme=document.documentElement.dataset.theme;', '')
js=js.replace("fetch('bots/roles.json').then(r=>r.json())","Promise.resolve("+(bots/'roles.json').read_text()+")")
js=js.replace('if(tab===page)await draw();else location.hash=page;', 'demoTab=page;await draw();').replace("tab=Object.hasOwn(screens,location.hash.slice(1))?location.hash.slice(1):'Chat';","tab=demoTab;parent.postMessage(tab,parent.location.origin);").replace("history.replaceState(null,'','#Chat');await draw();","demoTab='Chat';await draw();")
js=js.replace("   $('brief').focus();","   if(!window.SAMROS_DEMO)$('brief').focus();")
js=js[:js.index(" case 'vProvider':")]+ " case 'vProvider':case 'vRemote':return demoOnly();\n"+js[js.index(" case 'vMail':"):]
js=js[:js.index(" case 'xFeeds':")]+ " case 'xFeeds':case 'xTrack':case 'xRefresh':return demoOnly();\n"+js[js.index(" case 'xMoreModels':"):]
js=js[:js.index('function appConnect(key)')]+ 'function appConnect(){demoOnly()}\n'+js[js.index('let wf='):]
(bots/'play5.js').write_text("let demoTab='Chat';\n"+js)
