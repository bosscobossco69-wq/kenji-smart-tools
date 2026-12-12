"""Run with Python Playwright and Chromium. Only static repository assets are served."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
import shutil

root=Path(__file__).resolve().parent.parent
base='http://localhost:8081/'
def intercept(route):
    url=urlsplit(route.request.url)
    name=url.path.lstrip('/')+('index.html' if url.path.endswith('/') else '')
    asset=(root/name).resolve()
    if (route.request.method=='GET' and route.request.url.startswith(base)
        and asset.is_relative_to(root) and asset.is_file()
        and asset.suffix in {'.html','.js','.mjs','.svg','.css','.png'}
        and name.split('/')[0] not in {'api','tests','scripts','lib','node_modules'}):
        route.fulfill(path=asset,content_type='application/javascript' if asset.suffix in {'.mjs','.js'} else None)
    else:
        route.abort()

p=sync_playwright().start()
b=p.chromium.launch(executable_path=shutil.which('chromium'))
t=b.new_page()
t.route('**/*',intercept)
t.set_default_timeout(3000)
t.set_viewport_size(dict(width=375,height=780))
cases={
'word-counter':"t.value='one two';count();return w.innerText==='2'",
'case-converter':"t.value='test';conv('upper');return t.value==='TEST'",
'json-formatter':"""document.getElementById('in').value='{';fmt(2);await Promise.resolve();return msg.innerText.startsWith(kenjiToolText('Invalid JSON'))""",
'password-generator':"gen();return out.dataset.generated==='true' && out.textContent.length===+len.value",
'age-calculator':"dob.value='07/31/2000';calc();return r.innerText.startsWith(kenjiToolText('You are'))",
'percentage-calculator':"a2.value=5;b2.value=0;calc2();await Promise.resolve();return r2.innerText===kenjiToolText('Cannot divide by zero')",
'tip-calculator':"bill.value=200;calc();return total.innerText.includes('230')",
'unit-converter':"return lr.innerText.includes('39.37')",
'qr':"makeQr();await Promise.resolve();return byId('qr-result').innerText===kenjiToolText('Enter a URL or text first.')",
'whatsapp':"byId('wa-phone').value='60123456789';makeWa();return byId('wa-result').innerText.includes('60123456789')",
'invoice':"biz.value='Copy';qty.value='2 x 55';updateInvoice();return byId('invoice-preview').innerText.includes('110.00') && byId('invoice-preview').innerText.includes('Copy')",
'image':"resizeImage();await Promise.resolve();return byId('image-result').innerText===kenjiToolText('Choose an image first.')"
}
for lang in ['es','ms','th','zh-CN','zh-TW','en']:
 for tool,code in cases.items():
  t.goto(base+'workspace/free-tool.html?tool='+tool+'&lang='+lang)
  frame=t.frames[-1]
  frame.wait_for_function("typeof window.kenjiToolText==='function'")
  assert frame.evaluate("async()=>{"+code+"}")
  assert frame.evaluate("document.documentElement.scrollWidth-innerWidth")<=1
  print('ok',lang,tool)
b.close()
p.stop()
