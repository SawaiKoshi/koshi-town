(() => {
  const {renderer, scene, camera, height, bridgeY, road, quarter, canWalk} = town;
  const canvas = renderer.domElement;
  const views = {
    bridge: [-.65,22,.015,.012], sister: [-.1,8.3,-.79,.15],
    pisola: [-4.3,-2.5,.95,.14], hill: [-.95,-20.9,-.28,.10]
  };
  const doors = [
    ['SISTERの入口',...town.salonDoor], ['PISOLAの入口',-8.05,-4.1], ['ゲーム展示館の入口',2.15,-32.55]
  ];
  // A fixed vantage on the east bank: the bridge and river in front, PISOLA left, SISTER right,
  // the curving lane and the whole gallery front behind. Portrait screens get their own framing:
  // a higher eye that looks almost level, with the frame shifted down (a shift lens) so verticals
  // stay upright while the town fills the middle of the screen. shift is the share of the screen
  // height the frame moves down.
  const vista = {
    wide:{eye:[10,6.2,32.5],target:[-2,1,-7],fov:45,shift:0},
    narrow:{eye:[6,12,25],target:[-1.64,9.91,-3.94],fov:84,shift:.229}
  };
  // #13 (temporary, until one is adopted): portrait framings that step back from the vantage and
  // narrow the lens, composed on the iPhone Safari window (393x635). "now" is the framing above with
  // its lens rule unchanged. The candidates also keep the gallery front in frame, cap landscape
  // lenses at maxAcross degrees across, and let a touch drag move the scene with the finger.
  const fovCandidates = {
    a:{eye:[7.79,12,31.77],target:[-1.64,9.42,-3.94],fov:60,shift:.229},
    b:{eye:[9.06,12,36.6],target:[-1.64,7.22,-3.94],fov:57,shift:.08},
    c:{eye:[11.11,12,44.34],target:[-1.64,3.2,-3.94],fov:52.5,shift:0}
  };
  let candidate = 'now';
  const fovPicker = document.querySelector('#fov');
  const select = document.querySelector('#views');
  const keys = new Set(), pointers = new Map(), padKeys = new Map();
  const aliases = {arrowup:'w', arrowdown:'s', arrowleft:'a', arrowright:'d'};
  const clamp = THREE.MathUtils.clamp;
  const start = location.hash.slice(1);
  let [x,z,yaw,pitch] = Object.hasOwn(views,start) ? views[start] : views.bridge;
  // The vantage keeps its own small look-around offset; walking state is never touched.
  let glance = {yaw:0, pitch:0};
  // This rig has its own focus, lens and orbit. Walking coordinates stay in metres.
  const orbit = {x:0, z:-4, bearing:-.45, elevation:.47, distance:62};
  let current = 'walk', dirty = true, last = performance.now();
  const isOverview = () => current === 'overview';
  const pose = () => camera.aspect >= .8 ? vista.wide : fovCandidates[candidate] || vista.narrow;
  // Widen the composed lens only as far as it takes to keep all of PISOLA and SISTER's front
  // 12px inside the window, and never past 90 degrees. The #13 candidates add the gallery front to
  // what must stay in frame and keep wide windows within maxAcross degrees across unless the kept
  // points need more.
  const keepMargin = 12, maxFov = 90, maxAcross = 70;
  function lens({eye,target,fov,shift}) {
    const look = new THREE.Matrix4().lookAt(new THREE.Vector3(...eye), new THREE.Vector3(...target), camera.up);
    const toView = look.transpose(), from = new THREE.Vector3(...eye);
    const across = 1 - 2*keepMargin/innerWidth, up = 1 - 2*shift - 2*keepMargin/innerHeight,
      down = 1 + 2*shift - 2*keepMargin/innerHeight;
    const trial = candidate !== 'now';
    let need = 0;
    for (const point of trial ? [...town.vistaKeep, ...town.vistaGallery] : town.vistaKeep) {
      const v = point.clone().sub(from).applyMatrix4(toView), depth = -v.z;
      if (depth <= 0) continue;
      const x = Math.abs(v.x/depth), y = v.y/depth;
      need = Math.max(need, x/(camera.aspect*across), y > 0 ? y/up : -y/down);
    }
    let half = Math.tan(THREE.MathUtils.degToRad(fov)/2);
    if (trial) half = Math.min(half, Math.tan(THREE.MathUtils.degToRad(maxAcross)/2)/camera.aspect);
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
  function size() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = current === 'vista' ? lens(pose())
      : isOverview() ? (camera.aspect < .8 ? 67 : 48) : (innerWidth < 600 ? 78 : 60);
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
    current = next;
    glance = {yaw:0, pitch:0};
    document.body.classList.toggle('overview', next === 'overview');
    document.body.classList.toggle('vista', next === 'vista');
    for (const b of document.querySelectorAll('[data-mode]')) {
      b.setAttribute('aria-pressed', String(b.dataset.mode === next));
    }
    select.hidden = next !== 'walk';
    fovPicker.hidden = next !== 'vista';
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
  function pick(name) {
    candidate = name; glance = {yaw:0, pitch:0};
    for (const b of fovPicker.querySelectorAll('[data-fov]')) b.setAttribute('aria-pressed', String(b.dataset.fov === name));
    size();
  }
  for (const b of fovPicker.querySelectorAll('[data-fov]')) {
    onTap(b, () => { pick(b.dataset.fov); canvas.focus({preventScroll:true}) });
  }
  select.onchange = () => {
    clearInput();
    if (select.value) [x,z,yaw,pitch] = views[select.value];
    select.value = ''; dirty = true; canvas.focus();
  };
  function pan(right,forward) {
    const c = Math.cos(orbit.bearing), s = Math.sin(orbit.bearing);
    orbit.x = clamp(orbit.x + right*c - forward*s,-18,18);
    orbit.z = clamp(orbit.z - right*s - forward*c,-39,20);
  }
  function zoom(factor) { orbit.distance = clamp(orbit.distance * factor,15,74); dirty = true }
  function key(e, down) {
    const k = aliases[e.key.toLowerCase()] || e.key.toLowerCase();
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
  };
  canvas.onlostpointercapture = e => pointers.delete(e.pointerId);
  function pair() {
    const [a,b] = pointers.values();
    return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, span:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  canvas.onpointermove = e => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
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
      // A candidate's touch drag keeps the scene under the finger; the mouse keeps its speed.
      const k = e.pointerType === 'touch' && candidate !== 'now'
        ? 2*Math.tan(camera.fov*Math.PI/360)/innerHeight : .003;
      if (pointers.size === 1) look(-dx*k,-dy*k);
    } else if (isOverview() && (e.buttons === 2 || e.shiftKey)) {
      pan(-dx*units,dy*units);
    } else if (isOverview()) {
      orbit.bearing -= dx*.006;
      orbit.elevation = clamp(orbit.elevation+dy*.004,.30,1.24);
    } else if (pointers.size === 1) {
      yaw -= dx*.005;
      pitch = clamp(pitch-dy*.004,-.85,.86);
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
    } else {
      camera.position.set(x,2.02+height(z)+bridgeY(z)+quarter.stepHeight(x,z),z);
      camera.rotation.set(pitch,yaw,0,'YXZ');
      const door=doors.find(([,dx,dz]) => Math.hypot(x-dx,z-dz)<1.4);
      const alley=quarter.onPath(x,z) && (z< -33.15 || !road(x,z));
      place=door?.[0] || (alley?'住宅の路地':z>9?'石橋':z<-27?'丘の前庭':z<-9?'丘へ続く坂道':'川沿いの路地');
    }
    document.querySelector('#place').textContent=place;
    renderer.render(scene,camera); dirty=false;
  }
  function frame(now) {
    const dt=Math.min(.06,(now-last)/1000); last=now;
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
        const step=4.7*dt/Math.hypot(f,r);
        const nx=x+(-Math.sin(yaw)*f+Math.cos(yaw)*r)*step, nz=z+(-Math.cos(yaw)*f-Math.sin(yaw)*r)*step;
        if (canWalk(nx,z)) x=nx;
        if (canWalk(x,nz)) z=nz;
      }
    }
    if (f || r || turn || dirty) renderCamera();
    requestAnimationFrame(frame);
  }
  // #vista-b is kept for links made while two vistas were compared; #vista-a opens on the bridge.
  const openings = {vista:'vista', 'vista-b':'vista', overview:'overview',
    'fov-now':'vista', 'fov-a':'vista', 'fov-b':'vista', 'fov-c':'vista'};
  if (start.startsWith('fov-') && Object.hasOwn(openings,start)) pick(start.slice(4));
  if (Object.hasOwn(openings,start)) mode(openings[start]);
  onresize=size; size(); requestAnimationFrame(frame);
})();
