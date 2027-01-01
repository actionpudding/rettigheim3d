'use strict';
function createActorFactory(B,scene){
  const sources=new Map();
  // One merged, vertex-coloured low-poly model per outfit. All zombies share a source.
  function model(color,zombie){
    const key=zombie?'undead':color;
    if(sources.has(key))return sources.get(key);
    const parts=[];
    function box(w,h,d,x,y,z,tint,angle=0){
      const mesh=B.MeshBuilder.CreateBox('part',{width:w,height:h,depth:d},scene);
      mesh.position.set(x,y,z);
      mesh.rotation.x=angle;
      const rgb=B.Color3.FromHexString(tint);
      const colors=[];
      for(let i=0;i<mesh.getTotalVertices();i++)colors.push(rgb.r,rgb.g,rgb.b,1);
      mesh.setVerticesData(B.VertexBuffer.ColorKind,colors);
      parts.push(mesh);
    }
    const coat=zombie?'#8f9940':color, skin=zombie?'#bbd484':'#ffce99';
    for(const s of [-1,1]){
      box(.29,.83,.36,s*.2,.42,0,'#1c2936');
      box(.26,.8,.29,s*.54,1.26,zombie?.4:.06,coat,zombie?-1.35:-.21);
      box(.24,.22,.24,s*.54,zombie?1.19:.85,zombie?.82:.13,skin);
    }
    box(.85,.96,.53,0,1.23,0,coat);
    box(.71,.64,.65,0,2,zombie?.17:0,skin);
    box(.78,.22,.72,0,2.29,zombie?.17:0,zombie?'#443e2a':'#202b31');
    box(.52,.11,.08,0,2,zombie?.49:.32,zombie?'#ef3420':'#28202b');
    box(.62,.68,.28,0,1.34,-.32,zombie?'#565632':'#794934');
    const master=B.Mesh.MergeMeshes(parts,true);
    // Tabletop pieces stay legible in front of steep roofs.
    master.renderingGroupId=1;
    master.isPickable=false;
    const mat=new B.StandardMaterial(key,scene);
    mat.specularColor=B.Color3.Black();
    mat.emissiveColor=new B.Color3(.43,.43,.43);
    master.material=mat;
    master.isVisible=false;
    sources.set(key,master);
    return master;
  }
  return model;
}
