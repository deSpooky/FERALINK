(function(){
  function generateCode(){
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
    let s = ''
    for (let i = 0; i < 6; i++) {
      s += chars[Math.floor(Math.random() * chars.length)]
    }
    return s
  }

  function makeMenu(card, projectId){
    if (card.querySelector('.project-menu')) return

    const img = card.querySelector('img')
    if (img) img.style.display = 'none'

    const menu = document.createElement('div')
    menu.className = 'project-menu'
    menu.innerHTML = `
      <button class="pm-btn" data-action="solo">solo round</button>
      <button class="pm-btn" data-action="create">create room</button>
      <button class="pm-btn" data-action="join">join with code</button>
      <div class="pm-join hidden">
        <input class="pm-code" placeholder="your code" maxlength="6">
      </div>
    `
    card.appendChild(menu)

    menu.addEventListener('click', e=> {
      const action = e.target.dataset.action
      if (!action) return

      menu.querySelectorAll('.pm-btn').forEach(b=>b.classList.remove('active'))
      e.target.classList.add('active')

      if (action === 'solo'){
        location.href = `canvas.html?id=${encodeURIComponent(projectId)}&mode=solo`
      }

      if (action === 'create'){
        const code = generateCode()
        location.href = `canvas.html?id=${encodeURIComponent(projectId)}&mode=host&room=${code}`
      }

      if (action === 'join'){
        const join = menu.querySelector('.pm-join')
        join.classList.remove('hidden')
        const input = join.querySelector('.pm-code')
        input.value = ''
        input.focus()
      }
    })

    const input = menu.querySelector('.pm-code')
    input.addEventListener('keydown', e=> {
      if (e.key === 'Enter'){
        const code = input.value.trim()
        if (code.length < 6) return
        location.href = `canvas.html?id=${encodeURIComponent(projectId)}&mode=join&room=${encodeURIComponent(code)}`
      }
    })
  }

  document.querySelectorAll('.card-project').forEach(card=> {
    card.addEventListener('click', e=> {
      e.preventDefault()
      const projectId = card.dataset.project || 'untitled'
      makeMenu(card, projectId)
    })
  })

  const tabs = document.querySelectorAll('.tabs .tab')
  tabs.forEach(tab=> {
    tab.addEventListener('click', ()=> {
      tabs.forEach(t=>t.classList.remove('active'))
      tab.classList.add('active')
      const target = tab.dataset.tab
      document.querySelectorAll('.card-wrapper').forEach(c=> {
        c.style.display = c.dataset.tab === target ? '' : 'none'
      })
    })
  })

  document.querySelectorAll('.card-wrapper').forEach(c=> {
    c.style.display = c.dataset.tab === 'gallery' ? '' : 'none'
  })

  const key = 'feralink_gallery'
  const saved = JSON.parse(localStorage.getItem(key) || '[]')
  const grid = document.getElementById('grid')
  const newCard = grid.querySelector('[data-project="new"]')

  saved.slice().reverse().forEach(item=> {
    const wrap = document.createElement('div')
    wrap.className = 'card-wrapper'
    wrap.dataset.tab = 'gallery'
    const title = item.title && item.title.trim() ? item.title : 'saved'
    wrap.innerHTML = `
      <a class="card card-project" href="canvas.html?id=new&load=${item.id}" data-project="new">
        <img src="${item.image}">
      </a>
      <div class="meta">${title}</div>
    `
    grid.insertBefore(wrap, newCard.nextSibling)
  })
})()