"""Build Sovereign V17 from the V16 build.

V17 wraps the simulation in a game shell: a title screen, a HUD naming your leader and your turn,
game-style cards, buttons and notifications, a prominent NEXT TURN control, and a phone layout
that reads like a mobile game. No coefficient, save field or mechanic is touched.
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[2]
BUILD = ROOT / 'build'; BUILD.mkdir(exist_ok=True)
SRC = ROOT / 'src'

s = (BUILD / 'v16.html').read_text()

def rep(a, b, count=1):
    global s
    assert s.count(a) == count, (s.count(a), a[:110])
    s = s.replace(a, b)

rep('<title>Sovereign V16 — Built for Phones</title>',
    '<title>Sovereign V17 — Game Shell</title>')
rep('Political sandbox · V16</div>', 'Political sandbox · V17</div>')

# Version bump: newGame, validSave, and the migration tail. V17 adds no save state.
rep('v14NewGameV15();S.version=16;', 'v14NewGameV15();S.version=17;')
rep('s.version!==16', 's.version!==17')
rep('s.version=16;}\n return s;};',
    's.version=16;}\n if(s.version===16){s.version=17;}\n return s;};')

# The header gains a HUD slot: flag, leader, and the turn counter.
rep('EARTH · 2026 SCENARIO</div><div class="timecontrol">',
    'EARTH · 2026 SCENARIO</div><div class="hud" id="hud" aria-label="Leader and turn"></div><div class="timecontrol">')

# The panel footer gains the prominent NEXT TURN control.
rep('<div class="panelbottom"><span class="mini-dot"></span><span id="performance">Local simulation · No external requests</span></div>',
    '<div class="panelbottom"><span class="mini-dot"></span><span id="performance">Local simulation · No external requests</span>'
    '<button class="primary nextturn" id="nextTurn" title="Advance one month">NEXT TURN</button></div>')

css = '''
/* V17: a game shell around the simulation. */
:root{--game-glow:0 0 0 1px rgba(232,189,113,.30),0 4px 18px rgba(0,0,0,.45)}
/* ---- HUD ---- */
.hud{display:flex;align-items:center;gap:10px;padding:3px 12px;border-left:1px solid var(--line);margin-left:6px}
.hudflag{font-size:26px;line-height:1;filter:drop-shadow(0 2px 5px rgba(0,0,0,.55))}
.hudtext{display:flex;flex-direction:column;line-height:1.15;min-width:0}
.hudtext strong{font-size:15px;letter-spacing:.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hudsub{font-size:10px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hudturn{margin-left:auto;display:flex;flex-direction:column;align-items:flex-end;line-height:1.1;background:var(--raised);border:1px solid var(--line);border-radius:9px;padding:5px 11px;min-width:92px;box-shadow:var(--game-glow)}
.hudturnlabel{font-size:9px;letter-spacing:2.5px;color:var(--accent);font-weight:800}
.hudturn strong{font-size:19px}
.huddate{font-size:10px;color:var(--muted)}
.hudturn.pulse{animation:hudpulse .55s ease}
@keyframes hudpulse{0%{box-shadow:0 0 0 0 rgba(232,189,113,.55),var(--game-glow)}100%{box-shadow:0 0 0 12px rgba(232,189,113,0),var(--game-glow)}}
/* ---- title screen ---- */
.titlescreen{text-align:center;padding:16px 6px 4px}
.titleemblem{font-size:54px;line-height:1;margin:4px 0 12px;filter:drop-shadow(0 5px 16px rgba(232,189,113,.45))}
.gametitle{font-size:clamp(34px,7vw,52px);font-weight:800;letter-spacing:9px;margin:0 0 10px;color:var(--accent);text-shadow:0 4px 26px rgba(232,189,113,.3)}
.gametagline{font-size:15px;color:var(--text);margin:0 0 4px}
.gamesub{font-size:12px;color:var(--muted);margin:0 0 22px}
/* ---- buttons ---- */
.primary{background:linear-gradient(180deg,#f2d293,#d9a94e);color:#1a1408;font-weight:700;border-radius:9px;box-shadow:0 3px 0 #9a7426,0 6px 16px rgba(0,0,0,.4);border:none;transition:transform .06s,box-shadow .06s}
.primary:active{transform:translateY(2px);box-shadow:0 1px 0 #9a7426,0 2px 8px rgba(0,0,0,.4)}
.primary.big{font-size:19px;font-weight:800;letter-spacing:3px;padding:15px 34px;border-radius:13px;margin:6px 0 12px}
.ghost{border:1px solid var(--line);border-radius:9px}
/* ---- cards ---- */
.block{border:1px solid var(--line);border-radius:12px;background:linear-gradient(180deg,var(--raised),var(--panel));box-shadow:var(--game-glow);overflow:hidden}
.block>h3:first-child{margin:0;padding:10px 14px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:var(--accent);background:rgba(232,189,113,.05);border-bottom:1px solid var(--line);font-weight:800}
.stat{background:var(--raised);border:1px solid var(--line);border-radius:10px;box-shadow:var(--game-glow)}
.event{background:var(--raised);border:1px solid var(--line);border-left:3px solid var(--accent);border-radius:10px;box-shadow:var(--game-glow)}
.event .tag{border-radius:6px;font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase}
.policy{background:var(--panel);border:1px solid var(--line);border-radius:10px}
.preset{background:var(--raised);border:1px solid var(--line);border-radius:10px;box-shadow:var(--game-glow)}
.preset:hover{border-color:var(--accent)}
.modecard{border:1px solid var(--line);background:linear-gradient(180deg,var(--raised),var(--panel));border-radius:12px;box-shadow:var(--game-glow)}
.countryrow{background:var(--raised);border:1px solid var(--line);border-radius:10px;box-shadow:var(--game-glow)}
.countryrow:hover{border-color:var(--accent)}
.cflag{font-size:20px}
/* ---- toast ---- */
.toast{border:1px solid var(--accent);box-shadow:0 8px 40px rgba(0,0,0,.5),0 0 0 1px rgba(232,189,113,.25);background:#243034}
/* ---- modal ---- */
.modal{background:linear-gradient(180deg,var(--raised),var(--panel));border:1px solid var(--line);border-radius:14px;box-shadow:var(--game-glow)}
/* ---- NEXT TURN ---- */
.nextturn{margin-left:auto;font-weight:800;letter-spacing:2px;padding:9px 18px;border-radius:9px;background:linear-gradient(180deg,#f2d293,#d9a94e);color:#1a1408;border:none;box-shadow:0 3px 0 #9a7426,0 6px 16px rgba(0,0,0,.4);min-height:44px}
.nextturn:active{transform:translateY(2px);box-shadow:0 1px 0 #9a7426,0 2px 8px rgba(0,0,0,.4)}
/* ---- range sliders: a game thumb ---- */
input[type=range]{accent-color:var(--accent)}
/* ---- phone: a game layout ---- */
@media(max-width:800px){
.hud{flex:1;min-width:0;margin-left:0;border-left:0;padding:3px 2px;gap:8px}
.hudtext strong{font-size:14px}
.hudsub{display:none}
.hudturn{min-width:74px;padding:4px 9px}
.hudturn strong{font-size:16px}
/* The header is taller on a phone; give the workspace room for it and the bottom bar. */
.app{min-height:calc(100dvh - 132px)!important}
.workspace{height:min(640px,calc(100dvh - 212px))!important}
/* The bottom tab bar reads like a mobile game: an active indicator and a top glow. */
#navigation{box-shadow:0 -6px 20px rgba(0,0,0,.45)}
#navigation button.active{background:var(--accent);color:#1a1408;border-color:var(--accent)}
#navigation button.active .navlabel{color:#1a1408}
.mobtransport button{border-radius:50%}
}
'''
rep('</style>', css + '\n</style>')

addon = (SRC / 'addons' / 'v17-addon.js').read_text()
rep('newGame();initPaths();render();installMobileMap();startScreen();',
    addon + '\nnewGame();initPaths();render();installMobileMap();startScreen();')

(BUILD / 'v17.html').write_text(s)
(BUILD / 'v17-engine.js').write_text(re.findall(r'<script>([\s\S]*?)</script>', s)[-1])
(ROOT / 'dist' / 'sovereign-v17.html').write_text(s)
print('Built V17:', len(s.encode()), 'bytes')
