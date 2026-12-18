const fs=require('node:fs'), assert=require('node:assert/strict');
const solc=require('solc'), {ethers:e}=require('ethers');
const logGas=process.argv.includes('--gas');
const fork='shanghai';
const sources={};
for(const f of fs.readdirSync('contracts')) sources[f]={content:fs.readFileSync('contracts/'+f,'utf8')};
if(process.argv.includes('--clone')) require('./clone-fixture.cjs')(sources);
sources['Reject.sol']={content:'// SPDX-License-Identifier: UNLICENSED\npragma solidity 0.8.35; contract Reject {}'};
const input={language:'Solidity',sources,settings:{viaIR:true,optimizer:{enabled:true,runs:200},evmVersion:fork,outputSelection:{'*':{'*':['abi','evm.bytecode.object','evm.deployedBytecode.object']}}}};
const out=JSON.parse(solc.compile(JSON.stringify(input),{import:f=>({contents:fs.readFileSync('node_modules/'+f,'utf8')})}));
for(const err of out.errors||[]) console.log(err.formattedMessage);
assert(!out.errors?.some(err=>err.severity==='error'));
const artifact=n=>out.contracts[n+'.sol'][n];
console.log('Solidity',solc.version());
for(const n of ['House','Kings','Parish']) console.log(n,artifact(n).evm.deployedBytecode.object.length/2,'runtime bytes');
if(logGas) for(let n of ['Parish','House','Kings'])new e.Interface(artifact(n).abi).forEachFunction(f=>{if(!f.constant) console.log(f.selector,n,f.name)});
async function run(){
 const {spawn}=require("node:child_process");
 const arch=process.arch==="x64"?"amd64":process.arch;
 const binary="./node_modules/@foundry-rs/anvil-"+process.platform+"-"+arch+"/bin/anvil";
 const node=spawn(binary,["--host","127.0.0.1","--port","0","--accounts","25","--chain-id","31337","--hardfork",fork],{stdio:["ignore","pipe","inherit"]});
 let provider;
 try {
 const url=await new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error("Anvil startup timeout")),10000);
   node.on('error',reject);
   node.on('exit',()=>{clearTimeout(timeout);reject(Error("Anvil exited"))});
   node.stdout.on('data',data=>{
      const hit=String(data).match(/Listening on (127[.]0[.]0[.]1:[0-9]+)/);
      if(hit){clearTimeout(timeout);resolve("http://"+hit[1])}
   });
 });
 provider=new e.JsonRpcProvider(url,31337,{cacheTimeout:-1,batchMaxCount:1});
 provider.pollingInterval=10;
 const s=await provider.listAccounts(), a=s.map(x=>x.address);
 const panel=[...a.slice(5,13),a[15],a[16]], fee=10000n, value={value:fee};
 async function deploy(name,...args){
   const c=await new e.ContractFactory(artifact(name).abi,artifact(name).evm.bytecode.object,s[0]).deploy(...args);
   if(logGas) console.log(name,String((await c.deploymentTransaction().wait()).gasUsed));return c.waitForDeployment();
 }
 const p=await deploy('Parish',fee);
 const at=(n,addr)=>new e.Contract(addr,artifact(n).abi,s[0]);
 const t=at('Kings',await p.treasury());
 const balance=c=>provider.getBalance(c.target);
 const tx=async x=>{const y=await x, receipt=await y.wait(); if(logGas) console.log(y.data.slice(0,10),String(receipt.gasUsed))};
 const jump=async d=>{await provider.send('evm_increaseTime',[86400*d]);await provider.send('evm_mine',[])};
 let denies=0;
 async function denied(x,reason){
   await assert.rejects(x,err=>{
     assert.equal(err.code,'CALL_EXCEPTION');
     assert.equal(err.reason,reason);
     return true;
   });
   denies++;
 }
 const check=msg=>console.log('PASS',msg);
 const c=(contract,i)=>contract.connect(s[i]);
 const ref=n=>e.id('fake case '+n);
 await denied(c(p,1).invite.staticCall(a[1],1), 'registrar only');
 for(const i of [1,2,3,4,13,14])await tx(p.invite(a[i],i%2?1:2));
 await tx(c(p,1).propose(a[2],panel));
 await denied(c(p,4).accept.staticCall(1,a[1],panel,value), 'wrong recipient');
 await denied(c(p,2).accept.staticCall(1,a[1],panel), 'wrong fee');
 await denied(c(p,2).accept.staticCall(1,a[1],[...panel].reverse(),value), 'panel mismatch');
 await tx(c(p,2).revoke(1));
 await denied(c(p,2).accept.staticCall(1,a[1],panel,value), 'wrong recipient');
 await tx(c(p,1).propose(a[2],panel));
 await jump(8);
 await denied(c(p,2).accept.staticCall(2,a[1],panel,value), 'offer expired');
 const bad=panel.slice();bad[7]=bad[0];
 await tx(c(p,1).propose(a[2],bad));
 await denied(c(p,2).accept.staticCall(3,a[1],bad,value), 'invalid panel');
 assert.equal(await balance(t),0n);
 async function marry(k){
   const panel=[...a.slice(5,13),a[k===13?20:14+k],a[k===13?21:15+k]];
   await tx(c(p,k).propose(a[k+1],panel));
   await tx(c(p,k+1).accept(await p.offers(),a[k],panel,value));
   return at('House',await p.ownerOf(await p.count()));
 }
 const h=await marry(1), h2=await marry(3);
 await denied(c(p,2).accept.staticCall(4,a[1],panel,value), 'wrong recipient');
 await denied(c(p,1).propose.staticCall(a[14],panel), 'prince unavailable');
 await denied(p.transferFrom.staticCall(h.target,a[1],1), 'locked');
 await denied(p.approve.staticCall(a[1],1), 'locked');
 await denied(p.reportDeath.staticCall(a[1]), 'unknown house');
 await denied(p.change.staticCall(a[1],a[16]), 'unknown house');
 assert.equal(await balance(t),fee*2n);
 assert.equal(await p.voter(a[1]),1n);
 assert.equal(await p.voter(a[2]),0n);
 check('membership, terms, atomic fee routing, replay rejection and locked record');
 await tx(s[19].sendTransaction({to:h.target,value:50000n}));
 await denied(c(h,3).request.staticCall(a[3],1), 'active spouse only');
 await tx(c(h,1).request(a[16],100));
 await denied(c(h,1).confirm.staticCall(1,a[16],100), 'self approval');
 await denied(c(h,2).confirm.staticCall(1,a[17],100), 'recipient mismatch');
 await denied(c(h,2).confirm.staticCall(1,a[16],101), 'amount mismatch');
 await denied(c(h,3).confirm.staticCall(1,a[16],100), 'active spouse only');
 await tx(c(h,2).confirm(1,a[16],100));
 await denied(c(h,2).confirm.staticCall(1,a[16],100), 'payment missing');
 assert.equal(await balance(h),49900n);
 assert.equal(await balance(h2),0n);
 const reject=await deploy('Reject');
 await tx(c(h,2).request(reject.target,1));
 await denied(c(h,1).confirm.staticCall(2,reject.target,1), 'transfer failed');
 await tx(c(h,1).cancel(2));
 await tx(c(h,2).request(a[3],4));
 await jump(7);
 await denied(c(h,1).confirm.staticCall(3,a[3],4), 'payment expired');
 check('open deposits, matched payment, failures, cancellation and expiry');
 await denied(c(t,2).propose.staticCall(a[1],100), 'king only');
 await tx(c(t,1).propose(a[1],100));
 await tx(c(t,1).yes(1));
 await denied(c(t,1).yes.staticCall(1), 'already voted');
 await denied(c(t,2).yes.staticCall(1), 'king only');
 const h3=await marry(13);
 await denied(c(t,13).yes.staticCall(1), 'outside snapshot');
 await tx(c(t,3).yes(1));
 await denied(t.execute.staticCall(1), 'too early');
 await jump(8);
 await denied(t.execute.staticCall(1), 'too early');
 await jump(1);
 let before=await provider.getBalance(a[1]);
 await tx(t.execute(1));
 assert.equal(await provider.getBalance(a[1]),before+100n);
 await denied(t.execute.staticCall(1), 'already paid');
 assert.equal(await balance(h),49900n);
 assert.equal(await balance(t),fee*3n-100n);
 await tx(c(t,1).propose(a[1],100));
 await tx(c(t,1).yes(2));
 await jump(10);
 await denied(t.execute.staticCall(2), 'missing majority');
 check('King-only ballots, snapshot cutoff, quorum, self-payment, delay and isolation');
 const support=async (house,id,list)=>{for(const i of list) await tx(c(house,i).support(id))};
 await denied(c(h,3).file.staticCall(a[15],ref(1)), 'active spouse only');
 await denied(c(h,2).file.staticCall(a[17],ref(1)), 'unapproved key');
 await denied(c(h,2).file.staticCall(a[16],ref(1)), 'unapproved key');
 await denied(p.invite.staticCall(a[15],1), 'reserved key');
 await tx(c(h,2).file(a[15],ref(1)));
 await denied(c(h,2).file.staticCall(a[16],ref(2)), 'claim pending');
 await denied(c(h,10).support.staticCall(1), 'reviewer not eligible');
 await support(h,1,[5,6]);
 await denied(c(h,5).support.staticCall(1), 'duplicate endorsement');
 await denied(c(h,15).finish.staticCall(1), 'missing quorum');
 await support(h,1,[7]);
 await tx(c(h,1).veto(1));
 await denied(c(h,15).finish.staticCall(1), 'inactive claim');
 await tx(c(h,2).file(a[15],ref(2)));
 await support(h,2,[5,6,7]);
 await jump(13);
 await denied(c(h,15).finish.staticCall(2), 'notice pending');
 await tx(c(h,2).request(a[17],10));
 await tx(c(t,1).propose(a[1],1));
 await tx(c(t,1).yes(3));
 await jump(1);
 await denied(c(h,16).finish.staticCall(2), 'replacement must accept');
 await tx(c(h,15).finish(2));
 await denied(c(h,2).file.staticCall(a[17],ref(7)), 'unapproved key');
 await denied(c(t,15).yes.staticCall(3), 'already voted');
 await denied(c(h,15).confirm.staticCall(4,a[17],10), 'stale payment');
 await denied(c(h,1).request.staticCall(a[17],1), 'active spouse only');
 assert.equal(await p.voter(a[15]),1n);
 assert.equal(await p.voter(a[1]),0n);
 assert.equal(await balance(h),49900n);
 check('guardian quorum, veto, delay, replacement consent, signer revocation and vote continuity');
 await tx(c(h,15).file(e.ZeroAddress,ref(3)));
 await support(h,3,[5,6,7,10]);
 assert.equal((await h.claim()).ready,0n);
 await denied(c(h,15).withdrawAsSurvivor.staticCall(10), 'survivor only');
 await support(h,3,[11]);
 await jump(29);
 await denied(c(h,15).finish.staticCall(3), 'notice pending');
 await jump(1);
 await denied(c(h,2).finish.staticCall(3), 'survivor only');
 await tx(c(h,15).finish(3));
 await denied(c(h,2).withdrawAsSurvivor.staticCall(5), 'survivor only');
 await denied(c(h,15).request.staticCall(a[16],1), 'active spouse only');
 await tx(c(h,15).withdrawAsSurvivor(49900));
 assert.equal(await balance(h),0n);
 assert.equal(await p.active(),2n);
 assert.equal(await p.voter(a[15]),0n);
 await tx(c(h2,4).file(e.ZeroAddress,ref(4)));
 await support(h2,1,[5,6,7,10,12]);
 await jump(61);
 await denied(c(h2,4).finish.staticCall(1), 'inactive claim');
 await tx(c(h2,4).file(e.ZeroAddress,ref(5)));
 await support(h2,2,[5,6,7,11,12]);
 await jump(30);
 await tx(c(h2,4).finish(2));
 assert.equal(await h2.survivor(),a[4]);
 assert.equal(await p.voter(a[3]),0n);
 assert.equal(await p.active(),1n);
 check('death quorum, review window, lapse, both survivor roles and ballot termination');
 console.log('Expected reverts verified:',denies);
 // Repeatable model-based balance checks, no live accounts.
 let seed=20261218, remaining=100000n;
 const rand=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 await tx(s[0].sendTransaction({to:h3.target,value:remaining}));
 for(let i=0;i<32;i++){
   const amount=BigInt(1+rand()%900), first=13+rand()%2, other=27-first;
   const recipient=a[22+rand()%3];
   await tx(c(h3,first).request(recipient,amount));
   const id=await h3.paymentId();
   if(rand()%3===0){
      await tx(c(h3,other).cancel(id));
      await denied(c(h3,other).confirm.staticCall(id,recipient,amount), 'payment missing');
   } else {
      await tx(c(h3,other).confirm(id,recipient,amount));
      remaining-=amount;
   }
   assert.equal(await balance(h3),remaining);
   assert.equal(await balance(t),fee*3n-100n);
 }
 check('32 seeded household actions, balance conservation and parish isolation');
 if(process.argv.includes("--fuzz"))await require("./fuzz.cjs")({h:h3,s,a,tx,denied,balance,provider,
   checkIsolation:async()=>{assert.equal(await balance(t),fee*3n-100n);assert.equal(await balance(h),0n);assert.equal(await balance(h2),0n)}});
 console.log('Total expected reverts verified:',denies);
 } finally {provider?.destroy();node.kill()}
}
run().catch(err=>{console.error(err);process.exitCode=1});
