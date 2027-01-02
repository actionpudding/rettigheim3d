'use strict';
// Supplemental skirts use their own vertices. The official walls stay untouched.
async function loadPlinth(B,scene) {
  const res=await fetch('../spiel107a/assets/plinth.bin');
  if(!res.ok)throw Error('Fundamentdaten fehlen');
  const positions=new Float32Array(await res.arrayBuffer());
  if(!positions.length||positions.length%9)throw Error('Fundamentdaten unvollständig');
  const n=positions.length/3, data=new B.VertexData();
  data.positions=positions;
  data.indices=Uint32Array.from({length:n},(_,i)=>i);
  data.normals=new Float32Array(positions.length);
  B.VertexData.ComputeNormals(positions,data.indices,data.normals);
  data.uvs=new Float32Array(n*2);
  data.colors=new Float32Array(n*4);
  for(let i=0;i<n;i++)data.colors.set([.65,.61,.55,0],4*i);
  return (material,add)=>{
    const mesh=new B.Mesh('Fundamente',scene);
    data.applyToMesh(mesh);
    mesh.material=material;
    mesh.freezeWorldMatrix();
    add(mesh);
  };
}
