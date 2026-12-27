// V16: a proper phone build. A bottom tab bar replaces the left rail on small screens, a
// thumb-reach transport cluster duplicates play and step, controls are sized for fingers,
// safe-area insets keep the bar clear of notches, and the overview gains a global standing chip.

// ---------- global standing ----------
// Purely presentational: it ranks the nation's output among the world as it stands today.
// It reads nothing the simulation does not already keep, and changes no number.
function rankOfV16(n){let rank=1;for(const m of S.nations)if(m.gdp>n.gdp)rank++;return rank;}
function rankChipV16(n){const r=rankOfV16(n);
 return '<div class="rankchip"><span class="eyebrow">Global standing</span>'
 +'<strong>Output rank '+r+' of '+S.nations.length+' nations</strong></div>';}

// The overview already carries the sparkline and the outlook; the standing sits above the
// policy profile. The anchor below occurs exactly once in the overview markup.
const v15OverviewV16=overview;
overview=function(n){return v15OverviewV16(n).replace('<div class="ideologybox">',rankChipV16(n)+'<div class="ideologybox">');};

// ---------- the thumb-reach transport cluster ----------
// Two round buttons, fixed above the bottom bar on phones only (the CSS hides the cluster
// on desktop, where the header's own transport is already in reach). Bound to the same
// startPause / simulateMonth entry points the header uses, so behaviour cannot drift.
function mobTransportV16(){
 return '<div class="mobtransport" id="mobtransport">'
 +'<button id="mobPlay" aria-label="Play or pause" title="Play / pause">▶</button>'
 +'<button id="mobStep" aria-label="Advance one month" title="Next month">▸|</button>'
 +'</div>';}
function installMobileV16(){
 // Defensive: the harness has no body, and a failed convenience must never break startup.
 if(typeof document==='undefined'||!document.body||typeof document.body.insertAdjacentHTML!=='function')return;
 if(document.getElementById('mobtransport'))return;
 try{
  document.body.insertAdjacentHTML('beforeend',mobTransportV16());
  const play=document.getElementById('mobPlay'),step=document.getElementById('mobStep');
  if(play)play.onclick=()=>{startPause();renderStats()};
  if(step)step.onclick=()=>{startPause(false);simulateMonth()};
 }catch(e){ /* the cluster is a convenience; the header controls still work */ }
}

// ---------- the guide gains a V16 section ----------
const v15GuideV16=showGuide;
showGuide=function(){
 v15GuideV16();
 const box=$('modalContent');if(!box)return;
 box.insertAdjacentHTML('beforeend','<div class="block"><h3>Sovereign V16 — built for phones</h3>'
 +'<p>On a phone the left rail becomes a tab bar along the bottom, and a floating transport '
 +'cluster sits just above it for one-thumb play and stepping. Buttons, sliders and the map '
 +'controls are sized for fingers, double-tap zoom is suppressed on controls, and the layout '
 +'respects the phone\'s safe areas so nothing sits under a notch or the home indicator.</p>'
 +'<p>Every view is reachable from the bottom bar: Overview, Cities, Parties, Policies, Agencies, '
 +'Economy, Growth, Central bank, Trade, Diplomacy, Military and Dispatch, plus Sandbox and the Guide. '
 +'The overview now also shows your output rank among the nations of the world.</p></div>');};
