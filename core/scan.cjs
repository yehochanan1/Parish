// Emit standard compiler input/output in a Hardhat build-info envelope for Slither.
// Use the same pinned compiler as the suite, with no second Solidity toolchain.
const fs=require('node:fs'),solc=require('solc');
const sources={};
for (const f of fs.readdirSync('contracts').filter(f=>f.endsWith('.sol'))) {
  sources['contracts/'+f]={content:fs.readFileSync('contracts/'+f,'utf8')};
}
const settings={viaIR:true,optimizer:{enabled:true,runs:200},evmVersion:'shanghai',
  outputSelection:{'*':{'':['ast'],'*':['abi','evm.bytecode','evm.deployedBytecode','metadata']}}};
const input={language:'Solidity',sources,settings};
const output=JSON.parse(solc.compile(JSON.stringify(input),{import:path=>{
  const content=fs.readFileSync('node_modules/'+path,'utf8');
  sources[path]={content};
  return {contents:content};
}}));
for(const error of output.errors||[]) if(error.severity==='error') throw Error(error.formattedMessage);
const dir='artifacts/build-info';
fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(dir+'/parish.json',JSON.stringify({solcVersion:solc.version().split('+')[0],input,output}));
