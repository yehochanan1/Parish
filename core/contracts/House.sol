// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.35;
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface IRegistry {
    function change(address oldKey, address next) external;
    function reportDeath(address who) external;
}

/// @notice Local simulation only. A House has no general-purpose call or approval facility.
contract House is ReentrancyGuard {
    IRegistry private immutable registry;
    address public king;
    address public queen;
    address public survivor;
    mapping(address => uint8) public panel; // 1 guardian, 2 simulated vital-record reviewer, 3 reserve key
    mapping(address => address) public backup;
    uint256 public epoch;
    uint256 public paymentId;
    struct Payment { address proposer; address payable to; uint256 amount; uint256 until; uint256 generation; }
    mapping(uint256 => Payment) public payments;
    struct Claim {
        address subject;
        address replacement; // zero means death
        bytes32 caseId; // random off-chain reference, never a certificate
        uint256 expiry;
        uint256 ready;
        uint8 guardians;
        uint8 reviewers;
    }
    Claim public claim;
    uint256 public claimId;
    mapping(uint256 => mapping(address => bool)) public endorsed;
    event Requested(uint256 indexed id, address proposer, address to, uint256 amount, uint256 generation);
    event Cancelled(uint256 indexed id);
    event Paid(uint256 indexed id, address indexed to, uint256 amount);
    event Filed(uint256 indexed id, address subject, address replacement, bytes32 caseId);
    event Supported(uint256 indexed id, address indexed by);
    event Notice(uint256 indexed id, uint256 ready);
    event Closed(uint256 indexed id, bool executed);
    event Received(address indexed from, uint256 amount);

    constructor(address k, address q, address[10] memory members) {
        require(block.chainid == 31337 && k != q && k != address(0) && q != address(0), "invalid house");
        registry = IRegistry(msg.sender);
        king = k;
        queen = q;
        for (uint256 i; i < 10; ++i) {
            address a = members[i];
            require(a != address(0) && a != k && a != q && panel[a] == 0, "invalid panel");
            panel[a] = i < 5 ? 1 : (i < 8 ? 2 : 3);
        }
        backup[k] = members[8];
        backup[q] = members[9];
    }

    receive() external payable { emit Received(msg.sender, msg.value); }

    modifier couple() {
        require(survivor == address(0) && (msg.sender == king || msg.sender == queen), "active spouse only");
        _;
    }

    function request(address payable to, uint256 amount) external couple returns (uint256 id) {
        require(to != address(0) && to != address(this) && amount > 0, "invalid payment");
        id = ++paymentId;
        payments[id] = Payment(msg.sender, to, amount, block.timestamp + 7 days, epoch);
        emit Requested(id, msg.sender, to, amount, epoch);
    }

    function cancel(uint256 id) external couple {
        require(payments[id].proposer != address(0), "payment missing");
        delete payments[id];
        emit Cancelled(id);
    }

    function confirm(uint256 id, address payable expected, uint256 amount) external couple nonReentrant {
        Payment memory p = payments[id];
        require(p.proposer != address(0), "payment missing");
        require(p.proposer != msg.sender, "self approval");
        require(p.generation == epoch, "stale payment");
        require(block.timestamp < p.until, "payment expired");
        require(p.to == expected, "recipient mismatch");
        require(amount == p.amount, "amount mismatch");
        delete payments[id];
        _pay(id, p.to, p.amount);
    }

    function _pay(uint256 id, address payable to, uint256 amount) private {
        emit Paid(id, to, amount);
        (bool ok,) = to.call{value:amount}("");
        require(ok, "transfer failed");
    }

    /// @dev The other spouse starts a claim. No payout or voting change at filing.
    function file(address next, bytes32 referenceId) external couple {
        require(block.timestamp >= claim.expiry, "claim pending");
        require(referenceId != 0, "missing reference");
        address subject = msg.sender == king ? queen : king;
        require(next == address(0) || next == backup[subject], "unapproved key");
        claim = Claim(subject, next, referenceId, block.timestamp + 90 days, 0, 0, 0);
        emit Filed(++claimId, subject, next, referenceId);
    }

    modifier current(uint256 id) {
        require(id == claimId && block.timestamp < claim.expiry, "inactive claim");
        _;
    }

    function support(uint256 id) external current(id) {
        Claim storage c = claim;
        require(!endorsed[id][msg.sender], "duplicate endorsement");
        require(c.ready == 0, "notice active");
        endorsed[id][msg.sender] = true;
        if (panel[msg.sender] == 1) ++c.guardians;
        else {
            require(c.replacement == address(0) && panel[msg.sender] == 2, "reviewer not eligible");
            ++c.reviewers;
        }
        emit Supported(id, msg.sender);
        bool death = c.replacement == address(0);
        if (c.guardians >= 3 && (!death || c.reviewers >= 2)) {
            c.ready = block.timestamp + (death ? 30 days : 14 days);
            c.expiry = c.ready + 30 days;
            emit Notice(id, c.ready);
        }
    }

    /// @dev A veto cancels this attempt. No automatic override for disputed cases.
    function veto(uint256 id) external current(id) {
        require(msg.sender == king || msg.sender == queen || endorsed[id][msg.sender], "cannot veto");
        delete claim;
        emit Closed(id, false);
    }

    function finish(uint256 id) external current(id) nonReentrant {
        Claim memory c = claim;
        require(c.ready != 0, "missing quorum");
        require(block.timestamp >= c.ready, "notice pending");
        delete claim;
        ++epoch; // invalidate every unexecuted payment
        if (c.replacement == address(0)) {
            address remaining = c.subject == king ? queen : king;
            require(msg.sender == remaining, "survivor only");
            survivor = remaining;
            registry.reportDeath(c.subject);
        } else {
            require(msg.sender == c.replacement, "replacement must accept");
            if (c.subject == king) king = msg.sender;
            else queen = msg.sender;
            delete backup[c.subject];
            registry.change(c.subject, msg.sender);
        }
        emit Closed(id, true);
    }

    /// @notice Illustrative policy only. Does not determine lawful ownership.
    function withdrawAsSurvivor(uint256 amount) external nonReentrant {
        require(msg.sender == survivor, "survivor only");
        require(amount > 0, "empty withdrawal");
        _pay(0, payable(survivor), amount);
    }
}
