const canvas=document.createElement('canvas');canvas.id='gameCanvas';document.getElementById('game').appendChild(canvas);
const ctx=canvas.getContext('2d',{alpha:false});
let W=innerWidth,H=innerHeight,DPR=1;
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.floor(W*DPR);canvas.height=Math.floor(H*DPR);canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',resize);resize();
const TAU=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const keys=Object.create(null);let selectedCharacter='vendor',last=0,toastTimer=0,screenShake=0;const player={x:0,y:0,vx:0,vy:0,facing:0};
const characterData={vendor:{name:'พ่อค้ากระทะ',desc:'สายสมดุล: ค่าสถานะมาตรฐาน',shirt:'#087f78',apron:'#f0b83e',speed:7,damage:1,hp:100,weapon:'pan'},somtam:{name:'แม่ค้าส้มตำ',desc:'สายว่องไว: เดินเร็ว แต่ HP น้อยกว่า',shirt:'#d94b36',apron:'#65a84b',speed:8.5,damage:1,hp:90,weapon:'somtam'},boxer:{name:'นักมวยตลาด',desc:'สายบู๊: โจมตีแรงและอึด แต่เดินช้า',shirt:'#315da8',apron:'#d9d9df',speed:6.4,damage:2,hp:115,weapon:'boxing'},allnew:{name:'เอ็ม ออลนิว',desc:'สายเยือกแข็ง: พ่นก้อนน้ำแข็งโจมตีระยะไกล',shirt:'#263d62',apron:'#a9eaff',speed:7.1,damage:2,hp:105,weapon:'ice'}};
const state={running:false,paused:false,transforming:false,ultimateCooldown:0,weaponParts:{},fusions:[],hp:100,maxHp:100,xp:0,nextXp:5,level:1,kills:0,time:0,speed:7,damage:1,range:7.5,rate:1,attack:0,spawn:0,chestTimer:18,enemies:[],orbs:[],slashes:[],texts:[],effects:[],projectiles:[],chests:[],minionDrops:[],minions:[],invuln:0,armor:0,pickup:1.25};
const world={size:120,stalls:[]};let cameraScale=1;
for(let i=0;i<48;i++){const a=i/48*TAU,r=i%3===0?31:rand(18,108);world.stalls.push({x:Math.cos(a)*r,y:Math.sin(a)*r,angle:a,color:['#d65a42','#e7a83d','#4c9279','#5577a5'][i%4],name:['ลูกชิ้น','น้ำปั่น','ส้มตำ','ของทอด','ข้าวเหนียว','หมูปิ้ง'][i%6]})}
for(let i=0;i<24;i++){const x=rand(-105,105),y=rand(-105,105);if(Math.hypot(x,y)>15)world.stalls.push({x,y,angle:rand(-.2,.2),color:['#d65a42','#e7a83d','#4c9279','#5577a5'][i%4],name:['ลูกชิ้น','น้ำปั่น','ส้มตำ','ของทอด'][i%4]})}
// ── UI feedback and drawing primitives ──
function notify(s){const t=document.getElementById('toast');t.textContent=s;t.classList.remove('hidden');toastTimer=1.8}
function rounded(x,y,w,h,r,fill,stroke='#655e57',lw=5){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()}
function line(points,color='#655e57',width=6){ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()}
// ── World rendering ──
function drawMarket(){const halfW=W/(2*cameraScale),halfH=H/(2*cameraScale),left=player.x-halfW-2,right=player.x+halfW+2,top=player.y-halfH-2,bottom=player.y+halfH+2;
ctx.fillStyle='#eee9df';ctx.fillRect(left,top,right-left,bottom-top);
const gx0=Math.floor(left/2)*2,gy0=Math.floor(top/2)*2;for(let x=gx0;x<right;x+=2)for(let y=gy0;y<bottom;y+=2){ctx.fillStyle=((Math.floor(x/2)+Math.floor(y/2))%2===0)?'#f3f0e8':'#eae6dc';ctx.fillRect(x,y,2,2)}
ctx.strokeStyle='#faf8f2';ctx.lineWidth=.025;for(let y=Math.floor(top);y<bottom;y+=2){ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke()}
ctx.strokeStyle='#d8d0c4';ctx.lineWidth=.18;ctx.strokeRect(-world.size,-world.size,world.size*2,world.size*2);
for(const s of world.stalls){if(s.x<left-3||s.x>right+3||s.y<top-3||s.y>bottom+3)continue;ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.angle*.12);ctx.fillStyle='#bdb5aa';ctx.fillRect(-1.6,-1.15,3.2,2.4);ctx.strokeStyle='#655e57';ctx.lineWidth=.13;ctx.strokeRect(-1.6,-1.15,3.2,2.4);ctx.fillStyle='#f8f5ed';ctx.fillRect(-1.48,-1.03,2.96,2.15);ctx.fillStyle=s.color;ctx.fillRect(-1.7,-1.45,3.4,.55);for(let j=0;j<6;j++){ctx.fillStyle=j%2?'#fffaf2':'#d98276';ctx.fillRect(-1.7+j*.57,-1.45,.57,.55)}ctx.strokeStyle='#655e57';ctx.lineWidth=.1;ctx.strokeRect(-1.7,-1.45,3.4,.55);ctx.fillStyle='#8d857b';ctx.fillRect(-.92,-.45,1.84,1.35);ctx.fillStyle='#e0bd79';ctx.font='bold .32px sans-serif';ctx.textAlign='center';ctx.fillText(s.name,0,.28);ctx.fillStyle='#f3dfae';ctx.beginPath();ctx.arc(0,-1.78,.14,0,TAU);ctx.fill();ctx.restore()}}
function drawHero(t){
 const ch=characterData[selectedCharacter],moving=player.vx||player.vy,walk=Math.sin(t*13)*(moving?1:.12);
 ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.facing);
 // Oversized manga head, compact body, bold ink outlines and cel-shaded highlights
 line([[-.3,.22],[-.36,.78+walk*.08]],'#655e57',.23);line([[.3,.22],[.36,.78-walk*.08]],'#655e57',.23);
 rounded(-.55,.67,.43,.22,.09,'#26263b');rounded(.12,.67,.43,.22,.09,'#26263b');
 rounded(-.52,-.25,1.04,.88,.28,ch.shirt,'#655e57',.085);
 ctx.fillStyle=ch.apron;ctx.beginPath();ctx.moveTo(-.35,-.15);ctx.lineTo(.35,-.15);ctx.lineTo(.45,.58);ctx.lineTo(-.45,.58);ctx.closePath();ctx.fill();ctx.lineWidth=.075;ctx.strokeStyle='#655e57';ctx.stroke();
 ctx.fillStyle='#ffffff35';ctx.beginPath();ctx.moveTo(-.36,-.12);ctx.lineTo(-.18,-.12);ctx.lineTo(-.28,.48);ctx.lineTo(-.42,.48);ctx.fill();
 line([[-.45,-.03],[-.78,.32+walk*.07]],'#655e57',.22);line([[.45,-.03],[.76,.18-walk*.07]],'#655e57',.22);
 // Neck and oversized face
 rounded(-.16,-.48,.32,.35,.09,'#f4a978','#655e57',.07);
 ctx.fillStyle='#ffc18e';ctx.beginPath();ctx.ellipse(0,-.76,.57,.62,0,0,TAU);ctx.fill();ctx.lineWidth=.085;ctx.strokeStyle='#655e57';ctx.stroke();
 // Ear details
 for(const x of [-.55,.55]){ctx.fillStyle='#f4a978';ctx.beginPath();ctx.arc(x,-.72,.13,0,TAU);ctx.fill();ctx.strokeStyle='#655e57';ctx.lineWidth=.06;ctx.stroke()}
 // Big spiky anime hair silhouette
 ctx.fillStyle=selectedCharacter==='allnew'?'#182b4c':'#51483e';ctx.strokeStyle='#655e57';ctx.lineWidth=.085;
 ctx.beginPath();ctx.moveTo(-.53,-.72);ctx.lineTo(-.63,-1.05);ctx.lineTo(-.38,-.98);ctx.lineTo(-.32,-1.32);ctx.lineTo(-.08,-1.08);ctx.lineTo(.13,-1.38);ctx.lineTo(.25,-1.05);ctx.lineTo(.55,-1.14);ctx.lineTo(.48,-.73);ctx.quadraticCurveTo(0,-1.02,-.53,-.72);ctx.fill();ctx.stroke();
 // Hair fringe
 ctx.fillStyle=selectedCharacter==='allnew'?'#284b78':'#66574d';ctx.beginPath();ctx.moveTo(-.48,-.83);ctx.quadraticCurveTo(-.2,-1.02,.02,-.83);ctx.lineTo(-.12,-.62);ctx.lineTo(.12,-.78);ctx.lineTo(.28,-.58);ctx.quadraticCurveTo(.42,-.76,.49,-.77);ctx.lineTo(.35,-.42);ctx.quadraticCurveTo(0,-.58,-.48,-.43);ctx.closePath();ctx.fill();
 // expressive eyes, eyebrows, blush and grin
 for(const x of [-.22,.22]){
  ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x,-.72,.145,.19,0,0,TAU);ctx.fill();ctx.strokeStyle='#655e57';ctx.lineWidth=.045;ctx.stroke();
  ctx.fillStyle=selectedCharacter==='allnew'?'#42a9d8':'#38231b';ctx.beginPath();ctx.ellipse(x+.018,-.69,.075,.12,0,0,TAU);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+.04,-.75,.035,0,TAU);ctx.fill();
  line([[x-.13,-.98],[x+.08,-1.01]],'#655e57',.065);
  ctx.fillStyle='#ed8b83';ctx.globalAlpha=.55;ctx.beginPath();ctx.ellipse(x*1.7,-.49,.105,.045,0,0,TAU);ctx.fill();ctx.globalAlpha=1;
 }
 ctx.beginPath();ctx.moveTo(-.13,-.39);ctx.quadraticCurveTo(0,-.28,.14,-.4);ctx.strokeStyle='#8b3535';ctx.lineWidth=.055;ctx.stroke();
 if(selectedCharacter==='vendor'){ctx.fillStyle='#dce5e8';ctx.beginPath();ctx.ellipse(.94,.02,.31,.15,-.2,0,TAU);ctx.fill();ctx.lineWidth=.07;ctx.strokeStyle='#655e57';ctx.stroke();line([[1.14,.12],[1.3,.48]],'#80502d',.12)}
 if(selectedCharacter==='somtam'){ctx.fillStyle='#65a84b';ctx.beginPath();ctx.arc(.96,.02,.24,0,TAU);ctx.fill();ctx.strokeStyle='#655e57';ctx.lineWidth=.07;ctx.stroke();line([[.95,-.15],[1.16,-.36]],'#9b542d',.08)}
 if(selectedCharacter==='boxer'){ctx.fillStyle='#f2b84b';ctx.beginPath();ctx.arc(.96,.02,.27,0,TAU);ctx.fill();ctx.strokeStyle='#655e57';ctx.lineWidth=.08;ctx.stroke()}
 if(selectedCharacter==='allnew'){ctx.fillStyle='#a9eaff';ctx.strokeStyle='#142b4c';ctx.lineWidth=.08;ctx.beginPath();ctx.arc(.96,.02,.29,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='#e9fbff';ctx.beginPath();ctx.arc(.87,-.08,.1,0,TAU);ctx.fill();ctx.fillStyle='#142b4c';ctx.font='bold .16px sans-serif';ctx.textAlign='center';ctx.fillText('ICE',.98,.38)}
 ctx.restore()
}
function drawAuntie(e,t){ctx.save();ctx.translate(e.x,e.y);const walk=Math.sin(t*8+e.phase)*.07;ctx.fillStyle='#655e5755';ctx.beginPath();ctx.ellipse(0,.63,.62,.23,0,0,TAU);ctx.fill();line([[-.25,.22],[-.32,.66+walk]],'#655e57',.19);line([[.25,.22],[.32,.66-walk]],'#655e57',.19);ctx.fillStyle=e.dress;ctx.beginPath();ctx.moveTo(-.4,-.05);ctx.lineTo(.4,-.05);ctx.lineTo(.67,.62);ctx.lineTo(-.67,.62);ctx.closePath();ctx.fill();ctx.lineWidth=.09;ctx.strokeStyle='#655e57';ctx.stroke();ctx.fillStyle='#ffbf91';ctx.beginPath();ctx.arc(0,-.55,.48,0,TAU);ctx.fill();ctx.lineWidth=.09;ctx.stroke();
ctx.fillStyle='#30221e';ctx.beginPath();ctx.arc(0,-.7,.5,Math.PI,TAU);ctx.lineTo(.5,-.48);ctx.quadraticCurveTo(0,-1.15,-.5,-.48);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,-1.03,.19,0,TAU);ctx.fill();
ctx.fillStyle='white';for(const x of [-.17,.17]){ctx.beginPath();ctx.arc(x,-.55,.09,0,TAU);ctx.fill();ctx.fillStyle='#655e57';ctx.beginPath();ctx.arc(x,-.54,.04,0,TAU);ctx.fill();ctx.fillStyle='white'}
line([[-.31,-.73],[-.1,-.79]],'#30221e',.075);line([[.1,-.79],[.31,-.73]],'#30221e',.075);line([[-.13,-.3],[.13,-.3]],'#8c3030',.055);
rounded(.42,-.02,.35,.48,.08,'#9b5b2d');ctx.fillStyle='#f7e4bd';ctx.font='bold .17px sans-serif';ctx.textAlign='center';ctx.fillText('ป้า',.595,.27);
if(e.flash>0){ctx.strokeStyle='#fff2a0';ctx.lineWidth=.1;ctx.beginPath();ctx.arc(0,-.1,.9,0,TAU);ctx.stroke()}
ctx.restore()}
// ── Entity spawning and rewards ──
function spawnEnemy(){if(state.enemies.length>=90)return;const a=rand(0,TAU),r=rand(11,15);const x=clamp(player.x+Math.cos(a)*r,-world.size+2,world.size-2),y=clamp(player.y+Math.sin(a)*r,-world.size+2,world.size-2);state.enemies.push({x,y,hp:1+Math.floor(state.time/50),speed:rand(1.25,1.9),dress:['#8e3154','#315b8e','#7b6334','#526d42'][Math.floor(rand(0,4))],phase:rand(0,TAU),flash:0})}
function addText(x,y,word){state.texts.push({x,y,word,life:.68})}
function addOrb(x,y){state.orbs.push({x,y,phase:rand(0,TAU)})}
function dropMinion(x,y){if(state.minions.length+state.minionDrops.length>=6)return;if(Math.random()<.32)state.minionDrops.push({x,y,phase:rand(0,TAU)})}
function killEnemy(enemy){const index=state.enemies.indexOf(enemy);if(index<0)return;state.enemies.splice(index,1);state.kills++;addOrb(enemy.x,enemy.y);dropMinion(enemy.x,enemy.y);state.effects.push({x:enemy.x,y:enemy.y,life:.28,max:.28,kind:'impact'});updateHud()}
function spawnChest(){if(state.chests.length>=3)return;const a=rand(0,TAU),r=rand(5,11);state.chests.push({x:clamp(player.x+Math.cos(a)*r,-world.size+3,world.size-3),y:clamp(player.y+Math.sin(a)*r,-world.size+3,world.size-3),phase:rand(0,TAU)})}
function openChest(i){const chest=state.chests[i];state.chests.splice(i,1);const parts=['pan_core','chili_oil','ice_core','herb','boxing_glove','lightning'];const part=parts[Math.floor(Math.random()*parts.length)];state.weaponParts[part]=(state.weaponParts[part]||0)+1;notify('📦 หีบโบนัส: ได้รับชิ้นส่วน '+({pan_core:'แกนกระทะ',chili_oil:'น้ำมันพริก',ice_core:'แกนน้ำแข็ง',herb:'สมุนไพร',boxing_glove:'สนับมือ',lightning:'แกนสายฟ้า'}[part]));const rewards=[()=>{state.damage+=2;notify('🎁 หีบสมบัติ: อาวุธใหม่ พลังโจมตี +2')},()=>{state.armor+=2;state.maxHp+=15;state.hp=Math.min(state.maxHp,state.hp+15);notify('👘 หีบสมบัติ: ชุดเกราะตลาด ลดความเสียหายและเพิ่ม HP')},()=>{state.xp+=3;notify('✨ หีบสมบัติ: ได้รับ EXP +3');if(state.xp>=state.nextXp)levelUp()},()=>{state.hp=Math.min(state.maxHp,state.hp+45);notify('💖 หีบสมบัติ: Heal +45 HP')}];rewards[Math.floor(Math.random()*rewards.length)]();state.effects.push({x:chest.x,y:chest.y,life:.7,max:.7,kind:'chest'});}
// ── Companion system ──
function updateMinions(dt){
 for(const m of state.minions){
  m.attack-=dt;m.skillTimer-=dt;
  const followX=player.x+(state.minions.indexOf(m)%3-1)*1.1,followY=player.y+1.3+Math.floor(state.minions.indexOf(m)/3)*.8;
  const pd=Math.hypot(followX-m.x,followY-m.y);
  if(pd>1.15){m.x+=(followX-m.x)/pd*4.6*dt;m.y+=(followY-m.y)/pd*4.6*dt}
  let target=null,best=m.type==='ice'?8:4.8;
  for(const e of state.enemies){const d=Math.hypot(e.x-m.x,e.y-m.y);if(d<best){best=d;target=e}}
  if(m.type==='healer'&&m.skillTimer<=0){if(state.hp<state.maxHp){state.hp=Math.min(state.maxHp,state.hp+5);addText(player.x,player.y-1,'+HP')}m.skillTimer=4.5}
  if(m.type==='guard'&&m.skillTimer<=0){state.invuln=Math.max(state.invuln,.65);state.hp=Math.min(state.maxHp,state.hp+2);state.effects.push({x:player.x,y:player.y,life:.5,max:.5,kind:'chest'});m.skillTimer=6}
  if(target&&m.attack<=0){
   if(m.type==='ice'){target.hp-=1.5;target.slow=.8;state.projectiles.push({x:m.x,y:m.y,vx:(target.x-m.x)/Math.max(best,.1)*10,vy:(target.y-m.y)/Math.max(best,.1)*10,life:.25,damage:0,kind:'minionIce'})}
   else target.hp-=m.type==='fighter'?2:1;
   target.flash=.2;m.attack=m.type==='fighter'?1.05:m.type==='ice'?1.8:1.4;
   state.effects.push({x:target.x,y:target.y,life:.25,max:.25,kind:m.type==='ice'?'iceburst':'impact'});
   addText(target.x,target.y-1,m.type==='ice'?'เย็นเจี๊ยบ!':m.type==='fighter'?'ตึ้บ!':'ปั๊ก!');
   if(target.hp<=0)killEnemy(target)
  }
 }
}
// ── Combat and progression ──
function attack(){let target=null,distance=state.range;for(const e of state.enemies){const d=Math.hypot(e.x-player.x,e.y-player.y);if(d<distance){distance=d;target=e}}if(!target)return;const ch=characterData[selectedCharacter];if(ch.weapon==='ice'){const dx=target.x-player.x,dy=target.y-player.y,d=Math.hypot(dx,dy)||1;state.projectiles.push({x:player.x,y:player.y,vx:dx/d*17,vy:dy/d*17,life:1.4,damage:state.damage+1,kind:'ice'});state.effects.push({x:player.x,y:player.y,life:.28,max:.28,kind:'muzzle'});}else{state.slashes.push({x:player.x,y:player.y,target,life:.22,damage:state.damage});state.effects.push({x:target.x,y:target.y,life:.42,max:.42,kind:'impact'});screenShake=Math.max(screenShake,.18);addText(target.x,target.y-1.3,['ตับ!','แป๊ะ!','ผัวะ!','โป๊ก!'][Math.floor(rand(0,4))]);}}
const upgrades=[['แกนกระทะ','ชิ้นส่วนผสมอาวุธ',()=>state.weaponParts.pan_core=(state.weaponParts.pan_core||0)+1],['น้ำมันพริก','ชิ้นส่วนผสมอาวุธ',()=>state.weaponParts.chili_oil=(state.weaponParts.chili_oil||0)+1],['แกนน้ำแข็ง','ชิ้นส่วนผสมอาวุธ',()=>state.weaponParts.ice_core=(state.weaponParts.ice_core||0)+1],['สมุนไพรเข้มข้น','ชิ้นส่วนผสมอาวุธ',()=>state.weaponParts.herb=(state.weaponParts.herb||0)+1],['สนับมือเหล็ก','ชิ้นส่วนผสมอาวุธ',()=>state.weaponParts.boxing_glove=(state.weaponParts.boxing_glove||0)+1],['แกนสายฟ้า','ชิ้นส่วนผสมอาวุธ',()=>state.weaponParts.lightning=(state.weaponParts.lightning||0)+1],['กระทะเหล็กหล่อ','พลังโจมตี +1',()=>state.damage++],['รองเท้าวิ่งตลาด','ความเร็วเดิน +18%',()=>state.speed*=1.18],['ตะหลิวด้ามยาว','ระยะโจมตี +2.5',()=>state.range+=2.5],['มือไวใจสู้','ความเร็วโจมตี +20%',()=>state.rate=Math.max(.3,state.rate*.8)],['น้ำสมุนไพร','ฟื้น HP 35',()=>state.hp=Math.min(state.maxHp,state.hp+35)],['กระเป๋าใหญ่','HP สูงสุด +20',()=>{state.maxHp+=20;state.hp+=20}],['พริกขี้หนูสวน','พลังโจมตี +2 แต่เดินช้าลง 5%',()=>{state.damage+=2;state.speed*=.95}],['รองเท้าแตะติดจรวด','ความเร็วเดิน +30%',()=>state.speed*=1.3],['น้ำมันร้อน','ระยะโจมตี +50%',()=>state.range*=1.5],['เสียงแม่ค้าเรียกลูกค้า','ความเร็วโจมตี +30%',()=>state.rate=Math.max(.25,state.rate*.7)],['ยันต์กันป้า','ลดความเสียหายที่ได้รับ 2',()=>state.armor+=2],['ถุงโชคดี','ระยะเก็บ EXP เพิ่ม',()=>state.pickup+=.65],['ลูกชิ้นพลังงาน','ฟื้น HP 60',()=>state.hp=Math.min(state.maxHp,state.hp+60)],['สูตรลับน้ำจิ้ม','โจมตีแรง +1 และระยะ +0.5',()=>{state.damage++;state.range+=.5}],['กระทะคู่','เพิ่มพลังโจมตี +2',()=>state.damage+=2]];
function levelUp(){state.level++;state.xp=0;state.nextXp=Math.ceil(state.nextXp*1.45);state.running=false;const wrap=document.getElementById('choices');wrap.innerHTML='';[...upgrades].sort(()=>Math.random()-.5).slice(0,3).forEach(u=>{const b=document.createElement('button');b.innerHTML='<b>'+u[0]+'</b><span>'+u[1]+'</span>';b.onclick=()=>{u[2]();document.getElementById('upgrade').classList.add('hidden');state.running=true;notify('รับอัปเกรด: '+u[0])};wrap.appendChild(b)});document.getElementById('upgrade').classList.remove('hidden')}
// ── HUD and run lifecycle ──
function updateHud(){const u=document.getElementById('ultbtn');if(u)u.textContent=state.ultimateCooldown>0?'💥 ไม้ตาย '+Math.ceil(state.ultimateCooldown)+'s':'💥 ไม้ตาย Q';const fb=document.getElementById('fusionbtn');if(fb)fb.textContent='⚒ ผสมอาวุธ ('+Object.values(state.weaponParts).reduce((a,b)=>a+b,0)+')';document.getElementById('minionCount').textContent='🧑‍🤝‍🧑 '+state.minions.length;document.getElementById('hptext').textContent=Math.ceil(state.hp)+' / '+state.maxHp;document.getElementById('hpbar').style.width=clamp(state.hp/state.maxHp*100,0,100)+'%';document.getElementById('xptext').textContent=state.xp+' / '+state.nextXp;document.getElementById('xpbar').style.width=state.xp/state.nextXp*100+'%';document.getElementById('level').textContent='⭐ Lv.'+state.level;document.getElementById('kills').textContent='👾 '+state.kills;const sec=Math.floor(state.time);document.getElementById('time').textContent='⏱ '+String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')}
function reset(){const ch=characterData[selectedCharacter];Object.assign(state,{running:true,paused:false,transforming:false,ultimateCooldown:0,weaponParts:{},fusions:[],hp:ch.hp,maxHp:ch.hp,xp:0,nextXp:5,level:1,kills:0,time:0,speed:ch.speed,damage:ch.damage,range:7.5,rate:1,attack:0,spawn:0,chestTimer:18,invuln:0,enemies:[],orbs:[],slashes:[],texts:[],effects:[],projectiles:[],chests:[],minionDrops:[],minions:[],armor:0,pickup:1.25});player.x=0;player.y=0;player.facing=0;player.vx=player.vy=0;document.getElementById('pausebtn').textContent='⏸ หยุดเกม';document.getElementById('start').classList.add('hidden');document.getElementById('over').classList.add('hidden');document.getElementById('upgrade').classList.add('hidden');for(let i=0;i<5;i++)spawnEnemy();const passives=[['ดวงตาแม่ค้า','ระยะโจมตี +1',()=>state.range+=1],['มือหนัก','พลังโจมตี +1',()=>state.damage++],['ขาไว','ความเร็วเดิน +15%',()=>state.speed*=1.15],['หนังเหนียว','HP สูงสุด +20',()=>{state.maxHp+=20;state.hp+=20}],['นักสะสม','ระยะเก็บ EXP เพิ่ม',()=>state.pickup+=.8],['กระทะร้อน','โจมตีเร็วขึ้น 15%',()=>state.rate*=.85]];const p=passives[Math.floor(Math.random()*passives.length)];p[2]();notify('สกิลติดตัวสุ่ม: '+p[0]+' — '+p[1]);updateHud()}
function endGame(){state.running=false;state.transforming=false;state.paused=false;document.getElementById('pausebtn').textContent='⏸ หยุดเกม';document.getElementById('result').textContent='คุณอยู่รอดได้ '+Math.floor(state.time)+' วินาที และจัดการศัตรูไป '+state.kills+' ตัว';document.getElementById('over').classList.remove('hidden')}
// ── Simulation update ──
function tick(dt){if(!state.running||state.paused||state.transforming)return;state.time+=dt;state.ultimateCooldown=Math.max(0,state.ultimateCooldown-dt);state.spawn+=dt;state.attack-=dt;state.invuln-=dt;toastTimer-=dt;if(toastTimer<=0)document.getElementById('toast').classList.add('hidden');
let dx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),dy=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);const mag=Math.hypot(dx,dy)||1;dx/=mag;dy/=mag;player.vx=dx;player.vy=dy;player.x=clamp(player.x+dx*state.speed*dt,-world.size+2,world.size-2);player.y=clamp(player.y+dy*state.speed*dt,-world.size+2,world.size-2);if(dx||dy)player.facing=Math.atan2(dy,dx)+Math.PI/2;
if(state.spawn>Math.max(.38,1.25-state.time*.008)){state.spawn=0;spawnEnemy()}if(state.attack<=0){state.attack=state.rate;attack()}state.chestTimer-=dt;if(state.chestTimer<=0){spawnChest();state.chestTimer=rand(32,45)}
for(let i=state.enemies.length-1;i>=0;i--){const e=state.enemies[i],dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||1;const slow=e.slow||0;if(slow>0)e.slow=Math.max(0,slow-dt);e.x+=dx/d*e.speed*(slow>0?.48:1)*dt;e.y+=dy/d*e.speed*(slow>0?.48:1)*dt;e.flash=Math.max(0,e.flash-dt);if(d<.8&&state.invuln<=0){state.hp-=Math.max(3,10-state.armor);state.invuln=.7;screenShake=.14;if(state.hp<=0){endGame();return}}}
for(let i=state.slashes.length-1;i>=0;i--){const p=state.slashes[i];p.life-=dt;if(p.life<=0){if(state.enemies.includes(p.target)){const e=p.target;e.hp-=p.damage;e.flash=.12;addText(e.x,e.y-1,Math.random()<.5?'ตับ':'แป๊ะ');if(e.hp<=0)killEnemy(e)}state.slashes.splice(i,1)}}
for(let i=state.texts.length-1;i>=0;i--){const t=state.texts[i];t.life-=dt;t.y-=dt*1.5;if(t.life<=0)state.texts.splice(i,1)}
for(let i=state.effects.length-1;i>=0;i--){state.effects[i].life-=dt;if(state.effects[i].life<=0)state.effects.splice(i,1)}
for(let i=state.projectiles.length-1;i>=0;i--){const p=state.projectiles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;let hit=null;for(const e of state.enemies)if(Math.hypot(e.x-p.x,e.y-p.y)<.8){hit=e;break}if(hit){hit.hp-=p.damage;hit.flash=.25;addText(hit.x,hit.y-1.1,'แช่แข็ง!');state.effects.push({x:p.x,y:p.y,life:.55,max:.55,kind:'iceburst'});screenShake=.13;if(hit.hp<=0)killEnemy(hit);p.life=0}if(p.life<=0)state.projectiles.splice(i,1)}
for(let i=state.minionDrops.length-1;i>=0;i--){const d=state.minionDrops[i];if(Math.hypot(d.x-player.x,d.y-player.y)<1.25){state.minionDrops.splice(i,1);const kinds=[{type:'fighter',name:'นักสู้',color:'#e66b55',skill:'โจมตีประชิดแรง'},{type:'healer',name:'แม่ค้าหมอยา',color:'#73d6a0',skill:'ฟื้น HP ให้ทีม'},{type:'ice',name:'แม่ค้าน้ำแข็ง',color:'#8feaff',skill:'ยิงน้ำแข็งชะลอศัตรู'},{type:'guard',name:'ยามตลาด',color:'#e9bd62',skill:'คุ้มกัน ลดความเสียหาย'}];const kind=kinds[Math.floor(Math.random()*kinds.length)];state.minions.push({x:d.x,y:d.y,attack:rand(.1,.7),type:kind.type,name:kind.name,color:kind.color,skill:kind.skill,skillTimer:rand(1,3)});notify('🤝 ได้ลูกน้อง '+kind.name+' — '+kind.skill);state.effects.push({x:d.x,y:d.y,life:.6,max:.6,kind:'chest'})}}
for(let i=state.chests.length-1;i>=0;i--){const ch=state.chests[i];if(Math.hypot(ch.x-player.x,ch.y-player.y)<1.55)openChest(i)}updateMinions(dt);
for(let i=state.orbs.length-1;i>=0;i--){const o=state.orbs[i];if(Math.hypot(o.x-player.x,o.y-player.y)<state.pickup){state.orbs.splice(i,1);state.xp++;if(state.xp>=state.nextXp){levelUp();break}}}
updateHud()}
// ── Main canvas renderer ──
function draw(t){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#17121b';ctx.fillRect(0,0,W,H);cameraScale=Math.min(W/25,H/18);ctx.save();if(screenShake>0){ctx.translate(rand(-3,3),rand(-3,3));screenShake=Math.max(0,screenShake-.016)}ctx.translate(W/2-player.x*cameraScale,H/2-player.y*cameraScale);ctx.scale(cameraScale,cameraScale);drawMarket();
for(const ch of state.chests){ctx.save();ctx.translate(ch.x,ch.y+Math.sin(t*4+ch.phase)*.08);ctx.fillStyle='#8a431f';ctx.strokeStyle='#655e57';ctx.lineWidth=.13;ctx.fillRect(-.55,-.38,1.1,.8);ctx.strokeRect(-.55,-.38,1.1,.8);ctx.fillStyle='#d8ad62';ctx.fillRect(-.55,-.15,1.1,.18);ctx.strokeRect(-.55,-.15,1.1,.18);ctx.fillStyle='#fff2a0';ctx.beginPath();ctx.arc(0,-.02,.09,0,TAU);ctx.fill();ctx.restore()}
for(const d of state.minionDrops){ctx.save();ctx.translate(d.x,d.y+Math.sin(t*5+d.phase)*.12);ctx.fillStyle='#b8ff9c';ctx.strokeStyle='#21432d';ctx.lineWidth=.1;ctx.beginPath();ctx.arc(0,0,.38,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='#21432d';ctx.font='bold .34px sans-serif';ctx.textAlign='center';ctx.fillText('+',0,.12);ctx.restore()}
for(const m of state.minions){ctx.save();ctx.translate(m.x,m.y);ctx.scale(.68,.68);drawAuntie({...m,dress:'#78a85a',phase:t,flash:0},t);ctx.restore()}
for(const p of state.projectiles){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(t*5);ctx.fillStyle='#b8f4ff';ctx.strokeStyle='#286b9c';ctx.lineWidth=.12;ctx.beginPath();ctx.moveTo(0,-.55);ctx.lineTo(.42,-.12);ctx.lineTo(.32,.42);ctx.lineTo(-.25,.5);ctx.lineTo(-.48,-.08);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
for(const o of state.orbs){ctx.save();ctx.translate(o.x,o.y+Math.sin(t*5+o.phase)*.08);ctx.fillStyle='#7bffd0';ctx.strokeStyle='#173d39';ctx.lineWidth=.08;ctx.beginPath();ctx.arc(0,0,.28,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='#fff7b0';ctx.beginPath();ctx.arc(-.08,-.1,.09,0,TAU);ctx.fill();ctx.restore()}
const actors=[...state.enemies.map(e=>({y:e.y,draw:()=>drawAuntie(e,t)})),{y:player.y,draw:()=>drawHero(t)}].sort((a,b)=>a.y-b.y);for(const actor of actors)actor.draw();
for(const p of state.slashes){const e=p.target;if(!e)continue;ctx.save();ctx.translate(e.x,e.y);ctx.rotate(t*12);ctx.strokeStyle='#fff2a0';ctx.lineWidth=.18;ctx.beginPath();ctx.arc(0,0,.8,-1.2,1.2);ctx.stroke();ctx.strokeStyle='#e64c3c';ctx.lineWidth=.07;ctx.beginPath();ctx.arc(0,0,1,-1.2,1.2);ctx.stroke();ctx.restore()}
for(const fx of state.effects){ctx.save();ctx.translate(fx.x,fx.y);const q=1-fx.life/fx.max;if(fx.kind==='ultimate'||fx.kind==='fusion'){const r=fx.kind==='ultimate'?2+q*34:1+q*9;ctx.strokeStyle=fx.kind==='ultimate'?'#fff4a3':'#8feaff';ctx.lineWidth=fx.kind==='ultimate'?.75:.35;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=.13;for(let j=0;j<16;j++){const a=j/16*TAU;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7);ctx.lineTo(Math.cos(a)*r*1.2,Math.sin(a)*r*1.2);ctx.stroke()}}else if(fx.kind==='impact'||fx.kind==='iceburst'||fx.kind==='muzzle'){const r=fx.kind==='muzzle'?.35+q*1.1:.35+q*1.8;ctx.rotate(q*2);ctx.fillStyle=fx.kind==='iceburst'?'#9ceeff':'#fff0a0';ctx.strokeStyle=fx.kind==='iceburst'?'#2876aa':'#e64c3c';ctx.lineWidth=.11;ctx.beginPath();for(let j=0;j<12;j++){const a=j/12*TAU,rr=j%2?r*.52:r;const x=Math.cos(a)*rr,y=Math.sin(a)*rr;j?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=.07;for(let j=0;j<8;j++){const a=j/8*TAU;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7);ctx.lineTo(Math.cos(a)*r*1.45,Math.sin(a)*r*1.45);ctx.stroke()}}else{ctx.strokeStyle='#d8ad62';ctx.lineWidth=.15;ctx.beginPath();ctx.arc(0,0,.5+q*1.7,0,TAU);ctx.stroke()}ctx.restore()}
for(const tx of state.texts){ctx.save();ctx.font='900 .8px Prompt, sans-serif';ctx.textAlign='center';ctx.lineWidth=.12;ctx.strokeStyle='#35180d';ctx.strokeText(tx.word,tx.x,tx.y);ctx.fillStyle=tx.word==='ตับ'?'#ffe36b':'#ff8b62';ctx.fillText(tx.word,tx.x,tx.y);ctx.restore()}
ctx.restore()}

// ── Weapon fusion, ultimate and class transformation ──
const fusionRecipes=[
 {id:'inferno-pan',name:'กระทะเพลิงนรก',parts:['pan_core','chili_oil'],desc:'พลังโจมตี +3 และระยะ +2',apply:()=>{state.damage+=3;state.range+=2}},
 {id:'blizzard',name:'พายุหิมะตลาดแตก',parts:['ice_core','herb'],desc:'โจมตีเร็วขึ้นและระยะ +3',apply:()=>{state.rate=Math.max(.22,state.rate*.72);state.range+=3}},
 {id:'thunder-fist',name:'หมัดอสนีบาต',parts:['boxing_glove','lightning'],desc:'พลังโจมตี +5',apply:()=>{state.damage+=5}}
];
function fuseWeapon(){
 const recipe=fusionRecipes.find(r=>!state.fusions.includes(r.id)&&r.parts.every(p=>(state.weaponParts[p]||0)>0));
 if(!recipe){notify('ยังไม่มีชิ้นส่วนครบสูตรผสม ลองเปิดหีบหรือเลือกอัปเกรดชิ้นส่วน');return}
 recipe.parts.forEach(p=>state.weaponParts[p]--);state.fusions.push(recipe.id);recipe.apply();
 state.effects.push({x:player.x,y:player.y,life:1.3,max:1.3,kind:'fusion'});screenShake=.65;notify('⚒ ผสมสำเร็จ! '+recipe.name+' — '+recipe.desc);updateHud();
}
function unleashUltimate(){
 if(!state.running||state.paused||state.transforming)return;
 if(state.ultimateCooldown>0){notify('ท่าไม้ตายกำลังชาร์จ '+Math.ceil(state.ultimateCooldown)+' วินาที');return}
 state.ultimateCooldown=35;const radius=32;let defeated=0;
 for(let i=state.enemies.length-1;i>=0;i--){const e=state.enemies[i];if(Math.hypot(e.x-player.x,e.y-player.y)<=radius){addOrb(e.x,e.y);dropMinion(e.x,e.y);state.enemies.splice(i,1);state.kills++;defeated++}}
 state.effects.push({x:player.x,y:player.y,life:1.6,max:1.6,kind:'ultimate'});screenShake=1.1;addText(player.x,player.y-4,'ท่าไม้ตาย!!');notify('💥 กวาดล้างศัตรู '+defeated+' ตัว!');updateHud();
}
function changeClass(next){
 if(!characterData[next]||next===selectedCharacter){document.getElementById('classPanel').classList.add('hidden');state.running=true;return}
 const old=characterData[selectedCharacter],ch=characterData[next],hpRatio=state.hp/state.maxHp;
 state.running=true;state.paused=false;state.transforming=true;document.getElementById('classPanel').classList.add('hidden');
 selectedCharacter=next;state.speed=ch.speed;state.damage=Math.max(state.damage,ch.damage);state.maxHp=Math.max(ch.hp,state.maxHp);state.hp=clamp(state.maxHp*hpRatio,1,state.maxHp);
 document.getElementById('cinemaText').innerHTML=ch.name+'<small>CLASS AWAKENING • '+ch.weapon.toUpperCase()+'</small>';
 const cinema=document.getElementById('cinema');cinema.classList.remove('hidden');void cinema.offsetWidth;
 setTimeout(()=>{cinema.classList.add('hidden');state.transforming=false;notify('✨ แปลงร่างสำเร็จ: '+old.name+' → '+ch.name);updateHud()},2450);
}

function frame(ts){requestAnimationFrame(frame);const dt=Math.min((ts-last)/1000||0,.033);last=ts;tick(dt);draw(ts/1000)}
requestAnimationFrame(frame);
document.addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});document.addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;b.setPointerCapture?.(e.pointerId)});['pointerup','pointerleave','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});
document.querySelectorAll('[data-char]').forEach(b=>b.addEventListener('click',()=>{selectedCharacter=b.dataset.char;document.querySelectorAll('[data-char]').forEach(x=>x.classList.toggle('selected',x===b));const ch=characterData[selectedCharacter];document.getElementById('charDesc').textContent=ch.name+': '+ch.desc}));
document.getElementById('classbtn').onclick=()=>{if(!state.running)return;state.running=false;document.getElementById('classPanel').classList.remove('hidden')};document.getElementById('cancelClass').onclick=()=>{document.getElementById('classPanel').classList.add('hidden');state.running=true};document.querySelectorAll('[data-change-char]').forEach(b=>b.onclick=()=>changeClass(b.dataset.changeChar));document.getElementById('fusionbtn').onclick=fuseWeapon;document.getElementById('ultbtn').onclick=unleashUltimate;document.addEventListener('keydown',e=>{if(e.code==='KeyQ'){e.preventDefault();unleashUltimate()}});document.getElementById('startbtn').onclick=reset;document.getElementById('again').onclick=reset;document.getElementById('restartbtn').onclick=()=>{if(state.running||state.paused){if(!confirm('เริ่มเกมใหม่และล้างความคืบหน้ารอบนี้หรือไม่?'))return}reset()};document.getElementById('pausebtn').onclick=()=>{if(!state.running)return;state.paused=!state.paused;document.getElementById('pausebtn').textContent=state.paused?'▶ เล่นต่อ':'⏸ หยุดเกม';if(state.paused)notify('พักเกมชั่วคราว')};
