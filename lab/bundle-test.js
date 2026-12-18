// Exercise the shipped browser bundle with a minimal DOM, no provider or keys.
import assert from 'node:assert/strict'
const handlers={}, elements={}
const el=id=>elements[id]??={id,value:'',innerHTML:'',textContent:'',className:'',
  scrollIntoView(){},scrollTo(){},contains(child){return child.parent===this},
  append(child){child.parent=this}}
globalThis.document={getElementById:el,addEventListener:(key,fn)=>handlers[key]=fn}
globalThis.sessionStorage={getItem:()=>null,setItem(){}}
await import('../site/house.js')
async function wait(check){
 for(let n=0;n<250;n++){
  if(check())return
  await new Promise(resolve=>setTimeout(resolve,20))
 }
 assert.fail('Missing expected state. '+el('notice').textContent)
}
await wait(()=>el('names').disabled===false)
const submit=(op,role,value)=>handlers.submit({preventDefault(){},target:{
 dataset:{op,role},querySelector:()=>({value}),reset(){}}})
const click=action=>handlers.click({target:{closest:()=>({dataset:{action}})}})
async function marry(role1,role2,family,id){
 submit('create',1,role1)
 await wait(()=>el('crowd').innerHTML.includes(role1))
 submit('create',2,role2)
 await wait(()=>el('crowd').innerHTML.includes(role2))
 el('suitor').value=id
 el('bride').value=id+1
 el('surname').value=family
 submit('propose')
 await wait(()=>el('proposal').innerHTML.includes('Accept · 0.005 ETH'))
 click('accept')
 await wait(()=>el('homes').innerHTML.includes('House '+family))
}
await marry('Eli','Ruth','Olive',1)
await marry('Adam','Eve','Cedar',3)
assert.match(el('fees').textContent,/0\.014 test ETH/)
el('deposit').value='0.25'
submit('deposit')
await wait(()=>el('wallet').innerHTML.includes('0.25 ETH'))
el('target').value='1'
el('value').value='0.05'
submit('request')
await wait(()=>el('wallet').innerHTML.includes('Switch to King Adam'))
assert.doesNotMatch(el('wallet').innerHTML,/Approve & pay gas/)
click('switch')
assert.match(el('wallet').innerHTML,/Approve & pay gas/)
click('approve')
await wait(()=>el('homes').innerHTML.includes('0.05 ETH'))
assert.match(el('wallet').innerHTML,/0\.2 ETH/)
assert.equal(el('notice').parent,el('wallet'))
console.log('PASS village, fees, treasury, role switch, approval and inline feedback')
