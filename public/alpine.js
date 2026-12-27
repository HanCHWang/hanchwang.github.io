// Carving tracks in the margins of the 800px reading column.
(() => {
  const canvas = document.getElementById("ski-slope");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const tau = Math.PI * 2;
  const snow = Array.from({ length: 98 }, () => ({
    x: Math.random(), y: Math.random(), speed: 4 + 12 * Math.random()
  }));
  const portrait = document.querySelector(".portrait-frame img");
  let w, h, margin, compact, time = 0, frame, last = 0;

  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    compact = portrait && w <= 700;
    if (compact) {
      // Layout offsets ignore the portrait's entrance animation.
      let top = -10;
      for (let el = portrait; el; el = el.offsetParent) top += el.offsetTop;
      canvas.style.setProperty("--route-top", top + "px");
    }
    margin = (w - (compact ? portrait.clientWidth : 800)) / 2;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    play();
  }

  function line(color, width, ...points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const p of points.slice(1)) ctx.lineTo(...p);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function dot(color, radius, [cx,cy]) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, tau);
    ctx.fillStyle = color;
    ctx.fill();
  }

  // The two athletes stay in their own margins. A mirrored second leg
  // brings each one back to their original sport and starting position.
  const steps = 6, clipSeconds = 1.45;
  function seasons(ink, dark) {
    const scale = compact ? Math.min(.54, margin/200) : Math.min(1.18, margin/268);
    const inset = Math.min(h*.28, Math.max(compact ? 31 : 140, 64*scale));
    const distance = h - 2*inset;
    const count = Math.max(6, Math.round(distance/(pitch*scale)));
    const duration = count + Math.floor((count-1)/steps)*clipSeconds;
    const leg = duration + 2.6;
    const clock = time + duration*.58;
    const elapsed = clock % leg;
    const run = Math.min(duration,elapsed);
    const change = (elapsed-duration)/2.6;
    const summer = dark ? "#9acdb3" : "#387765";
    const jacket = dark ? "#ffa49a" : "#d6443e";
    const helmet = dark ? "#ffc878" : "#db722e";
    ctx.save();
    if (Math.floor(clock/leg)%2) {
      ctx.translate(w,0);
      ctx.scale(-1,1);
    }
    for (const downhill of [true,false]) {
      const x = downhill ? margin/2 : w-margin/2;
      const y = downhill ? h-inset : inset;
      const warmth = downhill ? change : 1-change;
      const winter = 1-ease(warmth,.06,.36);
      const summerGear = ease(warmth,.59,.88);
      const stance = ease(warmth,.73,1);
      weather(x,1-ease(warmth,.2,.8),dark);
      // Both costumes share a hip anchor. The moving seam reveals just
      // one silhouette, with the skis stowed before the harness appears.
      const seam = y + (ease(warmth,.18,.82)*144-72)*scale;
      if (warmth < .82) {
        ctx.save();
        if (warmth > .18) {
          ctx.beginPath();
          ctx.rect(0,seam,w,h);
          ctx.clip();
        }
        if (!downhill) { ctx.translate(w,0); ctx.scale(-1,1); }
        const u = downhill ? run/duration : 0;
        const turn = ease(Math.min(u,1-u),0,.14);
        skier(ink,jacket,inset+distance*u,turn,winter,scale);
        ctx.restore();
      }
      if (warmth > .18) {
        ctx.save();
        if (warmth < .82) {
          ctx.beginPath();
          ctx.rect(0,0,w,seam);
          ctx.clip();
        }
        if (downhill) { ctx.translate(w,0); ctx.scale(-1,1); }
        climb(summer,helmet,dark,downhill ? 0 : run,count,scale,inset,distance,summerGear,stance);
        ctx.restore();
      }
      if (change > 0) flurry(x,y,seam,scale,warmth,dark);
    }
    ctx.restore();
  }

  function seasonMark(x,y,size,angle,leaf,dark) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale(size,size);
    ctx.lineCap = "round";
    if (leaf) {
      ctx.fillStyle = dark ? "#afd49b" : "#699653";
      ctx.beginPath();
      ctx.moveTo(-1,0);
      ctx.quadraticCurveTo(-.4,-1.08,1,0);
      ctx.quadraticCurveTo(-.35,1.13,-1,0);
      ctx.fill();
      line(dark ? "#548668" : "#d1e5bd",.12,[-1,0],[.5,0]);
    } else {
      for (let i=0;i<3;i++) {
        line(dark ? "#c7e8ff" : "#76aace",.25,[-1,0],[1,0]);
        ctx.rotate(Math.PI/3);
      }
    }
    ctx.restore();
  }

  function weather(x,winter,dark) {
    const total = compact ? 4 : 11;
    for (let i=0;i<total;i++) {
      const flake = snow[i];
      const angle = i*2.4+time*.8;
      const px = x+margin*((flake.x-.5)*.72+.06*Math.sin(angle));
      const v = (flake.y+time*flake.speed/h)%1;
      const leaf = i/total+.04 > winter;
      ctx.globalAlpha = .46*Math.sin(Math.PI*v)*Math.abs(2*winter-1);
      seasonMark(px,v*h,(compact ? 3 : 4.7)*(leaf ? 1.23 : 1),angle,leaf,dark);
    }
  }

  function flurry(x,y,seam,scale,warmth,dark) {
    const visibility = Math.sin(Math.PI*warmth);
    const radius = Math.min(margin*.39,64*scale);
    for (let i=0;i<15;i++) {
      const angle = i*2.4+warmth*tau;
      const leaf = warmth > .28+.44*(i%5)/4;
      const px = x+Math.cos(angle)*radius*(.5+.5*visibility);
      const py = y+(seam-y)*.72+Math.sin(angle)*radius*.38;
      ctx.globalAlpha = visibility*(.54+.39*Math.sin(angle)**2);
      seasonMark(px,py,scale*(4+i%4),angle+warmth*3,leaf,dark);
    }
  }

  const skiAmplitude = () => margin * (compact ? .16 : .23);
  const skiFrequency = () => tau / (compact ? 170 : 380 + margin * .47);
  const skiAngle = y => y * skiFrequency() - .4;
  const skiX = y => margin/2 + skiAmplitude()*Math.sin(skiAngle(y));

  function skier(ink, accent, hipY, turn, gear, scale) {
    const y = hipY+27*scale;
    const frequency = skiFrequency();
    const slope = t => skiAmplitude()*frequency*Math.cos(skiAngle(t));
    const x = margin/2 + (skiX(y)-margin/2)*turn - (1-turn)*5*scale;
    const direction = Math.atan(slope(y))*turn;
    const lean = -Math.sin(skiAngle(y))*turn;
    // Two fading ski edges follow the normal to the same path as the boots.
    ctx.fillStyle = ink;
    ctx.font = "11px monospace";
    for (let i = 0; i < 61; i++) {
      const t = y - i * (compact ? 1.6 : 4);
      const dx = 9 * scale * Math.hypot(1, slope(t));
      ctx.globalAlpha = turn * .42 * (1 - i / 61);
      ctx.fillText("·", skiX(t) - dx, t);
      ctx.fillText("·", skiX(t) + dx, t);
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.globalAlpha = .87;
    // The skis align with the tangent. Knees and hips move into each turn.
    const hip = [lean * 14, -27 + 4 * lean ** 2];
    const shoulder = [lean * 27 + direction * 5, hip[1] - 23];
    const head = [shoulder[0] + lean * 4 + direction * 5, shoulder[1] - 14];
    for (const side of [-1,1]) {
      ctx.save();
      ctx.rotate(-direction);
      ctx.globalAlpha *= gear;
      ctx.scale(1,Math.max(.01,gear));
      const offset = 9 * side;
      line(ink, 4, [offset,-24],[offset,27],[offset + side,30]);
      line(accent, 3, [offset,22],[offset,28]);
      ctx.restore();
      const boot = [offset * Math.cos(direction), -offset * Math.sin(direction)];
      const knee = [offset + lean * 14 + direction * 9, -12 + 4 * side * lean];
      line(ink, 8, [hip[0]+side*5,hip[1]], knee, boot);
      line(accent, 6, [boot[0],boot[1]-3], boot);
      const elbow = [shoulder[0]+side*19, shoulder[1]+9+side*lean*6];
      const hand = [elbow[0]+side*10, elbow[1]+7+side*lean*4];
      const pole = [hand[0]+gear*(side*15-direction*26),hand[1]-gear*27];
      ctx.save();
      ctx.globalAlpha *= gear;
      line(ink, 1.8, hand, pole);
      dot(ink, 2.3, pole);
      ctx.restore();
      line(ink, 8, [shoulder[0]+9*side,shoulder[1]], elbow, hand);
      dot(accent, 4.5, hand);
    }
    line(ink, 21, hip, shoulder);
    line(ink, 25, [shoulder[0],shoulder[1]+2], shoulder);
    // A knit pattern rendered in type, with a contrasting visor.
    ctx.font = "bold 8px monospace";
    ctx.fillStyle = "#fff";
    ctx.globalAlpha = .78;
    for (let i = 0; i < 4; i++) {
      ctx.fillText(i % 2 ? "x+x" : "+x+", shoulder[0] - i*lean*3, shoulder[1] + i*5);
    }
    ctx.globalAlpha = .96;
    dot(ink, 10, head);
    line(accent, 6, [head[0]-6+direction*4,head[1]+2], [head[0]+6+direction*4,head[1]+2]);
    line("#fff", 1.6, [head[0]-5,head[1]-5], [head[0]-1,head[1]-7]);
    ctx.fillStyle = ink;
    ctx.font = "11px monospace";
    for (let i=0; i<22; i++) {
      const age = (time*1.45 + i*.618) % 1;
      ctx.globalAlpha = turn * .6*(1-age);
      ctx.fillText(i%4 ? "·" : "°", -lean*(12+age*(24+i)) - direction*18*age, -age*(18+i*1.7));
    }
    ctx.restore();
  }
  // The climber and the wall share the same coordinates. A hand or toe stays
  // planted until its next move, including during the pause to clip the rope.
  const ease = (x, a, b) => {
    const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const mix = (a, b, t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
  const pitch = 15;
  const sideAt = i => i % 2 ? -1 : 1;
  const centerAt = i => 8 * Math.sin(.69*i);
  function hold(i) {
    return [centerAt(i) + sideAt(i)*(21+5*Math.sin(1.83*i)), -i*pitch + 2*Math.sin(i*2.13)];
  }

  function rock(i, ink, color) {
    const [x,y] = hold(i);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(.38*Math.sin(i*1.58));
    ctx.scale(1+.22*Math.sin(i*3.1+.7),1);
    ctx.beginPath();
    ctx.moveTo(-7,2);
    ctx.bezierCurveTo(-7,-1,1,-3,5,-1);
    ctx.bezierCurveTo(11,3,2,8,-3,6);
    ctx.quadraticCurveTo(-8,5,-7,2);
    ctx.fillStyle = ink;
    ctx.fill();
    line(color,3.6,[-5,1],[0,0],[4,.2]);
    ctx.restore();
  }

  // Bend the projected joint outwards, straightening it on a long reach.
  function joint(start, end, side, length) {
    const [x,y] = mix(start,end,.5);
    const dx = end[0]-start[0], dy = end[1]-start[1];
    const d = Math.max(1, Math.hypot(dx,dy));
    const bend = side * Math.sqrt(Math.max(0,length*length-d*d/4));
    return [x+dy*bend/d, y-dx*bend/d];
  }

  function climb(ink, accent, dark, clock, count, scale, inset, distance, opacity, stance) {
    // One second per move, with a pause every six moves to clip.
    const duration = steps + clipSeconds;
    const cycle = Math.floor(clock/duration);
    const elapsed = clock % duration;
    const phase = Math.min(steps, elapsed);
    const n = cycle*steps + Math.floor(phase);
    const beat = phase % 1;
    const clip = Math.max(0,(elapsed - steps)/clipSeconds);
    const rise = ease(beat,.23,.9);
    const stretch = ease(beat,.4,.84);
    const level = n+rise;
    const lead = sideAt(n);
    // Match the upright skier through the wardrobe wipe. Only reach for
    // the holds once the harness is on, then lock each foot to its hold.
    const hip = [centerAt(level)+lead*5*(1-2*ease(beat,.16,.7)), -level*pitch-28];
    const shoulders = mix([hip[0],hip[1]-23],
      [centerAt(level+4.5)+lead*(4*ease(beat,.28,.77)-2),hip[1]-22],stance);
    const screenY = h-inset-distance*level/count;
    const tie = [hip[0]+8,hip[1]+1];
    const anchor = index => [37+centerAt(index),-index*pitch-47];
    const draw = anchor((cycle+1)*steps);
    const reach = ease(clip,.03,.3), lift = ease(clip,.31,.63), back = ease(clip,.69,.98);
    const clipHand = mix(tie,draw,lift);
    clipHand[0] += 4*Math.sin(lift*Math.PI);

    ctx.save();
    ctx.translate(w-margin/2+(5-hip[0])*(1-stance)*scale,screenY-hip[1]*scale);
    ctx.scale(scale,scale);
    ctx.lineCap = ctx.lineJoin = "round";
    const chalk = dark ? "#fff0d7" : "#f2b48b";
    const shade = dark ? "#5790b6" : "#244765";
    const light = dark ? "#d6ead0" : "#8eb6a1";

    for (let i=n-6;i<=n+10;i++) {
      ctx.globalAlpha = opacity*.73*(1-ease(Math.abs(hold(i)[1]-hip[1]),49,124));
      rock(i, ink, light);
    }

    // Quickdraws stay on the wall. The rope returns downwards from the
    // harness via the last clipped carabiner, never from above the climber.
    const lastClip = (cycle + Number(clip >= .63))*steps;
    const rope = ctx.createLinearGradient(0,hip[1]+36,0,hip[1]+144);
    rope.addColorStop(0,accent);
    rope.addColorStop(1,"transparent");
    ctx.globalAlpha = opacity*.9;
    ctx.beginPath();
    ctx.moveTo(...tie);
    let from = tie;
    if (clip > .31 && clip < .63) {
      ctx.quadraticCurveTo(tie[0]+10*lift,tie[1]+4*lift,...clipHand);
      from = clipHand;
    }
    for (let i=lastClip; i>=lastClip-2*steps; i-=steps) {
      const to = anchor(i);
      // Let the free strand bow away from the knee until the next clip.
      const bow = i === lastClip ? ease(to[1]-from[1],0,36)*(1-lift) : 0;
      const x = to[0]+3+bow*Math.max(0,from[0]+30-to[0]);
      ctx.quadraticCurveTo(x,(from[1]+to[1])/2+8-bow*26,...to);
      from = to;
    }
    ctx.strokeStyle = rope;
    ctx.lineWidth = 1.65;
    ctx.stroke();
    for (let i=cycle-1;i<=cycle+1;i++) {
      const [x,y] = anchor(i*steps);
      ctx.globalAlpha = opacity*.86*(1-ease(Math.abs(y-hip[1]),65,125));
      line(shade,2.5,[x+4,y-12],[x+1,y-4]);
      dot(ink,2.7,[x+4,y-13]);
      ctx.beginPath();
      ctx.ellipse(x,y,2.7,4.3,.4,0,tau);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.7;
      ctx.stroke();
    }

    ctx.globalAlpha = .98;
    for (const side of [-1,1]) {
      const lifting = side !== lead;
      const u = lifting ? ease(beat,.02,.35) : 0;
      let toe = lifting ? mix(hold(n-1),hold(n+1),u) : hold(n);
      toe[0] += side*6*Math.sin(Math.PI*u);
      toe[1] -= 3+4*Math.sin(Math.PI*u);
      toe = mix([hip[0]+12*side,hip[1]+27],toe,stance);
      const ankle = [toe[0]-side*3,toe[1]-2*stance];
      const thigh = [hip[0]+side*5,hip[1]];
      const knee = mix([hip[0]+9*side,hip[1]+15],joint(thigh,ankle,side,22.5),stance);
      line(shade,8.4,thigh,knee,ankle);
      line(accent,2.3,...[.24,.31].map(t=>mix(thigh,knee,t)));
      line(shade,6,[toe[0]-side*7,toe[1]-1],toe);
      line(accent,1.8,[toe[0]-side*7,toe[1]+1], [toe[0]+side*2,toe[1]+2]);
    }
    for (const side of [-1,1]) {
      const moving = side === lead;
      const u = moving ? stretch : 0;
      let hand = moving ? mix(hold(n+4),hold(n+6),u) : hold(n+5);
      hand[0] += side*5*Math.sin(u*Math.PI);
      hand[1] += 1;
      if (side===1 && clip) hand = mix(hand,clipHand,reach*(1-back));
      hand = mix([hip[0]+29*side,hip[1]-7],hand,stance);
      const shoulder = [shoulders[0]+side*8,shoulders[1]-side*lead*(4*stretch-2)];
      // Keep the elbow out as the hand comes down past the shoulder.
      const outside = [shoulder[0]+side*14,shoulder[1]+12];
      const bent = mix(joint(shoulder,hand,-side,18.5),outside,ease(hand[1]-shoulder[1],-12,0));
      const elbow = mix([hip[0]+19*side,hip[1]-14],bent,stance);
      line(ink,7.8,shoulder,elbow);
      line(chalk,5.8,elbow,hand);
      line(ink,7.3,elbow,mix(elbow,hand,.25));
      dot(chalk,3.8,hand);
      line(chalk,2.6,[hand[0]-2,hand[1]-2],[hand[0]+2,hand[1]-2]);
    }

    // Fitted jacket, harness, chalk bag and a vented climbing helmet.
    line(ink,18,hip,shoulders);
    line(ink,12,[shoulders[0]-6,shoulders[1]+2],[shoulders[0]+6,shoulders[1]+2]);
    line(light,2,[shoulders[0]-7,shoulders[1]+3],mix(shoulders,hip,.44),[shoulders[0]+7,shoulders[1]+3]);
    line(accent,3.6,[hip[0]-10,hip[1]-2],hip,[hip[0]+10,hip[1]-2]);
    line(shade,7,[hip[0]-4,hip[1]+1],[hip[0]-4,hip[1]+6]);
    line(light,2.5,[hip[0]-8,hip[1]+1],[hip[0],hip[1]+1]);
    const head = [shoulders[0]+lead*2*Math.sin(beat*Math.PI),shoulders[1]-12];
    dot(shade,8.8,head);
    dot(accent,9.4,[head[0],head[1]-2.5]);
    for (const offset of [-4,0,4]) {
      line(shade,1.6,[head[0]+offset,head[1]-6],[head[0]+offset*.86,head[1]-4]);
    }
    line("#fff",1.6,[head[0]-6,head[1]+1],[head[0],head[1]+2],[head[0]+6,head[1]+1]);
    ctx.restore();
  }

  function draw() {
    const dark = root.dataset.theme === "dark";
    const ink = dark ? "#9bd2f4" : "#356d90";
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = ink;
    ctx.font = "12px monospace";
    for (const [i,flake] of snow.entries()) {
      if (i > w*h / 10500) break;
      const x = flake.x*w + Math.sin(time*.45+i)*8;
      ctx.globalAlpha = Math.min(x,w-x) < margin ? .32 : .08;
      ctx.fillText(i%6 ? "·" : "°", x, (flake.y*h+time*flake.speed)%h);
    }
    if (compact || margin >= 105) {
      seasons(ink,dark);
    }
    ctx.globalAlpha = 1;
  }
  function tick(now) {
    if (!last || now - last >= 1000 / 26) {
      if (last) time += Math.min(100, now-last) / 1000;
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function play() {
    cancelAnimationFrame(frame);
    last = 0;
    if (document.hidden || !w || !h) return;
    draw();
    if (!reduced.matches && (compact || margin >= 105)) frame = requestAnimationFrame(tick);
  }
  window.addEventListener("resize",resize);
  if (portrait) new ResizeObserver(resize).observe(portrait);
  document.addEventListener("visibilitychange",play);
  reduced.addEventListener("change",play);
  new MutationObserver(play).observe(root,{attributes:true,attributeFilter:["data-theme"]});
  resize();
})();
