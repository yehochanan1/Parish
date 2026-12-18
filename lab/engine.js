import {createVM} from '@ethereumjs/vm'
import {createCustomCommon,Mainnet,Hardfork} from '@ethereumjs/common'
import {createAccount,createAddressFromString} from '@ethereumjs/util'
import {Interface,parseEther,getBytes} from 'ethers'
import contracts from './compiled.json' with {type:'json'}

// Isolated, unsigned calls. No provider, keys, persistence or network requests.
export async function start(){
  const common=createCustomCommon({chainId:31337},Mainnet,{hardfork:Hardfork.Shanghai})
  const vm=await createVM({common})
  const addr=createAddressFromString
  const abi=Object.fromEntries(Object.entries(contracts.abis).map(([k,v])=>[k,new Interface(v)]))
  async function send(from,to,data,value=0n){
    const result=await vm.evm.runCall({caller:addr(from),to:to?addr(to):undefined,
      data:getBytes(data),gasLimit:15000000n,value})
    if(result.execResult.exceptionError){
      const data=result.execResult.returnValue
      const reason=data.length>=4 ? abi.House.parseError(data)?.args[0] : null
      throw Error(reason || result.execResult.exceptionError.error)
    }
    return to?result.execResult.returnValue:result.createdAddress.toString()
  }
  const address=n=>'0x'+(10001+n).toString(16).padStart(40,'0')
  const admin=address(0), market=address(1)
  async function mint(who,eth){
    await vm.stateManager.putAccount(addr(who),createAccount({balance:parseEther(eth)}))
  }
  await mint(admin,'100')
  await mint(market,'100000')
  const marriage=parseEther('0.005'), entry=parseEther('0.001'), gas=parseEther('0.0001')
  const parish=await send(admin,null,'0x'+contracts.code+abi.Parish.encodeDeploy([marriage]).slice(2))
  async function call(to,from,fn,args=[],value=0n){
    const a=to===parish?abi.Parish:abi.House
    return a.decodeFunctionResult(fn,await send(from,to,a.encodeFunctionData(fn,args),value)).at(0)
  }
  const treasury=await call(parish,admin,'treasury')
  const balance=async who=>(await vm.stateManager.getAccount(addr(who)))?.balance??0n
  const people=[], houses=[], log=[]
  let offer=null, fees=0n, offers=0
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  function name(s){
    check(typeof s==='string' && s.trim().length<=24 && /^[\p{L}][\p{L}\p{M} '’-]*$/u.test(s.trim()),'Use a name of up to 24 letters, spaces, hyphens or apostrophes.')
    return s.trim().normalize()
  }
  const person=id=>people.find(p=>p.id===id)
  const house=id=>houses.find(h=>h.id===id)
  const label=p=>(p.home?(p.role===1?'King ':'Queen '):(p.role===1?'Prince ':'Princess '))+p.name
  const price=parseEther('0.01'), art=parseEther('0.05')
  const actions=['gift','buy','sell','nft']
  const money=n=>String(n/10n**18n)+(n%10n**18n?'.'+String(n%10n**18n).padStart(18,'0').replace(/0+$/,''):'')
  async function run({op,role,text,id,other,target,kind,value}){
    const p=person(id), q=person(other), h=house(p?.home)
    if(op==='create'){
      const n=name(text)
      check([1,2].includes(role),'Choose a role.')
      check(!people.some(x=>x.role===role&&x.name.toLowerCase()===n.toLowerCase()),'That name is already in use for this role.')
      const who=address(people.length+2)
      await mint(who,'1')
      await call(parish,admin,'invite',[who,role])
      await send(who,treasury,'0x',entry)
      const member={name:n,role,id:people.length+1,who,balance:await balance(who)}
      people.push(member); fees+=entry
      log.unshift(label(member)+' joined the parish · 0.001 ETH')
    }else if(op==='propose'){
      const n=name(text)
      check(!offer&&p?.role===1&&q?.role===2&&!p.home&&!q.home,'Choose two available members.')
      check(!houses.some(x=>x.name.toLowerCase()===n.toLowerCase()),'That House name is taken.')
      const panel=Array.from({length:10},(_,i)=>address(10000000+offers*10+i))
      await call(parish,p.who,'propose',[q.who,panel])
      offer={p,q,name:n,panel,id:++offers}
      log.unshift(label(p)+' proposed to '+label(q)+' · House '+n)
    }else if(op==='accept'||op==='decline'){
      check(offer&&p===offer.q,'Only the invited Princess may answer.')
      const o=offer
      if(op==='decline'){
        await call(parish,p.who,'revoke',[o.id])
        log.unshift(label(p)+' declined the invitation.')
      }else{
        await call(parish,p.who,'accept',[o.id,o.p.who,o.panel],marriage)
        const number=houses.length+1
        const vault=await call(parish,admin,'ownerOf',[number])
        p.home=o.p.home=number
        p.balance=await balance(p.who); fees+=marriage
        houses.push({id:number,name:o.name,parents:[o.p,p],vault,balance:0n,tokens:0n,art:[],pending:null})
        log.unshift('House '+o.name+' founded by '+o.p.name+' and '+p.name+' · 0.005 ETH')
      }
      offer=null
    }else{
      check(h,'Choose a parent first.')
      const amount=()=>{
        check(/^\d{0,6}(?:\.\d{1,18})?$/.test(value)&&parseEther(value)>0n,'Enter a positive ETH amount with up to 18 decimals.')
        return parseEther(value)
      }
      if(op==='deposit'){
        const v=amount()
        check(p.balance>=v,'Your personal wallet has insufficient test ETH.')
        await send(p.who,h.vault,'0x',v)
        log.unshift(label(p)+' funded House '+h.name+' · '+money(v)+' ETH')
      }else if(op==='request'){
        check(!h.pending&&actions.includes(kind),'Resolve the current request first.')
        const dest=house(target)
        if(kind==='gift')check(dest&&dest!==h,'Choose another House.')
        const units=['buy','sell'].includes(kind)?BigInt(/^[1-9]\d{0,6}$/.test(value)?value:0):1n
        check(units>0n,'Enter a positive whole number of tokens.')
        const v=kind==='gift'?amount():kind==='nft'?art:units*price
        const to=kind==='gift'?dest.vault:market
        const description=kind==='gift'?'Send '+money(v)+' ETH to House '+dest.name:kind==='nft'?'Buy Harvest NFT #'+(h.art.length+1)+' for 0.05 ETH':(kind==='buy'?'Buy ':'Sell ')+units+' GRAIN for '+money(v)+' ETH'
        if(kind==='sell')check(h.tokens>=units,'The House does not own enough GRAIN.')
        else check(h.balance>=v,'Fund your House before requesting this amount.')
        // Selling mock tokens pays ETH into the House. No outgoing ETH request is needed.
        const tx=kind==='sell'?null:await call(h.vault,p.who,'request',[to,v])
        h.pending={by:p,kind,units,v,to,tx,description}
        log.unshift(label(p)+' requested · '+description)
      }else{
        const r=h.pending
        check(r,'No pending request.')
        if(op==='cancel'){
          if(r.tx)await call(h.vault,p.who,'cancel',[r.tx])
          log.unshift(label(p)+(p===r.by?' withdrew':' declined')+' · '+r.description)
        }else{
          check(op==='approve'&&r.by!==p,'The other parent must approve.')
          check(p.balance>=gas,'The approving parent needs 0.0001 test ETH for gas.')
          if(r.tx)await call(h.vault,p.who,'confirm',[r.tx,r.to,r.v])
          else await send(market,h.vault,'0x',r.v)
          await send(p.who,admin,'0x',gas)
          if(r.kind==='nft')h.art.push('Harvest #'+(h.art.length+1))
          if(r.kind==='buy')h.tokens+=r.units
          if(r.kind==='sell')h.tokens-=r.units
          if(r.kind==='gift'){const dest=houses.find(x=>x.vault===r.to);dest.balance=await balance(dest.vault)}
          log.unshift(label(p)+' approved · '+r.description+' · paid 0.0001 ETH gas')
        }
        h.pending=null
      }
      p.balance=await balance(p.who);h.balance=await balance(h.vault)
    }
  }
  return {people,houses,log,run,person,house,label,money,get offer(){return offer},get fees(){return fees},treasury,parish,balance}
}
