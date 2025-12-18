import * as DOM from './dom.js'
import { state } from './state.js'
import { connectSocket } from './socketClient.js'
import { resize } from './resize.js'
import * as Drawing from './drawing.js'
import * as Input from './inputHandlers.js'
import * as Stages from './stages.js'
import * as Gallery from './gallery.js'

const ioGlobal = window.io

state.totalStages = state.totalStagesByProject[DOM.projectId] || 1
if (DOM.projectId === 'new' && (DOM.mode === 'solo' || DOM.mode === 'host' || DOM.mode === 'join')) {
  state.totalStages = 0
}

resize()
window.addEventListener('resize', resize)

DOM.eraserCursor.style.width = DOM.sizeInput.value + 'px'
DOM.eraserCursor.style.height = DOM.sizeInput.value + 'px'
DOM.sizeInput.addEventListener('input', ()=> {
  DOM.eraserCursor.style.width = DOM.sizeInput.value + 'px'
  DOM.eraserCursor.style.height = DOM.sizeInput.value + 'px'
})

if (DOM.mode === 'host' || DOM.mode === 'join') {
  connectSocket(ioGlobal)
  DOM.roomCodeEl.textContent = DOM.room || DOM.projectId || '—'
  DOM.statusPanel.textContent = 'status: connecting...'
  DOM.copyRoomBtn.style.display = ''
  DOM.leaveRoomBtn.style.display = ''
} else {
  DOM.roomCodeEl.textContent = 'solo round'
  DOM.statusPanel.textContent = 'status: solo'
  DOM.copyRoomBtn.style.display = 'none'
  DOM.leaveRoomBtn.style.display = 'none'
}

DOM.copyRoomBtn.addEventListener('click', ()=> {
  const code = DOM.room || DOM.projectId || ''
  if (!code) return
  navigator.clipboard?.writeText(code)
})

DOM.leaveRoomBtn.addEventListener('click', ()=> {
  if (state.socket) state.socket.disconnect()
  state.socket = null
  state.connected = false
  state.partnerConnected = false
  location.href = 'index.html'
})

function setActiveTool(t){
  state.tool = t
  DOM.toolBrushBtn.classList.toggle('active', t === 'brush')
  DOM.toolEraserBtn.classList.toggle('active', t === 'eraser')
  DOM.eraserCursor.style.display = (t === 'eraser') ? 'block' : 'none'
}
DOM.toolBrushBtn.addEventListener('click', ()=> setActiveTool('brush'))
DOM.toolEraserBtn.addEventListener('click', ()=> setActiveTool('eraser'))

DOM.canvasMe.addEventListener('mousedown', Input.start)
window.addEventListener('mousemove', Input.move)
window.addEventListener('mouseup', Input.end)
DOM.canvasMe.addEventListener('touchstart', Input.start, {passive:false})
DOM.canvasMe.addEventListener('touchmove', Input.move, {passive:false})
DOM.canvasMe.addEventListener('touchend', Input.end)
DOM.canvasMe.addEventListener('touchcancel', Input.end)

DOM.clearBtn.addEventListener('click', ()=> {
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
  if (state.socket && state.connected && DOM.mode !== 'solo') state.socket.emit('clear-canvas')
})

DOM.back.addEventListener('click', ()=> {
  if (state.socket) state.socket.disconnect()
  location.href = 'index.html'
})

if (DOM.saveBtn) {
  DOM.saveBtn.addEventListener('click', () => {
    DOM.saveModal.style.display = 'flex'
  })
}

Gallery.attachSaveHandlers()

if (DOM.loadId){
  const item = Gallery.loadSaved(DOM.loadId)
  if (item){
    state.currentItem = item
    const img = new Image()
    img.onload = ()=> {
      Drawing.drawImageToCanvas(img, state.ctxBase, DOM.canvasBase)
      state.ctxMe.setTransform(1,0,0,1,0,0)
      state.ctxMe.clearRect(0,0,DOM.canvasMe.width,DOM.canvasMe.height)
      state.ctxMe.setTransform(state.dpr,0,0,state.dpr,0,0)
    }
    img.src = item.image
    DOM.canvasTitle.textContent = item.title || 'saved'
    if (DOM.projectId === 'new' && DOM.loadId){
      DOM.saveControls.style.display = ''
      DOM.deleteBtn.classList.remove('hidden')
    }
  }
}

if (DOM.projectId === 'new' && !DOM.loadId) DOM.saveControls.style.display = ''
else if (DOM.projectId !== 'new') DOM.saveControls.style.display = 'none'

if (DOM.deleteBtn) {
  DOM.deleteBtn.addEventListener('click', () => {
    DOM.confirmModal.style.display = 'flex'
  })
}

if (DOM.confirmNo) {
  DOM.confirmNo.addEventListener('click', () => {
    DOM.confirmModal.style.display = 'none'
  })
}

if (DOM.confirmYes) {
  DOM.confirmYes.addEventListener('click', () => {
    const key = 'feralink_gallery'
    const gallery = JSON.parse(localStorage.getItem(key) || '[]')
    const newGallery = gallery.filter(i => i.id !== DOM.loadId)

    localStorage.setItem(key, JSON.stringify(newGallery))
    DOM.confirmModal.style.display = 'none'
    location.href = 'index.html'
  })
}
state.totalStages = state.totalStagesByProject[DOM.projectId] || state.totalStages
Stages.initStages(DOM.projectId)
Stages.attachStageControls(DOM.mode, state.socket)

if (state.socket){
  state.socket.on('connect', ()=> {
    Stages.initStages(DOM.projectId)
  })
}

window.addEventListener('beforeunload', ()=> {
  if (state.socket) state.socket.disconnect()
})