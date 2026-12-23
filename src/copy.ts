export function initCopy() {
  // Original project links and wallet addresses work without JavaScript.
  for (const control of document.querySelectorAll<HTMLElement>('[data-copy-link], [data-copy-address]')) {
    const link = control instanceof HTMLAnchorElement
    const label = [...control.childNodes]
    const value = link ? control.href : control.dataset.copyAddress!
    const name = control.closest('article, section')?.querySelector('h2,.project-name')?.textContent.trim() || 'email'
    control.hidden = false
    control.setAttribute('aria-label', link ? 'Copy link for ' + name : 'Copy ' + name + ' address')
    function restore() {
      control.replaceChildren(...label)
      control.removeAttribute('data-copied')
    }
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
        control.dataset.copied = ''
        control.textContent = link || name === 'email' ? '✓' : 'Copied ✓'
        status.textContent = name + (link ? ' link copied' : ' address copied')
        timer = window.setTimeout(restore, 1800)
      } catch {
        restore()
        const field = document.createElement('input')
        fallback = field
        field.className = 'manual-copy'
        field.readOnly = true
        field.value = value
        field.setAttribute('aria-label', 'Copy manually')
        if (link) control.after(field)
        else control.parentElement!.after(field)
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
