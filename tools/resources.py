#!/usr/bin/env python3
"""Offline resource registry, selection and verified selective export. Python 3.10+."""
import argparse,hashlib,json,os,re,shutil,sys,tempfile,unicodedata
from pathlib import Path,PurePosixPath
ROOT=Path(__file__).resolve().parents[1]
class RegistryError(ValueError): pass
def normalize(v): return unicodedata.normalize('NFKC',v).casefold().strip()
def safe_path(root,rel):
    if not isinstance(rel,str) or not rel or '\\' in rel: raise RegistryError('Invalid path')
    p=PurePosixPath(rel)
    if p.is_absolute() or any(x in ('..','.') for x in p.parts) or p.as_posix()!=rel: raise RegistryError('Unsafe path: '+rel)
    q=root
    for part in p.parts:
        q=q/part
        if q.is_symlink(): raise RegistryError('Symlink refused: '+rel)
    if not q.is_file() or not q.resolve().is_relative_to(root.resolve()): raise RegistryError('Unavailable path: '+rel)
    return q
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def load_registry(root=ROOT,verify=True):
    root=Path(root).resolve();r=json.loads((root/'registry.json').read_text(encoding='utf-8'))
    if r.get('schema')!=1: raise RegistryError('Unknown schema')
    by={}
    for e in r['resources']:
        if e['id'] in by or not re.fullmatch(r'[a-z0-9-]+',e['id']): raise RegistryError('Duplicate/invalid id')
        by[e['id']]=e
        if e['status'] not in ('ready','reference') or not e['license'] or not e['source'].startswith('https://'): raise RegistryError('Invalid resource: '+e['id'])
        if e['status']=='ready':
            if not e['paths'] or e['commercial']!='yes-with-license' or e['redistribution']!='include-notices': raise RegistryError('Uncleared ready pack')
        elif e['paths'] or e['dependencies']: raise RegistryError('Reference cannot export local files')
    seen=set()
    def visit(id,stack):
        if id not in by or id in stack: raise RegistryError('Missing dependency or cycle: '+id)
        e=by[id]
        for dep in e['dependencies']:
            if dep not in by or by[dep]['status']!='ready': raise RegistryError('Dependency not ready: '+dep)
            visit(dep,stack|{id})
        for p in e['paths']:
            seen.add(p)
            if p not in r['files']: raise RegistryError('File not in manifest: '+p)
    for id in by: visit(id,set())
    if seen!=set(r['files']): raise RegistryError('Orphan files in manifest')
    if verify:
        for rel,m in r['files'].items():
            p=safe_path(root,rel)
            if p.stat().st_size!=m['bytes'] or digest(p)!=m['sha256']: raise RegistryError('Digest mismatch: '+rel)
        # Independently verify every unchanged upstream file using its Git blob identity.
        up=json.loads((root/'vendor/upstream.json').read_text(encoding='utf-8'))
        listed=set()
        for e in up:
            if e['path'] in listed: raise RegistryError('Duplicate upstream path')
            listed.add(e['path'])
            if e['path'] not in r['files'] or not re.fullmatch('[0-9a-f]{40}',e['ref']): raise RegistryError('Missing upstream evidence')
            b=safe_path(root,e['path']).read_bytes()
            if hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()!=e['sha']: raise RegistryError('Upstream blob mismatch: '+e['path'])
    return r,by
def matches(q,tag):
    tag=normalize(tag)
    if re.fullmatch(r'[a-z0-9 .-]+',tag):
        return re.search(r'(?<![a-z0-9])'+re.escape(tag)+r'(?![a-z0-9])',q) is not None
    return tag in q
def style_intent(q):
    if re.search(r'非像素|不要像素|不使用像素|不用像素|non[- ]pixel|not pixel',q): return 'cinematic'
    if re.search(r'像素風|像素畫|pixel[ -]?art|pixel style',q): return 'pixel'
    if re.search(r'高解析|華麗|cinematic|hand drawn|手繪',q): return 'cinematic'
    if re.search(r'科幻|sci-fi|cyberpunk',q):return 'sci-fi'
    return None
