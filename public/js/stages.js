import { state } from './state.js'
import { drawSavedOntoStencil, mergeMeToBase } from './drawing.js'
import { nextStageBtn, prevStageBtn, stageInfo } from './dom.js'

export function saveStageSnapshot(stage){
  try {
    state.stageSnapshots[stage] =
      document.getElementById('base').toDataURL('image/png')
  } catch {}
}

function stencilPath(projectId, stage){
  if (projectId === 'kitty-cat') {
    return `./kitty-cat_solo/kitty_cat_${stage}.png`
  }
  return `./star-friends_solo/star_friends_${stage}.png`
}

export function loadStencil(stage, cb){
  state.ctxStencil.setTransform(1,0,0,1,0,0)
  state.ctxStencil.clearRect(
    0,0,
    document.getElementById('stencil').width,
    document.getElementById('stencil').height
  )

  if (!state.totalStages || state.totalStages === 1){
    state.ctxStencil.setTransform(state.dpr,0,0,state.dpr,0,0)
    if (typeof cb === 'function') cb()
    return
  }

  const path = stencilPath(state.projectId, stage)
  const img = new Image()

  img.onload = () => {
    const canvas = document.getElementById('stencil')
    state.ctxStencil.setTransform(1,0,0,1,0,0)
    state.ctxStencil.drawImage(img,0,0,canvas.width,canvas.height)
    state.ctxStencil.setTransform(state.dpr,0,0,state.dpr,0,0)
    if (typeof cb === 'function') cb()
  }

  img.onerror = () => {
    state.ctxStencil.setTransform(state.dpr,0,0,state.dpr,0,0)
    state.ctxStencil.clearRect(
      0,0,
      document.getElementById('stencil').width,
      document.getElementById('stencil').height
    )
    if (typeof cb === 'function') cb()
  }

  img.src = path
}

export function updateStageInfo(){
  if (state.totalStages === 0){
    stageInfo.textContent = '\u2665'
    return
  }
  if (state.finished){
    stageInfo.textContent = 'FINAL'
  } else {
    stageInfo.textContent = `STAGE ${state.currentStage}/${state.totalStages}`
  }
}

export function initStages(projectId){
  state.projectId = projectId

  if (state.totalStages === 0){
    state.currentStage = 0
    state.finished = false
    updateStageInfo()
    state.ctxStencil.setTransform(1,0,0,1,0,0)
    state.ctxStencil.clearRect(
      0,0,
      document.getElementById('stencil').width,
      document.getElementById('stencil').height
    )
    state.ctxStencil.setTransform(state.dpr,0,0,state.dpr,0,0)
    if (prevStageBtn) prevStageBtn.style.display = 'none'
    if (nextStageBtn) nextStageBtn.style.display = 'none'
    if (nextStageBtn) nextStageBtn.disabled = true
    if (prevStageBtn) prevStageBtn.disabled = true
    return
  }

  state.currentStage = 1
  state.finished = false
  updateStageInfo()
  if (state.totalStages > 1){
    loadStencil(state.currentStage)
  }

  if (prevStageBtn) prevStageBtn.style.display = ''
  if (nextStageBtn) nextStageBtn.style.display = ''
  if (nextStageBtn) nextStageBtn.disabled = false
  if (prevStageBtn) prevStageBtn.disabled = true
}

export function attachStageControls(mode, socket){
  if (nextStageBtn){
    nextStageBtn.addEventListener('click', ()=>{
      if (state.finished) return
      if (state.totalStages <= 0) return

      mergeMeToBase()
      saveStageSnapshot(state.currentStage)

      if (mode !== 'solo' && socket && state.connected){
        const tmp = document.createElement('canvas')
        tmp.width = document.getElementById('base').width
        tmp.height = document.getElementById('base').height
        const tctx = tmp.getContext('2d')
        tctx.setTransform(1,0,0,1,0,0)
        tctx.drawImage(document.getElementById('base'),0,0,tmp.width,tmp.height)
        socket.emit('save-canvas', tmp.toDataURL('image/png'))
      }

      state.currentStage++

      if (state.currentStage > state.totalStages){
        state.finished = true
        state.currentStage = state.totalStages
        state.ctxStencil.setTransform(1,0,0,1,0,0)
        state.ctxStencil.clearRect(
          0,0,
          document.getElementById('stencil').width,
          document.getElementById('stencil').height
        )
        state.ctxStencil.setTransform(state.dpr,0,0,state.dpr,0,0)
        updateStageInfo()

        if (prevStageBtn) prevStageBtn.style.display = ''
        if (nextStageBtn) nextStageBtn.style.display = ''
        if (nextStageBtn) nextStageBtn.disabled = true

        const saveControls = document.getElementById('saveControls')
        if (saveControls) saveControls.style.display = ''

        if (mode !== 'solo' && socket && state.connected){
          socket.emit('stage-update', {stage: state.currentStage, finished: true})
        }
        return
      }

      loadStencil(state.currentStage)
      updateStageInfo()
      if (prevStageBtn) prevStageBtn.disabled = state.currentStage <= 1
      if (mode !== 'solo' && socket && state.connected){
        socket.emit('stage-update', {stage: state.currentStage, finished: false})
      }
    })
  }

  if (prevStageBtn){
    prevStageBtn.addEventListener('click', ()=>{
      if (state.totalStages <= 0) return
      if (state.currentStage <= 1 && !state.finished) return

      if (state.finished){
        state.currentStage = state.totalStages
      } else {
        state.currentStage--
      }

      state.finished = false

      state.ctxBase.setTransform(1,0,0,1,0,0)
      state.ctxMe.setTransform(1,0,0,1,0,0)
      state.ctxBase.clearRect(
        0,0,
        document.getElementById('base').width,
        document.getElementById('base').height
      )
      state.ctxMe.clearRect(
        0,0,
        document.getElementById('me').width,
        document.getElementById('me').height
      )
      state.ctxBase.setTransform(state.dpr,0,0,state.dpr,0,0)
      state.ctxMe.setTransform(state.dpr,0,0,state.dpr,0,0)

      loadStencil(state.currentStage, ()=>{
        const snap = state.stageSnapshots[state.currentStage]
        if (snap) drawSavedOntoStencil(snap)
      })

      updateStageInfo()
      if (nextStageBtn) nextStageBtn.disabled = false
      if (prevStageBtn) prevStageBtn.disabled = state.currentStage <= 1

      if (mode !== 'solo' && socket && state.connected){
        socket.emit('stage-update', {stage: state.currentStage, finished: false})
      }
    })
  }
}