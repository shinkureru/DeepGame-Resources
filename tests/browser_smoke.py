"""Actual Chromium smoke test. Optional dependency: playwright (test-only)."""
import io,os,random,struct,threading,wave,time
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class Server(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,*args):pass
def wav(seconds=.8):
    r=random.Random(7);f=io.BytesIO()
    with wave.open(f,'wb') as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(16000)
        w.writeframes(b''.join(struct.pack('<h',r.randint(-700,700)) for _ in range(int(16000*seconds))))
    return f.getvalue()
def main():
    s=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=s.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{s.server_port}'
    out=ROOT/'.test-output';out.mkdir(exist_ok=True)
    errors=[];remote=[];failed=[]
    with sync_playwright() as p:
        opts={'args':['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-proxy-server']}
        if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
        b=p.chromium.launch(**opts)
        state=lambda:page.evaluate('window.deepGameLab.state')
        page=b.new_page(viewport={'width':1440,'height':1050},reduced_motion='reduce')
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.on('request',lambda r:remote.append(r.url) if not r.url.startswith((url,'data:','blob:')) else None)
        page.on('response',lambda r:failed.append(f'{r.status} {r.url}') if r.status>=400 else None)
        def wait(expr,timeout=10):
            deadline=time.monotonic()+timeout
            while time.monotonic()<deadline:
                if page.evaluate(expr):return
                page.wait_for_timeout(20)
            raise AssertionError('Timeout: '+expr+' / '+str(state())+' / '+str(errors))
        page.goto(url+'/examples/lab/');wait('!!window.deepGameLab')
        assert not state()['active'] and not state()['audio']['enabled']
        print('PASS initial stopped/muted under reduced motion')
        for mode in ['hd','pixel']:
            page.click('#mode-'+mode)
            for key in ['slash','lightning','plasma','rune','heal','fire']:
                page.click(f'[data-effect={key}]')
                wait('window.deepGameLab.state.time > 0.18')
                page.click('#pause');st=state();before=page.locator('#stage').evaluate('(c)=>c.toDataURL()')
                page.wait_for_timeout(100);assert state()['paused'] and state()['time']==st['time']
                assert before==page.locator('#stage').evaluate('(c)=>c.toDataURL()')
                assert st['selected']==key and st['mode']==mode
                if key=='lightning' and mode=='hd':
                    page.click('#pause');wait('window.deepGameLab.state.time > .55');page.click('#pause');page.screenshot(path=str(out/'lightning.jpg'),quality=84)
                if key=='slash' and mode=='hd':page.screenshot(path=str(out/'cinematic.jpg'),quality=84)
                if key=='plasma' and mode=='pixel':page.screenshot(path=str(out/'pixel.jpg'),quality=84)
            print('PASS six '+mode+' effects with pause/resume')
        for theme in ['astral','pixel','ember']:
            page.click(f'#themes button[data-theme={theme}]');assert page.locator('#ui-preview').get_attribute('data-theme')==theme
        page.click('[data-item="2"]');page.click('#equip');assert page.locator('#hp').get_attribute('aria-valuenow')=='100'
        page.click('#reset-ui');assert page.locator('#hp').get_attribute('aria-valuenow')=='78'
        assert page.locator('#ready-art img').count()==12
        assert page.locator('#ready-art img').evaluate_all('(imgs)=>imgs.every(i=>i.complete&&i.naturalWidth>0)')
        print('PASS skins, actual CC0 art, inventory, HP update/reset')
        dims=page.evaluate("async()=>{const i=new Image();i.src='../../packs/atlases/slash.png';await i.decode();return [i.naturalWidth,i.naturalHeight]}")
        assert dims==[816,416]
        print('PASS bundled transparent sprite atlas decodes')
        page.click('#audio-toggle');wait('window.deepGameLab.state.audio.activeAmbience===2')
        page.click('#scenes [data-scene=boss]');page.wait_for_timeout(350);a=state()['audio'];assert a['scene']=='boss' and a['layerVolumes']['storm']>a['layerVolumes']['wind']
        for key in ['slash','impact','arc','heal','click']:page.click(f'[data-sound={key}]')
        wait('window.deepGameLab.state.audio.loadedSfx===5')
        print('PASS actual Howler WebAudio decoding for two ambience loops and five jsfxr effects; boss crossfade')
        for name in ['calm','combat']:
            page.locator('#'+name+'-track').set_input_files({'name':name+'.wav','mimeType':'audio/wav','buffer':wav()})
            wait('document.querySelector("#audio-status").textContent.includes("載入成功")')
        page.click('#start-tracks');wait('window.deepGameLab.state.audio.playingTracks===2')
        page.locator('#combat-track').set_input_files({'name':'mismatch.wav','mimeType':'audio/wav','buffer':wav(1.2)})
        wait('document.querySelector("#audio-status").textContent.includes("載入成功")');page.click('#start-tracks')
        assert 'same duration' in page.locator('#audio-status').inner_text()
        page.click('#clear-tracks');assert state()['audio']['tracks']==0
        page.click('#audio-toggle');assert state()['audio']['ambient']==0 and not state()['audio']['enabled'] and state()['audio']['voices']==0
        print('PASS two local test-noise loops, mismatch rejection, removal and mute cleanup')
        # No remote network used by the actual page.
        for size in [390,320]:
            page.set_viewport_size({'width':size,'height':844});page.wait_for_timeout(100)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
            assert page.locator('#trigger').is_visible()
            if size==390:page.screenshot(path=str(out/'mobile.jpg'),quality=80,full_page=True)
        print('PASS 390px and 320px mobile viewport without horizontal overflow')
        assert not errors,errors;assert not remote,remote;assert not failed,failed
        print('PASS no page errors, failed requests or external requests')
        b.close()
    s.shutdown()
if __name__=='__main__':main()
