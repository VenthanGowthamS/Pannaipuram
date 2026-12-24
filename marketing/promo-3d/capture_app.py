import json,datetime
from playwright.sync_api import sync_playwright
import os
import subprocess
R=os.path.abspath('../..')
# live data (has real phone numbers): stays in api/, which is git-ignored
os.makedirs('api',exist_ok=True)
for p in ('bus/corridors','bus/all','emergency/contacts','hospital/doctors','hospital/list','services'):
    open('api/'+p.replace('/','_')+'.json','wb').write(subprocess.check_output(['curl','-fsS','-m','90','https://api.pannaipuram.com/api/'+p]))
A={k:open(f'api/{v}.json').read() for k,v in {'/api/bus/corridors':'bus_corridors','/api/bus/all':'bus_all','/api/emergency/contacts':'emergency_contacts','/api/hospital/doctors':'hospital_doctors','/api/hospital/list':'hospital_list'}.items()}
def drv(i,n,v,c): return dict(id=i,name_tamil=n,name_english=None,phone='0000000000',phone_verified=True,vehicle_type=v,coverage_tamil=c,coverage_english=None,schedule_tamil='',is_active=True,photo_url=None)
A['/api/auto/drivers']=json.dumps(dict(success=True,data=[drv(1,'ஆட்டோ ஓட்டுநர் 1','auto','பண்ணைப்புரம்'),drv(2,'ஆட்டோ ஓட்டுநர் 2','auto','தேனி மாவட்டம்'),drv(3,'ஆட்டோ ஓட்டுநர் 3','auto','தேவாரம்'),drv(4,'வேன் ஓட்டுநர் 1','van','தேனி மாவட்டம்')]))
A['/api/acting/drivers']=json.dumps(dict(success=True,data=[dict(drv(i,f'மாற்று ஓட்டுநர் {i}','any',c),license_verified=i<3) for i,c in((1,'பண்ணைப்புரம்'),(2,'தேனி மாவட்டம்'),(3,'எங்க வேண்டுமானாலும்'))]))
A['/api/services']=open('api/services.json').read()
now=datetime.datetime(2026,12,23,1,5,tzinfo=datetime.timezone.utc) # 6:35 IST
def ago(m): return (now-datetime.timedelta(minutes=m)).isoformat().replace('+00:00','Z')
P=[(101,'இன்னைக்கு காலைல தண்ணி வந்திருச்சு','வள்ளுவர் தெருவுல தண்ணி வந்திருச்சு. எல்லாரும் புடிச்சுக்கோங்க.','முருகன்',12,25),(102,'கோவில் தெரு விளக்கு சரி பண்ணிட்டாங்க','ரெண்டு வாரமா எரியாத விளக்கு இப்போ எரியுது. நல்ல விஷயம்.','லட்சுமி',24,120),(103,'பள்ளிக்கூடம் ரோட்ல வேலை நடக்குது','வண்டி எடுத்துட்டு போறவங்க கொஞ்சம் கவனமா போங்க.','செல்வம்',8,300)]
A['/api/bulletin']=json.dumps(dict(success=True,data=[dict(id=i,poster_id=i,status='approved',title_tamil=t,title_english=None,content_tamil=c,content_english=None,image_url=None,link_url=None,name_tamil=n,name_english=None,is_trusted=True,is_official=False,liked_by_me=False,like_count=l,created_at=ago(m)) for i,t,c,n,l,m in P]))
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport=dict(width=375,height=780),device_scale_factor=3,is_mobile=True,has_touch=True,timezone_id='Asia/Kolkata',locale='ta-IN',service_workers='block')
    pg=c.new_page(); pg.clock.install(time=now); 
    import mimetypes,os
    def h(r):
        u=r.request.url.split('?')[0]; path='/'+u.split('/',3)[3]
        if path.startswith('/api/'):
            return r.fulfill(status=200,content_type='application/json',body=A.get(path,'{"success":true,"data":[]}'))
        if 'local.test' in u:
            f=R+path+('index.html' if path.endswith('/') else '')
            if os.path.isfile(f): return r.fulfill(status=200,content_type=mimetypes.guess_type(f)[0] or 'text/plain',body=open(f,'rb').read())
        r.abort()
    pg.route('**/*',h)
    pg.on('pageerror',lambda e:print('ERR',e))
    pg.goto('http://local.test/pwa/'); pg.clock.run_for(6000); pg.wait_for_timeout(500)
    pg.evaluate("location.hash='#more'");pg.clock.run_for(3000);pg.wait_for_timeout(500);pg.evaluate("window.scrollTo(0,document.querySelector('.acting-row').getBoundingClientRect().top+scrollY-250)");pg.wait_for_timeout(300);pg.screenshot(path='more.png')
    print('row',pg.evaluate("(()=>{const r=document.querySelector('.acting-row').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"))
    pg.evaluate("location.hash='#bus'");pg.clock.run_for(1500)
    pg.evaluate("document.querySelector('[data-sheet=feedback]').click()");pg.clock.run_for(1000);pg.wait_for_timeout(300)
    pg.fill('#fb-msg','தேவாரம் பஸ் நேரம் மாறிடுச்சு. கொஞ்சம் திருத்துங்க!');pg.evaluate("document.activeElement.blur()");pg.wait_for_timeout(200);pg.screenshot(path='feedback.png')
    pg.evaluate("document.getElementById('feedback-submit-btn').click()");pg.wait_for_timeout(500);pg.clock.run_for(1500);pg.wait_for_timeout(300);pg.screenshot(path='thanks.png')
    print('ok',pg.evaluate("(()=>{const r=document.getElementById('feedback-success-view').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"))
