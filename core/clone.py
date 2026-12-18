s=open('gas.cjs').read()
i=s.index("sources['Reject")
s=s[:i]+"""sources['House.sol'].content=sources['House.sol'].content.replace('private immutable registry','private registry').replace('constructor(address k, address q, address[10] memory members) {','constructor(){ registry=IRegistry(msg.sender); } function initialize(address k,address q,address[10] memory members) external { require(address(registry)==address(0));');
sources['Parish.sol'].content=sources['Parish.sol'].content.replace('import "./House.sol";','import "./House.sol"; import "@openzeppelin/contracts/proxy/Clones.sol";').replace('address public immutable registrar;', 'address public immutable registrar; address private immutable implementation;').replace('registrar = msg.sender;', 'registrar = msg.sender; implementation=address(new House());').replace('House vault = new House(o.k, o.q, panel);','House vault = House(payable(Clones.clone(implementation))); vault.initialize(o.k,o.q,panel);');
"""+s[i:]
open('clone.cjs','w').write(s)
