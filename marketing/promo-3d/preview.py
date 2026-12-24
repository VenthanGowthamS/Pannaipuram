import sys,base64
from playwright.sync_api import sync_playwright
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
ts=[float(x) for x in sys.argv[2].split(',')];ph=[x for x in sys.argv[1].split(',') if x!='-']
with sync_playwright() as p:
    b=p.chromium.launch(args=A);g=b.new_page()
    g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.text[:200]) if m.type=='error' else 0)
    g.goto('http://127.0.0.1:8123/film.html');g.wait_for_function('window.ready',timeout=150000)
    g.evaluate('a=>init(a[0],a[1])',[ph,sys.argv[3]=='1'])
    for t in ts: open(f't_{t:05.2f}.jpg','wb').write(base64.b64decode(g.evaluate('t=>draw(t)',t).split(',')[1]))
