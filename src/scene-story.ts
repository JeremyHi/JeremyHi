// Keep one copy of the story and photography credits. The native disclosure
// remains usable when scripts are blocked or modal dialogs are unavailable.
export function sceneStory(onClose:()=>void){
  const fallback=document.querySelector<HTMLDetailsElement>('.scene-fallback')
  if(!fallback)return
  const dialog=document.createElement('dialog')
  if(typeof dialog.showModal!=='function'){
    fallback.addEventListener('toggle',()=>{
      if(fallback.open)fallback.scrollIntoView({block:'start'})
    })
    return
  }
  const trigger=document.createElement('button')
  trigger.type='button'
  trigger.id='scene-open'
  trigger.textContent=fallback.querySelector('summary')!.textContent
  trigger.setAttribute('aria-haspopup','dialog')
  dialog.id='scene-dialog'
  dialog.setAttribute('aria-labelledby','scene-title')
  const body=fallback.querySelector<HTMLElement>('.scene-body')!
  const credits=body.querySelector<HTMLDetailsElement>('.scene-credits')!
  dialog.append(fallback.querySelector('header')!,body)
  fallback.replaceWith(trigger,dialog)
  trigger.addEventListener('click',()=>{
    credits.open=false
    dialog.showModal()
    body.scrollTop=0
  })
  dialog.querySelector('#scene-close')!.addEventListener('click',()=>dialog.close())
  // Release outside only closes a press that began on the backdrop.
  let onBackdrop=false
  dialog.addEventListener('pointerdown',event=>{onBackdrop=event.target===dialog})
  dialog.addEventListener('click',event=>{
    if(onBackdrop&&event.target===dialog)dialog.close()
    onBackdrop=false
  })
  dialog.addEventListener('close',()=>{
    trigger.focus({preventScroll:true})
    onClose()
  })
  credits.addEventListener('toggle',()=>{
    if(credits.open)credits.scrollIntoView({block:'start'})
  })
  return dialog
}
