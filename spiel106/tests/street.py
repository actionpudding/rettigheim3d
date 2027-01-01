"""Integration in a disposable touch profile. Includes physical taps and a real camera flight."""
from compare import sync_playwright,BOOT,sys
from math import isclose,pi
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
 p.set_default_timeout(60000)
 errors=[]
 p.on('pageerror',lambda e: (print('ERROR',e.stack[:440]),errors.append(str(e))))
 p.on('console',lambda msg:errors.append(msg.text[:240]) if msg.type=='error' else None)
 p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 ev=p.evaluate
 p.goto(sys.argv[1])
 ev(BOOT)
 ready="!!$('rtg3dFrame')?.contentWindow.__rettigheim"
 p.wait_for_function(ready)
 f=p.frames[1]
 fe=f.evaluate
 info=lambda:fe('__rettigheim.inspect()')
 state=lambda:ev('[players[current].pos,phase,remaining]')
 def wait():p.wait_for_function("!StreetWalk.locked()")
 def pose(pos):
  view=info()
  assert view['streetActive'] and view['playerField']==pos
  eye=view['eye']
  assert isclose(eye['height'],1.70)
  assert [eye['x'],eye['z']]==fe('BOARD.fields[%d]'%pos)
  return eye
 def setmove(pos=0,count=4):
  ev(f"""()=>{{
    zombies=[];combat=null;phase='move';remaining={count};players[current].pos={pos};
    $('scenePopup').hidden=true;$('lootPopup').hidden=true;render();
  }}""")
 def select(i):
  ev("RTG3D.selectField(%d)"%i)
  wait()
 f.locator('#egoBtn').tap()
 setmove()
 p.wait_for_timeout(1200)
 eye=pose(0)
 print('Eye',eye)
 assert fe("!__rettigheim.scene.getMeshByName('p0').isEnabled()")
 assert f.locator('#streetPoints').inner_text()=='4 BP'
 p.screenshot(path='/tmp/street-start.png')
 marker=next(m for m in info()['targets'] if m['id']==1053)
 assert isclose(marker['diameter'],fe('BOARD.profiles[1053][0]')*.775)
 frame=p.locator('#rtg3dFrame').bounding_box()
 p.touchscreen.tap(frame['x']+marker['x'],frame['y']+marker['y'])
 wait()
 assert state()==[1053,'move',3],state()
 assert pose(1053)['yaw']==eye['yaw']
 print('field tap, one point, no drift',state())
 cdp=p.context.new_cdp_session(p)
 def drag(x,y,u,v):
  for kind,coords in [('Start',[(x,y)]),('Move',[(u,v)]),('End',[])]:
   cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[dict(id=j+1,x=a+frame['x'],y=b+frame['y']) for j,(a,b) in enumerate(coords)]))
  return pose(1053)
 look=drag(315,165,490,205)
 assert abs(look['yaw']-eye['yaw'])>.4 and abs(look['pitch']-eye['pitch'])>.08,look
 total=0
 for i in range(5):
  yaw=look['yaw']
  look=drag(285,159,510,159)
  total+=(yaw-look['yaw'])%(2*pi)
 assert total>2*pi
 p.wait_for_timeout(500)
 assert pose(1053)==look and state()==[1053,'move',3]
 print('360 and pitch OK')
 for target in ['#focusBtn','#overviewBtn','#egoBtn']:
  f.locator(target).tap()
  assert state()==[1053,'move',3]
 assert pose(1053)==look
 p.locator('#switch3d').tap()
 assert info()['flat'] and state()==[1053,'move',3]
 p.locator('#switch3d').tap()
 assert pose(1053)==look
 ev("RTG3D.selectField(12);$('rtg3dFrame').contentWindow.__rettigheim.setMode('iso')")
 wait()
 assert state()==[1053,'move',3]
 f.locator('#egoBtn').tap()
 print('view changes and cancelled ride OK')
 f.locator('#streetRoads [data-field="789"]').tap()
 wait()
 assert state()==[789,'move',2],state()
 setmove(1054,3)
 f.locator('#streetRoads [data-field="12"]').tap()
 wait()
 assert state()==[12,'move',2],state()
 assert f.locator('#streetRoads button').count()==4
 assert f.locator('#streetSite').inner_text()=='Wohnhaus'
 ev("MapOptions.set('numbers',false);MapOptions.set('names',false)")
 assert f.locator('#streetSite').is_hidden() and '012' not in f.locator('#playerPlace').inner_text()
 ev("MapOptions.set('numbers',true);MapOptions.set('names',true)")
 f.locator('#streetStop').tap()
 assert state()==[12,'done',0],state()
 p.locator('#more').tap()
 assert 'Wohnhaus' in p.locator('#sceneTitle').inner_text()
 print('building, choices, toggles, explicit stop OK')
 p.emulate_media(reduced_motion='reduce')
 setmove(0,1)
 select(12)
 assert state()==[0,'move',1]
 setmove(0,6)
 select(8)
 assert state()==[12,'move',2],state()
 setmove()
 ev('ground[1053]=["Hammer"]')
 select(12)
 assert state()==[1053,'move',3],state()
 ev('delete ground[1053]')
 setmove()
 ev('zombies=[{type:0,hp:50,pos:1053,art919:0}];render()')
 select(12)
 assert state()==[1053,'fight',3],state()
 print('range, junction, ground item and interrupting fight OK')
 setmove(707,3)
 select(23)
 assert state()==[619,'event',2] and ev("!$('scenePopup').hidden"),state()
 print('event before destination OK',ev("$('sceneTitle').innerText"))
 setmove(707,1)
 ev('zombies=[{type:0,hp:1,pos:619,art919:0}];render()')
 select(619)
 assert state()==[619,'fight',0]
 ev("fightResolved('hit',20)")
 assert state()==[619,'event',0] and ev("!$('scenePopup').hidden"),state()
 print('combat on last point, then event OK')
 setmove()
 npc=ev("window.npcTargets937().find(n=>nodeById[n.pos]&&!events[n.pos]&&n.pos!==0)")
 if npc:
  pos=npc['pos']
  start=ev(f"[...nodeById[{pos}].adj][0]")
  setmove(start,2)
  select(pos)
  print('NPC',npc['name'],state(),ev("$('sceneTitle').innerText"))
  assert state()[0]==pos and ev("!$('scenePopup').hidden")
 setmove()
 ev("""()=>{if(players.length===1)players.push({...players[0],name:'B'});
   players[1].pos=199;phase='done';remaining=0;endTurn()}""")
 assert ev("current===1")
 pose(199)
 p.wait_for_timeout(450)
 assert fe("!__rettigheim.scene.getMeshByName('p1').isEnabled()")
 print('active player OK')
 setmove(199,2)
 select(309)
 pose(309)
 setmove(0,5)
 ev("round=65;players[current].inv.push('Taschenlampe');players[current].held='Taschenlampe';render();persist()")
 for _ in range(8):
  p.wait_for_timeout(250)
  ev("document.querySelector('#sms925[open] button')?.click()")
 assert pose(0)['torch']
 p.screenshot(path='/tmp/street-night.png')
 ev("players[current].held=null;render();persist()")
 assert not pose(0)['torch']
 p.wait_for_timeout(700)
 p.screenshot(path='/tmp/street-dark.png')
 print('night and torch OK')
 p.reload()
 p.locator('#resume92').tap()
 p.wait_for_function(ready)
 f=p.frames[1]
 fe=f.evaluate
 pose(0)
 assert state()==[0,'move',5]
 print('preference and save reloaded',state())
 assert not errors,errors[:5]
