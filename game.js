(() => {
  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  const ui = {
    missionTitle:$('missionTitle'), missionText:$('missionText'), objective:$('objectiveText'), phase:$('phaseLabel'),
    sector:$('sectorLabel'), depth:$('depth'), pressure:$('pressure'), depthFill:$('depthFill'), air:$('air'), airFill:$('airFill'),
    seal:$('seal'), sealFill:$('sealFill'), sealStatus:$('sealStatus'), battery:$('batteryFill'), batteryText:$('batteryText'),
    crosshair:$('crosshair'), interaction:$('interaction'), interactionText:$('interactionText'), subtitle:$('subtitle'),
    subtitleLine:$('subtitle').querySelector('p'), toast:$('toast'), tetherStatus:$('tetherStatus'), comms:$('commsText'),
    start:$('startScreen'), ending:$('ending'), endingTitle:$('endingTitle'), endingText:$('endingText'), pause:$('pause'),
  };
  const state = {
    running:false, paused:false, stage:'bell', breaker:0, tool:'lamp', lamp:true, battery:86, air:240, seal:100,
    depth:920, elapsed:0, last:performance.now(), pointer:{x:.5,y:.5}, keys:{}, mouseDown:false,
    welded:false, valve:false, retrieved:false, tether:'CLIPPED', scare:false, flashlightFlash:0,
    reveal:0, bentHeat:0, forward:0, strafe:0, bob:0, toastTimer:0, subTimer:0,
    audio:null, soundOn:false, endTimer:0, endingDone:false
  };
  let W=innerWidth,H=innerHeight,dpr=1;
  const resize=()=>{W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)};
  addEventListener('resize',resize); resize();

  const lines=(x1,y1,x2,y2,color='#a99c7c',width=2)=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()};
  const poly=(points,fill,stroke)=>{ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}};
  const rect=(x,y,w,h,fill,stroke)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h)}};
  const circ=(x,y,r,fill,stroke)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}};
  const text=(str,x,y,size,color='#d2c6a7',font='DM Mono',align='left')=>{ctx.font=`${size}px "${font}", monospace`;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(str,x,y)};
  function drawBase(t){
    const cx=W/2+Math.sin(state.strafe*2)*7, horizon=H*.42+Math.sin(state.bob)*2;
    let grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#111713');grad.addColorStop(.4,'#29302a');grad.addColorStop(1,'#080c0a');rect(0,0,W,H,grad);
    // distant ocean / black beyond the bell viewport
    if(state.stage==='bell'){
      const px=W*.78,py=H*.37,r=Math.min(W,H)*.18;circ(px,py,r+14,'#444238','#88816b');circ(px,py,r,'#02090b','#b5a98a');
      const sea=ctx.createLinearGradient(px-r,py-r,px+r,py+r);sea.addColorStop(0,'#08191b');sea.addColorStop(.6,'#061114');sea.addColorStop(1,'#020709');circ(px,py,r-8,sea);
      for(let i=0;i<17;i++){let y=py-r+14+i*12;lines(px-r*.76,y,px+r*.78,y+(Math.sin(t*.7+i)*2),'rgba(74,117,117,.12)',1)}
      circ(px+r*.15,py-r*.1,4,'#c09b55');
    }
    // floor and ceiling perspective
    poly([[0,0],[W,0],[cx+W*.18,horizon],[cx-W*.18,horizon]],'#222923','#5d5c4c');
    poly([[0,H],[W,H],[cx+W*.18,horizon],[cx-W*.18,horizon]],'#171c18','#524f42');
    // walls corridor perspective
    poly([[0,0],[cx-W*.18,horizon],[cx-W*.18,H*.74],[0,H]],'#34382e','#776a4f');
    poly([[W,0],[cx+W*.18,horizon],[cx+W*.18,H*.74],[W,H]],'#252b25','#665d48');
    // floor plates and rails converging
    for(let i=0;i<8;i++){let u=(i+1)/9;let y=horizon+(H-horizon)*u*u*.73;lines(0,y,W,y,'rgba(172,155,113,.11)',1)}
    for(let x of [.12,.25,.39,.61,.75,.88])lines(cx+(x-.5)*W*.36,horizon,x*W,H,'rgba(191,172,123,.22)',2);
    // overhead ribs and pipes
    for(let i=0;i<6;i++){let u=(i+1)/7;let y=H*.02+(horizon-H*.02)*u;let edge=W*(.16+u*.34);ctx.beginPath();ctx.moveTo(W*.5-edge,y);ctx.quadraticCurveTo(W*.5,y+16*u,W*.5+edge,y);ctx.strokeStyle=`rgba(180,161,119,${.22-u*.1})`;ctx.lineWidth=4*u+1;ctx.stroke()}
    const flicker=(Math.sin(t*11)+Math.sin(t*3.3)>.7)?0.28:1;
    // practical amber lamps and sconce shadows
    for(let side of [0,1]){let x=side?W*.85:W*.15,y=H*.16;rect(x-22,y-6,44,12,'#34372a','#6f6044');rect(x-16,y-2,32,4,`rgba(244,181,92,${.72*flicker})`);let glow=ctx.createRadialGradient(x,y,2,x,y,130);glow.addColorStop(0,`rgba(232,158,76,${.15*flicker})`);glow.addColorStop(1,'transparent');ctx.fillStyle=glow;ctx.fillRect(x-130,y-100,260,260)}
    // central steel hatch at vanishing point
    const doorW=W*.19,doorH=H*.37;rect(cx-doorW/2,horizon-doorH*.2,doorW,doorH,'#28302a','#8d7958');rect(cx-doorW*.41,horizon-doorH*.11,doorW*.82,doorH*.8,'#34392f','#625a45');
    for(let y=0;y<4;y++)lines(cx-doorW*.38,horizon+doorH*(.08+y*.18),cx+doorW*.38,horizon+doorH*(.08+y*.18),'rgba(199,182,143,.2)',2);
    circ(cx,horizon+doorH*.32,5,'#b58850');
    // silhouette vignette from heavy helmet rim
    ctx.strokeStyle='rgba(5,8,6,.76)';ctx.lineWidth=Math.max(14,W*.025);ctx.beginPath();ctx.ellipse(W/2,H*.51,W*.56,H*.61,0,0,Math.PI*2);ctx.stroke();
    if(state.lamp&&state.running){let g=ctx.createRadialGradient(state.pointer.x*W,state.pointer.y*H,8,state.pointer.x*W,state.pointer.y*H,Math.min(W,H)*.62);g.addColorStop(0,'rgba(233,224,187,.14)');g.addColorStop(.32,'rgba(191,190,161,.075)');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  }
  function drawControlRoom(t){
    const cx=W*.5,cy=H*.49;
    // bulky low control console
    poly([[W*.1,H*.61],[W*.88,H*.61],[W*.75,H*.85],[W*.22,H*.85]],'#34352b','#897956');
    poly([[W*.18,H*.6],[W*.81,H*.6],[W*.76,H*.68],[W*.23,H*.68]],'#171d19','#75664a');
    for(let i=0;i<7;i++){let x=W*(.24+i*.087);rect(x,H*.62,W*.054,H*.09,'#232923','#75664a');circ(x+W*.027,H*.652,5,['#a87542','#c5a364','#72806a'][i%3]);lines(x+W*.027,H*.66,x+W*.027,H*.69,'#c4a366',2)}
    // pressure wheel
    const x=W*.76,y=H*.47,r=Math.min(W,H)*.13;circ(x,y,r+9,'#22241d','#91805d');circ(x,y,r-8,'#323329','#7a6a4b');circ(x,y,8,'#9a8051');for(let i=0;i<8;i++){let a=i*Math.PI/4;lines(x+Math.cos(a)*8,y+Math.sin(a)*8,x+Math.cos(a)*(r-12),y+Math.sin(a)*(r-12),'#a7976c',4)}
    // three breaker levers
    for(let i=0;i<3;i++){const bx=W*(.37+i*.095),by=H*.49;rect(bx-20,by-17,40,50,'#252820','#857455');lines(bx,by+4,bx+(state.breaker>i?10:-8),by-12,state.breaker>i?'#cf9a58':'#9b865e',5);circ(bx,by+4,4,'#c59a5b')}
    text('MAIN BUS / 440V',W*.5,H*.38,10,'#d9c49a','DM Mono','center');text('BELL CONTROL',W*.5,H*.31,9,'#98927e','DM Mono','center');
    if(state.stage==='bell'&&state.breaker<3){for(let i=0;i<3;i++){let bx=W*(.37+i*.095),by=H*.49;drawMarker(bx,by-35,i===state.breaker?'FLIP BREAKER':'BUS '+(i+1),i===state.breaker)}}
    if(state.stage==='equalize')drawMarker(W*.76,H*.47,'EQUALIZE TRUNK',true);
  }
  function drawMoon(t){
    // ladder and moon pool aperture
    const x=W*.5;poly([[W*.23,H],[W*.77,H],[W*.64,H*.62],[W*.36,H*.62]],'#121816','#65624e');poly([[W*.32,H*.85],[W*.68,H*.85],[W*.62,H*.66],[W*.38,H*.66]],'#071012','#746a4d');
    for(let i=0;i<9;i++){let y=H*(.68+i*.021);lines(W*(.385-i*.006),y,W*(.615+i*.006),y,'#807455',3)}
    // pipe run and leak
    lines(W*.17,H*.39,W*.83,H*.39,'#69705d',14);lines(W*.17,H*.37,W*.83,H*.37,'#aaa07a',3);for(let i=0;i<5;i++){let x=W*(.24+i*.13);circ(x,H*.39,9,'#363a30','#93825c')}
    rect(W*.61,H*.29,W*.18,H*.2,'#202720','#827455');rect(W*.635,H*.31,W*.13,H*.16,'#131a17','#554e3d');
    if(!state.welded){let sx=W*.33,sy=H*.39;for(let i=0;i<5;i++){let q=(t*5+i*1.7)%1;lines(sx,sy,sx+Math.sin(q*6+i)*22,sy+18+q*50,'rgba(128,205,184,.65)',1)}drawMarker(W*.48,H*.39,'SEAL JUNCTION LEAK',true)}
    // abandoned canvas suit
    if(state.welded&&!state.scare){const sx=W*.78,sy=H*.53;drawSuit(sx,sy,Math.min(W,H)*.14,false);}
    if(state.scare||state.stage==='contact'){drawBentSuit(W*.53,H*.53,Math.min(W,H)*.17,t)}
    if(state.stage==='moon'&&state.welded)drawMarker(W*.53,H*.74,'UNCLIP / ENTER SECTOR B',true);
    if(state.stage==='report'){drawMarker(W*.5,H*.72,'RE-CLIP UMBILICAL',true)}
  }
  function drawBallast(t){
    // tall tank room, walkway/water
    const cx=W*.5;poly([[0,H*.61],[W,H*.61],[W,H],[0,H]],'#151c19','#67604a');let water=ctx.createLinearGradient(0,H*.57,0,H*.78);water.addColorStop(0,'rgba(34,75,72,.62)');water.addColorStop(1,'rgba(9,28,29,.76)');poly([[0,H*.59],[W,H*.59],[W,H*.81],[0,H*.81]],water,'#6f765b');
    for(let i=0;i<9;i++){let y=H*(.61+i*.023);lines(0,y,W,y,'rgba(138,184,167,.2)',1)}
    // vertical shaft beams
    for(let x of [.08,.22,.78,.92]){lines(x*W,H*.12,x*W,H*.82,'#71674d',8);lines(x*W+8,H*.12,x*W+8,H*.82,'#353b30',3)}
    for(let i=0;i<6;i++){let y=H*(.26+i*.055);lines(W*.06,y,W*.94,y,'rgba(155,140,102,.36)',3)}
    // valve wheel to left, blackbox to right
    let vx=W*.29,vy=H*.49,r=Math.min(W,H)*.13;circ(vx,vy,r+7,'#282d26','#99865d');circ(vx,vy,r-8,'#35392e','#78694b');circ(vx,vy,7,'#c0a36b');for(let i=0;i<8;i++){let a=i*Math.PI/4;lines(vx+Math.cos(a)*6,vy+Math.sin(a)*6,vx+Math.cos(a)*(r-9),vy+Math.sin(a)*(r-9),'#b3a075',4)}
    rect(W*.69,H*.42,W*.14,H*.16,'#282c26','#9c8355');rect(W*.705,H*.435,W*.11,H*.13,'#101713','#696044');text('OR-4 / FLIGHT RECORDER',W*.76,H*.51,7,'#a8a184','DM Mono','center');circ(W*.76,H*.46,3,state.retrieved?'#78aa78':'#a34e39');
    if(!state.valve)drawMarker(vx,vy,'DRAIN BALLAST',true);else if(!state.retrieved)drawMarker(W*.76,H*.49,'RECOVER BLACK BOX',true);
    if(state.tether==='TAUT'){lines(W*.5,H*.78,W*.5,H*.55,'#d0b777',2);circ(W*.5,H*.56,4,'#e1d1a7');}
  }
  function drawSuit(x,y,s,alive){
    ctx.save();ctx.translate(x,y);ctx.scale(s/100,s/100);ctx.fillStyle='#39382e';ctx.strokeStyle='#a18b61';ctx.lineWidth=3;
    // canvas shoulders/body, arms, legs
    poly([[-35,-48],[-53,-36],[-48,10],[-29,21],[-24,66],[24,66],[28,17],[49,5],[51,-36],[31,-48]],'#48473a','#887653');
    lines(-32,-35,-53,7,'#897b5b',13);lines(32,-35,52,6,'#827552',13);lines(-14,57,-20,96,'#827657',17);lines(14,57,19,96,'#827657',17);
    // empty neck ring
    ctx.beginPath();ctx.ellipse(0,-48,26,11,0,0,Math.PI*2);ctx.fillStyle='#161b18';ctx.fill();ctx.strokeStyle='#ba9f6a';ctx.lineWidth=4;ctx.stroke();
    if(alive){ctx.fillStyle='rgba(191,220,191,.45)';ctx.beginPath();ctx.arc(0,-47,17,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d9ebd0';ctx.lineWidth=2;ctx.stroke()}
    // buckles
    for(let i=-1;i<=1;i++)rect(i*13-3,-20,6,13,'#b09766');ctx.restore();
  }
  function drawBentSuit(x,y,s,t){
    // loom of translucent colonial polyps caught in hard suit; uncanny bio luminescence
    drawSuit(x,y,s,true);ctx.save();ctx.translate(x,y);ctx.globalAlpha=.65+.12*Math.sin(t*4);for(let i=0;i<7;i++){let a=i*2.4+t*.4,rad=20+(i%3)*8;let px=Math.cos(a)*rad,py=-48+Math.sin(a)*rad*.6;circ(px,py,5+(i%2)*3,'rgba(202,230,200,.32)','#c9ddc2');lines(0,-47,px,py,'rgba(191,214,190,.55)',2)}ctx.restore();
  }
  function drawMarker(x,y,label,active){
    const hover=Math.hypot(state.pointer.x*W-x,state.pointer.y*H-y)<Math.min(W,H)*.105;
    if(!active&&!hover)return;const color=active?'#e6ab62':'#cfc4a1';ctx.setLineDash([3,4]);ctx.strokeStyle=hover?'rgba(239,188,117,.8)':'rgba(219,177,110,.45)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,18+Math.sin(state.elapsed*4)*2,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);circ(x,y,3,color);if(hover||active){rect(x+22,y-12,Math.min(195,label.length*6+14),23,'rgba(9,13,10,.83)','rgba(222,177,108,.38)');text(label,x+29,y+3,8,color,'DM Mono')}
  }
  function draw(t){
    ctx.save();let shake=state.stage==='contact'&&state.scare?Math.sin(t*22)*3:0;ctx.translate(shake,Math.sin(state.bob)*1.5);drawBase(t);
    if(state.stage==='bell'||state.stage==='equalize')drawControlRoom(t);
    if(['moon','report','contact'].includes(state.stage))drawMoon(t);
    if(state.stage==='ballast')drawBallast(t);
    if(state.stage==='contact'&&state.scare){ctx.fillStyle=`rgba(228,190,135,${Math.max(0,.16-Math.abs(Math.sin(t*1.8))*.12)})`;ctx.fillRect(0,0,W,H)}
    // wet visor bubbles on a damaged seal
    if(state.seal<100){ctx.fillStyle=`rgba(194,222,212,${(100-state.seal)/500})`;for(let i=0;i<5;i++){let x=(i*137+Math.sin(t+i)*10)%W,y=(t*18+i*77)%H;circ(x,y,2+(i%3),null,'rgba(204,228,217,.8)')}}
    // low air vignette
    if(state.air<60){ctx.fillStyle=`rgba(136,27,20,${.12+Math.sin(t*6)*.05})`;ctx.fillRect(0,0,W,H)}
    ctx.restore();
    ui.crosshair.style.left=`${state.pointer.x*100}%`;ui.crosshair.style.top=`${state.pointer.y*100}%`;
    const target=currentTarget();ui.crosshair.classList.toggle('target',!!target);ui.interaction.classList.toggle('show',!!target&&state.running&&!state.paused);if(target)ui.interactionText.textContent=target.label;
  }
  function targets(){
    if(state.stage==='bell')return state.breaker<3?[{x:.37+state.breaker*.095,y:.49,label:'FLIP BREAKER '+(state.breaker+1),act:breakerAction}]:[];
    if(state.stage==='equalize')return[{x:.76,y:.47,label:'TURN EQUALIZATION WHEEL',act:equalizeAction}];
    if(state.stage==='moon')return !state.welded?[{x:.48,y:.39,label:state.tool==='welder'?'WELD JUNCTION SEAM':'SELECT ARC WELDER',act:weldAction}]:[{x:.53,y:.74,label:'UNCLIP / ENTER SECTOR B',act:enterBallast}];
    if(state.stage==='ballast')return !state.valve?[{x:.29,y:.49,label:'TURN DRAIN VALVE',act:drainAction}]:!state.retrieved?[{x:.76,y:.49,label:'RETRIEVE FLIGHT RECORDER',act:retrieveAction}]:[{x:.5,y:.77,label:'RETURN TO MOON POOL',act:returnAction}];
    if(state.stage==='report')return[{x:.5,y:.72,label:'RE-CLIP UMBILICAL',act:reportAction}];
    if(state.stage==='contact')return[{x:.53,y:.53,label:state.tool==='lamp'?'HOLD THE LIGHT / BACK TO BELL':'SELECT FLOODLIGHT',act:contactAction}];
    return[];
  }
  function currentTarget(){let ts=targets();if(!ts.length)return null;let x=state.pointer.x,y=state.pointer.y;return ts.map(t=>({...t,d:Math.hypot(t.x-x,t.y-y)})).sort((a,b)=>a.d-b.d)[0]}
  function interact(){if(!state.running||state.paused)return;let ts=targets();if(!ts.length)return;let p=state.pointer;let target=ts.map(t=>({...t,d:Math.hypot(t.x-p.x,t.y-p.y)})).sort((a,b)=>a.d-b.d)[0];if(target.d<.4){target.act()}else{toast('AIM AT THE INTERACTION MARKER',1100)}}
  function setObjective(title,desc,obj,phase,sector){ui.missionTitle.textContent=title;ui.missionText.textContent=desc;ui.objective.innerHTML=`<span class="objective-icon">◇</span><span>${obj}</span>`;ui.phase.textContent=phase;ui.sector.innerHTML=`<span>${sector[0]}</span><b>${sector[1]}</b>`}
  function toast(msg,duration=1900){ui.toast.textContent=msg;ui.toast.classList.add('show');state.toastTimer=duration/1000}
  function subtitle(msg,who='VANCE // HARDLINE',duration=4){ui.subtitle.querySelector('span').textContent=who;ui.subtitleLine.textContent=msg;ui.subtitle.classList.add('show');state.subTimer=duration}
  function setStage(stage){state.stage=stage;state.pointer={x:.5,y:.5};}
  function breakerAction(){state.breaker++;playClick();if(state.breaker<3){setObjective('The Descent','Bring the bell online. Three breakers. Then get below.',`Restore bell power <b>${state.breaker} / 3</b>`,'DIVE LOG 01',['ZONE 00','DIVING BELL']);toast(['Bus A live.','Bus B live.'][state.breaker-1],900)}else{setStage('equalize');ui.missionTitle.textContent='Equalize';ui.missionText.textContent='Pressure lock is holding. Open the trunk manually.';ui.objective.innerHTML='<span class="objective-icon">◇</span><span>Turn the equalization wheel</span>';subtitle('Good. Main bus is up. Equalize the trunk and step out. Orpheus-4 was stripped in ’88. Nobody has been down there since.');playClick()}}
  function equalizeAction(){playClick();setStage('moon');state.depth=920;ui.missionTitle.textContent='First Steps';ui.missionText.textContent='A junction pipe is leaking. Restore corridor power.';ui.objective.innerHTML='<span class="objective-icon">◇</span><span>Weld the leaking junction seam</span>';ui.phase.textContent='DIVE LOG 01';ui.sector.innerHTML='<span>ZONE 01</span><b>MOON POOL</b>';subtitle('Pressure equalized. You are clear to descend. Keep the umbilical clipped, diver.');toast('MOON POOL // 920 FT',1500)}
  function weldAction(){if(state.tool!=='welder'){state.tool='welder';updateTools();toast('ARC WELDER SELECTED — PRESS E TO WELD');return}playClick();state.welded=true;state.battery-=5;ui.missionTitle.textContent='The Echo';ui.missionText.textContent='The seam holds. Something in the room answers your footsteps.';ui.objective.innerHTML='<span class="objective-icon">◇</span><span>Enter Sector B and recover the flight recorder</span>';subtitle('You got that seam? Good. I heard it from topside. Probably old tape in the PA. Wet wiring.');toast('WELD COMPLETE // POWER RESTORED',1600);setTimeout(()=>{if(state.running&&state.stage==='moon')toast('PA PLAYBACK // YOUR FOOTSTEPS, 30 SECONDS AGO',2600)},2600)}
  function enterBallast(){if(state.tether==='CLIPPED'){state.tether='UNCLIPPED';ui.tetherStatus.textContent='UNCLIPPED';ui.tetherStatus.style.color='#d77962'}state.air=240;setStage('ballast');setObjective('Ballast Control','Water to the grating. Drain the chamber and retrieve the recorder.','Drain ballast <b>→</b> recover flight recorder','DIVE LOG 01',['ZONE 02','BALLAST CONTROL']);ui.comms.innerHTML='HARDLINE <b>WEAK SIGNAL</b>';ui.sector.innerHTML='<span>ZONE 02</span><b>BALLAST CONTROL</b>';subtitle('Four minutes reserve. Keep your line clear. I need that recorder intact.');toast('UMBILICAL UNCLIPPED',1200)}
  function drainAction(){state.valve=true;state.battery-=4;playClick();setObjective('Ballast Control','The waterline sinks. Something moves beneath the grate.','Recover the flight recorder','DIVE LOG 01',['ZONE 02','BALLAST CONTROL']);toast('DRAIN VALVE OPEN // PRESSURE DROPPING',1800);setTimeout(()=>{if(state.stage==='ballast'&&!state.retrieved){state.tether='TAUT';ui.tetherStatus.textContent='TAUT';ui.tetherStatus.style.color='#dc7564';subtitle('Vance? My line just went taut. Something pulled it. Twice.','DIVER // HARDLINE',4);playTug()}},2500)}
  function retrieveAction(){if(!state.valve){toast('DRAIN THE CHAMBER FIRST');return}state.retrieved=true;state.tether='MUCUS';ui.tetherStatus.textContent='CONTAMINATED';ui.tetherStatus.style.color='#c1bc84';state.seal=Math.max(85,state.seal);playClick();ui.missionTitle.textContent='Flight Recorder';ui.missionText.textContent='The carabiner is warm. Pale slime shines on the latch.';ui.objective.innerHTML='<span class="objective-icon">◇</span><span>Return to Moon Pool and report to Vance</span>';subtitle('Recorder recovered. That smell—ozone and brine. Get back here now.');toast('RECORDER SECURED // CABLE CONTAMINATED',1800)}
  function returnAction(){if(!state.retrieved){toast('THE RECORDER IS STILL IN THE SHAFT');return}setStage('report');ui.missionTitle.textContent='Back on the Line';ui.missionText.textContent='The hardline is dead. Re-clip at the moon pool.';ui.objective.innerHTML='<span class="objective-icon">◇</span><span>Reconnect your umbilical</span>';ui.sector.innerHTML='<span>ZONE 01</span><b>MOON POOL</b>';ui.comms.innerHTML='HARDLINE <b>NO CARRIER</b>';state.air=240;state.tether='UNCLIPPED';ui.tetherStatus.textContent='UNCLIPPED';toast('RETURNED TO MOON POOL',1200)}
  function reportAction(){state.tether='CLIPPED';ui.tetherStatus.textContent='CLIPPED';ui.tetherStatus.style.color='#d8c89b';setStage('contact');state.scare=true;state.elapsed+=.01;state.lamp=false;state.flashlightFlash=1;ui.missionTitle.textContent='First Contact';ui.missionText.textContent='The empty suit moved. Keep it in the beam, but do not hold too long.';ui.objective.innerHTML='<span class="objective-icon">◇</span><span>Illuminate the Bent, then retreat to the bell</span>';ui.comms.innerHTML='HARDLINE <b>STATIC</b>';ui.phase.textContent='DIVE LOG 01 // EMERGENCY';subtitle('No—no, that suit was empty. Get back to the bell. Do not let it touch your helmet.','VANCE // STATIC',5);toast('CONTACT // THE BENT',2000);playSting()}
  function contactAction(){if(state.tool!=='lamp'){state.tool='lamp';updateTools();state.lamp=true;toast('FLOODLIGHT SELECTED');return}if(!state.lamp){state.lamp=true;toast('FLOODLIGHT ON');return}state.bentHeat+=1.5;if(state.bentHeat>4.5){state.seal=Math.max(20,state.seal-14);state.battery=Math.max(0,state.battery-18);state.bentHeat=0;state.lamp=false;toast('PRESSURIZED RUPTURE // SEAL DAMAGED',2200);subtitle('Back away! It is venting brine!','VANCE // STATIC',3);return}if(state.bentHeat>1.4){toast('IT IS CONTRACTING IN THE LIGHT — RETREAT',1000);setTimeout(()=>{if(state.stage==='contact')finishShift()},900)}else toast('KEEP THE BEAM ON IT',1100)}
  function finishShift(){if(state.endingDone)return;state.endingDone=true;state.running=false;ui.endingTitle.innerHTML='THE WEIGHT<br>REMAINS.';ui.endingText.textContent='The hoist takes your strain. Somewhere behind the steel, something answers your footsteps. Vance never mentions the sound.';ui.ending.classList.remove('hidden');playEnd();}
  function updateTools(){document.querySelectorAll('.tool').forEach(el=>el.classList.toggle('active',el.dataset.tool===state.tool))}
  function changeTool(key){state.tool=({1:'lamp',2:'welder',3:'wrench'})[key]||'lamp';if(state.tool==='lamp'&&state.running)state.lamp=true;updateTools()}
  function toggleLamp(){state.lamp=!state.lamp;if(state.lamp&&state.battery<=0){state.lamp=false;toast('BATTERY DEPLETED');return}playClick()}
  function update(dt){if(state.toastTimer>0){state.toastTimer-=dt;if(state.toastTimer<=0)ui.toast.classList.remove('show')}if(state.subTimer>0){state.subTimer-=dt;if(state.subTimer<=0)ui.subtitle.classList.remove('show')}
    if(!state.running||state.paused)return;
    state.elapsed+=dt;state.bob+=(state.keys.w||state.keys.s?dt*7:dt*1.3);if(state.keys.w)state.forward=Math.min(1,state.forward+dt*.35);if(state.keys.s)state.forward=Math.max(0,state.forward-dt*.35);if(state.keys.a)state.strafe=Math.max(-1,state.strafe-dt*.5);if(state.keys.d)state.strafe=Math.min(1,state.strafe+dt*.5);if(!state.keys.a&&!state.keys.d)state.strafe*=.985;
    if(state.stage==='ballast'||state.stage==='contact'){state.air=Math.max(0,state.air-dt);if(state.air===0){state.seal=Math.max(0,state.seal-dt*.5)}}
    if(state.lamp){state.battery=Math.max(0,state.battery-dt*.032);if(state.battery===0)state.lamp=false}
    if(state.stage==='contact'&&state.lamp){state.bentHeat+=dt*.23;if(state.bentHeat>4.5){state.bentHeat=0;state.seal=Math.max(20,state.seal-14);state.battery=Math.max(0,state.battery-16);state.lamp=false;toast('TOO LONG // BRINE RUPTURE',2000)}}
    if(state.seal<100&&state.stage!=='contact')state.seal=Math.min(100,state.seal+dt*.035);
    // modest step sway; inputs matter but never trap a player at a wall
    if(state.stage==='contact'&&state.keys.s&&state.lamp&&state.bentHeat>1.2){finishShift()}
    updateHud();
  }
  function updateHud(){ui.depth.textContent=String(Math.round(state.depth)).padStart(3,'0');ui.pressure.textContent=state.depth>100?'AMBIENT':'LOCKED';ui.depthFill.style.width=`${Math.min(100,state.depth/10)}%`;let secs=Math.ceil(state.air);ui.air.innerHTML=`${String(Math.floor(secs/60)).padStart(2,'0')}<span>:${String(secs%60).padStart(2,'0')}</span>`;ui.airFill.style.width=`${state.air/240*100}%`;ui.seal.innerHTML=`${Math.round(state.seal)}<span>%</span>`;ui.sealFill.style.width=`${state.seal}%`;ui.sealStatus.innerHTML=state.seal<90?'LEAK DETECTED <i>·</i> PATCH REQUIRED':'NOMINAL <i>·</i> NO LEAKS';ui.battery.style.width=`${state.battery}%`;ui.batteryText.textContent=`${Math.round(state.battery)}%`}
  function frame(now){let dt=Math.min(.05,(now-state.last)/1000);state.last=now;update(dt);draw(now/1000);requestAnimationFrame(frame)}requestAnimationFrame(frame);

  function handleClick(e){if(!state.running){if(e.target.id==='startButton'||ui.start.contains(e.target)){begin();return}}const r=canvas.getBoundingClientRect();state.pointer={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};interact()}
  canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();state.pointer={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}});
  canvas.addEventListener('click',handleClick);$('startButton').addEventListener('click',begin);$('restartButton').addEventListener('click',()=>location.reload());
  function begin(){if(state.running)return;state.running=true;state.last=performance.now();ui.start.classList.add('hidden');state.lamp=true;startAudio();subtitle('Comms check. You are coming through thin, but I read you.','VANCE // HARDLINE',4);toast('FLIP THE THREE BRASS BREAKERS',2200)}
  addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.code==='Escape'&&state.running){state.paused=!state.paused;ui.pause.classList.toggle('hidden',!state.paused);state.last=performance.now();return}if(!state.running)return;state.keys[e.key.toLowerCase()]=true;if(e.repeat)return;if(e.key.toLowerCase()==='e'||e.key==='Enter')interact();if(e.key.toLowerCase()==='f')toggleLamp();if(['1','2','3'].includes(e.key))changeTool(e.key);if(e.key.toLowerCase()==='r'&&state.stage==='contact')finishShift()});
  addEventListener('keyup',e=>state.keys[e.key.toLowerCase()]=false);addEventListener('blur',()=>{state.keys={}});

  function startAudio(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ac=new AC();state.audio=ac;const master=ac.createGain();master.gain.value=.08;master.connect(ac.destination);const osc=ac.createOscillator(),gain=ac.createGain();osc.type='sawtooth';osc.frequency.value=43;gain.gain.value=.12;osc.connect(gain);gain.connect(master);osc.start();const osc2=ac.createOscillator(),g2=ac.createGain();osc2.type='sine';osc2.frequency.value=57;g2.gain.value=.08;osc2.connect(g2);g2.connect(master);osc2.start();state.soundOn=true}catch(e){}}
  function playClick(){if(!state.audio)return;const ac=state.audio,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.setValueAtTime(210,ac.currentTime);o.frequency.exponentialRampToValueAtTime(72,ac.currentTime+.09);g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.12);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.13)}
  function playTug(){if(!state.audio)return;const ac=state.audio;for(let i=0;i<2;i++){let o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(68,ac.currentTime+i*.45);o.frequency.exponentialRampToValueAtTime(28,ac.currentTime+i*.45+.22);g.gain.setValueAtTime(.3,ac.currentTime+i*.45);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+i*.45+.3);o.connect(g);g.connect(ac.destination);o.start(ac.currentTime+i*.45);o.stop(ac.currentTime+i*.45+.31)}}
  function playSting(){if(!state.audio)return;const ac=state.audio,o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(440,ac.currentTime);o.frequency.exponentialRampToValueAtTime(58,ac.currentTime+1.4);g.gain.setValueAtTime(.23,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+1.7);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+1.8)}
  function playEnd(){playClick()}
  $('pause').addEventListener('click',()=>{state.paused=false;ui.pause.classList.add('hidden')});
  updateTools();updateHud();
})();