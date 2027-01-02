"""Review diagram, no dependency in the game."""
from pathlib import Path
import json
from html import escape
def read(file):
    return json.loads(Path(file).read_text().split('=',1)[1].strip()[:-1])
old=read('../spiel105/board.js')
board=read('board.js')
wall=read('../spiel/zone/region.js')['panels']
def point(x,z):
    return round(x+590,1),round(596-z,1)
def path(coords):
    return 'M'+' '.join('%g,%g'%point(*p) for p in coords)
def circle(x,y,color,r,label):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}" stroke="#142320" stroke-width="1.7"><title>{escape(label)}</title></circle>'
svg=['''<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="1320" viewBox="0 0 1180 1320">
<title>Rettigheim 3D · V0.107a · Lauffelder und Verbindungen</title>
<rect width="1180" height="1320" fill="#162321"/>
<g font-family="system-ui,sans-serif" fill="#faf2db">
<text x="44" y="52" font-weight="bold" font-size="29">RETTIGHEIM 3D · V0.107a</text>
<text x="44" y="86" font-size="21">679 Lauffelder · 717 Verbindungen</text>
<text x="1120" y="56" text-anchor="end" font-size="23">N ↑</text>''']
for x,c,title in [(540,'#f1cd86','318 bisherige Felder'),(805,'#60d7c6','361 neue Felder')]:
    svg.append(circle(x,47,c,9,title)+f'<text x="{x+18}" y="54" font-size="20">{title}</text>')
svg.append('<path d="'+path([v[:2] for v in wall]+[wall[-1][2:]])+'" stroke="#8ca29c" fill="#243631" stroke-width="4"/>')
d=''.join(path(v) for v in board['paths'].values())
svg.append(f'<path d="{d}" fill="none" stroke="#a1b3a5" stroke-width="3.1" stroke-linejoin="round"/>')
for k,xy in board['fields'].items():
    x,y=point(*xy)
    svg.append(circle(x,y,'#f1cd86' if k in old['fields'] else '#60d7c6',3.65,k.zfill(3)))
for k,tx,ty,title in [('0',290,540,'000 · Kirche'),('5',350,813,'005 · Auto'),('106',215,653,'106 · Festplatz'),('174',884,457,'174 · Wald'),('15',1005,280,'015'),('16',1005,344,'016')]:
    x,y=point(*board['fields'][k])
    svg.append(f'<path d="M{x},{y} L{tx},{ty}" stroke="#ffd484" stroke-width="1.6"/><text x="{tx}" y="{ty}" stroke="#162321" stroke-width="6" paint-order="stroke" font-size="19" text-anchor="middle">{title}</text>')
svg.append('''<path d="M44 1240v10h100v-10" fill="none" stroke="#f8efd4" stroke-width="3"/>
<text x="44" y="1230" font-size="16">100 m</text>
<text x="44" y="1290" font-size="16">Wege nach © OpenStreetMap-Mitwirkende · ODbL 1.0 · Spielorte und Quarantänemauer sind Spielinhalte.</text></g></svg>''')
Path('wege.svg').write_text('\n'.join(svg)+'\n')
