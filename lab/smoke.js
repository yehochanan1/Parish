import {start} from './engine.js'
import assert from 'node:assert/strict'
import {parseEther as eth} from 'ethers'
const h=await start()
await h.propose()
await h.accept()
await h.deposit(eth('1'))
await h.request(eth('0.3'))
await assert.rejects(h.confirm(true),{message:'self approval'})
await h.confirm()
await h.request(eth('0.1'))
await h.cancel()
assert.deepEqual(await h.balances(),[eth('0.7'),eth('0.001'),eth('0.3')])
console.log('PASS marriage, fee, deposit, self-confirmation rejection, payment, cancellation')
