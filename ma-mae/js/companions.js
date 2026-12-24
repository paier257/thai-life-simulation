// ── Companion system ──
function updateMinions(dt){
 for(const m of state.minions){
  m.attack-=dt;m.skillTimer-=dt;
  const followX=player.x+(state.minions.indexOf(m)%3-1)*1.1,followY=player.y+1.3+Math.floor(state.minions.indexOf(m)/3)*.8;
  const pd=Math.hypot(followX-m.x,followY-m.y);
  if(pd>1.15){m.x+=(followX-m.x)/pd*4.6*dt;m.y+=(followY-m.y)/pd*4.6*dt}
  let target=null,best=m.type==='ice'?8:4.8;
  for(const e of state.enemies){const d=Math.hypot(e.x-m.x,e.y-m.y);if(d<best){best=d;target=e}}if(state.boss){const d=Math.hypot(state.boss.x-m.x,state.boss.y-m.y);if(d<best){best=d;target=state.boss}}
  if(m.type==='healer'&&m.skillTimer<=0){if(state.hp<state.maxHp){state.hp=Math.min(state.maxHp,state.hp+5);addText(player.x,player.y-1,'+HP')}m.skillTimer=4.5}
  if(m.type==='guard'&&m.skillTimer<=0){state.invuln=Math.max(state.invuln,.65);state.hp=Math.min(state.maxHp,state.hp+2);state.effects.push({x:player.x,y:player.y,life:.5,max:.5,kind:'chest'});m.skillTimer=6}
  if(target&&m.attack<=0){
   const damage=m.type==='fighter'?2:m.type==='ice'?1.5:1;
   if(target===state.boss){damageBoss(damage,target.x,target.y)}
   else{if(m.type==='ice'){target.hp-=damage;target.slow=.8;state.projectiles.push({x:m.x,y:m.y,vx:(target.x-m.x)/Math.max(best,.1)*10,vy:(target.y-m.y)/Math.max(best,.1)*10,life:.25,damage:0,kind:'minionIce'})}else target.hp-=damage;target.flash=.2;if(target.hp<=0)killEnemy(target)}
   m.attack=m.type==='fighter'?1.05:m.type==='ice'?1.8:1.4;
   state.effects.push({x:target.x,y:target.y,life:.25,max:.25,kind:m.type==='ice'?'iceburst':'impact'});
   addText(target.x,target.y-1,m.type==='ice'?'เย็นเจี๊ยบ!':m.type==='fighter'?'ตึ้บ!':'ปั๊ก!');
  }
 }
}
