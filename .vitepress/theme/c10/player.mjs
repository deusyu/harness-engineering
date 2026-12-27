// A frame is an array of numbers. sample(t) is pure, paint(frame) updates the DOM.
// A page may have several players. An offline export page contains only one.
export function createProductDemo(root, motion, sample, paint) {
  const {duration, stops, ease, jump, wheelRest} = motion;
  const clamp = t => Math.max(0, Math.min(1, t));
  const controls = root.querySelector('[data-controls]');
  if (window.__DEMO_CAPTURE__) {
    if (controls) controls.hidden = true;
    window.demoTimeline = {duration, stops, seek: ms => paint(sample(ms))};
    window.demoTimeline.seek(0);
    return () => { delete window.demoTimeline; };
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const buttons = Array.from(controls.querySelectorAll('[data-step]'));
  const toggle = controls.querySelector('[data-toggle]');
  const events = new AbortController();
  function on(element, type, handler, passive = false) {
    element.addEventListener(type, handler, {passive, signal:events.signal});
  }
  if (buttons.length !== stops.length) throw Error('Provide one button per stop');
  root.style.setProperty('--control-fade', motion.controls);
  let playing = false, inView = !('IntersectionObserver' in window), raf = 0, last = null, tween = null;
  let time = 0, previous, active = -1, end = null;
  function draw(frame) {
    paint(frame);
    previous = frame;
  }
  function select(index) {
    if (index === active) return;
    active = index;
    buttons.forEach((b, i) => {
      if (i === active) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
  }
  function schedule() {
    if (!raf && !document.hidden && inView && (playing || tween)) {
      raf = requestAnimationFrame(tick);
    }
  }
  function tick(now) {
    raf = 0;
    if (document.hidden || !inView) return;
    const delta = last === null ? 0 : Math.max(0, now - last);
    last = now;
    if (tween) {
      tween.elapsed += delta;
      const progress = clamp(tween.elapsed / jump);
      const q = ease(progress);
      draw(tween.from.map((start, i) => start + (tween.to[i] - start) * q));
      if (progress === 1) tween = null;
    } else if (playing) {
      const finished = end !== null && time + delta >= end;
      time = finished ? end : (time + delta) % duration;
      draw(sample(time));
      select(motion.stepAt(time));
      if (finished) { end = null; play(false); }
    }
    schedule();
  }
  function play(on) {
    playing = on;
    last = null;
    toggle.setAttribute('aria-label', on ? toggle.dataset.pause : toggle.dataset.play);
    toggle.toggleAttribute('data-playing', playing);
    schedule();
  }
  function go(index) {
    end = null;
    play(false);
    select((index + stops.length) % stops.length);
    time = stops[active];
    const to = sample(time);
    tween = !reduced.matches && previous && jump > 0
      ? {from: previous, to, elapsed: 0} : null;
    if (!tween) draw(to);
    schedule();
  }
  buttons.forEach((b,i) => on(b, 'click', () => go(i)));
  on(toggle, 'click', () => play(!playing));
  on(controls, 'keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next = {ArrowLeft:active - 1, ArrowRight:active + 1, Home:0, End:stops.length - 1}[event.key];
    if (typeof next !== 'number') return;
    event.preventDefault();
    go(next);
    buttons[active].focus({preventScroll:true});
  });

  // Listen to intentional horizontal navigation only. Leave page scroll and pinch native.
  const surface = root.querySelector('[data-surface]');
  if (surface) {
    let wheelTime = -Infinity, direction = 0, touch;
    on(surface, 'wheel', e => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      const sign = Math.sign(e.deltaX);
      if (e.timeStamp - wheelTime > wheelRest || direction !== sign) {
        go(active + sign);
        direction = sign;
      }
      wheelTime = e.timeStamp;
    }, true);
    on(surface, 'touchstart', e => { touch = e.touches.length === 1 ? e.touches[0] : null; }, true);
    on(surface, 'touchcancel', () => { touch = null; }, true);
    on(surface, 'touchend', e => {
      if (!touch) return;
      const dx = e.changedTouches[0].clientX - touch.clientX;
      const dy = e.changedTouches[0].clientY - touch.clientY;
      if (Math.abs(dx) > Math.max(36, Math.abs(dy) * 2)) go(active - Math.sign(dx));
      touch = null;
    }, true);
  }
  function resume() { last = null; schedule(); }
  // Start once the example is readable. An explicit action can start it sooner.
  function engage() { inView = true; resume(); }
  on(root, 'focusin', engage);
  on(root, 'pointerdown', engage, true);
  on(document, 'visibilitychange', resume);
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && (entry.intersectionRatio >= .4 || root.contains(document.activeElement));
    resume();
  }, {threshold: [0, .4]}) : null;
  observer?.observe(root);
  on(reduced, 'change', () => { if (reduced.matches) go(active); });
  if (reduced.matches) go(motion.rest ?? stops.length - 1);
  else { draw(sample(0)); select(motion.stepAt(0)); play(true); }
  controls.hidden = false;
  const dispose = () => {
    events.abort();
    observer?.disconnect();
    cancelAnimationFrame(raf);
    inView = false;
    controls.hidden = true;
  };
  // Article actions run through the relevant action, then hold for inspection.
  dispose.advance = index => {
    if (reduced.matches || !motion.manual[index]) return go(index);
    tween = null;
    [time,end] = motion.manual[index];
    draw(sample(time));
    select(motion.stepAt(time));
    play(true);
  };
  return dispose;
}
