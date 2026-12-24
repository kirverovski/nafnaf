import pathlib,unittest, tempfile, shutil,sys,json, re
import integrate
ROOT=pathlib.Path(__file__).resolve().parents[2]
ENDPOINT='https://example.apigw.yandexcloud.net/contact-events'
class Test(unittest.TestCase):
    def test_actual_sitemap_and_reversible(self):
        pages=integrate.inventory(ROOT);self.assertEqual(len(pages),614)
        for path,file in pages.items():
            text=file.read_bytes().decode(); existing=integrate.TAG.findall(text)
            if existing:
                self.assertEqual(len(existing),1,path); endpoint=existing[0]; self.assertTrue(integrate.ENDPOINT.fullmatch(endpoint))
                restored=integrate.TAG.sub('',text).replace(' '+endpoint,'')
                new=integrate.patch(restored,endpoint); self.assertEqual(new,text,path)
            else:
                endpoint=ENDPOINT; new=integrate.patch(text,endpoint)
                restored=integrate.TAG.sub('',new).replace(' '+endpoint,''); self.assertEqual(restored,text,path)
            self.assertEqual(integrate.patch(new,endpoint),new)
            self.assertEqual(new.count(integrate.SCRIPT),1)
    def test_scope_and_fail_closed(self):
        with tempfile.TemporaryDirectory() as d:
            root=pathlib.Path(d);(root/'sitemap.xml').write_text('<urlset><url><loc>https://nafnafiki.ru/</loc></url></urlset>');(root/'index.html').write_text('<head></head>');(root/'preview-abc.html').write_text('<head></head>')
            self.assertEqual(integrate.run(root,ENDPOINT,True,root/'pages.json'),(1,1))
            self.assertEqual(integrate.run(root,ENDPOINT,False),(1,0));self.assertEqual((root/'preview-abc.html').read_text(),'<head></head>');self.assertEqual(json.loads((root/'pages.json').read_text()),['/','/index.html'])
            with self.assertRaises(ValueError):integrate.run(root,'https://evil.example/contact-events')
if __name__=='__main__':unittest.main()
