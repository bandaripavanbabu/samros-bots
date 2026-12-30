"""Produce the unified kit. Retain coordinator, finance and design skills as optional extensions."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZipInfo
import hashlib,json
root=Path(__file__).resolve().parent
out=root/'docs/bots'
kit=root/'kit'
roles=json.loads((kit/'roles.json').read_text())
names={'kiro':'kito','sora':'sana','vela':'scout','luma':'frame'}
order='sam kiro echo tavi mori rhea mira nilo sora vela lyra basso luma pax'.split()
special={
'mori':('Plan','Media librarian','Organize approved footage, brand rules and reusable assets.','Group the supplied files by project, rights and revision. Identify missing licenses. Return a naming plan and a list of approved reusable assets. Never infer permission.'),
'basso':('Edit','Sound editor','Plan dialogue cleanup, room tone and loudness checks.','Mark dialogue and silence from supplied timecodes. Propose noise cleanup, fades, level checks and accessibility checks. State which measurements are missing. Use licensed sources only.')}
def bundle(key,files):
    with ZipFile(out/(key+'.zip'),'w',compression=ZIP_DEFLATED) as z:
        for path in sorted(files):
            z.writestr(ZipInfo(path.relative_to(kit).as_posix()),path.read_bytes(),compress_type=ZIP_DEFLATED)
        z.writestr(ZipInfo('roles.json'),json.dumps(roles if key=='samros' else {key:roles[key]},indent=2))
for key,old in names.items():
    if old in roles:
        roles[key]=roles.pop(old)
        roles[key]['name']=key.title()
        folder=kit/'agents'/key
        (kit/'agents'/old).rename(folder)
        (folder/'skills'/('samros-'+old)).rename(folder/'skills'/('samros-'+key))
        for p in folder.rglob('*.md'):
            if 'references' not in p.parts:
                p.write_text(p.read_text().replace('samros-'+old,'samros-'+key).replace(old.title(),key.title()))
for key,(group,title,task,method) in special.items():
    if key in roles: continue
    roles[key]=dict(name=key.title(),category=group,title=title,task=task,method=method,guides=[],contract='sr-'+key)
    folder=kit/'agents'/key
    for prefix in ('sr-','samros-'):
        d=folder/'skills'/(prefix+key)
        d.mkdir(exist_ok=True,parents=True)
        (d/'SKILL.md').write_text(f'---\nname: {prefix}{key}\ndescription: {task}\n---\n{method}\nDraft only. Never run commands or send messages.')
    (folder/'SOUL.md').write_text(key.title()+' · '+task)
for other in ['desk','ledger','relay','cover']:
    p=kit/'agents'/other
    if p.exists():
        (kit/'extensions').mkdir(exist_ok=True)
        p.rename(kit/'extensions'/other)
roles={k:roles[k] for k in order}
for key,role in roles.items():
    folder=kit/'agents'/key
    flows=role.get('workflows',{})
    for name in flows:
        assert (folder/'references'/(name+'.md')).is_file()
        if name not in role['guides']:
            role['guides'].append(name)
    draft=folder/'skills'/('samros-'+key)/'SKILL.md'
    marker='\n\n## Crew workflows\n'
    notes='\n'.join('- '+name+' — '+note for name,note in flows.items())
    header=draft.read_text().split('---',2)[1]
    draft.write_text('---'+header+'---\n\n'+role['judgment']+'\n\n'+role['method']+marker+notes+'\n')
(kit/'roles.json').write_text(json.dumps(roles,indent=2))
(out/'roles.json').write_bytes((kit/'roles.json').read_bytes())
launch=out/'launch5.js'
js=launch.read_text()
launch.write_text(js[:js.index('const roles=')]+ 'const roles='+json.dumps(roles,indent=2)+js[js.index(';\nconst logos='):])
for k in [*names.values(),'desk','ledger','relay','cover']:
    (out/(k+'.zip')).unlink(missing_ok=True)
common=[kit/k for k in ('LICENSE','README.md','run.py')]
for key in order:(out/(key+'.zip')).unlink(missing_ok=True)
for key in ['samros']:
    base=kit if key=='samros' else kit/'agents'/key
    bundle(key,set(common+[p for p in base.rglob('*') if p.is_file() and p.suffix in ('.md','.txt')]))
(out/'SHA256SUMS').write_text(''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+f.name+'\n' for f in sorted(out.glob('*.zip'))))
from connectors import call
catalog=call({'op':'bundled'})['entries']
for p in sorted((kit/'agents').glob('*/references/*.md')):
    if p.stem not in {e['name'] for e in catalog}:
        entry={'name':p.stem,'body':p.read_text()[:30000]}
        license_file=p.with_suffix('.LICENSE.txt')
        if license_file.is_file():
            entry['license']=license_file.read_text()
        catalog.append(entry)
(out/'catalog.json').write_text(json.dumps(catalog))
