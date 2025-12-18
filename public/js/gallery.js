import { exportCanvas } from './drawing.js'
import { projectId, loadId} from './dom.js'
import { saveBtn, saveModal, saveTitleInput, saveTitleBtn, deleteBtn, confirmModal, confirmYes, confirmNo } from './dom.js'

function newid(){
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID()
  return Date.now().toString(36) + Math.random().toString(36).slice(2,9)
}

export function saveToGallery(){
  const img = exportCanvas()
  const key = 'feralink_gallery'
  const gallery = JSON.parse(localStorage.getItem(key) || '[]')
  if (loadId){
    const idx = gallery.findIndex(i => i.id === loadId)
    if (idx > -1){
      gallery[idx].image = img
      gallery[idx].updatedAt = Date.now()
      if (currentItem && currentItem.title) gallery[idx].title = currentItem.title
    } else {
      gallery.push({id:newid(), project:projectId, image:img, createdAt:Date.now(), title:currentItem?.title||''})
    }
  } else {
    gallery.push({id:newid(), project:projectId, image:img, createdAt:Date.now(), title:currentItem?.title||''})
  }
  localStorage.setItem(key, JSON.stringify(gallery))
  if (saveBtn){
    const old = saveBtn.textContent
    saveBtn.textContent = 'Saved!'
    setTimeout(()=> saveBtn.textContent = old || 'save', 1600)
  }
}

export function attachSaveHandlers(){
  if (saveBtn) {
    saveBtn.addEventListener('click', ()=> {
      saveModal.style.display = 'flex'
    })
  }
  if (saveTitleBtn) {
    saveTitleBtn.addEventListener('click', ()=> {
      const val = (saveTitleInput.value || '').trim()
      const key = 'feralink_gallery'
      const gallery = JSON.parse(localStorage.getItem(key) || '[]')
      const id = newid()
      gallery.push({id, project:projectId, image:exportCanvas(), createdAt:Date.now(), title:val})
      localStorage.setItem(key, JSON.stringify(gallery))
      saveModal.style.display = 'none'
      saveTitleInput.value = ''
      location.href = 'index.html'
    })
  }
  if (deleteBtn) {
    deleteBtn.addEventListener('click', ()=> { confirmModal.style.display = 'flex' })
  }
  if (confirmNo) {
    confirmNo.addEventListener('click', ()=> { confirmModal.style.display = 'none' })
  }
  if (confirmYes) {
    confirmYes.addEventListener('click', ()=> {
      const key = 'feralink_gallery'
      const gallery = JSON.parse(localStorage.getItem(key) || '[]')
      const newGallery = gallery.filter(i => i.id !== loadId)
      localStorage.setItem(key, JSON.stringify(newGallery))
      confirmModal.style.display = 'none'
      location.href = 'index.html'
    })
  }
}

export function loadSaved(id){
  const key = 'feralink_gallery'
  const gallery = JSON.parse(localStorage.getItem(key) || '[]')
  const item = gallery.find(i => i.id === id)
  if (!item) return null
  return item
}