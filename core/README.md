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
- test.cjs contains deployment and scenario tests. Negative cases check the EVM exception and its exact reason.
- results.txt and dependency-scan.json capture the local run. npm counts known dependency advisories and does not examine Solidity logic.
- SHA256SUMS identifies the reviewed files for later comparison.

No independent security audit, legal review or formal verification has taken place.

## Review checks

The push and pull request workflow runs all three entry points against Shanghai. The gas scripts reuse test.cjs. Only the experimental clone applies clone-fixture.cjs. The original archived package retains the initial scripts and bytecode.

- Run `node test.cjs --fuzz` for the scenarios and a fresh 128-step sequence of contract calls. Replay with `FUZZ_SEED=2465303080 FUZZ_RUNS=128 node test.cjs --fuzz`. The model checks balance conservation, recipient totals, isolation, cancellation and replay. It does not fuzz succession or establish security.
- Run `node gas.cjs` and `node clone.cjs` for the logs. The explicit revert strings increase code size. See [benchmarks](../docs/Benchmarks.md).
- With Python 3.12 in a virtual environment install `pip install slither-analyzer==0.11.3 crytic-compile==0.3.11`. Run `node scan.cjs && python scan.py`. The compiler writes a local Hardhat-format build record. The scanner requires the three named contracts and fails on high-impact findings. Review every lower-impact finding in the output too.
- The local scan flagged the strict equality of the proposed and accepted panel hashes at medium impact. Exact equality is intentional. The test suite rejects reordered panels. Lower-impact items include timestamp checks, event ordering and low-level transfers. The scanner cannot certify social or estate policy.
