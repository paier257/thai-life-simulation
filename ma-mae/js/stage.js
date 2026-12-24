// ── Stage progression ──
const stageNames=['โซนของกิน','โซนเสื้อผ้า','ลานเวที','ตลาดกลางคืน'];
const STAGE_BOSS_INTERVAL=75;
function currentStageName(){return stageNames[(state.stage-1)%stageNames.length]}
function updateStage(dt){
 if(!state.running||state.paused||state.transforming||state.boss)return;
 if(state.bossWarning>0){state.bossWarning=Math.max(0,state.bossWarning-dt);return}
 state.stageTime+=dt;
 if(!state.bossSpawned&&state.stageTime>=STAGE_BOSS_INTERVAL)spawnBoss();
}