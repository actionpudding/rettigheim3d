"""Measure the actual overlay with Babylon camera matrices, no additional WebGL draws."""
from compare import sync_playwright,sys,BOOT
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 html=(Path(__file__).parents[1]/'renderer/world.js').read_text()
 p.route('**/renderer/world.js',lambda r:r.fulfill(content_type='application/javascript',body=html.replace('const pieces=createView(ctx);','const pieces=createView(ctx);window.test={...ctx,pieces};')))
 p.goto(sys.argv[1]+'?qa=1')
 p.evaluate(BOOT)
 p.wait_for_function("!!$('rtg3dFrame')?.contentWindow.__rettigheim",timeout=45000)
 p.evaluate("zombies=[];phase='move';remaining=6;render()")
 p.wait_for_timeout(1200)
 f=p.frames[1]
 print(f.evaluate("""()=>{
 const {camera,controls,scene,pieces,canvas,B,roadHeight}=test;
 const s=controls.state(),ids=new Set(),stats=[];
 for(const beta of [.035,.79,1.12]){
  let count=0,limited=0;
  for(let i=0;i<=100;i++){
   const radius=28*(camera.upperRadiusLimit/28)**(i/100);
   controls.apply({...s,radius,beta,alpha:beta===.035?-Math.PI/2:-1.14});
   scene.setTransformMatrix(camera.getViewMatrix(true),camera.getProjectionMatrix(true));
   pieces.draw();
   const markers=pieces.markers;
   for(const a of markers){
    ids.add(a.id);count++;
    const [x,z]=BOARD.fields[a.id];
    const q=B.Vector3.Project(new B.Vector3(x,roadHeight(x,z),z),B.Matrix.Identity(),scene.getTransformMatrix(),new B.Viewport(0,0,canvas.clientWidth,canvas.clientHeight));
    if(Math.hypot(a.x-q.x,a.y-q.y)>.001)throw Error('centre');
    const ratio=2*a.radius/a.width;
    if(ratio<.75)limited++;
    if(beta<1.12&&Math.abs(ratio-.775)>1e-6)throw Error('diameter '+ratio);
    if(!(ratio>0&&ratio<=.80))throw Error('width');
    for(const c of markers)if(c.id<a.id&&Math.hypot(c.x-a.x,c.y-a.y)+.0001<c.radius+a.radius)throw Error('collision');
   }
  }
  stats.push({beta,count,limited});
 }
 controls.apply(s);
 if(ids.size!==679)throw Error('fields '+ids.size);
 return [camera.upperRadiusLimit,ids.size,stats]
 }"""))
 print('errors',errors)
 assert not errors
