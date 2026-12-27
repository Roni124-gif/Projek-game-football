// V17: a game shell. The simulation is untouched — every coefficient, save field and mechanic is
// exactly as V16 left it. What changes is the shell around it: a title screen, a HUD that names
// your leader and your turn, game-style cards and buttons, and a prominent NEXT TURN control.

// ---------- the HUD: who you are, and where you are in the world ----------
// A leader title derived from the nation's institutions — a game flourish, not a claim about
// any real government. The regime line comes from the existing regime() label.
function leaderTitleV17(n){const i=n.policies.institutions;
 return i>=70?'President':i>=40?'Prime Minister':'Leader';}
function gameHudV17(n){
 return '<div class="hudflag">'+(n.flag||'🌐')+'</div>'
 +'<div class="hudtext"><strong>'+escapeHTML(n.name)+'</strong><span class="hudsub">'+leaderTitleV17(n)+' · '+escapeHTML(regime(n))+'</span></div>'
 +'<div class="hudturn'+(playing?' pulse':'')+'"><span class="hudturnlabel">TURN</span>'
 +'<strong>'+(S.month+1)+'</strong><span class="huddate">'+dateText()+'</span></div>';}

const v16RenderStatsV17=renderStats;
renderStats=function(){
 v16RenderStatsV17();
 const hud=$('hud');
 if(hud)hud.innerHTML=gameHudV17(player());
};

// ---------- the title screen: a game intro before the country picker ----------
// START hands you to the country picker that V14 introduced; CONTINUE loads a saved world.
function gameTitleScreenV17(){
 const saved=(()=>{try{return !!localStorage.getItem('sovereign-save-v1')}catch(e){return false}})();
 modal('SOVEREIGN',
  '<div class="titlescreen">'
  +'<div class="titleemblem"><span>♜</span></div>'
  +'<h1 class="gametitle">SOVEREIGN</h1>'
  +'<p class="gametagline">Lead any nation. Shape what comes next.</p>'
  +'<p class="gamesub">A geopolitical sandbox · 204 nations · one file · no sign-up</p>'
  +'<button class="primary big" id="titleStart">▶ Start</button>'
  +(saved?'<button class="ghost full" id="titleContinue">Continue saved world</button>':'')
  +'<p class="muted">Next you will choose the nation you lead, and how demanding the world is.</p>'
  +'</div>');
 const start=$('titleStart');
 if(start)start.onclick=()=>v16StartScreenV17();
 const cont=$('titleContinue');
 if(cont)cont.onclick=()=>{closeModal();actions.load()};
}
const v16StartScreenV17=startScreen;
startScreen=function(){gameTitleScreenV17();};

// ---------- the NEXT TURN control ----------
// Bound wherever a panel is drawn. The button itself is static markup added by the build; it
// advances one month exactly like the header's step control, so behaviour cannot drift.
const v16BindPanelV17=bindPanel;
bindPanel=function(){
 v16BindPanelV17();
 const b=$('nextTurn');
 if(b&&!b.onclick)b.onclick=()=>{startPause(false);simulateMonth()};
};
