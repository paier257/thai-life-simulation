const canvas=document.createElement('canvas');canvas.id='gameCanvas';document.getElementById('game').appendChild(canvas);
const ctx=canvas.getContext('2d',{alpha:false});
let W=innerWidth,H=innerHeight,DPR=1;
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.floor(W*DPR);canvas.height=Math.floor(H*DPR);canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',resize);resize();
const TAU=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const keys=Object.create(null);let selectedCharacter='vendor',last=0,toastTimer=0,screenShake=0;const player={x:0,y:0,vx:0,vy:0,facing:0};
const characterData={vendor:{name:'พ่อค้ากระทะ',desc:'สายสมดุล: ค่าสถานะมาตรฐาน',shirt:'#087f78',apron:'#f0b83e',speed:7,damage:1,hp:100,weapon:'pan'},somtam:{name:'แม่ค้าส้มตำ',desc:'สายว่องไว: เดินเร็ว แต่ HP น้อยกว่า',shirt:'#d94b36',apron:'#65a84b',speed:8.5,damage:1,hp:90,weapon:'somtam'},boxer:{name:'นักมวยตลาด',desc:'สายบู๊: โจมตีแรงและอึด แต่เดินช้า',shirt:'#315da8',apron:'#d9d9df',speed:6.4,damage:2,hp:115,weapon:'boxing'},allnew:{name:'เอ็ม ออลนิว',desc:'สายเยือกแข็ง: พ่นก้อนน้ำแข็งโจมตีระยะไกล',shirt:'#263d62',apron:'#a9eaff',speed:7.1,damage:2,hp:105,weapon:'ice'}};
const state={running:false,paused:false,transforming:false,ultimateCooldown:0,stage:1,stageTime:0,bossSpawned:false,bossWarning:0,boss:null,weaponParts:{},fusions:[],hp:100,maxHp:100,xp:0,nextXp:5,level:1,kills:0,time:0,speed:7,damage:1,range:7.5,rate:1,attack:0,spawn:0,chestTimer:18,enemies:[],orbs:[],slashes:[],texts:[],effects:[],projectiles:[],chests:[],minionDrops:[],minions:[],invuln:0,armor:0,pickup:1.25};
const world={size:120,stalls:[]};let cameraScale=1;
for(let i=0;i<48;i++){const a=i/48*TAU,r=i%3===0?31:rand(18,108);world.stalls.push({x:Math.cos(a)*r,y:Math.sin(a)*r,angle:a,color:['#d65a42','#e7a83d','#4c9279','#5577a5'][i%4],name:['ลูกชิ้น','น้ำปั่น','ส้มตำ','ของทอด','ข้าวเหนียว','หมูปิ้ง'][i%6]})}
for(let i=0;i<24;i++){const x=rand(-105,105),y=rand(-105,105);if(Math.hypot(x,y)>15)world.stalls.push({x,y,angle:rand(-.2,.2),color:['#d65a42','#e7a83d','#4c9279','#5577a5'][i%4],name:['ลูกชิ้น','น้ำปั่น','ส้มตำ','ของทอด'][i%4]})}
// ── UI feedback and drawing primitives ──
function notify(s){const t=document.getElementById('toast');t.textContent=s;t.classList.remove('hidden');toastTimer=1.8}
function rounded(x,y,w,h,r,fill,stroke='#655e57',lw=5){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()}
function line(points,color='#655e57',width=6){ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()}
