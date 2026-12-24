// ── Boss system ──
function bossProfile(stage){
 const profiles=[
  {name:'เจ๊ตลาดแตก',title:'หัวหน้าโซนของกิน',color:'#a84f59',accent:'#f2c16d'},
  {name:'ป้าจอมโหด',title:'ผู้คุมโซนเสื้อผ้า',color:'#596f9e',accent:'#e9b6a0'},
  {name:'เจ๊ใหญ่ไฟกะพริบ',title:'ราชินีลานเวที',color:'#74558e',accent:'#f4d36c'}
 ];
 return profiles[(stage-1)%profiles.length];
}
function spawnBoss(){
 if(state.boss||state.bossSpawned)return;
 const profile=bossProfile(state.stage),angle=rand(0,TAU),distance=rand(10,13);
 const hp=32+state.stage*14;
 state.boss={x:clamp(player.x+Math.cos(angle)*distance,-world.size+3,world.size-3),y:clamp(player.y+Math.sin(angle)*distance,-world.size+3,world.size-3),hp,maxHp:hp,speed:1.05+Math.min(.5,state.stage*.035),attackCooldown:1.4,windup:0,flash:0,phase:rand(0,TAU),stage:state.stage,...profile};
 state.bossSpawned=true;state.bossWarning=3;
 notify('⚠️ บอสปรากฏตัว: '+profile.name+'!');
 updateHud();
}
function damageBoss(amount,x=state.boss?.x,y=state.boss?.y){
 const boss=state.boss;if(!boss)return;
 boss.hp-=amount;boss.flash=.16;
 if(x!==null&&y!==null)addText(x,y-1,'-'+Math.ceil(amount));
 if(boss.hp<=0)defeatBoss();
}
function defeatBoss(){
 const boss=state.boss;if(!boss)return;
 addText(boss.x,boss.y-2,'บอสแตกแล้ว!!');
 state.effects.push({x:boss.x,y:boss.y,life:1.2,max:1.2,kind:'ultimate'});
 addOrb(boss.x,boss.y);state.kills+=5;state.boss=null;
 state.stage++;state.stageTime=0;state.bossSpawned=false;state.bossWarning=0;
 state.hp=Math.min(state.maxHp,state.hp+30);state.damage+=1;
 for(let i=0;i<5;i++)addOrb(player.x+rand(-2,2),player.y+rand(-2,2));
 notify('🏆 ผ่านด่าน! เข้าสู่ด่าน '+state.stage+' • พลังโจมตี +1 • ฟื้น HP 30');
 updateHud();
}
function updateBoss(dt){
 const b=state.boss;if(!b)return;
 b.flash=Math.max(0,b.flash-dt);if(state.bossWarning>0)return;b.attackCooldown-=dt;
 const dx=player.x-b.x,dy=player.y-b.y,d=Math.hypot(dx,dy)||1;
 if(b.windup>0){
  b.windup-=dt;
  if(b.windup<=0){
   if(d<3.1&&state.invuln<=0){state.hp-=Math.max(5,14+b.stage*2-state.armor);state.invuln=.85;screenShake=.5;addText(player.x,player.y-1,'บอสโจมตี!');state.effects.push({x:b.x,y:b.y,life:.45,max:.45,kind:'impact'});if(state.hp<=0){endGame();return}}
   b.attackCooldown=1.8;
  }
 }else if(d<2.6&&b.attackCooldown<=0){b.windup=.62;notify('⚡ '+b.name+' กำลังโจมตี!')}
 else if(d>1.9){b.x+=dx/d*b.speed*dt;b.y+=dy/d*b.speed*dt}
}
function drawBoss(b,t){
 ctx.save();ctx.translate(b.x,b.y);const bob=Math.sin(t*5+b.phase)*.06;
 ctx.fillStyle='#655e5730';ctx.beginPath();ctx.ellipse(0,.9,1.25,.35,0,0,TAU);ctx.fill();
 // Oversized boss silhouette, distinct apron and hair
 ctx.fillStyle=b.color;ctx.strokeStyle='#4e4642';ctx.lineWidth=.16;
 ctx.beginPath();ctx.moveTo(-.75,-.15);ctx.lineTo(.75,-.15);ctx.lineTo(1.05,.9);ctx.lineTo(-1.05,.9);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle=b.accent;ctx.fillRect(-.48,.05,.96,.55);ctx.strokeRect(-.48,.05,.96,.55);
 ctx.fillStyle='#f3b58d';ctx.beginPath();ctx.ellipse(0,-.78+bob,.78,.78,0,0,TAU);ctx.fill();ctx.stroke();
 ctx.fillStyle='#39312e';ctx.beginPath();ctx.moveTo(-.78,-.78);ctx.quadraticCurveTo(-.8,-1.8,0,-1.55);ctx.quadraticCurveTo(.85,-1.8,.78,-.65);ctx.lineTo(.48,-.95);ctx.lineTo(.2,-1.25);ctx.lineTo(-.1,-.98);ctx.lineTo(-.48,-1.2);ctx.closePath();ctx.fill();ctx.stroke();
 for(const x of [-.29,.29]){ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x,-.73,.16,.2,0,0,TAU);ctx.fill();ctx.fillStyle='#38231b';ctx.beginPath();ctx.arc(x,-.7,.075,0,TAU);ctx.fill()}
 ctx.strokeStyle='#8c3030';ctx.lineWidth=.09;ctx.beginPath();ctx.moveTo(-.2,-.38);ctx.lineTo(.2,-.38);ctx.stroke();
 // Boss marker and health bar
 ctx.fillStyle='#fffdf8';ctx.strokeStyle='#655e57';ctx.lineWidth=.08;ctx.beginPath();ctx.roundRect(-1.35,-2.05,2.7,.28,.1);ctx.fill();ctx.stroke();
 ctx.fillStyle='#d98276';ctx.fillRect(-1.29,-1.99,2.58*Math.max(0,b.hp/b.maxHp),.16);
 ctx.fillStyle='#514d47';ctx.font='bold .27px sans-serif';ctx.textAlign='center';ctx.fillText(b.name,0,-2.25);
 if(b.windup>0){ctx.strokeStyle='#e4a74f';ctx.lineWidth=.16;ctx.beginPath();ctx.arc(0,0,1.65+Math.sin(t*25)*.12,0,TAU);ctx.stroke()}
 if(b.flash>0){ctx.strokeStyle='#fff';ctx.lineWidth=.2;ctx.beginPath();ctx.arc(0,-.4,1.15,0,TAU);ctx.stroke()}
 ctx.restore();
}