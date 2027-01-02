"""Real MP3 stream, synthetic voice lifecycle, persistence and fade-out."""
from compare import sync_playwright,sys,BOOT
from pathlib import Path
assert Path('assets/audio/Restrained Pulse.mp3').read_bytes()==Path('../Restrained Pulse.mp3').read_bytes()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('**/world.html',lambda r:r.fulfill(body='<body></body>',content_type='text/html'))
 p.goto(sys.argv[1])
 ev=p.evaluate
 ev(BOOT)
 inspect=lambda:ev("Pulse107.inspect()")
 print('locked',inspect())
 assert inspect()['paused']
 ev("""()=>{let b=document.createElement('button');b.id='listen';b.style='position:fixed;z-index:2147483647;inset:0;width:60px;height:60px';b.onclick=()=>$('audio1057').showModal();document.body.append(b)}""")
 p.locator('#listen').tap()
 p.wait_for_timeout(2500)
 print('playing',inspect(),ev('[sound7,$("game").hidden,document.body.className]'))
 assert inspect()['time']>0 and inspect()['loop'] and inspect()['webAudio']
 ev("""()=>{const v=window.voice=new Audio();Pulse107.watch(v);v.dispatchEvent(new Event('playing'))}""")
 p.wait_for_timeout(750)
 print('voice',inspect())
 assert .06<inspect()['level']<.08
 ev("voice.dispatchEvent(new Event('ended'));$('scenePopup').hidden=false")
 p.wait_for_timeout(400)
 assert inspect()['target']<.08
 ev("""()=>{$('scenePopup').hidden=true;let r=document.querySelector('[data-key=music]');r.value=80;r.oninput()}""")
 p.wait_for_timeout(1850)
 assert .56<inspect()['level']<.59
 p.locator('#pulseMute').check()
 p.wait_for_timeout(1150)
 print('mute',inspect())
 assert inspect()['paused'] and inspect()['target']==0
 p.reload()
 assert p.locator('#pulseMute').is_checked()
 assert ev("document.querySelector('[data-key=music]').value")=='80'
 assert not errors,errors[:4]
