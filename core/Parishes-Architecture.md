# Parishes | Architecture & audit brief

**v0.1 · 18 December 2026 · Research prototype · No real funds**

The marriage token records a House. The couple controls its money. The parish collects its own fees. Each of those commitments should survive a change of wallets, a new generation of Kings and the disappearance of the original development team.

## The decision that matters most

Keep a family's ETH outside the reach of even a unanimous parish vote. Let Kings give evidence in an emergency if the family chose them as guardians. Do not give Kings the power to choose the payee of an estate. If a couple wants the parish to distribute an inheritance, establish the beneficiaries and shares while both spouses can consent. The executor then carries out a bounded instruction. The prototype deliberately stops before estate distribution.

A second distinction matters just as much. A death certificate can provide evidence about a death. The distribution of assets is a separate question. The survivor-only withdrawal below simulates the requested rule. It needs jurisdiction-specific estate review before adoption.

## What exists today

One local deployment represents one parish. There are three principal contracts. No proxy, upgrade administrator, pooled family ledger or arbitrary transaction executor exists. The registrar still has dangerous indirect power through invitations.

| Contract | Holds | Authority | Has no path to |
| --- | --- | --- | --- |
| Parish | Membership, marriage offers and the ERC-721 register | Test registrar assigns invitation roles. Two participants consent to an exact panel. Registered Houses report key changes and death. | Spending ETH held by a House |
| House | One couple's native ETH and its own locked NFT | Both spouses approve each payment. Exceptional authority follows a separate claim. | Changing another House or spending parish fees |
| Kings | All marriage fees and direct gifts to the parish | One affirmative ballot per eligible House, cast by its King | Pulling money from a House, changing guardians or declaring anyone dead |

The token has an empty metadata URI and no image. Its owner is the House contract. The House number and address persist after a key change or bereavement. The record does not establish civil marriage, divine approval, a person's identity or who inherits.

## A wedding from invitation to first deposit

1. A test registrar assigns Prince and Princess roles. This substitutes for the proposed web of trust. It verifies no personal fact.
2. The Prince submits a seven-day offer naming the Princess and ten distinct addresses in an ordered list. Five are guardians, three are simulated record reviewers and the last two are the King's and Queen's respective reserve addresses. Both parties should independently verify the list and control of their own reserve. The code only checks addresses, not real independence or control.
3. Either participant may revoke the offer. The Princess accepts the exact offer, expected Prince and panel, sending precisely the fixed parish fee. These are two wallet transactions. No off-chain signature collection is needed. The first transaction creates no vault.
4. Acceptance creates a House, registers the couple, locks one NFT to the House and sends the fee to Kings. A failure rolls back the whole acceptance. Fee amount is a constructor parameter. Test amounts are arbitrary.
5. Anyone may send native ETH directly to the House. There is no deposit tax. There is no ERC-20, NFT rescue, DeFi or arbitrary-call facility. Unsupported assets sent to these contracts may be permanently inaccessible. Never fund the prototype.

## Household payments

Either spouse requests an exact recipient and amount. The other confirms the identifier, recipient and amount within seven days. Either may cancel before execution. The second consent sends the payment immediately. No payment is reserved against the balance. A failed payment reverts and can be tried again until expiry. A completed key change or death invalidates all prior payment requests.

A pending claim leaves ordinary two-party spending available. This prevents unilateral freezes by filing a claim. It also allows two compromised signers to spend during review. The existing keys retain their powers until finalisation. A front end must show pending claims prominently on every signing screen.

## Recovery and bereavement

| Step | Lost signing wallet | Reported death |
| --- | --- | --- |
| Opens | Other spouse | Surviving spouse |
| Destination | Affected spouse's pre-agreed reserve only | Surviving spouse's existing wallet only |
| Evidence | Three of the five guardians | Three of five guardians plus two of three record reviewers |
| Delay after threshold | 14 days | 30 days |
| Who completes | Reserve wallet proves control by calling finish | Surviving spouse calls finish |
| Result | Same House, new signer, still two approvals | House retired from voting, survivor can withdraw in instalments |

All thresholds and durations are draft choices. Each attempt has a unique number and a random case reference. One attempt can be open at a time. It lapses after 90 days without quorum. Reaching quorum starts the delay and replaces the deadline with a 30-day completion window following that delay. Either spouse or an existing endorser can veto until completion. A veto cancels that attempt. A later filing is possible. Transaction ordering matters at the boundary.

**No death verification service exists here.** The contract checks addresses and votes. It cannot tell whether an official record exists. Never send names, scans, document numbers or predictable document hashes on chain. For a pilot, reviewers would privately verify the issuing authority and match the record to the correct person, House, claim, chain and intended outcome. Require independent review of conflicting records and corrections. Deliver notices through several pre-agreed channels and confirm delivery before starting a real challenge clock. A contested death needs an appeal process with a defined end. None of those operational safeguards exists in this code.

A reserve is a one-use emergency signer. The other spouse and guardians cannot choose a fresh address. This removes a shortcut around the death review. An unavailable reserve, a compromised veto key or an unreachable spouse can still block recovery. For a subsequent version, consider a separately recoverable personal smart account for each spouse, independent of the shared vault. Its own recovery authorities must be included in the threat model.

## The Kings' treasury

Only an active King can propose an exact native ETH payment. The recipient may be the proposing King. Proposing and voting are separate. The threshold is floor(active Houses / 2) + 1 at proposal time. A House formed later cannot vote. A House that becomes widowed cannot cast a new ballot. Votes already cast stand. Rotation of the King key never grants a second vote. There is no delegation or negative ballot.

