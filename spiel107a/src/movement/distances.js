// Only cache the final, immutable adjacency. Intermediate compatibility
// graphs are initialized first and have different shortest paths.
const routeCache = new Map();
let networkReady = false, networkSize;
function nodeByIdLimit(){return networkSize ??= 1+Math.max(...Object.keys(nodeById).map(Number))}
function distances(start) {
  if (routeCache.has(start)) return routeCache.get(start);
  let d = Array(nodeByIdLimit()).fill(Infinity),
    q = [start];
  d[start] = 0;
  for (let i = 0; i < q.length; i++)
    for (let n of nodeById[q[i]].adj)
      if (d[n] === Infinity) {
        d[n] = d[q[i]] + 1;
        q.push(n);
      }
  if (networkReady) {
    if (routeCache.size >= 24) routeCache.delete(routeCache.keys().next().value);
    routeCache.set(start,Object.freeze(d));
  }
  return d;
}
