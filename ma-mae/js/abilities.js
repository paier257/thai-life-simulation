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
 state.ultimateCooldown=35;const radius=32;let defeated=0;if(state.boss&&Math.hypot(state.boss.x-player.x,state.boss.y-player.y)<=radius){damageBoss(24+state.stage*4,state.boss.x,state.boss.y);}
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
