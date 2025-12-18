import { board, canvasBase, canvasMe, canvasStencil } from './dom.js'
import { state } from './state.js'

export function resize(){
  const rect = board.getBoundingClientRect()
  state.dpr = window.devicePixelRatio || 1
  ;[canvasBase, canvasMe, canvasStencil].forEach(c=> {
    c.width = Math.round(rect.width * state.dpr)
    c.height = Math.round(rect.height * state.dpr)
    c.style.width = rect.width + 'px'
    c.style.height = rect.height + 'px'
    const ctx = c.getContext('2d')
    ctx.setTransform(state.dpr,0,0,state.dpr,0,0)
  })
  state.ctxBase = canvasBase.getContext('2d')
  state.ctxMe = canvasMe.getContext('2d')
  state.ctxStencil = canvasStencil.getContext('2d')
  state.ctxMe.globalCompositeOperation = 'source-over'
}