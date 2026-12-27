"""Build Sovereign V16 from the V15 build.

V16 is a phone-first release: the left rail becomes a bottom tab bar on small screens, a
floating transport cluster gives one-thumb play and stepping, controls are sized for fingers,
safe-area insets keep the bar clear of notches, and the overview gains a global standing chip.
The simulation is untouched: no coefficient, no save state, no new mechanic.
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[2]
BUILD = ROOT / 'build'; BUILD.mkdir(exist_ok=True)
SRC = ROOT / 'src'

s = (BUILD / 'v15.html').read_text()

def rep(a, b, count=1):
    global s
    assert s.count(a) == count, (s.count(a), a[:110])
    s = s.replace(a, b)

rep('<title>Sovereign V15 — Funded Budgets &amp; New Reforms</title>',
    '<title>Sovereign V16 — Built for Phones</title>')
rep('Political sandbox · V15</div>', 'Political sandbox · V16</div>')

# Version bump: newGame, validSave, and the migration tail. V16 adds no save state, so the
# migration branch only advances the version — a V15 world is already a valid V16 world.
rep('v14NewGameV15();S.version=15;', 'v14NewGameV15();S.version=16;')
rep('s.version!==15', 's.version!==16')
rep('s.version=15;}\n return s;};',
    's.version=15;}\n if(s.version===15){s.version=16;}\n return s;};')

css = '''
/* V16: a proper phone layout. */
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
*{-webkit-tap-highlight-color:transparent}
button,input,select,a{touch-action:manipulation}
/* The global standing chip on the overview. */
.rankchip{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:12px 14px;border:1px solid var(--line);border-radius:var(--radius);background:var(--raised);margin:14px 0}
.rankchip .eyebrow{margin:0}
.rankchip strong{font-size:14px}
/* The thumb-reach transport cluster; shown on phones only. */
.mobtransport{position:fixed;right:12px;bottom:calc(88px + env(safe-area-inset-bottom));display:none;gap:8px;z-index:55}
.mobtransport button{width:56px;height:56px;min-height:56px;border-radius:50%;font-size:20px;line-height:1;display:flex;align-items:center;justify-content:center;background:var(--raised);color:var(--text);border:1px solid var(--line);box-shadow:0 3px 10px rgba(0,0,0,.45)}
.mobtransport button:first-child{background:var(--accent);color:#1a1408;border-color:var(--accent)}
@media(max-width:800px){
/* The left rail becomes a bottom tab bar, and the app clears it with bottom padding. */
.app{grid-template-columns:minmax(0,1fr)!important;padding-bottom:88px}
#navigation{position:fixed;left:0;right:0;bottom:0;top:auto!important;grid-column:auto!important;grid-row:auto!important;align-self:auto!important;height:auto!important;display:flex;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;padding:7px 4px calc(7px + env(safe-area-inset-bottom));border-top:1px solid var(--line);background:var(--panel);z-index:60;justify-content:space-around;gap:2px}
#navigation::-webkit-scrollbar{display:none}
#navigation button{flex:1 0 auto;min-width:0;width:auto;min-height:54px;flex-direction:column;gap:3px;padding:2px 4px}
#navigation .navlabel{font-size:9px}
.workspace{grid-column:1!important;height:min(640px,calc(100dvh - 190px))!important;grid-template-rows:95px minmax(240px,1fr) 165px}
.inspector{grid-column:1!important;grid-row:2!important;border-left:0;border-top:1px solid var(--line);max-height:none}
.mobtransport{display:flex}
/* Finger-sized controls throughout the panels. */
.panelbody button,.countryhead button,.modal button{min-height:44px}
input[type=range]{height:44px;min-height:44px;width:100%;accent-color:var(--accent)}
select{min-height:44px}
.zoom button{min-width:44px;min-height:44px}
.mapfocusbtn{min-height:44px}
}
/* Landscape phones keep the map usable without squeezing it to nothing. */
@media(max-width:800px) and (orientation:landscape){
.workspace{grid-template-rows:64px minmax(160px,1fr) 110px!important;height:min(420px,calc(100dvh - 160px))!important}
}
'''
rep('</style>', css + '\n</style>')

addon = (SRC / 'addons' / 'v16-addon.js').read_text()
rep('newGame();initPaths();render();installMobileMap();startScreen();',
    addon + '\ninstallMobileV16();\nnewGame();initPaths();render();installMobileMap();startScreen();')

(BUILD / 'v16.html').write_text(s)
(BUILD / 'v16-engine.js').write_text(re.findall(r'<script>([\s\S]*?)</script>', s)[-1])
(ROOT / 'dist' / 'sovereign-v16.html').write_text(s)
print('Built V16:', len(s.encode()), 'bytes')
