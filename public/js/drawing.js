import { state } from './state.js'
import { canvasBase, canvasMe, canvasStencil } from './dom.js'

export function prepare(ctx, toolLocal, size, color){
  if (toolLocal === 'brush'){
    ctx.globalCompositeOperation = 'source-over'
    ctx.strokeStyle = color
    ctx.lineWidth = size
  } else {
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineWidth = size
    ctx.strokeStyle = 'rgba(0,0,0,1)'
  }
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
}

export function drawRemote(payload){
  const ctx = state.ctxBase
  prepare(ctx, payload.tool, payload.size, payload.color)
  ctx.beginPath()
  ctx.moveTo(payload.from.x, payload.from.y)
  ctx.lineTo(payload.to.x, payload.to.y)
  ctx.stroke()
  ctx.closePath()
}

export function mergeMeToBase(){
  const dprLocal = window.devicePixelRatio || 1
  state.ctxBase.setTransform(1,0,0,1,0,0)
  state.ctxMe.setTransform(1,0,0,1,0,0)
  state.ctxBase.drawImage(canvasMe,0,0,canvasBase.width,canvasBase.height)
  state.ctxMe.clearRect(0,0,canvasMe.width,canvasMe.height)
  state.ctxBase.setTransform(dprLocal,0,0,dprLocal,0,0)
  state.ctxMe.setTransform(dprLocal,0,0,dprLocal,0,0)
}

export function exportCanvas(){
  const tmp = document.createElement('canvas')
  tmp.width = canvasBase.width
  tmp.height = canvasBase.height
  const tctx = tmp.getContext('2d')
  tctx.setTransform(1,0,0,1,0,0)
  tctx.drawImage(canvasBase,0,0,tmp.width,tmp.height)
  tctx.drawImage(canvasMe,0,0,tmp.width,tmp.height)
  tctx.drawImage(canvasStencil,0,0,tmp.width,tmp.height)
  return tmp.toDataURL('image/png')
}

export function drawImageToCanvas(img, ctx, canvas){
  const dpr = window.devicePixelRatio || 1
  ctx.setTransform(1,0,0,1,0,0)
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(img,0,0,canvas.width,canvas.height)
  ctx.setTransform(dpr,0,0,dpr,0,0)
}

export function drawSavedOntoStencil(dataUrl){
  if (!dataUrl) return
  const img = new Image()
  img.onload = ()=> {
    state.ctxBase.setTransform(1,0,0,1,0,0)
    state.ctxBase.drawImage(img,0,0,document.getElementById('base').width,document.getElementById('base').height)
    state.ctxBase.setTransform(state.dpr,0,0,state.dpr,0,0)
  }
  img.src = dataUrl
}