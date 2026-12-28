// Compare the HTTP responses a link reader sees with the tested build.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {cards,links,url} from './share-cards.cjs'

const base = process.env.PREVIEW_URL || url
async function check(path, userAgent, type, localPath) {
  const response = await fetch(new URL(path,base), {
    redirect:'manual', signal:AbortSignal.timeout(15000), headers:{'User-Agent':userAgent}
  })
  assert.equal(response.status,200,path)
  assert.equal(response.headers.get('content-type')?.split(';')[0],type,path)
  const data = Buffer.from(await response.arrayBuffer())
  assert.ok(data.equals(await readFile('_site'+localPath)), 'Different response at '+path)
}

await Promise.all(cards.map(async card => {
  const {image,share} = links(card)
  const html = card.url+'index.html'
  await Promise.all([
    check(card.url,'Twitterbot/1.0','text/html',html),
    check(share,'Slackbot-LinkExpanding 1.0','text/html',html),
    check(image,'Twitterbot/1.0','image/jpeg',image),
    check('/assets/og/'+card.id+'.jpg','Slack-ImgProxy 0.19','image/jpeg',image)
  ])
  console.log('PASS',share,image)
}))
