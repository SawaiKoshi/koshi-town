(() => {
  const {renderer, scene, camera, height, bridgeY, road, quarter, canWalk} = town;
  const canvas = renderer.domElement;
  const views = {
    bridge: [-.65,22,.015,.012], sister: [-.1,8.3,-.79,.15],
    pisola: [-4.3,-2.5,.95,.14], hill: [-.95,-20.9,-.28,.10]
  };
  // An entrance with a fourth entry, a room id, offers "入る". The gallery only shows a name.
  const doors = [
    ['SISTERの入口',...town.salonDoor,'sister'], ['PISOLAの入口',-8.05,-4.1,'pisola'], ['ゲーム展示館の入口',2.15,-32.55]
  ];
  const rooms = {pisola: pisolaRoom, sister: sisterRoom};
  // Leaving puts the walker back on the entrance step with the shop behind: the site's angle turned
  // half round, looking level.
  const exits = {
    pisola: [-8.05,-4.1,town.pisola.angle+Math.PI,0],
    sister: [...town.salonDoor,town.salon.angle+Math.PI,0]
  };
  const reach = 1.4;
  // A fixed vantage on the east bank: the bridge and river in front, PISOLA left, SISTER right,
  // the curving lane and the whole gallery front behind. Portrait screens get their own framing,
  // composed on the iPhone Safari window (393x635): a higher eye stepped back 12m so a narrower lens
  // takes in both shops, looking down 6.5 degrees with the frame shifted down a little (a shift
  // lens) so verticals stay nearly upright. shift is the share of the screen height the frame moves
  // down; a strong shift stretches the bottom edge, which #13 found tiring on a phone.
  const vista = {
    wide:{eye:[10,6.2,32.5],target:[-2,1,-7],fov:45,shift:0},
    narrow:{eye:[9.06,12,36.6],target:[-1.64,7.22,-3.94],fov:57,shift:.08}
  };
  const select = document.querySelector('#views');
  const keys = new Set(), pointers = new Map(), padKeys = new Map();
  const aliases = {arrowup:'w', arrowdown:'s', arrowleft:'a', arrowright:'d'};
  const clamp = THREE.MathUtils.clamp;
  const start = location.hash.slice(1);
  // Not Object.hasOwn: Safari has it only from 15.4, and the page must start on older iPhones too,
  // where it tells the visitor the tablet cannot open (#36).
  const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  let [x,z,yaw,pitch] = has(views,start) ? views[start] : views.bridge;
  // The vantage keeps its own small look-around offset; walking state is never touched.
  let glance = {yaw:0, pitch:0};
  // This rig has its own focus, lens and orbit. Walking coordinates stay in metres.
  const orbit = {x:0, z:-4, bearing:-.45, elevation:.47, distance:62};
  let current = 'walk', dirty = true, last = performance.now();
  // The room the walker is in (null outside). Inside, x and z are the room's own coordinates. The
  // other modes leave it as it is, so "歩く" returns into the room like any other walking state.
  let room = null, shownDoor = null, shownPlace = null, lockedUntil = 0;
  const doorButton = document.querySelector('#door'), status = document.querySelector('#status');
  // The reception tablet's wait-time demo (#30): offered within tabletReach metres of a room's
  // tablet, and a tap or click on the tablet itself opens it from up to tabletTouch metres away.
  const tabletButton = document.querySelector('#tablet-use'), tabletReach = 1.6, tabletTouch = 3;
  // Where the browser has no <dialog> (iOS before 15.4) the panel cannot open, so using the tablet
  // says so instead of doing nothing (#36). The note is shown for noteFor ms, and goes at once when
  // the tablet can no longer be used from here: another mode, out of the shop, or farther than a
  // tap on it reaches. The visible note is not a live region; #status (role="status") reads it out,
  // so it is announced once.
  const tabletNote = document.querySelector('#tablet-note'), noteFor = 6000;
  const noteText = 'このブラウザーではタブレットの画面を開けません。iOS 15.4 以降の Safari や、新しい版の Chrome などでお試しください。';
  let shownTablet = false, tapStart = null, noteTimer = 0;
  function hideNote() { clearTimeout(noteTimer); tabletNote.hidden = true }
  function showNote() {
    clearTimeout(noteTimer);
    tabletNote.textContent = noteText;
    tabletNote.hidden = false;
    // Cleared first, so pressing again reads it out again.
    status.textContent = '';
    setTimeout(() => { status.textContent = noteText });
    noteTimer = setTimeout(hideNote, noteFor);
  }
  // Whether a tap on the tablet would still reach it from here (the note may stay while it does).
  function tabletInReach() {
    const tablet = current === 'walk' && room && rooms[room].tablet;
    return !!tablet && Math.hypot(x-tablet.x,z-tablet.z) < tabletTouch;
  }
  const raycaster = new THREE.Raycaster();
  const isOverview = () => current === 'overview';
  const pose = () => vista[camera.aspect < .8 ? 'narrow' : 'wide'];
  // Widen the composed lens only as far as it takes to keep all of PISOLA, SISTER's front and the
  // gallery front 12px inside the window, and never past 90 degrees. Wide windows are held within
  // maxAcross degrees across (a narrower picture) unless those points need more.
  const keepMargin = 12, maxFov = 90, maxAcross = 70;
  function lens({eye,target,fov,shift}) {
    const look = new THREE.Matrix4().lookAt(new THREE.Vector3(...eye), new THREE.Vector3(...target), camera.up);
    const toView = look.transpose(), from = new THREE.Vector3(...eye);
    const across = 1 - 2*keepMargin/innerWidth, up = 1 - 2*shift - 2*keepMargin/innerHeight,
      down = 1 + 2*shift - 2*keepMargin/innerHeight;
    let need = 0;
    for (const point of [...town.vistaKeep, ...town.vistaGallery]) {
      const v = point.clone().sub(from).applyMatrix4(toView), depth = -v.z;
      if (depth <= 0) continue;
      const x = Math.abs(v.x/depth), y = v.y/depth;
      need = Math.max(need, x/(camera.aspect*across), y > 0 ? y/up : -y/down);
    }
    const half = Math.min(Math.tan(THREE.MathUtils.degToRad(fov)/2),
      Math.tan(THREE.MathUtils.degToRad(maxAcross)/2)/camera.aspect);
    return Math.min(maxFov, 2*THREE.MathUtils.radToDeg(Math.atan(Math.max(half, need))));
  }

  function releasePad() {
    for (const [id,btn] of padKeys) if (btn.hasPointerCapture(id)) btn.releasePointerCapture(id);
    padKeys.clear();
  }
  function clearInput() {
    releasePad();
    for (const id of pointers.keys()) if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    keys.clear(); pointers.clear();
  }
  // Walking keeps a fixed vertical lens (78 degrees on narrow screens, 60 otherwise). On a short
  // landscape screen (a phone on its side) that is over 100 degrees across, and looking round
  // stretches whatever passes the edges, which made the iPhone feel seasick (#36). There the lens
  // is held within walkAcross degrees across, in the shop and in the town: 75, chosen on the iPhone
  // over 85 (both eased the seasickness about as much; 75 looked better). With ?debug=1 the URL's
  // hfov (50 to 120) sets another limit, to compare on the phone.
  const walkAcross = (() => {
    const q = new URLSearchParams(location.search), asked = Number(q.get('hfov'));
    return q.get('debug') === '1' && asked >= 50 && asked <= 120 ? asked : 75;
  })();
  // A finger dragging to look round while walking moves the scene with the finger, as the bridge
  // view does: at the middle of the screen the scene moves walkLook px for each px of the finger,
  // the same across and up and down, whatever the lens and the screen (#36). A fixed turn per px
  // made the scene run faster on a landscape phone (about 1.39px per px) than upright (about 0.98),
  // because the lens differs, and turning the phone felt seasick. 1.1, chosen on the iPhone after
  // look=70 and 35 of the old fixed turn were too fast and too slow upright. With ?debug=1 the URL's
  // look (50 to 200, in percent; 100 keeps the scene under the finger) sets another, to compare on
  // the phone. It is worked out from the lens and height at each move, so it holds after the phone
  // turns. The mouse, the overview and the bridge view keep their speed.
  const walkLook = (() => {
    const q = new URLSearchParams(location.search), asked = Number(q.get('look'));
    return q.get('debug') === '1' && asked >= 50 && asked <= 200 ? asked/100 : 1.1;
  })();
  function walkFov() {
    const fov = innerWidth < 600 ? 78 : 60;
    if (!(innerHeight <= 430 && innerWidth > innerHeight)) return fov;
    const fit = 2*THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(walkAcross)/2)/camera.aspect));
    return Math.min(fov, fit);
  }
  function size() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = current === 'vista' ? lens(pose())
      : isOverview() ? (camera.aspect < .8 ? 67 : 48) : walkFov();
    const shift = current === 'vista' ? pose().shift : 0;
    if (shift) camera.setViewOffset(innerWidth, innerHeight, 0, shift*innerHeight, innerWidth, innerHeight);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    dirty = true;
  }
  const help = {
    walk: ['WASD・矢印で歩く　ドラッグで見回す', '方向ボタンで歩く　ドラッグで見回す'],
    overview: ['ドラッグで回転　ホイールでズーム　右ドラッグ・矢印で移動', '1本指で回転　2本指で移動・ピンチでズーム'],
    vista: ['ドラッグ・Q/Eで少し見回す　もう一度押すと構図に戻る', '1本指で少し見回す　もう一度押すと構図に戻る']
  };
  function mode(next) {
    // Pressing the vista again returns the look-around to the composed frame.
    if (next === current) {
      if (next === 'vista') { glance = {yaw:0, pitch:0}; dirty = true }
      return;
    }
    clearInput();
    hideNote();
    current = next;
    glance = {yaw:0, pitch:0};
    document.body.classList.toggle('overview', next === 'overview');
    document.body.classList.toggle('vista', next === 'vista');
    for (const b of document.querySelectorAll('[data-mode]')) {
      b.setAttribute('aria-pressed', String(b.dataset.mode === next));
    }
    select.hidden = next !== 'walk';
    document.querySelector('#pad').hidden = next !== 'walk';
    document.querySelector('#desktop-help').textContent = help[next][0];
    document.querySelector('#touch-help').textContent = help[next][1];
    size();
    canvas.focus({preventScroll:true});
  }
  function onTap(b, activate) {
    b.onclick = activate;
    // After a canvas drag some touch browsers suppress the next compatibility click.
    // Accept a completed tap as well; both handlers are idempotent when both events fire.
    let tap;
    b.onpointerdown = e => {
      if (e.pointerType === 'touch') tap = {id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    b.onpointercancel = () => { tap = null };
    b.onpointerup = e => {
      if (tap?.id === e.pointerId && Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<10) activate();
      tap = null;
    };
  }
  for (const b of document.querySelectorAll('[data-mode]')) onTap(b, () => mode(b.dataset.mode));
  const nearDoor = () => doors.find(([,dx,dz]) => Math.hypot(x-dx,z-dz)<reach);
  // What the door button offers here: 'enter', 'leave' or null. Only while walking.
  function doorway() {
    if (current !== 'walk') return null;
    if (room) {
      const [ex,ez] = rooms[room].exit;
      return Math.hypot(x-ex,z-ez)<reach ? 'leave' : null;
    }
    return nearDoor()?.[3] ? 'enter' : null;
  }
  function leaveRoom() {
    hideNote();
    status.textContent = `${rooms[room].shop}を出ました`;
    room = null;
  }
  function useDoor() {
    // A touch fires both pointerup and click, and the button then offers the opposite move in the
    // same place (leaving also lands within reach of the entrance), so ignore it for half a second.
    const action = doorway();
    if (!action || performance.now() < lockedUntil) return false;
    clearInput();
    if (action === 'leave') {
      [x,z,yaw,pitch] = exits[room];
      leaveRoom();
    } else {
      room = nearDoor()[3];
      [x,z,yaw,pitch] = rooms[room].spawn;
      status.textContent = `${rooms[room].shop}に入りました`;
    }
    lockedUntil = performance.now() + 500;
    dirty = true; canvas.focus({preventScroll:true});
    return true;
  }
  onTap(doorButton, useDoor);
  function tabletOffer() {
    const tablet = current === 'walk' && room && rooms[room].tablet;
    return !!tablet && Math.hypot(x-tablet.x,z-tablet.z) < tabletReach;
  }
  // Opens the demo over the scene. Walking state (x, z, yaw, pitch) is left as it is, so closing
  // returns to the same place, heading and tilt. The same half-second lock as the door keeps a
  // touch's late click from acting again behind the closed panel.
  function openTablet() {
    if (omachido.isOpen() || performance.now() < lockedUntil) return false;
    clearInput();
    // The same lock keeps a touch's click after its pointerup from reading the note out twice.
    if (!omachido.available) { showNote(); lockedUntil = performance.now() + 500; return true }
    return omachido.open(() => {
      clearInput();
      lockedUntil = performance.now() + 500;
      dirty = true; canvas.focus({preventScroll:true});
    });
  }
  const useTablet = () => tabletOffer() && openTablet();
  onTap(tabletButton, useTablet);
  tabletButton.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') e.preventDefault() });
  // A tap or click (moved less than 10px, one pointer) on the tablet in the scene.
  function tapTablet(e) {
    const tablet = current === 'walk' && room && rooms[room].tablet;
    if (!tablet) return;
    const box = canvas.getBoundingClientRect();
    raycaster.setFromCamera(new THREE.Vector2((e.clientX-box.left)/box.width*2-1, 1-(e.clientY-box.top)/box.height*2), camera);
    const distance = tablet.touch(raycaster.ray);
    if (distance !== null && distance < tabletTouch) openTablet();
  }
  // A tap acts on pointerup and moves focus to the canvas; the touch's compatibility mousedown would
  // then focus the button again and the locked click leave it there. Cancelling the touch's
  // pointerdown drops those mouse events (the click still comes). The keyboard keeps the button.
  doorButton.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') e.preventDefault() });
  // A held Enter on the focused button would click it again on every repeat, so after the lock it
  // would go back out. Only a fresh press acts, as with Enter elsewhere on the page.
  doorButton.addEventListener('keydown', e => { if (e.key === 'Enter' && e.repeat) e.preventDefault() });
  select.onchange = () => {
    clearInput();
    if (select.value) {
      // Moving to a viewpoint from inside a shop leaves it.
      if (room) leaveRoom();
      [x,z,yaw,pitch] = views[select.value];
    }
    select.value = ''; dirty = true; canvas.focus();
  };
  function pan(right,forward) {
    const c = Math.cos(orbit.bearing), s = Math.sin(orbit.bearing);
    orbit.x = clamp(orbit.x + right*c - forward*s,-18,18);
    orbit.z = clamp(orbit.z - right*s - forward*c,-39,20);
  }
  function zoom(factor) { orbit.distance = clamp(orbit.distance * factor,15,74); dirty = true }
  function key(e, down) {
    // The open tablet panel takes the keyboard (its own buttons, Tab and Esc).
    if (omachido.isOpen()) return;
    // Enter goes in or out where the door button is offered. E stays the turn to the right: right after
    // leaving, the walker stands at the entrance facing away and may press E to turn round. A focused
    // button or the picker handles its own Enter.
    if (e.key === 'Enter') {
      if (down && !e.repeat && !e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey &&
        !e.target.closest?.('button,select') && useDoor()) e.preventDefault();
      return;
    }
    const k = aliases[e.key.toLowerCase()] || e.key.toLowerCase();
    // T uses the reception tablet where its button is offered.
    if (k === 't') {
      if (down && !e.repeat && !e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey &&
        !e.target.closest?.('button,select') && useTablet()) e.preventDefault();
      return;
    }
    if (!['w','a','s','d','q','e','+','=','-'].includes(k)) return;
    if (!down) { keys.delete(k); return }
    if (e.target === select || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    if (!e.repeat) keys.add(k);
  }
  onkeydown = e => key(e,true); onkeyup = e => key(e,false);
  onblur = clearInput;
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearInput() });
  for (const b of document.querySelectorAll('[data-key]')) {
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); padKeys.set(e.pointerId,b) };
    // Any one of these ends the press, so a browser that skips one cannot leave the walk running.
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = e => padKeys.delete(e.pointerId);
    // Cancel the touch's default actions (selection, magnifier, callout) on iOS. Pointer events
    // still arrive; the pad buttons use no click.
    b.addEventListener('touchstart', e => e.preventDefault(), {passive:false});
  }
  const pad = document.querySelector('#pad');
  // addEventListener, not onselectstart: WebKit does not expose that handler property on elements.
  for (const type of ['selectstart','contextmenu']) pad.addEventListener(type, e => e.preventDefault());
  // Last resort: if a long press still starts a text selection, the release may never arrive.
  // While a pad button is held, any new selection (even outside the pad) is cleared and the pad
  // press dropped. With no pad button held, selections such as the debug panel's are left alone.
  document.addEventListener('selectionchange', () => {
    const selection = getSelection();
    if (!padKeys.size || !selection || selection.isCollapsed) return;
    releasePad(); selection.removeAllRanges();
  });
  canvas.oncontextmenu = e => e.preventDefault();
  canvas.onwheel = e => {
    if (!isOverview()) return;
    e.preventDefault();
    const pixels = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    zoom(Math.exp(clamp(pixels,-240,240)*.0016));
  };
  canvas.onpointerdown = e => {
    canvas.focus(); canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    tapStart = pointers.size === 1 && e.button === 0 ? {id:e.pointerId,x:e.clientX,y:e.clientY} : null;
  };
  canvas.onpointerup = e => {
    if (tapStart?.id === e.pointerId && Math.hypot(e.clientX-tapStart.x,e.clientY-tapStart.y) < 10) tapTablet(e);
    tapStart = null;
  };
  canvas.onpointercancel = () => { tapStart = null };
  canvas.onlostpointercapture = e => pointers.delete(e.pointerId);
  function pair() {
    const [a,b] = pointers.values();
    return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, span:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  canvas.onpointermove = e => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    if (p.moved) { p.x=e.clientX; p.y=e.clientY; p.moved=false; return }
    // A press that wanders 10px or more is a drag to look around, not a tap on the tablet.
    if (tapStart?.id === e.pointerId && Math.hypot(e.clientX-tapStart.x,e.clientY-tapStart.y) >= 10) tapStart = null;
    const two = pointers.size === 2 && isOverview();
    const old = two && pair(), dx=e.clientX-p.x, dy=e.clientY-p.y;
    p.x=e.clientX; p.y=e.clientY;
    if (pointers.size > 2) return;
    const units = 2 * orbit.distance * Math.tan(camera.fov*Math.PI/360) / innerHeight;
    if (two) {
      const now = pair();
      pan((old.x-now.x)*units,(now.y-old.y)*units);
      zoom(old.span/now.span);
    } else if (current === 'vista') {
      // A touch drag keeps the scene under the finger whatever the lens; the mouse keeps its speed.
      const k = e.pointerType === 'touch' ? 2*Math.tan(camera.fov*Math.PI/360)/innerHeight : .003;
      if (pointers.size === 1) look(-dx*k,-dy*k);
    } else if (isOverview() && (e.buttons === 2 || e.shiftKey)) {
      pan(-dx*units,dy*units);
    } else if (isOverview()) {
      orbit.bearing -= dx*.006;
      orbit.elevation = clamp(orbit.elevation+dy*.004,.30,1.24);
    } else if (pointers.size === 1) {
      const touch = e.pointerType === 'touch', k = walkLook*2*Math.tan(camera.fov*Math.PI/360)/innerHeight;
      yaw -= dx*(touch ? k : .005);
      pitch = clamp(pitch-dy*(touch ? k : .004),-.85,.86);
    }
    dirty=true;
  };
  function look(dyaw,dpitch) {
    glance.yaw = clamp(glance.yaw+dyaw,-.32,.32);
    glance.pitch = clamp(glance.pitch+dpitch,-.18,.18);
  }
  function renderCamera() {
    let place;
    if (current === 'vista') {
      const {eye,target} = pose();
      camera.position.set(...eye);
      camera.lookAt(...target);
      camera.rotateOnWorldAxis(new THREE.Vector3(0,1,0),glance.yaw);
      camera.rotateX(glance.pitch);
      place = '橋の眺め・東岸の高台';
    } else if (isOverview()) {
      // A portrait lens needs more horizontal clearance for both riverside facades.
      const distance = orbit.distance * Math.max(1,.52/camera.aspect);
      const horizontal = distance*Math.cos(orbit.elevation);
      const y = height(orbit.z)+1;
      camera.position.set(orbit.x+Math.sin(orbit.bearing)*horizontal,y+distance*Math.sin(orbit.elevation),
        orbit.z+Math.cos(orbit.bearing)*horizontal);
      camera.lookAt(orbit.x,y,orbit.z);
      place='街区の俯瞰';
    } else if (room) {
      // A room may set its own eye height (PISOLA: 1.6m); outside it stays 2.02m.
      camera.position.set(x,(rooms[room].eye ?? 2.02)+rooms[room].floor,z);
      camera.rotation.set(pitch,yaw,0,'YXZ');
      place=rooms[room].name;
    } else {
      camera.position.set(x,2.02+height(z)+bridgeY(z)+quarter.stepHeight(x,z),z);
      camera.rotation.set(pitch,yaw,0,'YXZ');
      const door=nearDoor();
      const alley=quarter.onPath(x,z) && (z< -33.15 || !road(x,z));
      place=door?.[0] || (alley?'住宅の路地':z>9?'石橋':z<-27?'丘の前庭':z<-9?'丘へ続く坂道':'川沿いの路地');
    }
    // Written only when it changes: a room whose people move is drawn many times a second.
    if (place !== shownPlace) document.querySelector('#place').textContent = shownPlace = place;
    const offer = doorway();
    if (offer !== shownDoor) {
      shownDoor = offer;
      doorButton.hidden = !offer;
      if (offer) document.querySelector('#door-label').textContent = offer === 'enter' ? '入る' : '出る';
    }
    const tablet = tabletOffer();
    if (tablet !== shownTablet) tabletButton.hidden = !(shownTablet = tablet);
    if (!tabletNote.hidden && !tabletInReach()) hideNote();
    // Inside a room only the room is drawn.
    renderer.render(current === 'walk' && room ? rooms[room].scene : scene,camera); dirty=false;
  }
  // People moving in a room (#43). A room takes part by having motion: {update(seconds)}, where
  // seconds is how long it has been moving so far and 0 is its still arrangement; update returns
  // whether anything moved, and only then is the room drawn again. A room without it is drawn only
  // when the visitor does something, as before. Time passes only while the room is on the screen:
  // walking inside it, the tablet closed, the page showing. Where the device asks for less motion
  // nothing moves, and turning that on puts everybody back to the still arrangement.
  // The people take motionRate steps a second, also while the visitor moves and every frame is drawn:
  // that saves battery and heat. With ?debug=1 the URL's motion (1 to 60; 0 for nobody moving) sets
  // another rate, to compare on the phone.
  const motionRate = (() => {
    const q = new URLSearchParams(location.search), asked = q.get('motion');
    return q.get('debug') === '1' && /^\d+$/.test(asked || '') && Number(asked) <= 60 ? Number(asked) : 15;
  })();
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), moved = {};
  let motionWait = 0;
  function animate(dt) {
    if (calm.matches || !motionRate) {
      for (const name of Object.keys(moved)) { rooms[name].motion.update(0); delete moved[name]; dirty = true }
      return;
    }
    const motion = current === 'walk' && room && rooms[room].motion;
    if (!motion || omachido.isOpen() || document.hidden) return;
    moved[room] = (moved[room] || 0) + dt;
    motionWait += dt;
    // A little early rather than a whole screen frame late.
    if (motionWait < 1/motionRate - .004) return;
    motionWait = 0;
    if (motion.update(moved[room])) dirty = true;
  }
  function frame(now) {
    const dt=Math.min(.06,(now-last)/1000); last=now;
    animate(dt);
    const down = k => {
      if (keys.has(k)) return true;
      for (const b of padKeys.values()) if (b.dataset.key === k) return true;
      return false;
    };
    const f=down('w')-down('s'), r=down('d')-down('a'), turn=down('q')-down('e');
    if (current === 'vista') {
      if (turn) look(turn*dt*.6,0);
    } else if (isOverview()) {
      if (f || r) pan(r*dt*orbit.distance*.28,f*dt*orbit.distance*.28);
      orbit.bearing+=turn*dt;
      const magnify=down('-')-(down('+')||down('='));
      if (magnify) zoom(Math.exp(magnify*dt));
    } else {
      yaw+=turn*dt*1.6;
      if (f || r) {
        const here = room && rooms[room], walkable = here ? here.canWalk : canWalk;
        const step=(here ? here.speed : 4.7)*dt/Math.hypot(f,r);
        const nx=x+(-Math.sin(yaw)*f+Math.cos(yaw)*r)*step, nz=z+(-Math.cos(yaw)*f-Math.sin(yaw)*r)*step;
        if (walkable(nx,z)) x=nx;
        if (walkable(x,nz)) z=nz;
      }
    }
    if (f || r || turn || dirty) renderCamera();
    requestAnimationFrame(frame);
  }
  // #vista-b is kept for links made while two vistas were compared; #vista-a opens on the bridge.
  const openings = {vista:'vista', 'vista-b':'vista', overview:'overview'};
  if (has(openings,start)) mode(openings[start]);
  // Turning the phone with a finger down moves where that finger sits on the page, so its next
  // move only takes the new place, rather than turning the view by the jump (#36).
  onresize = () => { for (const p of pointers.values()) p.moved = true; size() };
  size(); requestAnimationFrame(frame);
})();
