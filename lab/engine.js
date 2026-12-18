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
  const accounts=Array.from({length:14},(_,i)=>'0x'+(10001+i).toString(16).padStart(40,'0'))
  const [admin,k,q,neighbour,...panel]=accounts
  for (const who of accounts)
    await vm.stateManager.putAccount(addr(who),createAccount({balance:parseEther('100')}))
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
  const fee=parseEther('0.001')
  const parish=await send(admin,null,'0x'+contracts.code+abi.Parish.encodeDeploy([fee]).slice(2))
  const addresses={Parish:parish}
  async function call(name,from,fn,args=[],amount=0n){
    const a=abi[name]
    const result=await send(from,addresses[name],a.encodeFunctionData(fn,args),amount)
    return a.decodeFunctionResult(fn,result).at(0)
  }
  await call('Parish',admin,'invite',[k,1])
  await call('Parish',admin,'invite',[q,2])
  addresses.Kings=await call('Parish',admin,'treasury')
  let payment=null
  const balance=async who=>who?(await vm.stateManager.getAccount(addr(who)))?.balance??0n:0n
  return {
    addresses,
    propose:()=>call('Parish',k,'propose',[q,panel]),
    async accept(){
      await call('Parish',q,'accept',[1,k,panel],fee)
      addresses.House=await call('Parish',admin,'ownerOf',[1])
    },
    deposit:value=>send(k,addresses.House,'0x',value),
    async request(value){
      payment={id:await call('House',k,'request',[neighbour,value]),value}
    },
    async confirm(same=false){
      await call('House',same?k:q,'confirm',[payment.id,neighbour,payment.value])
      payment=null
    },
    async cancel(){await call('House',q,'cancel',[payment.id]);payment=null},
    async balances(){return [await balance(addresses.House),await balance(addresses.Kings),await balance(neighbour)-parseEther('100')]}
  }
}
