export const board = document.getElementById('board')
export const canvasBase = document.getElementById('base')
export const canvasMe = document.getElementById('me')
export const canvasStencil = document.getElementById('stencil')
export const eraserCursor = document.getElementById('eraserCursor')

export const sizeInput = document.getElementById('size')
export const colorInput = document.getElementById('color')
export const clearBtn = document.getElementById('clear')
export const toolBrushBtn = document.getElementById('toolBrush')
export const toolEraserBtn = document.getElementById('toolEraser')
export const back = document.getElementById('back')
export const canvasTitle = document.getElementById('canvasTitle')
export const saveBtn = document.getElementById('save')
export const saveControls = document.getElementById('saveControls')
export const deleteBtn = document.getElementById('delete')
export const confirmModal = document.getElementById('confirmModal')
export const confirmYes = document.getElementById('confirmYes')
export const confirmNo = document.getElementById('confirmNo')

export const roomCodeEl = document.getElementById('roomCode')
export const statusPanel = document.getElementById('statusPanel')
export const copyRoomBtn = document.getElementById('copyRoom')
export const leaveRoomBtn = document.getElementById('leaveRoom')

export const nextStageBtn = document.getElementById('nextStage')
export const prevStageBtn = document.getElementById('prevStage')
export const stageInfo = document.getElementById('stageInfo')
export const saveModal = document.getElementById('saveModal')
export const saveTitleInput = document.getElementById('saveTitleInput')
export const saveTitleBtn = document.getElementById('saveTitleBtn')

export function q(name){return new URLSearchParams(location.search).get(name)}
export const projectId = q('id') || 'untitled'
export const mode = q('mode') || 'solo'
export const room = q('room') || null
export const loadId = q('load') || null