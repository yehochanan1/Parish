# Household demo

This page runs the v0.1 contracts in a fresh EthereumJS VM with chain ID 31337. The UI chooses fictional callers directly. There are no real wallet signatures, transaction fees, or RPC calls. Treat this as a guided example of the contract calls. Time, mining and consensus are outside the demo. No real network is supported.

Install the core dependencies first. From this directory with Node 24 run

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm test
node bundle-test.js
```

The compiler reads ../core/contracts, writes a temporary compiled.json and bundles the page into ../site/house.js. The first test exercises the VM. The second uses a minimal DOM fixture to check the built page controls. For a local preview run `python3 -m http.server 8000 --bind 127.0.0.1 --directory ../site` and open [Try the demo (test ETH)](http://127.0.0.1:8000/house.html).

Use only fictitious examples. The browser acts for both spouses. The page does not check the identity or consent of a real person. The interface covers proposal, acceptance, deposit, request, cancellation and confirmation. The main council, exceptional claims and future constitutional rules are out of scope.

A tab stores its simulated actions in session storage and replays them after reload. Start over clears that history. Each person starts with 1 test ETH and contributes 0.001. The Princess pays 0.005 on acceptance. Either parent may request a gift. The other must approve it and pays a simulated flat gas charge of 0.0001. Token and NFT balances are local examples. Sales are application-level simulations, with no token contract or live exchange.
