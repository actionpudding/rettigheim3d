"""Pass URLs of the V0.104 and V0.105. Synthetic cases in disposable browser contexts only."""
from playwright.sync_api import sync_playwright
import json,sys
from pathlib import Path
BOOT="""() => {
 new92();start();if(draft92)begin92();
 for(let i=0;i<8;i++)document.querySelector('#intro1005 .skip')?.click();
}"""
TEST="""() => {
 const data={},p=players[current],check=(name,value)=>{data[name]=JSON.parse(JSON.stringify(value))};
 check('graph',nodes.map(n=>[n.id,n.x,n.y,[...n.adj],buildings[n.id]?.name||'']));
 check('rules',[events,buildings,weapons,attrs,loot,specialTypes].map(v=>JSON.stringify(v,(k,val)=>k==='image'?'':val)));
 check('player',[p.name,p.a,p.pos,p.hp,p.en,p.inf,p.inv,phase,round]);
 check('dice',p.a.map((_,i)=>Array.from({length:20},(_,w)=>probe49(p,i,w+1,14))));
 check('clock',[0,1,16,24,32,maxRounds1055()].map(i=>clockLabel1065a(i)));
 window.alert=s=>check('logic',s.split('Zombie-Zielwert')[0]);
 document.querySelectorAll('button').forEach(b=>{if(b.textContent==='Logiktests V1.066')b.click()});
 zombies=[];
 check('routes',[1,2,3,4,5,6].map(n=>{
   phase='move';remaining=n;render();
   return [...document.querySelectorAll('.route927')].map(e=>e.id).sort()
 }));
 phase='roll';remaining=0;render();
 check('inventory',[giveMission994(p,'Werkzeugkasten'),giveMission994(p,'Werkzeugkasten'),p.inv]);
 check('tasks',[alexTask1010(),forestTask1014('Krissi'),forestTask1014('Jürgen'),forestReady1014()]);
 for(const name of ['Krissi','Jürgen']){
   const person=campaign.story925.people[name]??={};
   person.phone=true;person.side938={status:'Erfüllt'};
 }
 check('forest',[forestReady1014(),forestTask1014('Krissi')]);
 campaign.escapeUsed1065={174:true};
 check('forestUsed',forestReady1014());
 round=1;p.pos=106;heli1013().called=true;giveMission994(p,'Signalrakete');render();
 const signal=Array.from($('campaignPanel').querySelectorAll('button')).find(b=>/Signalrakete zünden/.test(b.textContent));
 if(!signal)throw Error($('campaignPanel').innerText+' missing signal action: '+p.inv);
 signal.click();
 check('heli',[phase,p.inv,heli1013(),campaign.rescue,zombies.filter(z=>z.heli1013).length]);
 phase='done';round=3;endTurn();
 check('landed',[round,heli1013().landed,heli1013().wave]);
 phase='done';round=5;endTurn();
 check('departed',[round,heli1013().departed]);
 p.pos=0;zombies=[{hp:50,pos:14,type:0}];combat=0;
 check('flight',[[...safeFlightPaths1066(p)],fleeThreshold934(p),sightRange1066(p)]);
 strike49(p,zombies[0],20);
 check('hit',[zombies[0].hp,p.en]);
 phase='fight';remaining=3;
 check('escape',[finishFlight1066(p),p.pos,p.en,phase,remaining]);
 p.pos=0;p.hp=0;phase='roll';render();
 check('death',[p.down,p.wakeRound,p.inv,ground[0],phase]);
 round=p.wakeRound-1;phase='done';endTurn();
 check('respawn',[p.pos,p.down,p.hp,p.en,p.inf,p.inside,round]);
 round=maxRounds1055()-1;phase='done';endTurn();
 check('deadline',[phase,clockLabel1065a()]);
 return data
}"""
def run(b,url):
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(url)
 p.evaluate(BOOT)
 result=p.evaluate(TEST)
 assert not errors,errors
 p.close()
 return result
if __name__=='__main__':
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
  orig,port=[run(b,url) for url in sys.argv[1:3]]
  for k in orig:
   if k in ('graph','routes','flight','escape'):
    assert orig[k]==port[k],k
    print(k,'identical')
    continue
   print(k,'OK' if orig[k]==port[k] else 'DIFF',str(port[k])[:140] if k!='logic' else port[k])
   assert orig[k]==port[k],str(orig[k])[:160]
  board=json.loads((Path(__file__).parents[1]/'board.js').read_text().split('=',1)[1].strip()[:-1])
  assert len(port['graph'])==318 and len(orig['graph'])==318
  assert [len(r) for r in port['routes']]==[2,6,12,19,27,38]
  assert port['flight'][1:]==orig['flight'][1:] and port['escape'][0]
  assert port['escape'][2:]==orig['escape'][2:]
  refs={i:(x,y,n) for i,x,y,adj,n in port['graph']}
  assert all(refs[i]==(x,y,n) for i,x,y,adj,n in orig['graph'])
  assert {int(k) for k in board['fields']}=={n[0] for n in port['graph']}
  assert set(board['paths'])=={f'{i}-{j}' for i,x,y,adj,name in port['graph'] for j in adj if i<j}
  assert 'FEHLER' not in port['logic'] and port['forest'][0] and not port['forestUsed']
  assert port['landed'][1] and port['departed'][1] and port['deadline'][0]=='over'
  assert port['death'][0] and not port['respawn'][1]
  assert port['respawn'][2:5]==[100,50,0]
