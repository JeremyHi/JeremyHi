// Inject fixed instants in Puppeteer only. No override ships in the client.
export const instants={
  day:'2026-12-24T17:57:00Z',
  morning:'2026-09-21T13:00:00Z',
  afternoon:'2026-06-21T20:00:00Z',
  sunset:'2026-06-22T00:09:00Z',
  blue:'2026-06-22T00:55:00Z',
  night:'2026-06-22T03:35:00Z'
}
export async function setClock(page,phase){
  const {identifier}=await page.evaluateOnNewDocument(iso=>{
    const Original=Date
    window.instant=Date.parse(iso)
    window.Date=class extends Original{
      constructor(...args){super(...(args.length?args:[window.instant]))}
      static now(){return window.instant}
    }
  },instants[phase])
  return ()=>page.removeScriptToEvaluateOnNewDocument(identifier)
}
