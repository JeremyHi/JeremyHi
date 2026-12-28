import assert from 'node:assert/strict'
import {phoneCityHold,touchPhone} from '../../src/phone.ts'

// Hardware phones keep native-size viewer targets through motion.
assert.equal(phoneCityHold(false),1)
// Software renderers reuse a cheaper stable target so CI does not shade
// a full-quality phone framebuffer.
assert.equal(phoneCityHold(true),.55)
assert.equal(typeof touchPhone,'function')
console.log('PASS phone viewer hold: hardware native, software budget floor')
