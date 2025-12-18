import { state } from './state.js'
import { room, projectId } from './dom.js'
import { statusPanel } from './dom.js'

export function connectSocket(ioGlobal){
  if (state.socket) return
  const socket = ioGlobal()
  state.socket = socket
  socket.on('connect', ()=> {
    state.connected = true
    statusPanel.textContent = 'status: connected'
    const joinId = room || projectId || 'default'
    socket.emit('join-project', joinId)
  })
  socket.on('waiting', ()=> {
    statusPanel.textContent = 'status: waiting for partner'
  })
  socket.on('start', ()=> {
    state.partnerConnected = true
    statusPanel.textContent = 'status: partner connected'
  })
  socket.on('partner-left', ()=> {
    state.partnerConnected = false
    statusPanel.textContent = 'status: partner left'
  })
  socket.on('canvas-data', dataUrl => {
    if (dataUrl === null) return
    const img = new Image()
    img.onload = ()=> {
      const ctx = state.ctxBase
      drawImageToCanvas(img, ctx, document.getElementById('base'))
    }
    img.src = dataUrl
  })
  socket.on('draw', payload => {
    if (!payload) return
    const ctx = state.ctxBase
    prepareAndDrawRemote(ctx, payload)
  })
  socket.on('clear-canvas', ()=> {
    const dpr = window.devicePixelRatio || 1
    state.ctxBase.setTransform(1,0,0,1,0,0)
    state.ctxMe.setTransform(1,0,0,1,0,0)
    state.ctxStencil.setTransform(1,0,0,1,0,0)
    state.ctxMe.clearRect(0,0,document.getElementById('me').width,document.getElementById('me').height)
    state.ctxBase.clearRect(0,0,document.getElementById('base').width,document.getElementById('base').height)
    state.ctxStencil.clearRect(0,0,document.getElementById('stencil').width,document.getElementById('stencil').height)
    state.ctxBase.setTransform(dpr,0,0,dpr,0,0)
    state.ctxMe.setTransform(dpr,0,0,dpr,0,0)
    state.ctxStencil.setTransform(dpr,0,0,dpr,0,0)
  })
  socket.on('partner-stage', payload => {
    if (!payload) return
    const otherStage = payload.stage || 0
    const otherFinished = !!payload.finished
    if (otherFinished) {
      statusPanel.textContent = 'status: partner finished'
    } else {
      if (state.totalStages > 0) {
        statusPanel.textContent = `status: partner at stage ${otherStage}/${state.totalStages}`
      } else {
        statusPanel.textContent = 'status: partner at new canvas'
      }
    }
  })
  socket.on('both-finished', ()=> {
    document.getElementById('saveControls').style.display = ''
  })
}

function drawImageToCanvas(img, ctx, canvas){
  const dpr = window.devicePixelRatio || 1
  ctx.setTransform(1,0,0,1,0,0)
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(img,0,0,canvas.width,canvas.height)
  ctx.setTransform(dpr,0,0,dpr,0,0)
}

function prepareAndDrawRemote(ctx, payload){
  if (!ctx) return
  if (payload.tool === 'brush'){
    ctx.globalCompositeOperation = 'source-over'
    ctx.strokeStyle = payload.color
    ctx.lineWidth = payload.size
  } else {
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineWidth = payload.size
    ctx.strokeStyle = 'rgba(0,0,0,1)'
  }
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(payload.from.x, payload.from.y)
  ctx.lineTo(payload.to.x, payload.to.y)
  ctx.stroke()
  ctx.closePath()
}