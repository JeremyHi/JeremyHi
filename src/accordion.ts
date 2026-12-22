// Native details/summary supplies the disclosure interaction without JS.
// This module only enhances deep links and share actions.
function targetFromHash(): HTMLElement | null {
  if (!window.location.hash) return null
  let id: string
  try { id = decodeURIComponent(window.location.hash.slice(1)) } catch { return null }
  const target = document.getElementById(id)
  return target?.classList.contains('project') ? target : null
}

function revealTarget(): void {
  const target = targetFromHash()
  if (!target) return
  const disclosure = target.querySelector<HTMLDetailsElement>('details[data-project-details]')
  if (disclosure) disclosure.open = true
  requestAnimationFrame(() => target.scrollIntoView({block: 'start', behavior: 'auto'}))
}

function init(): void {
  revealTarget()
  window.addEventListener('hashchange', revealTarget)
  document.querySelectorAll<HTMLAnchorElement>('[data-copy-link]').forEach(link => {
    link.addEventListener('click', async (event: MouseEvent) => {
      // Modifier clicks keep standard link navigation. No clipboard means
      // fall back to ordinary navigation to the shareable redirect page.
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !navigator.clipboard) return
      event.preventDefault()
      const status = document.querySelector<HTMLElement>('.copy-status')
      try {
        await navigator.clipboard.writeText(link.href)
        link.classList.add('copied')
        if (status) status.textContent = 'project link copied.'
        setTimeout(() => link.classList.remove('copied'), 1500)
      } catch {
        window.location.assign(link.href)
      }
    })
  })
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true})
else init()
