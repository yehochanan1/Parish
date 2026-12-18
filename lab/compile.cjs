const fs = require('node:fs')
const solc = require('../core/node_modules/solc')
const sources = {}
for (const file of fs.readdirSync('../core/contracts')) {
  sources[file] = {content:fs.readFileSync('../core/contracts/'+file,'utf8')}
}
const settings={viaIR:true,optimizer:{enabled:true,runs:200},evmVersion:'shanghai',
  outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}
const out=JSON.parse(solc.compile(JSON.stringify({language:'Solidity',sources,settings}),
  {import:f=>({contents:fs.readFileSync('../core/node_modules/'+f,'utf8')})}))
if (out.errors?.some(x=>x.severity==='error')) throw Error(JSON.stringify(out.errors))
let abis={}
for(const name of ['Parish','House','Kings']) abis[name]=out.contracts[name+'.sol'][name].abi
fs.writeFileSync('compiled.json', JSON.stringify({abis,code:out.contracts['Parish.sol'].Parish.evm.bytecode.object}))
