import { spawn } from 'node:child_process'

const suites = [
  ['pages', 'scripts/test-site.mjs'],
  ['motion', 'scripts/test-motion.mjs'],
  ['work-motion', 'scripts/test-work-motion.mjs'],
  ['mobile', 'scripts/test-mobile-scroll.mjs'],
  ['touch', 'scripts/test-touch.mjs']
]

const started = Date.now()

function runSuite([name, script]) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [script], { stdio: 'inherit', env: process.env })
    child.on('error', reject)
    child.on('exit', code => {
      if (code === 0) resolve(name)
      else reject(new Error(`${name} failed with exit ${code}`))
    })
  })
}

if (process.env.TEST_PARALLEL === '1') {
  const results = await Promise.allSettled(suites.map(runSuite))
  const failures = results.filter(result => result.status === 'rejected')
  if (failures.length) {
    for (const failure of failures) console.error(failure.reason?.message || failure.reason)
    process.exit(1)
  }
} else {
  for (const suite of suites) await runSuite(suite)
}

console.log('PASS: page, motion, work-motion, mobile and touch suites')
console.error('TIME all-suites', ((Date.now()-started)/1000).toFixed(2)+'s')
