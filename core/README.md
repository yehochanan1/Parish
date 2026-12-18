# Parishes Core v0.1

Local research only. Read Parishes-Architecture.md first. No deployed contracts, private keys, RPC credentials or wallet connections are required. Never submit real records or funds.

## Reproduce

Tested on Linux x86-64 with Node 24.24 and npm. In the extracted folder run

```sh
npm ci --ignore-scripts --no-fund --no-audit
npm test
npm audit
```

The first and last commands need npm registry access. The suite compiles with solc-js 0.8.35, optimizer 200, via IR, Shanghai, then starts its own temporary Anvil 1.7.1 process on a loopback port using disposable test accounts. It advances simulated time. No existing node is needed. The test launcher targets Linux or macOS with the platform-specific optional binary installed. Constructors require chain ID 31337. This is a guard against accidental use, not authentication.

- contracts/Parish.sol contains the mock invitation registry, marriage factory and locked ERC-721.
- contracts/House.sol implements the native ETH wallet and exceptional claims.
- contracts/Kings.sol implements the fee treasury and ballots.
- test.cjs contains deployment and scenario tests. Negative cases use simulated calls and assert an EVM call exception. They do not establish the exact reason for every revert.
- results.txt and dependency-scan.json capture the local run. npm counts known dependency advisories and does not examine Solidity logic.
- SHA256SUMS identifies the reviewed files for later comparison.

No independent security audit, legal review, fuzz campaign or formal verification has taken place.
