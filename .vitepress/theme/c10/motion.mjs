// All times are in ms. No file or Git operations take place in this demo.
export const motion = {
  duration: 9500, stops:[900,4030,8200], rest:2,
  manual:[null,[1440,2850],[4690,7580]],
  jump:320, wheelRest:180, controls:'155ms ease-out',
  cursorIn:[150,430], approach:[320,1450], press:[1420,1550], release:[1550,1750],
  cursorOut:[1730,2010], detect:[1960,2300], connect:[2300,2690],
  report:[2350,2700], retract:[4690,4930], fix:[4930,5300],
  lift:[5350,5650], move:[5750,6570], drop:[6570,6840],
  reveal:[6690,7090], verify:[7110,7440], loop:[8880,9500],
  ease:x => x*x*(3-2*x),
  stepAt(t) { return t >= this.loop[0] || t < this.detect[0] ? 0 : t < this.fix[0] ? 1 : 2 }
}

export function sample(t) {
  const p = key => {
    const [a,b] = motion[key]
    return motion.ease(Math.max(0,Math.min(1,(t-a)/(b-a))))
  }
  const loop = p('loop')
  return [
    1-p('report')+loop, p('report')-p('fix'), p('fix')-p('verify'), p('verify')-loop,
    p('cursorIn')-p('cursorOut'), p('approach')-loop, p('press')-p('release'),
    p('detect')-p('reveal'), p('connect')-p('retract'), p('lift')-p('drop'),
    p('move')-loop, p('reveal')-loop
  ]
}

export function mountGuard(root, createPlayer) {
  const el = s => root.querySelector(s)
  const all = s => [...root.querySelectorAll(s)]
  const story = el('.c10-story'), figure = el('.c10-figure')
  const empty = el('.c10-empty'), artwork = el('.c10-loop'), alert = el('.c10-alert-frame')
  const pointer = el('.c10-pointer'), file = el('.c10-file'), line = el('.c10-leader')
  const submit = el('.c10-submit'), fileSource = el('.c10-file-source')
  const path = el('.c10-path'), entries = all('.c10-entry'), steps = all('[data-step]')
  let layout, current
  const opacity = (n,v) => { n.style.opacity = v }
  const move = (n,x,y,scale=1) => { n.style.transform = 'translate3d('+x+'px,'+y+'px,0) scale('+scale+')' }

  function measure() {
    const box = story.getBoundingClientRect()
    function local(n) {
      const r = n.getBoundingClientRect()
      return {x:r.left-box.left+r.width/2, y:r.top-box.top+r.height/2, w:r.width, h:r.height}
    }
    const img = local(figure), btn = local(submit), src = local(fileSource), msg = local(path)
    const narrow = local(el('.c10-margin')).x < img.x + img.w/2
    layout = {img,btn,src,narrow,fw:file.offsetWidth,fh:file.offsetHeight}
    const anchor = narrow ? el('.c10-paper').getBoundingClientRect().bottom-box.top : img.x + img.w/2
    const end = narrow ? local(el('.c10-margin')).y - el('.c10-margin').offsetHeight/2 : msg.x - msg.w/2
    Object.assign(line.style,{
      left:(narrow ? img.x : anchor)+'px', top:(narrow ? anchor : msg.y)+'px',
      height:narrow ? Math.max(0,end-anchor-5)+'px' : '1px',
      width:narrow ? '1px' : Math.max(0,end-anchor-8)+'px'
    })
    if (current) paint(current)
  }
  function paint(frame) {
    current = frame
    const [,,,,mouse,approach,press,notice,leader,drag,travel,done] = frame
    const {img,btn,src,narrow,fw,fh} = layout
    entries.forEach((e,i) => {
      const v = frame[i]
      // Let the outgoing text clear before the next line comes into view.
      opacity(e, Math.max(0,2*v-1))
      const inactive = v <= .5
      if (e.inert !== inactive || e.getAttribute('aria-hidden') !== String(inactive)) {
        e.inert = inactive
        e.setAttribute('aria-hidden',String(inactive))
      }
    })
    submit.style.transform = 'scale('+(1-.055*press)+')'
    opacity(alert, notice)
    line.style.transform = (narrow ? 'scaleY(' : 'scaleX(')+leader+')'
    opacity(line, Math.min(1,leader*5))
    opacity(empty,1-done)
    opacity(artwork,done)
    artwork.style.transform = 'translateY('+((1-done)*6)+'px)'
    const x = src.x + (img.x-src.x)*travel
    const y = src.y + (img.y-src.y)*travel + (narrow ? 0 : 12)*Math.sin(travel*Math.PI)
    const lift = 1 - .12*Math.sin(travel*Math.PI)
    move(file,x-fw/2,y-fh/2,lift)
    opacity(file,drag)
    const sx = btn.x+btn.w*.22+(narrow ? 52 : 76)*(1-approach)
    const sy = btn.y+7+(narrow ? -45 : 25)*(1-approach)
    const mix = drag/(mouse+drag || 1)
    move(pointer,sx+(x+fw*.27-sx)*mix,sy+(y+6-sy)*mix,1-.12*press)
    opacity(pointer,Math.max(drag,mouse))
  }
  const events = new AbortController()
  measure()
  const stop = createPlayer(root,motion,sample,paint)
  for (const action of all('[data-forward]')) {
    action.addEventListener('click', () => {
      const target = steps[Number(action.dataset.forward)]
      if (action.matches(':focus-visible')) target.focus({preventScroll:true})
      stop.advance?.(Number(action.dataset.forward))
    },{signal:events.signal})
  }
  const resize = new ResizeObserver(measure)
  resize.observe(story)
  resize.observe(root)
  return () => { stop(); events.abort(); resize.disconnect() }
}
