export const state = {
  socket: null,
  connected: false,
  partnerConnected: false,
  currentItem: null,
  tool: 'brush',
  dpr: window.devicePixelRatio || 1,
  drawing: false,
  last: {x:0,y:0},
  totalStagesByProject: {'star-friends': 8, 'kitty-cat': 7},
  totalStages: 1,
  currentStage: 1,
  finished: false,
  stageSnapshots: {},
  ctxBase: null,
  ctxMe: null,
  ctxStencil: null
}