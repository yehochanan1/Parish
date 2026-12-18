// Minimal DOM fixture exercises the published bundle without connecting a wallet.
import assert from 'node:assert/strict'
const ids={}
class Element {
 children=[]
 set id(name){ids[name]=this}
 append(...els){this.children.push(...els)}
 prepend(el){this.children.unshift(el)}
 replaceChildren(){this.children=[]}
}
globalThis.document={createElement:()=>new Element(),getElementById:id=>ids[id]??=new Element(),querySelectorAll:()=>[]}
await import('../site/house.js')
for(let i=0;i<150 && !ids.controls;i++)await new Promise(resolve=>setTimeout(resolve,20))
async function click(label){
 const b=ids.controls.children.at(-1).children.find(el=>el.textContent===label)
 assert(b,label)
 await b.onclick()
}
await click('Propose as Eli')
await click('Accept as Ruth')
assert.equal(ids.fees.textContent,'0.001')
await click('Deposit test ETH')
assert.equal(ids.house.textContent,'1')
ids.amount.value='2'
await click('Request as Eli')
assert.match(ids.status.textContent,/exceeds/)
ids.amount.value='0.2'
await click('Request as Eli')
await click('Cancel gift')
assert.equal(ids.house.textContent,'1')
await click('Make a gift')
await click('Request as Eli')
await click('Approve as Ruth')
assert.equal(ids.house.textContent,'0.75')
assert.equal(ids.given.textContent,'0.25')
console.log('PASS page bundle and ledger')
