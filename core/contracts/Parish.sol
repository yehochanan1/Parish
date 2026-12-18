// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.35;
import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "./House.sol";
import "./Kings.sol";

/// @notice Local mock for one parish. The test registrar is NOT a social-proof system.
contract Parish is ERC721 {
    address public immutable registrar;
    Kings public immutable treasury;
    uint256 public immutable fee;
    uint256 public count;
    uint256 public active;
    uint256 public offers;
    struct Offer { address k; address q; bytes32 panelHash; uint256 expiry; }
    mapping(uint256 => Offer) public offer;
    mapping(address => uint8) public role; // 1 prince, 2 princess
    mapping(address => bool) public retired;
    mapping(address => uint256) public reserved;
    mapping(address => uint256) public member;
    mapping(address => uint256) public vaultId;
    mapping(uint256 => bool) public ended;
    event Invited(address indexed account, uint8 role);
    event Offered(uint256 indexed id, address indexed k, address indexed q, address[10] panel);
    event Revoked(uint256 indexed id);
    event Married(uint256 indexed id, address indexed vault, uint256 offerId);
    event Replaced(uint256 indexed house, address oldKey, address newKey);
    event Widowed(uint256 indexed house, address subject);

    constructor(uint256 fee_) ERC721("Parishes Local Covenant", "HOUSE") {
        require(block.chainid == 31337, "local only");
        registrar = msg.sender;
        treasury = new Kings();
        fee = fee_;
    }

    function invite(address who, uint8 r) external {
        require(msg.sender == registrar, "registrar only");
        require(who != address(0), "invalid invite");
        require(role[who] == 0, "already invited");
        require(reserved[who] == 0, "reserved key");
        require((r == 1 || r == 2), "invalid role");
        role[who] = r;
        emit Invited(who, r);
    }

    function _available(address who, uint8 r) private view returns (bool) {
        return role[who] == r && !retired[who] && member[who] == 0;
    }

    function propose(address q, address[10] calldata panel) external {
        require(_available(msg.sender, 1), "prince unavailable");
        require(_available(q, 2), "princess unavailable");
        offer[++offers] = Offer(msg.sender, q, keccak256(abi.encode(panel)), block.timestamp + 7 days);
        emit Offered(offers, msg.sender, q, panel);
    }

    function revoke(uint256 id) external {
        require(msg.sender == offer[id].k || msg.sender == offer[id].q, "participants only");
        delete offer[id];
        emit Revoked(id);
    }

    function accept(uint256 id, address expectedKing, address[10] calldata panel) external payable {
        Offer memory o = offer[id];
        require(o.q == msg.sender, "wrong recipient");
        require(o.k == expectedKing, "wrong prince");
        require(block.timestamp < o.expiry, "offer expired");
        require(_available(o.k, 1), "prince unavailable");
        require(_available(o.q, 2), "princess unavailable");
        require(msg.value == fee, "wrong fee");
        require(o.panelHash == keccak256(abi.encode(panel)), "panel mismatch");
        delete offer[id];
        uint256 h = ++count;
        ++active;
        for (uint256 i = 8; i < 10; ++i) {
            address key = panel[i];
            require(role[key] == 0 && reserved[key] == 0 && vaultId[key] == 0, "invalid reserve");
            reserved[key] = h;
        }
        House vault = new House(o.k, o.q, panel);
        member[o.k] = member[o.q] = vaultId[address(vault)] = h;
        // The House owns its own permanent record. No receiver hook needed.
        _mint(address(vault), h);
        if (fee != 0) {
            (bool ok,) = payable(address(treasury)).call{value:fee}("");
            require(ok, "fee transfer failed");
        }
        emit Married(h, address(vault), id);
    }

    function voter(address who) external view returns (uint256) {
        uint256 h = member[who];
        return role[who] == 1 && !ended[h] ? h : 0;
    }

    function _check(address oldKey) private view returns (uint256 h) {
        h = vaultId[msg.sender];
        require(h != 0, "unknown house");
        require(member[oldKey] == h, "wrong house");
        require(!ended[h], "house closed");
    }

    function change(address oldKey, address next) external {
        uint256 h = _check(oldKey);
        require(reserved[next] == h && role[next] == 0 && next != address(0) && vaultId[next] == 0, "reserve mismatch");
        delete reserved[next];
        role[next] = role[oldKey];
        retired[oldKey] = true;
        delete member[oldKey];
        member[next] = h;
        emit Replaced(h, oldKey, next);
    }

    function reportDeath(address who) external {
        uint256 h = _check(who);
        ended[h] = true;
        retired[who] = true;
        --active;
        emit Widowed(h, who);
    }

    function _update(address to, uint256 id, address auth) internal override returns (address) {
        require(_ownerOf(id) == address(0) && to != address(0), "locked");
        return super._update(to, id, auth);
    }
    function approve(address, uint256) public pure override { revert("locked"); }
    function setApprovalForAll(address, bool) public pure override { revert("locked"); }
}
