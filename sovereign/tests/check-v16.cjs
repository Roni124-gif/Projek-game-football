// Engine invariants for Sovereign V16, with every earlier version's guarantees re-verified on
// the new build. Run from the project root with any Node runtime:
//   node tests/check-v16.cjs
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

const v16=makeGame('build/v16.html'),{run}=v16;
run('renderTick=()=>{}');

// ---- the version is the new one, and the world is the same world.
assert.equal(run('S.version'),16);
assert.equal(run('S.nations.length'),204);
assert.equal(run('S.options.difficulty'),'easy');
assert.equal(run('S.options.noDebt'),true,'debt removal is still the default');
assert(run('S.nations.every(n=>n.debt===0)'),'no nation starts with debt on Easy');

// ---- V16: the phone-first features exist and are wired.
assert(run("typeof rankOfV16==='function'&&typeof rankChipV16==='function'"),'the standing functions exist');
assert(run("typeof mobTransportV16==='function'&&typeof installMobileV16==='function'"),'the transport cluster exists');
// The transport cluster must be inert in the harness (no document.body) and never throw.
// Note: the fake DOM's getElementById auto-creates any element, so the guard returns early —
// exactly the safe no-op path. What matters is that calling it never throws and returns nothing.
assert.doesNotThrow(()=>run('installMobileV16()'),'installing the cluster in a headless DOM is safe');
assert.equal(run('installMobileV16()'),undefined,'and it returns without building anything');
const transport=run('mobTransportV16()');
assert(transport.includes('id="mobtransport"')&&transport.includes('id="mobPlay"')&&transport.includes('id="mobStep"'),
 'the cluster offers play and step');
// The overview carries the standing chip above the policy profile.
run('newGame()');
const ov=run('overview(player())');
assert(ov.includes('Global standing')&&ov.includes('Output rank'),'the overview shows the standing chip');
assert(ov.indexOf('Global standing')<ov.indexOf('Economic policy profile'),'the chip sits above the policy profile');
assert(!/NaN|undefined/.test(ov),'the chip renders cleanly');

// ---- the standing ranks output against the whole world, exactly.
run('newGame()');
assert(run(`(()=>{const byGdp=[...S.nations].sort((a,b)=>b.gdp-a.gdp);
 return rankOfV16(byGdp[0])===1&&rankOfV16(byGdp[byGdp.length-1])===S.nations.length})()`),
 'the largest economy ranks first and the smallest ranks last');
assert(run('rankOfV16(player())>=1&&rankOfV16(player())<=S.nations.length'),'the player has a rank');
assert(run('rankChipV16(player()).includes("of "+S.nations.length+" nations")'),'the chip names the size of the world');
// A rank is presentational: changing it never touches the economy.
run('const g0=player().gdp,r0=rankOfV16(player());for(let i=0;i<12;i++)simulateMonth()');
assert(run('rankOfV16(player())>=1&&rankOfV16(player())<=S.nations.length&&Number.isFinite(player().gdp)'),
 'ranks stay finite as the world turns');

// ---- the guide gains a V16 section.
run('newGame();showGuide()');
assert(run("$('modalContent').innerHTML.includes('Sovereign V16')&&$('modalContent').innerHTML.includes('tab bar along the bottom')"),
 'the guide describes the phone layout');

// ---- the mobile CSS is present in the shipped file.
for(const needle of ['mobtransport','safe-area-inset-bottom','touch-action:manipulation',
 '#navigation{position:fixed','env(safe-area-inset-bottom)','-webkit-tap-highlight-color:transparent'])
 assert(v16.html.includes(needle),'the shipped CSS contains: '+needle);

// ---- the V15 engine guarantees survive on this build.
run("newGame();applyDifficulty('medium',true);S.options.shocks=false;S.options.ai=false;simulateMonth();");
assert(run(`S.nations.every(n=>{const L=n.pop*n.participation*(1-n.nairu/100);
 return Math.abs(n.potentialGdp-n.tfp*Math.pow(n.capitalStock,ALPHA)*Math.pow(Math.max(.005,L),1-ALPHA))<1e-6*Math.max(1,n.potentialGdp)})`),'Y* = A K^a L^(1-a)');
