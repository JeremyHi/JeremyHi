// Original project links and wallet addresses work without JavaScript.
export function initCopy() {
  for (const control of document.querySelectorAll<HTMLElement>('[data-copy-link], [data-copy-address]')) {
    const link = control instanceof HTMLAnchorElement
    const label = link ? 'copy link' : 'copy'
    const value = link ? control.href : control.dataset.copyAddress!
    const name = control.closest('article, section')?.querySelector('h2,h3')?.textContent.trim() || ''
    control.hidden = false
    control.textContent = label
    control.setAttribute('aria-label', label + ' for ' + name)
    const status = document.createElement('span')
    status.className = 'visually-hidden'
    status.setAttribute('role', 'status')
    control.after(status)
    let timer: number | undefined
    let fallback: HTMLInputElement | undefined
    control.addEventListener('click', async event => {
      if (link && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return
      event.preventDefault()
      if (control.hasAttribute('aria-busy')) return
      control.setAttribute('aria-busy', 'true')
      clearTimeout(timer)
      fallback?.remove()
      status.textContent = ''
      try {
        await navigator.clipboard.writeText(value)
        control.textContent = 'copied ✓'
        status.textContent = name + (link ? ' link copied' : ' address copied')
        timer = window.setTimeout(() => { control.textContent = label }, 2200)
      } catch {
        control.textContent = label
        const field = document.createElement('input')
        fallback = field
        field.className = 'manual-copy'
        field.readOnly = true
        field.value = value
        field.setAttribute('aria-label', 'Copy manually')
        control.parentElement!.after(field)
        status.textContent = 'Automatic copy unavailable. Copy the selected text manually.'
        field.focus()
        field.select()
        field.addEventListener('keydown', e => {
          if (e.key === 'Escape') { field.remove(); control.focus() }
        })
      } finally {
        control.removeAttribute('aria-busy')
      }
    })
  }
}
