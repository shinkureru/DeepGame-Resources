import importlib.util,json,shutil,tempfile,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('resources',ROOT/'tools/resources.py');res=importlib.util.module_from_spec(spec);spec.loader.exec_module(res)
class ResourceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):cls.r,cls.by=res.load_registry(ROOT)
    def test_registry_and_upstream(self):self.assertGreaterEqual(len(self.by),40);self.assertEqual(sum(e['status']=='ready' for e in self.by.values()),12)
    def test_nonpixel(self):
        found=res.route(self.r,'我需要非常華麗非像素的劍氣和戰鬥特效',engine='react',category='vfx')
        self.assertEqual(found[0]['id'],'cinematic-vfx');self.assertNotIn('pixelfx',[x['id'] for x in found])
    def test_pixel(self):
        found=res.route(self.r,'像素風的魔法劍氣特效',engine='canvas',category='vfx')
        self.assertEqual(found[0]['id'],'pixel-vfx')
    def test_mobile_audio(self):
        found=res.route(self.r,'我的iPhone一開音樂就很卡，關掉就超順。',engine='web',category='audio')
        self.assertEqual(found[0]['id'],'game-mixer')
    def test_ui(self):
        found=res.route(self.r,'製作遊戲UI、背包、生命條與裝備介面',engine='react',category='ui')
        self.assertEqual(found[0]['id'],'ui-themes')
    def test_no_false_engine_compat(self):
        self.assertFalse(res.route(self.r,'華麗戰鬥特效',engine='unity',category='vfx'))
        refs=res.route(self.r,'華麗特效',engine='unity',category='vfx',include_reference=True)
        self.assertTrue(all(x['status']=='reference' for x in refs))
    def test_reference_not_default(self):
        self.assertFalse(res.route(self.r,'資料集',category='art'))
        self.assertTrue(res.route(self.r,'資料集',category='art',include_reference=True))
    def test_unknown(self):self.assertFalse(res.route(self.r,'烤肉吐司 xxyy'))
    def test_export_closure(self):
        with tempfile.TemporaryDirectory() as td:
            dst=Path(td)/'pack';info=res.export(ROOT,['cinematic-vfx','ui-themes'],dst)
            self.assertEqual(set(info['resources']),{'cinematic-vfx','proton','ui-themes','game-icons-lorc'})
            man=json.loads((dst/'resource-manifest.json').read_text())
            self.assertTrue((dst/'vendor/game-icons/ATTRIBUTION.md').is_file());self.assertTrue((dst/'vendor/proton/LICENSE').is_file())
            self.assertFalse((dst/'vendor/howler').exists());self.assertEqual(len(man['files']),info['files'])
            for path,d in man['files'].items():self.assertEqual(res.digest(dst/path),d['sha256'])
            with self.assertRaises(res.RegistryError):res.export(ROOT,['cinematic-vfx'],dst)
    def test_reference_export_rejected(self):
        with tempfile.TemporaryDirectory() as td:
            for id in ['openvfx','hf-atlas','missing']:
                dst=Path(td)/id
                with self.assertRaises(res.RegistryError):res.export(ROOT,[id],dst)
                self.assertFalse(dst.exists())
    def test_path_escape(self):
        with self.assertRaises(res.RegistryError):res.safe_path(ROOT,'../patch/README.md')
        with self.assertRaises(res.RegistryError):res.safe_path(ROOT,'/etc/passwd')
        with tempfile.TemporaryDirectory() as td:
            p=Path(td);(p/'x').symlink_to(ROOT/'LICENSE')
            with self.assertRaises(res.RegistryError):res.safe_path(p,'x')
    def test_tamper(self):
        with tempfile.TemporaryDirectory() as td:
            p=Path(td)/'r';shutil.copytree(ROOT,p,ignore=shutil.ignore_patterns('.git','__pycache__','.test-output'))
            f=p/'packs/vfx/cinematic.js';f.write_text(f.read_text()+'\n// tampered')
            with self.assertRaises(res.RegistryError):res.load_registry(p)
    def test_cycle(self):
        with tempfile.TemporaryDirectory() as td:
            p=Path(td);r=json.loads(json.dumps(self.r));next(x for x in r['resources'] if x['id']=='proton')['dependencies']=['cinematic-vfx'];(p/'registry.json').write_text(json.dumps(r))
            with self.assertRaises(res.RegistryError):res.load_registry(p,verify=False)
if __name__=='__main__':unittest.main()