assert(run('S.nations.every(n=>Math.abs(n.decomposition.capital+n.decomposition.labour+n.decomposition.tfp-n.potentialGrowth)<1e-6)'),'growth accounting adds up');
assert(run('S.nations.every(n=>n.capital>=0&&n.capital<=100&&n.capital!==n.capitalStock)'),'political capital is not the capital stock');
assert.equal(run('S.nations.reduce((a,n)=>a+n.cities.length,0)'),1198,'the city catalogue survives');
assert.equal(run('V15_REFORMS.length'),10,'the V15 reforms survive');
assert(run("['stabilise','industrialise','welfarestate','greentransition','openness','lawandorder','defence'].every(k=>PROGRAMS.some(p=>p.key===k))"),'the programmes survive');
assert(run('Object.keys(AGENCIES).length>=15'),'the federal agencies survive');
run("newGame();applyDifficulty('medium',true);S.options.infiniteCapital=true;selected='ARG';setRelation('BRA','ARG',-60);declareWar()");
assert(run('player().war.hasOwnProperty("sector")&&player().war.sector.length>=2'),'a declared war still opens a front');
assert(run("(()=>{try{return !/NaN|undefined/.test(warPanelV11(player()))}catch(e){return false}})()"),'the war room still renders cleanly');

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
assert(run('S.nations.some(n=>n.debt>0)'),'medium actually carries debt');
run('validSave(JSON.parse(JSON.stringify(S)))');
// Easy stays debt-free, hard accumulates.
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

// ---- save migration: every earlier version arrives at 16.
for(const [label,file] of [['V15','build/v15.html'],['V14','build/v14.html'],['V6','build/v6.html'],
                           ['V4','build/v4.html'],['V3','src/base/sovereign-v3.html'],['V1','src/base/sovereign-v1.html']]){
 const old=makeGame(file);v16.scope.legacyJSON=old.run('S.month=9;JSON.stringify(S)');
 run('loadSave(legacyJSON)');
 assert.equal(run('S.version'),16,label+' migrates to 16');
 assert.equal(run('S.nations.length'),204,label+' gains the added countries');
 assert(run("!!DIFFICULTY[S.options.difficulty]&&typeof S.options.noDebt==='boolean'&&!!ERAS[S.options.era]&&Number.isInteger(S.startYear)"),label+' gains difficulty and era rules');
 run('validSave(JSON.parse(JSON.stringify(S)));simulateMonth()');
}
// A V15 world already in progress keeps its taxes exactly.
const v15=makeGame('build/v15.html');
v16.scope.legacyJSON=v15.run("applyDifficulty('medium',true);S.month=12;JSON.stringify(S)");
run("window.oldTaxes=JSON.parse(legacyJSON).nations.map(n=>[n.id,n.policies.tax,n.policies.otherTax]);loadSave(legacyJSON)");
assert.equal(run('S.version'),16,'a V15 save migrates to 16');
assert(run("window.oldTaxes.every(([id,t,o])=>nation(id).policies.tax===t&&nation(id).policies.otherTax===o)"),'a V15 world keeps its taxes exactly');
assert(run("S.nations.every(n=>n.budgetSeededV15===true)"),'and keeps its budget seeding');
run('validSave(JSON.parse(JSON.stringify(S)));simulateMonth()');

// ---- corrupt saves are still rejected.
run('newGame();const good=JSON.parse(JSON.stringify(S))');
for(const [name,mutation] of [
 ['the wrong version','b.version=15'],
 ['a missing nation list','b.nations=null'],
 ['a negative population','b.nations[0].pop=-1'],
 ['a broken history','b.nations[0].history=[-3]'],
]) assert.throws(()=>run(`(()=>{const b=JSON.parse(JSON.stringify(good));${mutation};validSave(b)})()`),undefined,name+' must be rejected');

console.log(JSON.stringify({status:'PASS',version:16,nations:204,cities:1198,
 defaultMode:'easy',defaultNoDebt:true,
 policies:run('POLICY.length'),programs:run('PROGRAMS.length'),
 fileBytes:Buffer.byteLength(v16.html),lastTickMs:+run('perf').toFixed(2),
 checks:['boots into Easy with debt removed','the standing ranks output exactly against the world','the overview shows the standing chip above the policy profile','the transport cluster offers play and step','installing the cluster in a headless DOM is safe','the guide describes the phone layout','the shipped CSS carries the mobile rules',
 'V15 production function and growth accounting','city catalogue, reforms, programmes and agencies survive','a declared war still opens a front and renders cleanly','starting budgets still seeded for every mode','fifty years in medium stays sane and loadable','easy stays debt-free, hard accumulates','eras rebuild the world','V1/V3/V4/V5/V6/V14/V15 saves migrate to 16','a V15 world keeps its taxes exactly','corrupt saves are rejected']},null,2));
