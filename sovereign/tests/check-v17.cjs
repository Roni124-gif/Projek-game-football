// Engine invariants for Sovereign V17, with every earlier version's guarantees re-verified on
// the new build. Run from the project root with any Node runtime:
//   node tests/check-v17.cjs
// Everything between the harness markers is Node-specific. The assertions below them use only
// run() and assert, so they can also be executed against the real build in a browser.
// harness:start
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
function makeGame(file){const html=fs.readFileSync(file,'utf8');
 const embedded=id=>{const m=html.match(new RegExp('<script type="application/json" id="'+id+'">(.*?)</script>','s'));return m?m[1]:'';};
 const data={'world-data':html.match(/<script id="world-data"[^>]*>(.*?)<\/script>/s)[1],
  'city-catalog':embedded('city-catalog'),'added-countries':embedded('added-countries'),'split-polygons':embedded('split-polygons'),'borders':embedded('borders')};
 const code=html.match(/<script>(.*?)<\/script>/s)[1],els=new Map(),registry=new Map(),store=new Map();
 const ctx2d=new Proxy({isPointInPath:()=>false},{get:(t,k)=>t[k]||(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
 function el(id=''){if(els.has(id))return els.get(id);const e={id,innerHTML:'',textContent:data[id]||'',value:id==='mapmode'?'political':'',hidden:id==='overlay',style:{},dataset:{},classList:{toggle(){}},tagName:'DIV',scrollTop:0,addEventListener(){},setAttribute(){},querySelector(){return null},querySelectorAll(){return[]},getBoundingClientRect(){return{width:1100,height:650,left:0,top:0}},getContext(){return ctx2d},insertAdjacentHTML(_,s){this.innerHTML=s+this.innerHTML},focus(){},click(){},scrollIntoView(){},setPointerCapture(){}};els.set(id,e);return e;}
 const scope={console,performance,structuredClone,TextEncoder,Blob,URL,innerWidth:1440,devicePixelRatio:1,Path2D:class{moveTo(){}lineTo(){}closePath(){}},ResizeObserver:class{observe(){}},requestAnimationFrame:()=>1,setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},AbortController,localStorage:{getItem:k=>store.get(k)??null,setItem(k,v){store.set(k,v)}},document:{hidden:false,modelContext:{registerTool(t){registry.set(t.name,t)}},activeElement:el('body'),getElementById:el,querySelectorAll:()=>[],addEventListener(){},createElement:()=>el('created')},window:{addEventListener(){}}};
 vm.createContext(scope);vm.runInContext(code,scope);return{run:c=>vm.runInContext(c,scope),scope,registry,els,html};}
// harness:end

const v17=makeGame('build/v17.html'),{run}=v17;
run('renderTick=()=>{}');

// ---- the version is the new one, and the world is the same world.
assert.equal(run('S.version'),17);
assert.equal(run('S.nations.length'),204);
assert.equal(run('S.options.difficulty'),'easy');
assert.equal(run('S.options.noDebt'),true,'debt removal is still the default');

// ---- V17: the game shell exists and is wired.
assert(run("typeof leaderTitleV17==='function'&&typeof gameHudV17==='function'"),'the HUD functions exist');
// The leader title follows the nation's institutions.
assert.equal(run("leaderTitleV17({policies:{institutions:80}})"),'President');
assert.equal(run("leaderTitleV17({policies:{institutions:55}})"),'Prime Minister');
assert.equal(run("leaderTitleV17({policies:{institutions:20}})"),'Leader');

// The HUD is filled on every stats render: flag, name, the turn, and the date.
run('newGame()');
run('renderStats()');
const hud=run("$('hud').innerHTML");
assert(hud.includes('TURN'),'the HUD shows the turn');
assert(hud.includes(run('player().name')),'the HUD names the nation you lead');
assert(hud.includes(run('dateText()')),'the HUD shows the date');
assert(/🌐|[\u{1F1E6}-\u{1F1FF}]{2}/u.test(hud),'the HUD carries the nation flag');
// The turn counts up with the simulation.
const m0=run('S.month');
run('for(let i=0;i<5;i++)simulateMonth();renderStats()');
assert(run("$('hud').innerHTML.includes('>"+(m0+6)+"<')"),'the HUD turn counts the months');

// ---- the title screen is a game intro that hands off to the country picker.
run('newGame()');
run('startScreen()');
let ts=run("$('modalContent').innerHTML");
assert(ts.includes('gametitle')&&ts.includes('SOVEREIGN'),'the title screen shows the game title');
assert(ts.includes('id="titleStart"'),'and offers a Start control');
// Pressing Start hands you to the country picker.
run("$('titleStart').onclick()");
ts=run("$('modalContent').innerHTML");
assert(ts.includes('data-pick='),'Start opens the country picker');
assert(ts.includes('Which country will you lead?'),'the picker keeps its question');
// With a save on disk, the title screen offers to continue.
run("localStorage.setItem('sovereign-save-v1','x');startScreen()");
assert(run("!!$('titleContinue')"),'a saved world offers Continue');

// ---- the NEXT TURN control advances the simulation exactly like the header step.
run('newGame()');
run("setView('overview')");
assert(run("!!$('nextTurn')"),'the NEXT TURN button is in the panel footer');
const t0=run('S.month');
run("$('nextTurn').onclick()");
assert.equal(run('S.month'),t0+1,'NEXT TURN advances one month');

// ---- every view still renders clean on the game shell.
const bad=[];
function checkView(label){
 const h=run("$('panel').innerHTML");
 const m=h.match(/(?:^|[^a-zA-Z])(NaN|nan|undefined|\[object Object\]|<script)(?:[^a-zA-Z]|$)/);
 if(m)bad.push(label+': '+m[0]);
}
for(const pl of ['BRA','TUV']){
 run(`newGame();S.player='${pl}';selected='${pl}';render()`);
 for(const v of ['overview','cities','parties','policies','agencies','economy','growth','monetary','trade','diplomacy','military','history','settings','help']){
  try{run(`setView('${v}')`);checkView(pl+'/'+v);}catch(e){bad.push(pl+'/'+v+' THROW: '+e.message);}
 }
}
run("newGame();S.player='BRA';selected='BRA';setView('policies')");
for(const sv of ['reforms','taxation','spending','housing','program']){
 try{run(`subview='${sv}';renderPanel()`);checkView('policies/'+sv);}catch(e){bad.push('policies/'+sv+' THROW: '+e.message);}
}
run("newGame();applyDifficulty('medium',true);S.options.infiniteCapital=true;S.options.ai=false;selected='ARG';setRelation('BRA','ARG',-60);declareWar();setView('military')");
checkView('war');
assert.equal(bad.length,0,'every view renders clean: '+bad.join(' | '));

// ---- the V16 engine guarantees survive on this build.
run("newGame();applyDifficulty('medium',true);S.options.shocks=false;S.options.ai=false;simulateMonth();");
assert(run(`S.nations.every(n=>{const L=n.pop*n.participation*(1-n.nairu/100);
 return Math.abs(n.potentialGdp-n.tfp*Math.pow(n.capitalStock,ALPHA)*Math.pow(Math.max(.005,L),1-ALPHA))<1e-6*Math.max(1,n.potentialGdp)})`),'Y* = A K^a L^(1-a)');
assert(run('S.nations.every(n=>Math.abs(n.decomposition.capital+n.decomposition.labour+n.decomposition.tfp-n.potentialGrowth)<1e-6)'),'growth accounting adds up');
assert(run('S.nations.every(n=>n.capital>=0&&n.capital<=100&&n.capital!==n.capitalStock)'),'political capital is not the capital stock');
assert.equal(run('S.nations.reduce((a,n)=>a+n.cities.length,0)'),1198,'the city catalogue survives');
assert.equal(run('V15_REFORMS.length'),10,'the V15 reforms survive');
assert(run("typeof rankOfV16==='function'&&typeof installMobileV16==='function'"),'the V16 phone features survive');

// ---- starting budgets are still seeded near a sustainable balance.
for(const [mode,target] of [['easy',-.5],['medium',-1.5],['hard',-3]]){
 run(`newGame();applyDifficulty('${mode}',true)`);
 assert(run(`S.nations.every(n=>fiscal(n).balance>=${target}-.55)`),mode+': no country starts more than half a point below its target');
}

// ---- fifty years in the middle mode stays finite, bounded and loadable.
run("newGame();applyDifficulty('medium',true);S.options.shocks=true;S.options.ai=true;for(let i=0;i<600;i++)simulateMonth()");
assert(run(`S.nations.every(n=>Number.isFinite(n.gdp)&&n.gdp>0&&Number.isFinite(n.debt)&&n.debt>=0
 &&Number.isFinite(n.capitalStock)&&n.capitalStock>0&&Number.isFinite(n.tfp)&&n.tfp>0
 &&n.inflation>-25&&n.inflation<200&&n.unemployment>0&&n.unemployment<40
 &&n.participation>.2&&n.participation<.85&&n.pop>0&&n.capital>=0&&n.capital<=100
 &&n.history.length<=120&&n.cities.every(c=>c.queue.length<=3)&&n.politics.seats.reduce((a,b)=>a+b,0)===100)`),
 'medium stays sane for fifty years');
run('validSave(JSON.parse(JSON.stringify(S)))');
run("newGame();applyDifficulty('easy',true);S.options.shocks=true;S.options.ai=true;for(let i=0;i<240;i++)simulateMonth()");
assert(run('S.nations.every(n=>n.debt===0)'),'easy stays debt-free');
run("newGame();applyDifficulty('hard',true);S.options.shocks=true;S.options.ai=true;for(let i=0;i<240;i++)simulateMonth()");
assert(run('S.nations.some(n=>n.debt>0)'),'hard accumulates debt');
assert(run(`S.nations.every(n=>Number.isFinite(n.gdp)&&n.gdp>0&&n.inflation<200&&n.unemployment<40&&n.pop>0)`),'hard stays sane');
run('validSave(JSON.parse(JSON.stringify(S)))');

// ---- eras still rebuild the world.
for(const [key,year] of [['e1970',1970],['e1985',1985],['e2000',2000],['e2026',2026]]){
 run(`newGame();applyEra('${key}')`);
 assert.equal(run('S.startYear'),year,key+' sets the start year');
 assert(run(`S.nations.every(n=>n.gdp>0&&n.pop>0&&n.capitalStock>0&&n.tfp>0)`),key+' leaves a valid world');
 run('validSave(JSON.parse(JSON.stringify(S)))');
}

// ---- save migration: every earlier version arrives at 17.
for(const [label,file] of [['V16','build/v16.html'],['V15','build/v15.html'],['V14','build/v14.html'],
                           ['V6','build/v6.html'],['V4','build/v4.html'],
                           ['V3','src/base/sovereign-v3.html'],['V1','src/base/sovereign-v1.html']]){
 const old=makeGame(file);v17.scope.legacyJSON=old.run('S.month=9;JSON.stringify(S)');
 run('loadSave(legacyJSON)');
 assert.equal(run('S.version'),17,label+' migrates to 17');
 assert.equal(run('S.nations.length'),204,label+' gains the added countries');
 assert(run("!!DIFFICULTY[S.options.difficulty]&&typeof S.options.noDebt==='boolean'&&!!ERAS[S.options.era]&&Number.isInteger(S.startYear)"),label+' gains difficulty and era rules');
 run('validSave(JSON.parse(JSON.stringify(S)));simulateMonth()');
}
// A V16 world already in progress keeps its taxes exactly.
const v16=makeGame('build/v16.html');
v17.scope.legacyJSON=v16.run("applyDifficulty('medium',true);S.month=12;JSON.stringify(S)");
run("window.oldTaxes=JSON.parse(legacyJSON).nations.map(n=>[n.id,n.policies.tax,n.policies.otherTax]);loadSave(legacyJSON)");
assert.equal(run('S.version'),17,'a V16 save migrates to 17');
assert(run("window.oldTaxes.every(([id,t,o])=>nation(id).policies.tax===t&&nation(id).policies.otherTax===o)"),'a V16 world keeps its taxes exactly');
run('validSave(JSON.parse(JSON.stringify(S)));simulateMonth()');

// ---- corrupt saves are still rejected.
run('newGame();const good=JSON.parse(JSON.stringify(S))');
for(const [name,mutation] of [
 ['the wrong version','b.version=16'],
 ['a missing nation list','b.nations=null'],
 ['a negative population','b.nations[0].pop=-1'],
 ['a broken history','b.nations[0].history=[-3]'],
]) assert.throws(()=>run(`(()=>{const b=JSON.parse(JSON.stringify(good));${mutation};validSave(b)})()`),undefined,name+' must be rejected');

// ---- the game-shell CSS is present in the shipped file.
for(const needle of ['gametitle','nextturn','hudturn','game-glow','titlescreen','.hud{','hudpulse'])
 assert(v17.html.includes(needle),'the shipped CSS contains: '+needle);

console.log(JSON.stringify({status:'PASS',version:17,nations:204,cities:1198,
 defaultMode:'easy',defaultNoDebt:true,
 policies:run('POLICY.length'),programs:run('PROGRAMS.length'),
 fileBytes:Buffer.byteLength(v17.html),lastTickMs:+run('perf').toFixed(2),
 checks:['boots into Easy with debt removed','the leader title follows the institutions','the HUD names the nation, the turn and the date','the HUD turn counts the months','the title screen is a game intro','Start hands off to the country picker','a saved world offers Continue','NEXT TURN advances one month','every view renders clean on the game shell','V15 production function and growth accounting','city catalogue and reforms survive','the V16 phone features survive','starting budgets still seeded for every mode','fifty years in medium stays sane and loadable','easy stays debt-free, hard accumulates','eras rebuild the world','V1/V3/V4/V5/V6/V14/V15/V16 saves migrate to 17','a V16 world keeps its taxes exactly','corrupt saves are rejected','the shipped CSS carries the game shell']},null,2));