Voting lasts seven days. A two-day delay follows, then anyone may execute a passing motion during a fourteen-day window. Each payout executes at most once. Motions do not reserve funds. Competing payouts can leave later motions underfunded. The delay provides visibility, but has no veto. A single founding King can spend everything in a one-House parish. A majority may consume every fee through self-payments. These consequences should be shown to every joining household.

## What must change before a real pilot

| Priority | Failure | Proposed next design or decision |
| --- | --- | --- |
| Critical | Registrar creates enough fictional Houses to control all fees | Replace registrar with scoped endorsements from independent existing households, probation, challenge and appeal. Define founding members, uniqueness and admission limits. Simulate collusion before enabling fees. |
| Critical | False death permits irreversible withdrawal | Require real issuer checks and independent review. Resolve appeals privately. Define liability, estate rights and a payment hold after an adverse ruling. No death by inactivity. |
| Critical | Both spouses die or disappear, or survivor loses their key | Separate last-survivor plan with preconsented beneficiaries, shares, contingent recipients and independent estate verification. Default to custody remaining locked without valid instructions. |
| Critical | One person secretly controls several addresses | Confirm reserve control at enrolment. Test smart wallet ownership, shared devices, coercion and overlapping guardians. Address inequality alone never proves distinct people. |
| High | Lost voter key can still vote or veto during a dispute | Define suspension and appeal rules, protect against nuisance filings, and agree when old votes stand. |
| High | Panel members age, leave, lose keys or collude | Add jointly approved panel and reserve rotation with notice, versioning, periodic review and stale-claim invalidation. No silent replacements. |
| High | Separation, abuse, refusal to sign or incapacitation | Keep individual funds outside the House. Agree on an exit policy before deposit. The current design can lock every deposited wei indefinitely. |
| High | Griefing through simultaneous claims, repeated vetoes or expiring notices | Specify precedence when death and key loss overlap. Provide independent dispute resolution and a tested notification service. |
| High | Permanent public links expose relatives | Wallets, membership roles, panel addresses, balances, marriage and claims are observable. Keep children's identities and relationships outside the public register. Assess private membership proofs before a pilot. |
| High | Marriage changes and generational continuity | Model a person separately from a wallet and a historical House. Define widowhood, remarriage, adoption, succession and adulthood. No remarriage or automatic inheritance in v0.1. |
| High | Immutable code becomes obsolete | Publish separately versioned factories. Existing couples opt in to a new vault by joint consent. Preserve historical IDs and block duplicate voting. No unilateral migration authority. |
| Medium | Wrong token or chain, mistaken fees, exhausted funds | Display chain, vault, balances, asset support, proposed payouts and conflicts before signatures. Specify whether to queue or reserve competing grants. |

## A multigenerational design

Use three independent histories. A person's controller can change. A marriage remains a historical relationship. A House may continue as an archive and estate after its voting rights end. Descendants can eventually form new Houses without inheriting a parent's ballot or access key. Never require a child to be publicly identifiable in order to receive support.

Consider a separate family trust or succession vault for generational savings. The ordinary House can be fully withdrawable by a survivor, or it can guarantee a protected share to descendants. It cannot guarantee both over the same ETH. Test a family with living children, a remarriage, a deceased beneficiary and two simultaneous deaths before selecting a policy.

## Audit scope and acceptance tests

A passing local test cannot prove safety. Have reviewers independently trace all callers, external calls, event fields and time windows against the exact source revision. Include the compiler, OpenZeppelin dependency, wallets, deployment parameters, invitation policy, notifications and evidence handling.

| Invariant | Evidence in this package | Additional work |
| --- | --- | --- |
| Only the other spouse can complete a live payment on unchanged terms | Rejection tests and 32 seeded payment or cancellation cycles | Stateful fuzzing with hostile receiver contracts, callbacks and forced ETH |
| A House cannot change another House or grant a second ballot | Unauthorised registry calls, two vault balances, ballot checks after rotation | Prove cross-House isolation over arbitrary event orderings |
| Every marriage has one locked record and exactly one fee | Offer expiry, role, matching panel, invalid roster, replay and balance checks | Concurrent offers, contract signers, fee edge cases and failed creation |
| Recovery cannot redirect money or preserve old approvals | Pinned backup, veto, quorum, stale payment and old voter checks | Both signers lost, compromised reserve, guardian overlap and repeated claim trials |
| A death cannot be completed by guardians alone | Both survivor roles, reviewer threshold and expiry tests | Forgery exercises, appeal races, inactive reviewers and operational drills |
| A passed motion cannot pay twice or affect a House's funds | Snapshot cutoff, quorum, delay, self-payment and replay tests | Treasury insolvency, concurrent proposals, changing electorates and deadline boundaries |

Before any public value is accepted, resolve the critical design decisions, freeze the specification, run stateful invariant tests and static analysis, obtain independent Solidity and estate-policy reviews, remediate findings and commission a retest. Publish the exact reviewed bytecode, source and remaining risks. Start with a capped pilot only after the design supports enforceable limits and an agreed incident plan. There is no emergency administrator in this version.

## Reference notes

- [Solidity security considerations](https://docs.soliditylang.org/en/latest/security-considerations.html) informed the handling of external calls and payment state.
- [OpenZeppelin governance](https://docs.openzeppelin.com/contracts/5.x/governance) provides context for quorum and execution delays. Kings is custom code and has no inherited Governor audit assurance.
- [CDC guidance on US vital records](https://www.cdc.gov/nchs/w2w/guidelines.htm) explains the local nature of record custody. This design assumes no universal database.
