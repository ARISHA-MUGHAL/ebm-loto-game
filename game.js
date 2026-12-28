/* EDIT HERE: sample machine labels and concise training prompts. Follow your
   approved site procedure when replacing this example. */
const SITE={machine:'WRAPPER WM-204',fault:'Biscuit packs are jammed between the wrapper rollers.'};
const $=s=>document.querySelector(s),panel=$('#panel');
const escapeText=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STEP={
  notify:['01','Tell the team','Notify affected operators before taking the wrapper out of service.'],
  inspect:['02','Find every energy','Tap the power cabinet, air supply, and loaded rollers.'],
  shutdown:['03','Stop the line','Use the approved shutdown. Watch the belt stop.'],
  isolate:['04','Isolate the supplies','Turn the electrical isolator and the air valve. Watch both indicators change.'],
  lock:['05','Make your personal tags','Write your name, date, and work. Attach your own lock and tag at each point.'],
  stored:['06','Make stored energy safe','Relieve the air and restrain the loaded spring. Watch the gauge fall to zero.'],
  verify:['07','Prove isolation','Test for no movement before opening the guard.'],
  work:['08','Enter only when safe','Check all controls before opening the guard.'],
  repair:['09','Remove the jam','The guard is open under verified isolation. Clear the trapped packs.'],
  handback:['10','Restore the machine','Tap the tool, worker, and guard. Each must be clear before restart.'],
  unlock:['11','Remove your own locks','Only the owner removes their personal locks under site procedure.'],
  restore:['12','Restore supplies','The guard is closed and everyone is clear. Restore the supplies under site procedure; watch the indicators.'],
  'notify-restart':['13','Tell the team again','Notify affected people before an authorized restart.'],
  restart:['14','Authorize restart','Confirm the guarded area and people are clear.']
};
const ALL_STEPS=[['notify','Tell team'],['inspect','Find energy'],['shutdown','Stop'],['isolate','Isolate'],['lock','Lock + tag'],['stored','Zero energy'],['verify','Verify'],['work','Repair'],['handback','Clear area'],['restore','Restore'],['restart','Restart']];
const ACTION={notify:'Tell the affected team','inspect-electric':'Inspect power cabinet','inspect-air':'Inspect air supply','inspect-spring':'Inspect loaded rollers',shutdown:'Use approved stop','isolate-electric':'Turn electrical isolator','isolate-air':'Close air valve',stored:'Relieve air / restrain spring',verify:'Test for no movement','begin-work':'Check before opening guard','clear-jam':'Remove jammed packs','clear-tool':'Remove tool','account-worker':'Confirm worker outside','restore-guard':'Close and inspect guard','remove-locks':'Owner removes personal locks','restore-electric':'Restore power','restore-air':'Restore air','notify-restart':'Notify before restart',restart:'Check authorized restart'};
let game={mode:'login',phase:'notify',state:{done:new Set()},leaderboard:[],score:0,elapsed:0};
let tickAt=Date.now(),busy=false,muted=true,audioCtx,ambience;window.tagDraft={};
const fmt=n=>`${String(Math.floor((n||0)/60)).padStart(2,'0')}:${String((n||0)%60).padStart(2,'0')}`;
function apply(data){
  const previous=game,oldLock=previous.phase==='lock'?(previous.state.done.has('lock-electric')?'air':'electric'):null;
  game={mode:'login',phase:'notify',score:0,elapsed:0,leaderboard:[],...data,state:{done:new Set(data.done||[])}};
  const newLock=game.phase==='lock'?(game.state.done.has('lock-electric')?'air':'electric'):null;
  if(newLock&&oldLock!==newLock){const previousTag=game.tags?.electric||{};window.tagDraft={name:previousTag.name||'',date:previousTag.date||'',reason:previousTag.reason||''}}
  if(game.mode!=='playing')window.tagDraft={};
  tickAt=Date.now();render();
}
async function api(path,data){if(!window.GAME_API||!window.GAME_API.endsWith('/exec'))throw Error('EHS setup required: configure the Apps Script URL in config.js.');const response=await fetch(window.GAME_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({path,data:data||{},token:sessionStorage.getItem('loto_token')||''}),redirect:'follow'});const result=await response.json();if(result.error)throw Error(result.error);if(result.token)sessionStorage.setItem('loto_token',result.token);if(path==='/api/logout')sessionStorage.removeItem('loto_token');return result}
async function send(path,data){if(busy)return;busy=true;try{apply(await api(path,data));cue(game.reason==='injury'?'warning':game.reason==='safe'?'success':'click')}catch(error){$('#caption').textContent=error.message;const n=$('#notice');if(n)n.textContent=error.message}finally{busy=false}}
function startAudio(){if(muted)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume();if(!ambience&&game.mode==='playing'){const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=62;g.gain.value=.004;o.connect(g);g.connect(audioCtx.destination);o.start();ambience={o,g}}}catch{}}
function stopAudio(){if(ambience){try{ambience.o.stop()}catch{}ambience.g.disconnect();ambience=null}}
function cue(kind){if(muted||!audioCtx)return;try{(kind==='success'?[440,554,659]:kind==='warning'?[220,180]:[450]).forEach((n,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+i*.1;o.frequency.value=n;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.018,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+.18)})}catch{}}
const button=(label,action,kind='option')=>`<button type="button" class="${kind}" data-action="${action}">${escapeText(label)}</button>`;
function board(){const rows=game.leaderboard||[];return `<div class="leaderboard"><h3>Highest marks</h3>${rows.length?`<table><thead><tr><th>#</th><th>Outlook Email</th><th>Score</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.rank}</td><td>${escapeText(r.id)}</td><td>${r.score}/100</td></tr>`).join('')}</tbody></table>`:'<p>No completed employee attempts yet.</p>'}</div>`}
function stepRail(){let index=ALL_STEPS.findIndex(([id])=>id===game.phase);if(index<0)index=game.phase==='repair'?7:game.phase==='unlock'?9:game.phase==='notify-restart'?10:10;return `<div class="step-rail" aria-label="LOTO progress">${ALL_STEPS.map(([id,label],i)=>`<span class="step-node ${i<index?'complete':i===index?'current':''}" title="${label}">${i<index?'✓':i+1}</span>`).join('')}</div><div class="rail-label">${index+1} of 11 · ${ALL_STEPS[index]?.[1]||'Restart'}</div>`}
function gauges(){const d=game.state.done,power=!d.has('isolate-electric')||d.has('restore-electric'),air=!d.has('isolate-air')||d.has('restore-air'),stored=!d.has('stored')||d.has('restore-air');return `<div class="gauges"><div class="gauge ${power?'live':'safe'}"><span>⚡</span><b>${power?'LIVE':'OFF'}</b><small>Power</small></div><div class="gauge ${air?'live':'safe'}"><span>◉</span><b>${air?'LIVE':'OFF'}</b><small>Air</small></div><div class="gauge ${stored?'live':'safe'}"><span>◴</span><b>${stored?'6 BAR':'0 BAR'}</b><small>Stored</small></div></div>`}
function actions(){const d=game.state.done,has=x=>d.has(x),p=game.phase;
  if(p==='lock')return '';
  let ids=[];
  if(p==='notify')ids=['notify'];
  if(p==='inspect')ids=['inspect-electric','inspect-air','inspect-spring'].filter(x=>!has(x));
  if(p==='shutdown')ids=['shutdown'];
  if(p==='isolate')ids=['isolate-electric','isolate-air'].filter(x=>!has(x));
  if(p==='stored')ids=['stored'];if(p==='verify')ids=['verify'];if(p==='work')ids=['begin-work'];
  if(p==='repair')ids=['clear-jam'];if(p==='handback')ids=['clear-tool','account-worker','restore-guard'].filter(x=>!has(x));
  if(p==='unlock')ids=['remove-locks'];if(p==='notify-restart')ids=['notify-restart'];if(p==='restart')ids=['restart'];
  if(p==='restore')ids=['restore-electric','restore-air'].filter(x=>!has(x));
  return `<div class="action-grid">${ids.map(x=>button(ACTION[x],x)).join('')}</div>`;
}
function tagForm(){const point=game.state.done.has('lock-electric')?'air':'electric',t=window.tagDraft;
  return `<div class="tag-instruction"><span class="tag-number">${point==='electric'?'1 / 2':'2 / 2'}</span><b>${point==='electric'?'Electrical isolator':'Compressed-air valve'}</b><span>The illustrated tag updates as you type.</span></div>
  <form id="tag-form" data-point="${point}" class="tag-form">
    <label>Your name<input name="name" maxlength="60" required autocomplete="name" value="${escapeText(t.name||'')}" placeholder="Person applying lock"></label>
    <label>Date of isolation<input name="date" type="date" required value="${escapeText(t.date||'')}"></label>
    <label>Work being done<input name="reason" maxlength="120" required minlength="5" value="${escapeText(t.reason||'')}" placeholder="e.g. Clear wrapper jam"></label>
    <button class="primary" type="submit">Attach my lock + completed tag</button>
  </form><p class="micro">Use your own lock and tag at each point. Never share a personal lock.</p>`;
}
function decision(){const missing=game.missing||[],work=game.pending==='work';return `<div class="decision ${missing.length?'warning':''}"><div class="decision-symbol">${missing.length?'!':'✓'}</div><strong>${missing.length?'Unsafe to proceed':'Controls complete'}</strong><p>${missing.length?'The highlighted machine still has uncontrolled hazards. Go back and complete these steps:':'Confirm the next controlled action in this simulation.'}</p>${missing.length?`<ul>${missing.map(x=>`<li>${escapeText(x)}</li>`).join('')}</ul>`:''}<div class="decision-buttons">${button('Go back and make safe','cancel','primary')}${button(work?'Proceed with repair':'Proceed with restart',work?'confirm-work':'confirm-restart',missing.length?'danger-button':'primary')}</div></div>`}
function render(){
  $('#mission').textContent=game.mode==='playing'?`${STEP[game.phase]?.[0]||'LOTO'} / 14`:game.mode==='result'?'RESULT':'READY';
  $('#timer').textContent=fmt(game.elapsed);$('#score').textContent=`${game.score||0} / 100`;$('#progress-fill').style.width=`${game.score||0}%`;
  $('#scene-label').textContent=game.mode==='playing'?`${SITE.machine} · ${STEP[game.phase]?.[1].toUpperCase()||'REPAIR'}`:SITE.machine;
  $('#caption').textContent=game.feedback||SITE.fault;
  document.querySelector('.scene').classList.toggle('injury',game.reason==='injury');
  if(game.mode==='result')stopAudio();else if(game.mode==='playing')startAudio();
  let html='';
  if(game.mode==='login')html=`<span class="eyebrow">BISCUIT LINE · LOTO</span><h1>See it. Isolate it. Prove it.</h1><p class="prompt">A jam has stopped the wrapper. Your choices change the machine in front of you.</p><form id="login-form" class="login-form" onsubmit="event.preventDefault(); send('/api/login',{id:this.elements.id.value.trim()}); return false;"><label for="employee-id">Outlook Email</label><input id="employee-id" name="id" type="email" maxlength="254" required autocomplete="email" placeholder="name@ebm.com.pk"><button class="primary" type="submit">Continue</button></form><p id="notice" class="notice" role="status"></p><p class="micro">${game.previewAvailable?'Enter REVIEW for unlimited local testing.':'One attempt per Outlook email.'} No wrong-answer cutoff or time limit.</p>${board()}`;
  else if(game.mode==='ready')html=`<span class="eyebrow">SCENARIO · ${escapeText(game.id)}</span><h1>Wrapper jam</h1><p class="prompt">Packs are trapped between the rollers. Dispatch wants the line moving again.</p><div class="ready-card"><span class="ready-icon">⚠</span><span>Power, compressed air, and a loaded spring may still move the machine.</span></div><p>Tap the glowing parts and watch the equipment respond. If you are unsure, pause and correct the setup before opening the guard.</p>${button(game.preview?'Start review':'Start my one attempt','start','primary')}${board()}`;
  else if(game.mode==='result'){
    const safe=game.reason==='safe';html=`<span class="eyebrow">${safe?'SAFE HANDOVER':'SIMULATED INJURY'} · ${escapeText(game.id)}</span><h1>${safe?'The line is safe to restart':'An unsafe action caused injury'}</h1><div class="result-stats"><div><small>Score</small><b>${game.score}/100</b></div><div><small>Elapsed</small><b>${fmt(game.elapsed)}</b></div><div><small>Outcome</small><b>${safe?'Safe':'Injury'}</b></div></div><p class="result-note ${safe?'':'warning'}">${escapeText(game.feedback)}</p>${!safe&&game.missing?.length?`<h3>Controls that were missing</h3><ul class="takeaways">${game.missing.map(x=>`<li>${escapeText(x)}</li>`).join('')}</ul>`:''}<h3>Remember before work on moving or electrical parts</h3><ul class="takeaways">${(game.takeaways||[]).map(x=>`<li>${escapeText(x)}</li>`).join('')}</ul><div class="action-grid">${game.preview?button('Play again · REVIEW','start','primary'):''}${button('Download result','download','secondary')}${button('Use another email','logout','secondary')}</div>${board()}`;
  }else{
    const [number,title,copy]=STEP[game.phase]||['','LOTO','Follow the approved process.'];
    html=`<span class="eyebrow">${escapeText(game.id)} · STEP ${number} OF 14</span><h2>${title}</h2><p class="prompt">${copy}</p>${stepRail()}${gauges()}`;
    if(game.pending)html+=decision();
    else{html+=game.phase==='lock'?tagForm():actions();
      if(game.phase==='shutdown')html+=`<div class="mini-choice">Emergency stop is available. ${button('Press E-stop only','estop','secondary')}</div>`;
      if(!game.state.done.has('work'))html+=`<div class="pressure"><b>Production pressure</b><span>“Just pull the packs out quickly.”</span>${button('Check guard access now','begin-work','secondary')}</div>`;
      if(game.state.done.has('work')&&!game.state.done.has('notify-restart'))html+=`<div class="pressure"><b>Before restart</b><span>Is the guarded area truly clear?</span>${button('Check restart now','restart','secondary')}</div>`;
      html+=button('Show next safe action','hint','hint');
    }
    if(game.feedback)html+=`<div class="feedback ${game.event==='estop'||game.event==='warning'?'warning':''}"><span>WHAT HAPPENED</span>${escapeText(game.feedback)}</div>`;
    html+='<p class="micro">Simulation only · Tap the glowing part or the matching button. Tab and Enter also work.</p>';
  }
  panel.innerHTML=html;renderMachine();
}
document.addEventListener('submit',async event=>{
  if(event.target.id==='login-form'){event.preventDefault();const id=$('#employee-id')?.value.trim();if(id)await send('/api/login',{id});return}
  if(event.target.id==='tag-form'){event.preventDefault();const f=event.target,point=f.dataset.point,t={name:f.elements.name.value.trim(),date:f.elements.date.value,reason:f.elements.reason.value.trim()};window.tagDraft=t;await send('/api/action',{choice:'lock-'+point,tag:t})}
});
document.addEventListener('input',event=>{if(event.target.closest('#tag-form')){const f=event.target.form;window.tagDraft={name:f.elements.name.value,date:f.elements.date.value,reason:f.elements.reason.value};renderMachine()}});
document.addEventListener('click',async event=>{
  const action=event.target.closest('[data-action]')?.dataset.action;if(!action)return;
  if(action==='focus-tag'){$('#tag-form input[name="name"]')?.focus();return}
  if(action==='start'){startAudio();await send('/api/start',{});return}
  if(action==='logout'){await api('/api/logout',{});apply({mode:'login',leaderboard:game.leaderboard,previewAvailable:game.previewAvailable||game.preview});return}
  if(action==='download'){const lines=['THE WRAPPER JAM · LOTO SIMULATION',`Outlook Email: ${game.id}`,`Outcome: ${game.reason}`,`Score: ${game.score}/100`,`Elapsed: ${fmt(game.elapsed)}`,'',...(game.takeaways||[])];const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain'})),a=document.createElement('a');a.href=url;a.download='LOTO_Safety_Result.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return}
  await send('/api/action',{choice:action});
});
svg.addEventListener('keydown',event=>{const item=event.target.closest('[data-action]');if(item&&(event.key==='Enter'||event.key===' ')){event.preventDefault();item.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
$('#sound').addEventListener('click',()=>{muted=!muted;if(muted)stopAudio();else startAudio();$('#sound').setAttribute('aria-pressed',String(!muted));$('#sound').setAttribute('aria-label',muted?'Unmute sound':'Mute sound');$('#sound span').textContent=muted?'Muted':'Sound on'});
setInterval(()=>{if(game.mode==='playing')$('#timer').textContent=fmt(game.elapsed+Math.floor((Date.now()-tickAt)/1000))},1000);
setInterval(()=>{if(game.mode==='playing'&&!busy)api('/api/state').then(apply).catch(()=>{})},12000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)api('/api/state').then(apply).catch(()=>{})});
render();api('/api/state').then(apply).catch(error=>{$('#caption').textContent=error.message});