def route(r,query='',*,engine=None,category=None,style=None,include_reference=False):
    q=normalize(query);style=style or style_intent(q);out=[]
    for e in r['resources']:
        if e['status']!='ready' and not include_reference:continue
        if category and e['category']!=category:continue
        engines=e['engines']
        if engine and engine not in engines and 'any' not in engines:continue
        if style and style not in e['styles'] and 'any' not in e['styles']:continue
        hits=[t for t in e['tags'] if matches(q,t)]
        if q and not hits and not matches(q,e['id']) and not matches(q,e['name']):continue
        score=sum(2 if len(normalize(t))>2 else 1 for t in set(hits))
        if matches(q,e['id']):score+=5
        # A runnable adapter is preferred to its infrastructure for a plain request.
        if e['id'] in {'cinematic-vfx','pixel-vfx','ui-themes','game-mixer'}:score+=3
        if style and style in e['styles']:score+=2
        out.append({'id':e['id'],'name':e['name'],'category':e['category'],'status':e['status'],'license':e['license'],'score':score,'match':hits,'source':e['source'],'reason':e['reason'],'dependencies':e['dependencies']})
    return sorted(out,key=lambda x:(x['status']!='ready',-x['score'],x['id']))
def closure(by,ids):
    selected=set()
    def add(id):
        if id not in by or by[id]['status']!='ready':raise RegistryError('Not exportable (unknown/reference): '+id)
        if id in selected:return
        selected.add(id)
        for dep in by[id]['dependencies']:add(dep)
    for id in ids:add(id)
    return selected
def export(root,ids,target):
    root=Path(root).resolve();r,by=load_registry(root);selected=closure(by,ids)
    if not selected:raise RegistryError('Select at least one resource')
    target=Path(target).absolute()
    if target.exists() or target.is_symlink():raise RegistryError('Destination already exists; refusing overwrite')
    if not target.parent.is_dir():raise RegistryError('Destination parent must exist')
    paths=sorted({p for id in selected for p in by[id]['paths']})
    temp=Path(tempfile.mkdtemp(prefix='.deepgame-export-',dir=target.parent))
    try:
        for rel in paths:
            dest=temp/rel;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(safe_path(root,rel),dest)
            if digest(dest)!=r['files'][rel]['sha256']:raise RegistryError('Copy mismatch: '+rel)
        shutil.copyfile(safe_path(root,'LICENSE'),temp/'LICENSE')
        sources=json.loads((root/'vendor/upstream.json').read_text(encoding='utf-8'))
        payload={'schema':r['schema'],'version':r['version'],'resources':[by[id] for id in sorted(selected)],'files':{p:r['files'][p] for p in paths},'upstream':[e for e in sources if e['path'] in paths]}
        (temp/'resource-manifest.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        (temp/'README.md').write_text('DeepGame selective export\n\nKeep all included licenses and attribution. Paths are relative to the export root.\nConsult the original repository docs for adapters and integration.\n\nResources:\n'+'\n'.join('- '+id+' — '+by[id]['license'] for id in sorted(selected))+'\n',encoding='utf-8')
        if target.exists() or target.is_symlink():raise RegistryError('Destination appeared during export')
        os.rename(temp,target)
    except BaseException:
        shutil.rmtree(temp,ignore_errors=True);raise
    return {'output':str(target),'resources':sorted(selected),'files':len(paths)}
def main(argv=None):
    p=argparse.ArgumentParser(description=__doc__);sub=p.add_subparsers(dest='cmd',required=True)
    sub.add_parser('verify');r=sub.add_parser('route');r.add_argument('query',nargs='?',default='');r.add_argument('--engine',choices=['web','react','canvas','phaser','pixi','three','godot','unity','native']);r.add_argument('--category',choices=['vfx','ui','audio','art','engine']);r.add_argument('--style',choices=['cinematic','pixel','fantasy','sci-fi','minimal','any']);r.add_argument('--include-reference',action='store_true')
    e=sub.add_parser('export');e.add_argument('ids',nargs='+');e.add_argument('--out',required=True)
    a=p.parse_args(argv)
    try:
        if a.cmd=='export':result=export(ROOT,a.ids,a.out)
        else:
            reg,by=load_registry(ROOT)
            if a.cmd=='verify':result={'verified':True,'resources':len(by),'ready':sum(e['status']=='ready' for e in by.values()),'files':len(reg['files'])}
            else:result={'query':a.query,'style':a.style or style_intent(normalize(a.query)),'results':route(reg,a.query,engine=a.engine,category=a.category,style=a.style,include_reference=a.include_reference)}
        print(json.dumps(result,ensure_ascii=False,indent=2));return 0
    except (RegistryError,OSError,KeyError,TypeError,json.JSONDecodeError) as exc:
        print('resource error: '+str(exc),file=sys.stderr);return 1
if __name__=='__main__':raise SystemExit(main())
