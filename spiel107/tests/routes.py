"""Actual gameplay BFS, turns, detection, save migration and backward isolation."""
from compare import sync_playwright,sys,BOOT
from urllib.parse import urljoin
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: (print(e.stack[:300]),errors.append(str(e))))
 ev=p.evaluate
 p.goto(urljoin(sys.argv[1],'../spiel106/'))
 ev(BOOT)
 old=ev("""()=>{Object.assign(players[0],{name:'Ada',pos:74,hp:79,inf:22,en:73});phase='move';remaining=4;
   campaign.check104='data';persist();return localStorage.getItem('rettigheim3d-v106-rettigheim-game-v1029')}""")
 assert old
 p.goto(sys.argv[1])
 p.locator('#resume92').tap()
 assert ev("[players[0].name,players[0].pos,players[0].hp,players[0].inf,players[0].en,remaining,phase,campaign.check104]")==['Ada',74,79,22,73,4,'move','data']
 assert ev("players[0].visited107")==[74]
 print(ev("""()=>{
   let cases=0,blocked=[],p=players[0];phase='roll';p.pos=0;
   for(const n of nodes){
     const ds=distances(n.id);
     if(!nodes.every(q=>Number.isFinite(ds[q.id])))throw Error('network');
     if(n.id>=700&&(buildings[n.id]||events[n.id]||specialTypes[n.id]))throw Error('not normal');
     if(n.id<700)continue;
     const z={type:0,pos:n.id,hp:50,target1048:74,memory1048:2};
     zombies=[z];
     walk1048(z);
     if(n.adj.has(0)&&![...n.adj].some(i=>i!==0&&distances(74)[i]<ds[74])){if(z.pos!==n.id)throw Error('church');blocked.push(n.id);continue}
     if(!n.adj.has(z.pos)||distances(74)[z.pos]!==ds[74]-1)throw Error('pursuit '+n.id);
     cases++;
   }
   zombies=[];p.pos=1221;persist();return [nodes.length,cases,blocked,routeCache.size]
 }"""))
 p.reload()
 p.locator('#resume92').tap()
 assert ev('players[0].pos===1221')
 assert ev("localStorage.getItem('rettigheim3d-v106-rettigheim-game-v1029')")==old
 assert not errors
 print('old and new saves OK')
