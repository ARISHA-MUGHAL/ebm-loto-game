/* EDIT HERE: drawn machine, component labels, and visual action positions.
   The large illustration is generated locally; no external images or assets. */
const svg=document.querySelector('#machine');
const escSvg=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let currentBox=[0,0,900,600], targetBox=[0,0,900,600];
function focusBox(){
  const mobile=innerWidth<670,phase=game.phase,d=game.state.done;
  if(game.mode==='login'||game.mode==='ready')return mobile?[155,5,590,580]:[0,0,900,600];
  if(game.mode==='result')return mobile?[235,35,500,510]:[80,15,750,550];
  if(phase==='lock')return mobile?[180,55,550,500]:[110,35,690,540];
  if(phase==='isolate'||phase==='inspect'){
    if(phase==='isolate'&&d.has('isolate-electric'))return mobile?[435,80,440,470]:[330,60,550,480];
    return mobile?[25,70,520,480]:[40,35,800,540];
  }
  if(phase==='stored')return mobile?[420,50,460,500]:[295,45,575,515];
  if(phase==='handback')return mobile?[300,55,510,510]:[205,40,660,530];
  if(phase==='unlock')return mobile?[20,70,520,480]:[50,30,770,550];
  if(phase==='restore')return d.has('restore-electric')?(mobile?[435,75,440,480]:[330,45,550,500]):(mobile?[25,70,520,480]:[35,35,820,540]);
  return mobile?[230,50,510,510]:[140,25,700,540];
}
function cameraTick(){targetBox=focusBox();currentBox=currentBox.map((v,i)=>v+(targetBox[i]-v)*.085);svg.setAttribute('viewBox',currentBox.map(Math.round).join(' '));requestAnimationFrame(cameraTick)}
window.addEventListener('resize',()=>{targetBox=focusBox()});
function hit(action,x,y,label,tone='teal'){
  return `<g class="scene-hit ${tone}" data-action="${action}" role="button" tabindex="0" aria-label="${escSvg(label)}" transform="translate(${x} ${y})"><circle class="hit-pulse" r="32"/><circle r="24" class="hit-core"/><text y="7" text-anchor="middle" font-size="22" font-weight="900" fill="white">+</text><rect x="-88" y="36" width="176" height="35" rx="11" class="hit-label"/><text x="0" y="59" text-anchor="middle" font-size="14" font-weight="900" fill="white">${escSvg(label)}</text></g>`;
}
function sticker(x,y,text,ok){return `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="122" height="31" rx="9" fill="${ok?'#176d5d':'#a94639'}"/><text x="61" y="21" text-anchor="middle" font-size="14" font-weight="900" fill="white">${text}</text></g>`}
function sceneTag(x,y,tag,small=false){
  const w=small?80:340,h=small?118:390;
  if(small)return `<g transform="translate(${x} ${y})" class="hung-tag"><path d="M 18 0 L 40 -18 L 62 0" fill="none" stroke="#6b5853" stroke-width="4"/><g transform="translate(-29 10)"><path d="M4 2 V-18 A13 13 0 0 1 30 -18 V2" fill="none" stroke="#405956" stroke-width="7"/><rect x="0" y="0" width="34" height="33" rx="5" fill="#efbf4f" stroke="#a47b35" stroke-width="3"/><circle cx="17" cy="16" r="4" fill="#5e512f"/></g><path d="M 0 0 H ${w} V ${h-14} L ${w-16} ${h} H 0 Z" fill="#fff5d8" stroke="#aa3e39" stroke-width="5"/><rect x="7" y="8" width="${w-14}" height="31" fill="#c64f42"/><text x="${w/2}" y="29" text-anchor="middle" font-size="13" font-weight="900" fill="white">DO NOT OPERATE</text><text x="10" y="60" font-size="11" font-weight="800" fill="#584739">${escSvg(tag?.name||'PERSONAL TAG').slice(0,13)}</text><text x="10" y="81" font-size="10" fill="#584739">${escSvg(tag?.date||'')}</text></g>`;
  const name=tag?.name||'Your name…',date=tag?.date||'Date…',reason=tag?.reason||'Work being done…';
  return `<g class="large-tag" transform="translate(${x} ${y})"><path d="M ${w/2} 0 L ${w/2} -35" fill="none" stroke="#665954" stroke-width="5"/><circle cx="${w/2}" cy="10" r="8" fill="none" stroke="#bc5950" stroke-width="4"/><path d="M 0 0 H ${w} V ${h-30} L ${w-30} ${h} H 0 Z" fill="#fff6dc" stroke="#9d463d" stroke-width="7"/><rect x="12" y="18" width="${w-24}" height="74" rx="5" fill="#c74c42"/><text x="${w/2}" y="52" text-anchor="middle" font-size="23" font-weight="900" fill="white">DANGER</text><text x="${w/2}" y="78" text-anchor="middle" font-size="17" font-weight="900" fill="white">DO NOT OPERATE</text><text x="28" y="135" font-size="14" font-weight="900" fill="#986448">NAME</text><text class="tag-preview-name" x="28" y="166" font-size="24" font-weight="800" fill="#183f40">${escSvg(name).slice(0,24)}</text><path d="M 27 180 H 312" stroke="#d6b89a" stroke-width="2"/><text x="28" y="211" font-size="14" font-weight="900" fill="#986448">DATE</text><text class="tag-preview-date" x="28" y="243" font-size="23" font-weight="800" fill="#183f40">${escSvg(date)}</text><path d="M 27 257 H 312" stroke="#d6b89a" stroke-width="2"/><text x="28" y="290" font-size="14" font-weight="900" fill="#986448">WORK / REASON</text><text class="tag-preview-reason" x="28" y="322" font-size="19" font-weight="800" fill="#183f40">${escSvg(reason).slice(0,24)}</text><path d="M 27 339 H 312" stroke="#d6b89a" stroke-width="2"/><text x="28" y="368" font-size="13" font-weight="800" fill="#9b6553">PERSONAL LOCK + TAG</text></g>`;
}
function renderMachine(){
  const d=game.state.done,has=x=>d.has(x),p=game.phase,playing=game.mode==='playing',safe=game.reason==='safe',injury=game.reason==='injury';
  const stopped=(has('shutdown')||game.estop)&&!safe, energized=!has('isolate-electric')||has('restore-electric'),airLive=!has('isolate-air')||has('restore-air'),loaded=!has('stored')||has('restore-air'),guardOpen=has('work')&&!has('restore-guard');
  const runBelt=(!stopped||safe)&&!injury;
  const tagDraft=window.tagDraft||{},lockPoint=has('lock-electric')?'air':'electric';
  let hits='';
  if(playing&&!game.pending){
    if(p==='notify')hits=hit('notify',756,479,'Tell the team');
    if(p==='inspect')hits=[['electric',158,266,'Power cabinet'],['air',752,281,'Air supply'],['spring',468,317,'Loaded rollers']].filter(([id])=>!has('inspect-'+id)).map(([id,x,y,l])=>hit('inspect-'+id,x,y,l,id==='spring'?'amber':'teal')).join('');
    if(p==='shutdown')hits=hit('shutdown',595,194,'Stop control');
    if(p==='isolate')hits=[!has('isolate-electric')&&hit('isolate-electric',163,315,'Power isolator'),!has('isolate-air')&&hit('isolate-air',751,303,'Air valve')].join('');
    if(p==='lock')hits=hit('focus-tag',lockPoint==='electric'?183:754,367,'Fill lock tag');
    if(p==='stored')hits=hit('stored',751,190,'Relieve / restrain');
    if(p==='verify')hits=hit('verify',596,194,'Test no movement');
    if(p==='work')hits=hit('begin-work',470,299,'Check guard','amber');
    if(p==='repair')hits=hit('clear-jam',469,337,'Clear jam');
    if(p==='handback')hits=[!has('clear-tool')&&hit('clear-tool',572,421,'Remove tool'),!has('account-worker')&&hit('account-worker',754,479,'Account worker'),!has('restore-guard')&&hit('restore-guard',364,231,'Close guard')].join('');
    if(p==='unlock')hits=hit('remove-locks',175,374,'Remove own locks');
    if(p==='restore')hits=[!has('restore-electric')&&hit('restore-electric',156,315,'Restore power'),!has('restore-air')&&hit('restore-air',752,303,'Restore air')].join('');
    if(p==='notify-restart')hits=hit('notify-restart',754,479,'Notify team');
    if(p==='restart')hits=hit('restart',596,194,'Check restart');
  }
  svg.innerHTML=`<defs>
    <linearGradient id="wall" x2="0" y2="1"><stop stop-color="#f1f5df"/><stop offset="1" stop-color="#bdd8c8"/></linearGradient>
    <linearGradient id="gold" x2="0" y2="1"><stop stop-color="#ffe19a"/><stop offset=".5" stop-color="#e6a74e"/><stop offset="1" stop-color="#b8733a"/></linearGradient>
    <linearGradient id="steel" x2="0" y2="1"><stop stop-color="#cadfda"/><stop offset="1" stop-color="#558a88"/></linearGradient>
    <pattern id="belt" width="80" height="25" patternUnits="userSpaceOnUse"><rect width="80" height="25" fill="#365d5c"/><path d="M0 0 V25 M40 0 V25" stroke="#80a9a1" stroke-width="3"/></pattern>
    <filter id="shadow"><feDropShadow dx="0" dy="12" stdDeviation="12" flood-color="#163a38" flood-opacity=".24"/></filter>
  </defs>
  <rect width="900" height="600" fill="url(#wall)"/><path d="M0 175 H900 M0 495 H900" stroke="#9abeb3" stroke-width="8"/><path d="M0 496 H900 V600 H0" fill="#c0d6c0"/>
  <g opacity=".35"><rect x="35" y="28" width="215" height="125" rx="10" fill="#fff"/><rect x="330" y="28" width="215" height="125" rx="10" fill="#fff"/><rect x="630" y="28" width="215" height="125" rx="10" fill="#fff"/><path d="M140 28 V153 M435 28 V153 M735 28 V153" stroke="#7ea79f" stroke-width="5"/></g>
  <path d="M40 522 H840" stroke="#f7e5aa" stroke-width="11" stroke-dasharray="58 25"/>
  <g filter="url(#shadow)"><path d="M75 176 L218 176 L241 198 L241 469 L75 469 Z" fill="#477d79"/><rect x="81" y="181" width="143" height="281" rx="11" fill="url(#steel)" stroke="#245e60" stroke-width="6"/><rect x="95" y="198" width="115" height="42" rx="7" fill="#174e50"/><text x="152" y="226" text-anchor="middle" fill="white" font-size="16" font-weight="900">ELECTRICAL</text><text x="152" y="254" text-anchor="middle" fill="#245457" font-size="15" font-weight="900">MAIN SUPPLY</text><circle cx="155" cy="320" r="40" fill="#f2f1dc" stroke="#416a69" stroke-width="6"/><g transform="rotate(${energized?-38:38} 155 320)"><rect x="149" y="282" width="12" height="76" rx="6" fill="${energized?'#d05b43':'#24765d'}"/><circle cx="155" cy="320" r="12" fill="#173f43"/></g><circle cx="190" cy="411" r="8" fill="${energized?'#ed7353':'#65bb78'}"/><text x="154" y="448" text-anchor="middle" fill="#204a49" font-size="16" font-weight="900">${energized?'LIVE':'ISOLATED'}</text></g>
  <path d="M240 426 H310" fill="none" stroke="${energized?'#e37348':'#438d79'}" stroke-width="12"/>
  <g filter="url(#shadow)"><path d="M300 218 L640 218 L678 241 L678 466 L300 466 Z" fill="#ae6b3b"/><rect x="285" y="214" width="353" height="244" rx="20" fill="url(#gold)" stroke="#ac6a3c" stroke-width="7"/><path d="M285 216 L333 181 H661 L638 216 Z" fill="#ffe6aa" stroke="#c68345" stroke-width="6"/><rect x="320" y="267" width="279" height="158" rx="13" fill="#254e50"/><rect x="305" y="406" width="372" height="39" rx="10" fill="url(#belt)" class="${runBelt?'belt-moving':''}"/>
    <g class="${runBelt?'cookies-moving':''}"><ellipse cx="338" cy="423" rx="24" ry="8" fill="#efbd6b"/><ellipse cx="405" cy="423" rx="24" ry="8" fill="#efbd6b"/><ellipse cx="595" cy="423" rx="24" ry="8" fill="#efbd6b"/></g>
    <g class="${runBelt?'roller-moving':''}"><circle cx="411" cy="331" r="43" fill="url(#steel)" stroke="#173f44" stroke-width="9"/><circle cx="526" cy="331" r="43" fill="url(#steel)" stroke="#173f44" stroke-width="9"/><path d="M411 295 V367 M375 331 H447 M526 295 V367 M490 331 H562" stroke="#4a7976" stroke-width="7"/></g>
    ${!has('clear-jam')?'<path d="M450 313 L488 305 L503 341 L465 355 Z" fill="#f5ce80" stroke="#b9824a" stroke-width="5"/>':''}
    <circle cx="469" cy="332" r="72" fill="none" stroke="${has('verify')?'#48b986':'#db6050'}" stroke-width="6" stroke-dasharray="16 12" class="hazard-ring"/>
    <g class="guard ${guardOpen?'opened':''}"><rect x="304" y="244" width="325" height="166" rx="9" fill="#d9f6e9" fill-opacity=".40" stroke="#80b5a2" stroke-width="11"/><path d="M305 245 L630 410 M630 245 L305 410" stroke="#a7d3c1" stroke-opacity=".7" stroke-width="5"/></g>
    <rect x="570" y="149" width="77" height="72" rx="11" fill="#e9ecdb" stroke="#668b83" stroke-width="6"/><circle cx="609" cy="185" r="24" fill="${stopped&&!safe?'#bd473f':'#2caa77'}" stroke="white" stroke-width="5"/><text x="609" y="191" text-anchor="middle" font-size="15" font-weight="900" fill="white">${stopped&&!safe?'STOP':'RUN'}</text>
  </g>
  <path d="M672 380 H744 V325" fill="none" stroke="#4c9992" stroke-width="18"/><path d="M690 377 H740" stroke="#b5e2d6" stroke-width="5" stroke-dasharray="16 12" class="${airLive?'air-flow':''}"/>
  <g filter="url(#shadow)"><rect x="694" y="223" width="129" height="207" rx="14" fill="#e8f2e5" stroke="#69988e" stroke-width="7"/><text x="758" y="253" text-anchor="middle" font-size="16" font-weight="900" fill="#315b5b">AIR SUPPLY</text><circle cx="755" cy="315" r="37" fill="#c6ddd2" stroke="#4d8c84" stroke-width="7"/><path d="M755 279 V350" stroke="${airLive?'#cf6b45':'#24785f'}" stroke-width="12" stroke-linecap="round" transform="rotate(${airLive?0:90} 755 315)"/><text x="758" y="406" text-anchor="middle" font-size="16" font-weight="900" fill="#255c58">${airLive?'AIR ON':'AIR OFF'}</text></g>
  <g filter="url(#shadow)"><circle cx="757" cy="177" r="58" fill="#f7f7e9" stroke="#366c6b" stroke-width="10"/><path d="M716 207 A51 51 0 0 1 799 207" fill="none" stroke="${loaded?'#cf6348':'#48a377'}" stroke-width="10"/><path d="M757 180 L${loaded?'788 143':'725 183'}" stroke="#253f45" stroke-width="6" stroke-linecap="round"/><circle cx="757" cy="180" r="8" fill="#254349"/><text x="757" y="197" text-anchor="middle" font-size="17" font-weight="900" fill="#245257">${loaded?'6 BAR':'0 BAR'}</text></g>
  <g class="${has('stored')?'spring-safe':''}" transform="translate(671 440)"><path d="M0 18 L14 0 L28 22 L42 0 L56 22 L70 0 L84 20" fill="none" stroke="${loaded?'#d06347':'#4fa87f'}" stroke-width="9" stroke-linecap="round"/><text x="43" y="57" text-anchor="middle" font-size="14" font-weight="900" fill="#245458">${loaded?'SPRING LOADED':'RESTRAINED'}</text></g>
  ${has('notify')?`<g transform="translate(724 66)"><rect x="0" y="0" width="146" height="34" rx="11" fill="#237a64"/><text x="73" y="23" text-anchor="middle" font-size="14" font-weight="900" fill="white">${has('notify-restart')?'TEAM READY':'TEAM TOLD'}</text></g>`:''}
  ${p==='inspect'?[['electric',184,277],['air',805,263],['spring',552,284]].filter(([id])=>has('inspect-'+id)).map(([,x,y])=>`<g transform="translate(${x} ${y})"><circle r="22" fill="#238667" stroke="white" stroke-width="4"/><text y="9" text-anchor="middle" fill="white" font-size="26" font-weight="900">✓</text></g>`).join(''):''}
  ${has('work')&&!has('account-worker')?'<g transform="translate(766 495)"><circle cy="-65" r="16" fill="#d99f70"/><path d="M-20 -43 H20 L28 0 H-28 Z" fill="#197e7d"/><path d="M-14 0 L-24 37 M14 0 L24 37" stroke="#28565a" stroke-width="11"/><path d="M-19 -81 H19" stroke="#f6c84b" stroke-width="11"/><text x="0" y="53" text-anchor="middle" font-size="14" font-weight="900" fill="#b44c3c">WORKER IN AREA</text></g>':''}
  ${has('clear-jam')?sticker(407,361,'JAM CLEARED',true):''}
  ${has('work')&&!has('clear-tool')?'<g transform="translate(565 410) rotate(-28)"><rect x="0" y="0" width="13" height="63" rx="5" fill="#40595d"/><rect x="-14" y="0" width="39" height="13" rx="5" fill="#b8c8bd"/></g>':''}
  ${has('verify')&&!has('restore-electric')?sticker(331,229,'TEST: NO MOTION',true):''}
  ${sticker(94,478,energized?'POWER LIVE':'POWER OFF',!energized)}${sticker(697,438,airLive?'AIR LIVE':'AIR OFF',!airLive)}
  ${has('lock-electric')&&!has('remove-locks')?sceneTag(175,365,game.tags?.electric,true):''}
  ${has('lock-air')&&!has('remove-locks')?sceneTag(761,352,game.tags?.air,true):''}
  ${p==='lock'&&playing?`<rect x="0" y="0" width="900" height="600" fill="#163f3d" opacity=".57" pointer-events="none"/>${sceneTag(300,125,tagDraft,false)}<text x="470" y="108" text-anchor="middle" font-size="22" font-weight="900" fill="white">WRITE YOUR PERSONAL TAG</text>`:''}
  ${injury?'<rect width="900" height="600" fill="#8f2a30" opacity=".64"/><rect x="240" y="240" width="420" height="110" rx="22" fill="#9d3536"/><text x="450" y="302" text-anchor="middle" font-size="31" font-weight="900" fill="white">SIMULATED INJURY</text>':''}
  ${safe?'<rect x="247" y="70" width="410" height="64" rx="22" fill="#1b7a61"/><text x="452" y="112" text-anchor="middle" font-size="25" font-weight="900" fill="white">SAFE RESTART</text>':''}
  ${hits}`;
}
requestAnimationFrame(cameraTick);
