// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.35;
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
interface IElectorate {
    function voter(address who) external view returns (uint256);
    function count() external view returns (uint256);
    function active() external view returns (uint256);
}

/// @notice One House, one King ballot. Yes-only absolute majority. No arbitrary calldata.
contract Kings is ReentrancyGuard {
    IElectorate private immutable parish;
    uint256 public count;
    struct Motion {
        address payable to;
        uint256 amount;
        uint256 lastHouse;
        uint256 required;
        uint256 closes;
        uint256 votes;
        bool spent;
    }
    mapping(uint256 => Motion) public motions;
    mapping(uint256 => mapping(uint256 => bool)) public voted;
    event Proposed(uint256 indexed id, address indexed proposer, address to, uint256 amount, uint256 required);
    event Yes(uint256 indexed id, uint256 indexed house);
    event Paid(uint256 indexed id);
    event Funded(address from, uint256 amount);

    constructor() {
        require(block.chainid == 31337, "local only");
        parish = IElectorate(msg.sender);
    }
    receive() external payable { emit Funded(msg.sender, msg.value); }

    function propose(address payable to, uint256 amount) external {
        require(parish.voter(msg.sender) != 0, "king only");
        require(to != address(0) && to != address(this) && amount != 0, "invalid motion");
        uint256 required = parish.active() / 2 + 1;
        motions[++count] = Motion(to, amount, parish.count(), required, block.timestamp + 7 days, 0, false);
        emit Proposed(count, msg.sender, to, amount, required);
    }

    function yes(uint256 id) external {
        Motion storage m = motions[id];
        uint256 h = parish.voter(msg.sender);
        require(block.timestamp < m.closes, "vote closed");
        require(h != 0, "king only");
        require(h <= m.lastHouse, "outside snapshot");
        require(!voted[id][h], "already voted");
        voted[id][h] = true;
        ++m.votes;
        emit Yes(id, h);
    }

    function execute(uint256 id) external nonReentrant {
        Motion storage m = motions[id];
        require(m.required != 0, "unknown motion");
        require(!m.spent, "already paid");
        require(m.votes >= m.required, "missing majority");
        require(block.timestamp >= m.closes + 2 days, "too early");
        require(block.timestamp < m.closes + 16 days, "motion expired");
        m.spent = true;
        emit Paid(id);
        (bool ok,) = m.to.call{value:m.amount}("");
        require(ok, "transfer failed");
    }
}
