// Model the live ETH balance and the aggregate payouts of the three recipients.
// Replay a CI counterexample with FUZZ_SEED and FUZZ_RUNS from the log.
module.exports = async function fuzz({h,s,a,tx,denied,balance,provider,checkIsolation}) {
  const seed=Number(process.env.FUZZ_SEED ?? require('node:crypto').randomInt(2**32));
  const runs=Number(process.env.FUZZ_RUNS ?? 128);
  if(!Number.isInteger(seed)||seed<0||seed>=2**32||!Number.isInteger(runs)||runs<1||runs>2000)
    throw Error('Expected uint32 seed and 1–2000 runs');
  const assert=require('node:assert/strict');
  console.log('FUZZ_SEED='+seed+' FUZZ_RUNS='+runs);
  let state=seed;
  function pick(n){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return Math.floor(state/2**32*n);
  }
  let funds=await balance(h);
  const initial=funds;
  const dest=a.slice(22,25);
  const totals=await Promise.all(dest.map(x=>provider.getBalance(x)));
  const start=totals.reduce((x,y)=>x+y);
  let deposits=0n;
  for(let i=0;i<runs;i++){
    try{
      const who=13+pick(2), other=27-who, j=pick(3), op=pick(6);
      const amount=[1n,funds||1n,funds+1n,BigInt(1+pick(20000))][pick(4)];
      if(op===0){
        await tx(s[0].sendTransaction({to:h.target,value:amount}));
        funds+=amount; deposits+=amount;
      }else{
        const proposer=h.connect(s[who]), signer=h.connect(s[other]);
        await tx(proposer.request(dest[j],amount));
        const args=[await h.paymentId(),dest[j],amount];
        if(op===1)await denied(proposer.confirm.staticCall(...args),'self approval');
        if(op===2)await denied(signer.confirm.staticCall(args[0],dest[j],amount+1n),'amount mismatch');
        if(op===3)await denied(signer.confirm.staticCall(args[0],dest[(j+1)%3],amount),'recipient mismatch');
        if(op===4 || amount>funds){
          if(amount>funds)await denied(signer.confirm.staticCall(...args),'transfer failed');
          await tx(signer.cancel(args[0]));
        }else{
          await tx(signer.confirm(...args));
          funds-=amount; totals[j]+=amount;
        }
        await denied(signer.confirm.staticCall(...args),'payment missing');
      }
      assert.equal(await balance(h),funds);
      const actual=await Promise.all(dest.map(x=>provider.getBalance(x)));
      assert.deepEqual(actual,totals);
      assert.equal(funds+actual.reduce((x,y)=>x+y)-start,initial+deposits);
      await checkIsolation();
    }catch(error){throw Error('Fuzz step '+i+' seed '+seed,{cause:error})}
  }
  console.log('PASS randomised payment sequences, conservation, isolation and replay');
}
