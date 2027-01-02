// The parent owns storage, including the in-memory test session. Both map
// renderers consume the same independent switches without changing game state.
window.MapOptions = (() => {
  const key = "rettigheim3d-v107a-map";
  const values = { numbers: true, names: true };
  try {
    const saved = JSON.parse(rtgStorage().getItem(key));
    for (const k of Object.keys(values)) if (typeof saved?.[k] === "boolean") values[k] = saved[k];
  } catch { /* Defaults also work when Safari denies access to storage. */ }
  const options = $("settings947kDialog");
  const section = document.createElement("fieldset");
  section.id = "mapOptions104";
  section.innerHTML = `<legend>Kartendarstellung</legend>
    <label><input id="showNumbers104" type="checkbox">Feldnummern anzeigen</label>
    <label><input id="showNames104" type="checkbox">Gebäudenamen anzeigen</label>`;
  options.querySelector("h3").textContent = "Einstellungen";
  options.insertBefore(section,options.querySelector(".options1050c"));
  const names = el("g",{id:"buildingNames104","pointer-events":"none"},$("board"));
  $("board").insertBefore(names,$("tokens"));
  const labels = new Map();
  for(const n of nodes){
    const g=$("f"+n.id);
    g.querySelector("text").classList.add("fieldNumber104");
  }
  const measure=document.createElement("canvas").getContext("2d");
  measure.font="700 8px system-ui";
  function updateNames(){
    let changed=false;
    for(const n of nodes){
      const name=buildings[n.id]?.name;
      let text=labels.get(n.id);
      if(!name){
        if(text){text.remove();labels.delete(n.id);changed=true}
        continue;
      }
      if(!text){
        text=el("text",{x:n.x,y:n.y+15,"text-anchor":"middle","data-field":n.id},names);
        labels.set(n.id,text);
      }
      if(text.textContent!==name){text.textContent=name;changed=true}
    }
    if(!changed)return;
    const boxes=[];
    for(const [id,text] of labels){
      const n=nodeById[id],w=measure.measureText(text.textContent).width/2+2;
      const candidates=[12,-17,24,-29].map(dy=>({x:n.x,y:n.y+dy,w}));
      const score=b=>boxes.filter(q=>Math.abs(q.x-b.x)<q.w+w&&Math.abs(q.y-b.y)<11).length*100+
        nodes.filter(q=>Math.abs(q.x-b.x)<6+w&&Math.abs(q.y-b.y)<11).length;
      const box=candidates.reduce((a,b)=>score(b)<score(a)?b:a);
      boxes.push(box);
      text.setAttribute("y",box.y+3);
    }
  }
  const inputs={numbers:$("showNumbers104"),names:$("showNames104")};
  function renderOptions(){
    for(const name in inputs)inputs[name].checked=values[name];
    $("board").classList.toggle("noNumbers104",!values.numbers);
    names.style.display=values.names?"":"none";
    $("rtg3dFrame")?.contentWindow?.__rettigheim?.applyOptions(values);
  }
  function set(name,value){
    if(!Object.hasOwn(values,name)||typeof value!=="boolean")return;
    values[name]=value;
    try{rtgStorage().setItem(key,JSON.stringify(values))}catch{}
    renderOptions();
  }
  for(const [name,input] of Object.entries(inputs))input.onchange=()=>set(name,input.checked);
  updateNames();
  renderOptions();
  return Object.freeze({get:()=>({...values}),set,updateNames});
})();
