"""Measure the actual non-black scan line in CSS pixels, separate from WebGL."""
from compare import sync_playwright,sys,BOOT
from urllib.parse import urljoin
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,device_scale_factor=2)
 p.route("**/world.html",lambda r:r.fulfill(body='<body></body>',content_type='text/html'))
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 ev=p.evaluate
 url=sys.argv[1]
 def scan(factor=1,shift=0):
  p.wait_for_timeout(350)
  left,right,z=ev("""()=>{
    const c=document.querySelector('#survey107 canvas'),r=c.width/c.clientWidth;
    const pixels=c.getContext('2d').getImageData(0,c.height/2,c.width,1).data;
    const lit=[];
    for(let i=0;i<pixels.length;i+=4)if(pixels[i])lit.push(i/4);
    return [lit[0]/r-c.clientWidth/2,(lit.at(-1)+1)/r-c.clientWidth/2,c.clientHeight/56]
  }""")
  print('edges',left,right,'radius m',(right-left)/(2*z*factor))
  assert abs(left-shift+25*z*factor)<1 and abs(right-shift-25*z*factor)<1
 def start():
  p.locator('#tgo').click()
  ev("""()=>{$('count').value='2';$('count').dispatchEvent(new Event('change'))}""")
  p.locator('#setup [onclick="start()"]').click()
  ev("zombies=[];render()")
 def check():
  p.locator('#switch3d').tap()
  scan()
  p.mouse.move(350,179);p.mouse.down();p.mouse.move(430,179,steps=4);p.mouse.up()
  scan(1,80)
  p.locator('#in107').tap()
  scan(1.45,116)
  p.locator('#out107').tap()
  scan(1,80)
  p.locator('#back107').tap()
  assert ev('players[0].visited107')==[0]
 p.goto(urljoin(url,'../spiel107/'))
 ev(BOOT)
 ev('players[0].visited107=[0,1053];players[0].pos=1053;persist()')
 old=ev('JSON.stringify(localStorage)')
 p.goto(url)
 p.locator('#resume92').tap()
 assert ev('players[0].visited107')==[0,1053]
 assert ev('s=>Object.entries(JSON.parse(s)).every(([k,v])=>localStorage.getItem(k)===v)',old)
 print('migration OK')
 p.goto(url)
 ev(BOOT)
 check()
 ev('persist()')
 saved=ev('JSON.stringify(localStorage)')
 p.goto(url+'?test=1')
 start()
 check()
 ev('move(1053);current=1;phase="move";remaining=4;render();move(1055);persist()')
 assert ev('players.map(x=>x.visited107)')==[[0,1053],[0,1055]]
 ev('players[0].visited107=[];resume92()')
 assert ev('players.map(x=>x.visited107)')==[[0,1053],[0,1055]]
 ev('FieldMap.open()')
 p.wait_for_timeout(400)
 p.screenshot(path='/tmp/testkarte107a.png',scale='css')
 p.reload()
 start()
 assert ev('players.map(x=>x.visited107)')==[[0],[0]]
 assert ev('JSON.stringify(localStorage)')==saved
 assert not errors,errors[:3]
 print('two independent temporary maps, session resume, reset, regular storage OK')
