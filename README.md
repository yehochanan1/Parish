# Parishes

**The picture is the family.**

[Visit Parishes](https://parishes-households.feytuna1024.chatgpt.site) · [Try the demo (test ETH)](https://parishes-households.feytuna1024.chatgpt.site/house.html) · [v0.2 specification](docs/Protocol-v0.2.md) · [Constitutional draft](docs/Constitution.md) · [Open design questions](docs/Decisions.md) · [Original diagrams](docs/Parishes-Rulebook-Map.pdf)

Parishes explores how a husband and wife could record a covenant before our Heavenly Father, keep a shared treasury and serve their neighbours through one council on Ethereum. The proposed marriage NFT has no picture attached. The family creates that picture over a lifetime.

## Economic philosophy

> Parishes is designed to reward those who add to the community, establish households, raise children, preserve inheritances and accept responsibility for others.
>
> Its founder shall surrender his extraordinary authority. Its treasury shall belong to its community. Its households shall endure beyond their founders.
>
> The measure of its success shall be what remains for the generations to come.

## Try a wedding

Open [Try the demo (test ETH)](https://parishes-households.feytuna1024.chatgpt.site/house.html). Play both spouses, make a deposit, then approve or cancel a gift to a neighbour. The page runs the compiled contracts locally in your browser. It uses fictional accounts and test ETH. No wallet is needed. The village survives reloads in this tab. Choose Start over to clear it.

## What works today

**Unaudited local prototype. Never send real funds.** The v0.1 Solidity contracts demonstrate a two-party marriage, locked NFT, household vault, separate fee treasury, council votes and simulated exceptional claims. They use a test registrar and simulated reviewers. They cannot verify identity, kinship or death.

The [current draft](docs/Constitution.md) describes the intended rules. In particular, **any confirmed divorce disqualifies a King from the main council and treasury vote, even if other marriages continue**. A widowed King retains his vote. The prototype still permits one House per address and ends voting on either death. Neither divorce nor succession is implemented. The earlier planning documents record the evolution of the design.

## Start here

| Resource | Contents |
| --- | --- |
| [Contracts and tests](core/) | v0.1 logic, pinned dependencies, local test runner and checksums |
| [Architecture and audit brief](core/Parishes-Architecture.md) | Trust assumptions, emergency procedures and review scope |
| [Benchmarks](docs/Benchmarks.md) | Deployment costs and the experimental minimal proxy comparison |
| [Website](site/) | Illustrated landing page and sing-along hymn |
| [Browser demo source](lab/) | Local Ethereum engine, page controls, build and tests |
| [Archive](archive/) | Original core ZIP and uncompressed recording |
| [Creative sources](tools/) | Music synthesiser and historical diagram generator |

For Linux with Node 24 and npm, run the following from the repository root.

```sh
cd core
npm ci --ignore-scripts --no-audit --no-fund
npm test
```

The test runner creates a disposable local Ethereum instance. See [setup notes](core/README.md). Do not put personal records, addresses of real children, death certificates, keys or seed phrases in this repository, its issues or any test fixture.

Reviewers can help most by testing the three open questions with fictional families. Describe the starting state, who has authority, the disputed event, the intended outcome and what should happen on appeal.
