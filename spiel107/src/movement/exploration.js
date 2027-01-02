// Only confirmed landings may extend a player's record. Neither camera nor
// render callbacks write visits. In particular test teleports are excluded.
const Exploration=(()=>{
  function visit(player,...ids){
    if(rtgTesting||!player)return;
    const known=Array.isArray(player.visited107)?player.visited107:[];
    for(const id of ids)if(Number.isInteger(id)&&BOARD.fields[id]&&!known.includes(id))known.push(id);
    player.visited107=known;
  }
  function restore(){
    if(rtgTesting)return;
    for(const p of players){
      const ids=Array.isArray(p.visited107)?p.visited107:[];
      p.visited107=[];
      visit(p,...ids.filter(i=>Number.isInteger(i)&&BOARD.fields[i]).slice(0,nodes.length),p.pos);
    }
  }
  return Object.freeze({visit,restore});
})();
