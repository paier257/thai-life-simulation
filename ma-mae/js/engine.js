function frame(ts){requestAnimationFrame(frame);const dt=Math.min((ts-last)/1000||0,.033);last=ts;tick(dt);draw(ts/1000)}
requestAnimationFrame(frame);
