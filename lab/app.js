import {start} from './engine.js'
import {parseEther,formatEther} from 'ethers'
const el=id=>document.getElementById(id)
el('reset').onclick=()=>location.reload()
let h,phase=0,amount,available=0n
const fmt=n=>formatEther(n).replace(/\.0$/,'')
function draw(){
 const states=[
 ['The invitation','Make a proposal','Eli and Ruth have joined the parish. As Eli, offer to establish a House with Ruth and a shared recovery panel.','Propose as Eli'],
 ['The covenant','Accept the proposal','As Ruth, accept Eli’s terms and pay 0.001 test ETH to the parish. The contract will create the House and its marriage NFT.','Accept as Ruth'],
 ['The treasury','Fund the House','Add a gift from Eli’s test wallet. Anyone may deposit. Spending requires both spouses.','Deposit test ETH'],
 ['A shared gift','Help a neighbour','Choose how much Eli should request for a neighbour. The money stays in the House until Ruth agrees.','Request as Eli'],
 ['Second approval','Review the gift','Eli requested '+(amount?fmt(amount):'0')+' test ETH for the neighbour. As Ruth, approve that exact payment or cancel it.','Approve as Ruth']]
 const [step,title,body,cta]=states[phase]
 el('step').textContent=(phase+1)+' / 5   ·   '+step
 el('title').textContent=title
 el('body').textContent=body
 const controls=el('controls')
 controls.replaceChildren()
 if(phase===2||phase===3){
   const label=document.createElement('label')
   label.textContent='Amount in test ETH'
   const input=document.createElement('input')
   input.id='amount';input.inputMode='decimal'
   input.value=phase===2?'1':fmt(available<parseEther('0.25')?available:parseEther('0.25'))
   label.append(input);controls.append(label)
 }
 const buttons=document.createElement('div');buttons.className='buttons';controls.append(buttons)
 function button(text,fn,primary=false){
   const b=document.createElement('button');b.textContent=text;b.onclick=fn
   if(primary)b.className='primary';buttons.append(b)
 }
 button(cta,()=>act(false),true)
 if(phase===4)button('Cancel gift',()=>act(true))
 if(phase===3)button('Add funds',()=>{phase=2;draw()})
 if(phase===2&&available)button('Make a gift',()=>{phase=3;draw()})
}
async function update(){
 const balances=await h.balances()
 available=balances[0]
 ;['house','fees','given'].forEach((id,i)=>el(id).textContent=fmt(balances[i]))
 el('addresses').replaceChildren()
 for(const [name,address] of Object.entries(h.addresses)){
   const row=document.createElement('code');row.textContent=name+' · '+address
   el('addresses').append(row,document.createElement('br'))
 }
 draw()
}
async function act(cancel){
 const all=document.querySelectorAll('#controls button')
 all.forEach(b=>b.disabled=true)
 try{
   let msg
   if(phase===2||phase===3){
     const raw=el('amount').value.trim()
     if(!/^\d{1,3}(\.\d{1,18})?$/.test(raw)||parseEther(raw)<=0n)throw Error('Enter a positive amount with up to 18 decimal places.')
     amount=parseEther(raw)
     if(phase===3&&amount>available)throw Error('The requested gift exceeds the House balance.')
   }
   switch(phase){
     case 0:await h.propose();msg='Eli proposed marriage to Ruth.';phase++;break
     case 1:await h.accept();msg='Ruth accepted. House #1 now holds its NFT.';phase++;break
     case 2:await h.deposit(amount);msg='Eli deposited '+fmt(amount)+' test ETH.';phase++;break
     case 3:await h.request(amount);msg='Eli requested a gift of '+fmt(amount)+' test ETH.';phase++;break
     case 4:
       if(cancel){await h.cancel();msg='Ruth cancelled the gift. The balance is unchanged.'}
       else {await h.confirm();msg='Ruth approved. The neighbour received '+fmt(amount)+' test ETH.'}
       phase=2
   }
   const item=document.createElement('li');item.textContent=msg;el('log').prepend(item)
   el('status').textContent=msg
   await update()
 }catch(e){
   el('status').textContent=e.message==='revert'||e.message.includes('balance for')?'Action declined. Check your amount or start over with fresh test funds.':e.message
 }finally{all.forEach(b=>b.disabled=false)}
}
start().then(async engine=>{h=engine;el('log').textContent='';await update()}).catch(()=>{el('title').textContent='Could not start the local chain';el('status').textContent='Try reloading in a current browser.'})
