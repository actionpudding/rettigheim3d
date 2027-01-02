// Run with Acorn 8 on NODE_PATH. Check text literals even in inactive branches.
const fs=require('node:fs'),acorn=require('acorn')
function inventory(file){
  const values=new Map()
  function visit(n,property=false){
    if (!n?.type) return
    const text=property&&n.type==='Identifier'?n.name:n.type==='Literal'?n.value:n.type==='TemplateElement'?n.value.cooked:null
    if(typeof text==='string' && /[a-zA-ZäöüßÄÖÜ]{2}/.test(text)){
      const key=text.replaceAll('../spiel/media/','media/').replaceAll('V0.106','V0.107a').replaceAll('3d-v106-','3d-v107a-')
      if(key.length>=6)values.set(key,(values.get(key)||0)+1)
    }
    for(const child of Object.values(n)){
      if(Array.isArray(child))child.forEach(x=>visit(x))
      else if(typeof child==='object')visit(child,n.type==='Property'&&n.key===child)
    }
  }
  // Resolve the two now configurable UI strings at the shipped defaults.
  const source=fs.readFileSync(file,'utf8')
    .replace('<script src="catalog.js"></script>',()=>'<script>'+fs.readFileSync(require('path').join(require('path').dirname(file),'catalog.js'),'utf8')+'</script>')
    .replace('<script src="geo/network.js"></script>',()=>'<script>'+fs.readFileSync(require('path').join(require('path').dirname(file),'geo/network.js'),'utf8')+'</script>')
    .replace('max="${Balance.maxAttribute}"','max="5"')
    .replace('"Genau " + Balance.budget + " Attributpunkte','"Genau 10 Attributpunkte')
  for(const [,body] of source.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))
    visit(acorn.parse(body,{ecmaVersion:'latest'}))
  return values
}
const original=inventory('../spiel106/index.html'),next=inventory('index.html')
console.log('distinct literals',original.size,next.size)
for(const [key,n] of original)if(n>(next.get(key)||0)){
  if(key.startsWith('<h3>Unterwegs auf Augenhöhe</h3>')&&[...next.keys()].some(s=>s.startsWith('<h3>Unterwegs auf Augenhöhe</h3>')&&s.includes('persönliche Erkundungskarte'))){
    console.log('Updated Ego instructions',n);
    continue
  }
  console.log(n-(next.get(key)||0),JSON.stringify(key.slice(0,125)))
  process.exitCode=1
}
