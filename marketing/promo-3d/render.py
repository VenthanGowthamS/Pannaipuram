import sys,base64,subprocess,os,time
from playwright.sync_api import sync_playwright
from shoot_args import A
SC=[(0,7.2,'v'),(7.2,12,'thatha'),(12,21.6,'v'),(21.6,26.4,'amma'),(26.4,31.2,'auto'),(31.2,36,'acting'),(36,40.8,'paatti'),(40.8,45.6,'v'),(45.6,50.4,'kids'),(50.4,55.2,'fb'),(55.2,60,'all'),(60,66,'v')]
os.makedirs('out',exist_ok=True)
ids=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else list(range(12))
with sync_playwright() as p:
    b=p.chromium.launch(args=A);g=b.new_page();g.set_default_timeout(180000);g.on('pageerror',lambda e:print('ERR',e))
    g.goto('http://127.0.0.1:8123/film.html');g.wait_for_function('window.ready')
    g.evaluate('a=>init(a[0],a[1])',[[SC[i][2] for i in ids if SC[i][2]!='v']+(['bus'] if 2 in ids else []),any(SC[i][2]=='v' for i in ids)])
    for i in ids:
        a,z=round(SC[i][0]*30),round(SC[i][1]*30);t0=time.time()
        ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','medium','-crf','21','-maxrate','4M','-bufsize','8M','-g','60','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-threads','1','-video_track_timescale','15360',f'out/s{i}.tmp.mp4'],stdin=subprocess.PIPE)
        for f in range(a,z): ff.stdin.write(base64.b64decode(g.evaluate('t=>draw(t)',(f+.01)/30).split(',')[1]))
        ff.stdin.close();assert ff.wait()==0;os.rename(f'out/s{i}.tmp.mp4',f'out/s{i}.mp4');print(i,z-a,'frames',round(time.time()-t0),'s',flush=True)
