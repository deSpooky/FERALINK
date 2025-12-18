import { canvasMe, sizeInput, colorInput, eraserCursor } from './dom.js'
import { state } from './state.js'
import { prepare } from './drawing.js'

export function pos(e, canvas){
  const r = canvas.getBoundingClientRect()
  if (e.touches && e.touches[0]) { return {x: e.touches[0].clientX - r.left, y: e.touches[0].clientY - r.top} }
  return {x: e.clientX - r.left, y: e.clientY - r.top}
}

export function updateEraser(x,y){
  if (state.tool !== 'eraser') return
  eraserCursor.style.left = x + 'px'
  eraserCursor.style.top = y + 'px'
}

export function emitDraw(payload){
  if (!state.socket) return
  state.socket.emit('draw', payload)
}

export function start(e){
  e.preventDefault()
  state.drawing = true
  state.last = pos(e, canvasMe)
  prepare(state.ctxMe, state.tool, parseFloat(sizeInput.value), colorInput.value)
  state.ctxMe.beginPath()
  state.ctxMe.moveTo(state.last.x, state.last.y)
  updateEraser(state.last.x, state.last.y)
  if (window.location.search.indexOf('mode=solo') === -1 && state.socket && state.connected){
    emitDraw({tool:state.tool, size: parseFloat(sizeInput.value), color: colorInput.value, from: state.last, to: state.last})
  }
}

export function move(e){
  const p = pos(e, canvasMe)
  updateEraser(p.x, p.y)
  if (!state.drawing) return
  e.preventDefault()
  state.ctxMe.lineTo(p.x, p.y)
  state.ctxMe.stroke()
  if (window.location.search.indexOf('mode=solo') === -1 && state.socket && state.connected){
    emitDraw({tool:state.tool, size: parseFloat(sizeInput.value), color: colorInput.value, from: state.last, to: p})
  }
  state.last = p
}

export function end(){
  if (!state.drawing) return
  state.drawing = false
  state.ctxMe.closePath()
  if (window.location.search.indexOf('mode=solo') === -1 && state.socket && state.connected){
    const tmp = document.createElement('canvas')
    tmp.width = document.getElementById('base').width
    tmp.height = document.getElementById('base').height
    const tctx = tmp.getContext('2d')
    tctx.setTransform(1,0,0,1,0,0)
    tctx.drawImage(document.getElementById('base'),0,0,tmp.width,tmp.height)
    tctx.drawImage(document.getElementById('me'),0,0,tmp.width,tmp.height)
    state.socket.emit('save-canvas', tmp.toDataURL('image/png'))
  }
}