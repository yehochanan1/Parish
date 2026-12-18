import {start} from './engine.js'
import assert from 'node:assert/strict'
const s=await start(), run=s.run
for(let i=0;i<12;i++)await run({op:'create',text:'John'+String.fromCharCode(65+i),role:i%2+1})
for(const id of [1,3]){
 const ask={op:'propose',id,other:id+1,text:id===1?'Olive':'Oak'}
 await run(ask)
 await run({op:'decline',id:id+1})
 await run(ask)
 await run({op:'accept',id:id+1})
}
assert.equal(s.money(await s.balance(s.treasury)),'0.022')
await run({op:'deposit',id:1,value:'.5'})
const gift={op:'request',id:2,target:2,kind:'gift',value:'.1'}
await run(gift)
await assert.rejects(run({op:'approve',id:2}))
await assert.rejects(run({op:'approve',id:3}))
await run({op:'cancel',id:1})
assert.equal(s.house(2).balance,0n)
await run(gift)
await run({op:'approve',id:1})
assert.equal(s.money(s.house(2).balance),'0.1')
assert.equal(s.money(s.person(1).balance),'0.4989')
for(const kind of ['buy','sell','nft']){
 await run({op:'request',id:1,kind,value:'2'})
 await assert.rejects(run({op:'approve',id:1}))
 await run({op:'approve',id:2})
}
assert.equal(s.money(s.house(1).balance),'0.35')
assert.equal(s.house(1).tokens,0n)
assert.equal(s.house(1).art.length,1)
assert.equal(s.money(s.person(2).balance),'0.9937')
console.log('PASS')
