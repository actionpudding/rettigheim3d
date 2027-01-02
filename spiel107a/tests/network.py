"""All-pairs regression, independent of the browser and the runtime BFS."""
from pathlib import Path
import json
from collections import defaultdict
from statistics import median,mean
from math import dist
def read(name):return json.loads(Path(name).read_text().split('=',1)[1].strip()[:-1])
def audit(board):
    pts=board['fields']
    graph=defaultdict(set)
    lengths=[]
    for key,path in board['paths'].items():
        a,b=key.split('-')
        assert a!=b and b not in graph[a]
        graph[a].add(b);graph[b].add(a)
        assert dist(path[0],pts[a])<.01 and dist(path[-1],pts[b])<.01
        lengths.append(sum(dist(x,y) for x,y in zip(path,path[1:])))
    assert set(pts)==set(graph) and len({tuple(v) for v in pts.values()})==len(pts)
    result={}
    for start in graph:
        q=[start]
        d={start:0}
        for v in q:
            for w in graph[v]-d.keys():
                q.append(w)
                d[w]=d[v]+1
        assert d.keys()==graph.keys()
        result[start]=d
    print(len(graph),'fields',len(lengths),'paths','metres',sum(lengths),min(lengths),median(lengths),max(lengths))
    print('from church',{k:result['0'][k] for k in ['5','14','12','67','74','107','106','174','631','15']})
    print('W6',[sum(0<v<=d for v in result['0'].values()) for d in range(1,7)])
    return result
old,new=read('../spiel105/board.js'),read('board.js')
assert len(new['fields'])==679 and len(new['paths'])==717
for key in ['anchors','profiles','fields','svg']:
    assert all(new[key][k]==v for k,v in old[key].items())
a,b=map(audit,[old,new])
for table in [a,b]:
    print('old pairs mean',mean(table[i][j] for i in a for j in a if i!=j))
    print('mean within five steps',mean(sum(0<d<=5 for d in table[i].values()) for i in a))
print('shorter,equal,longer', [sum((b[i][j]>a[i][j])-(b[i][j]<a[i][j])==k for i in a for j in a if i<j) for k in [-1,0,1]])
# Expected uninterrupted W6 moves until arrival. The last roll may exceed
# the distance. Quests, encounters, detours and lost turns are excluded.
rolls=[0.]
for d in range(1,1+max(b['0'].values())):
    rolls.append(1+sum(rolls[max(0,d-k)] for k in range(1,7))/6)
for dest in ('5','106','174','67','74','107','631','15'):
    print(dest,[(m['0'][dest],round(rolls[m['0'][dest]],2)) for m in (a,b)])
