"""Static build. Preserve classic script scope, order, and parser boundaries."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
src=root/'src'
page=(src/'page.html').read_text()
files=json.loads((src/'order.json').read_text())
assert len(set(sum(files,[])))==len(sum(files,[]))
assert set(sum(files,[]))=={str(f.relative_to(src))[:-3] for f in src.rglob('*.js')}
def read(key):return json.loads((root/'geo'/f'{key}.json').read_text())
def compact(value):return json.dumps(value,ensure_ascii=False,separators=(',',':'))
board={k:read(k) for k in ('fields','paths','anchors','profiles','svg')}
network={k:read(k) for k in ('coords','removed')}
graph={i:[] for i in board['fields']}
assert graph.keys()==network['coords'].keys()==board['profiles'].keys()==board['svg'].keys()
assert graph.keys().isdisjoint(network['removed'])
matrix=read('transform')
def paper(x,z):
    return ','.join(str(round(x*a+z*b+c,3)) for a,b,c in zip(*matrix))
edges={}
for k,path in board['paths'].items():
    a,b=k.split('-')
    assert int(a)<int(b) and path[0]==board['fields'][a] and path[-1]==board['fields'][b]
    graph[a].append(int(b))
    graph[b].append(int(a))
    edges[k]='M'+' L'.join(paper(*p) for p in path)
region=json.loads((root/'../spiel/zone/region.js').read_text().split('=',1)[1].strip()[:-1])
wall=' '.join(paper(x,z) for x,z,u,v in region['panels'])+' '+paper(region['panels'][-1][2],region['panels'][-1][3])
network.update(graph=graph,edges=edges,wall=wall)
(root/'board.js').write_text('const BOARD='+compact(board)+';\n')
def bundle(names):
    return '\n'.join((src/(name+'.js')).read_text() for name in names)
# Publish the data independently. Use a single request instead of a waterfall.
(root/'catalog.js').write_text(bundle(files[4][:-1]))
(root/'geo/network.js').write_text('const Network='+compact(network)+';\n')
files[4]=files[4][-1:]
for i,unit in enumerate(files):
    code=bundle(unit)
    extra={4:'<script src="catalog.js"></script>',52:'<script src="geo/network.js"></script>'}.get(i,'')
    assert '</script' not in code.lower()
    tag=f'<!--unit:{i}-->'
    assert page.count(tag)==1
    page=page.replace(tag,extra+'<script>\n'+code+'</script>')
assert '<!--unit:' not in page
(root/'index.html').write_text(page)
