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
