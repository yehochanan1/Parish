// Transform in memory only. Fail loudly if the experiment no longer matches the source.
module.exports = function(sources) {
 function patch(file, original, replacement){
   const unit=sources[file+'.sol'];
   if (unit.content.split(original).length!==2) throw Error('Stale clone fixture: '+original);
   unit.content=unit.content.replace(original,replacement);
 }
 patch('House','private immutable registry','private registry');
 patch('House','constructor(address k, address q, address[10] memory members) {','constructor(){ registry=IRegistry(msg.sender); } function initialize(address k,address q,address[10] memory members) external { require(address(registry)==address(0));');
 patch('Parish','import "./House.sol";','import "./House.sol"; import "@openzeppelin/contracts/proxy/Clones.sol";');
 patch('Parish','address public immutable registrar;', 'address public immutable registrar; address private immutable implementation;');
 patch('Parish','registrar = msg.sender;', 'registrar = msg.sender; implementation=address(new House());');
 patch('Parish','House vault = new House(o.k, o.q, panel);','House vault = House(payable(Clones.clone(implementation))); vault.initialize(o.k,o.q,panel);');
};
