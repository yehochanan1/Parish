# Parish v0.2 | Proposed implementation specification

**Review draft.** The constitution records the founder’s decisions. This document separates those rules from proposed procedures. The Solidity in this branch still implements v0.1 custody and voting. No implementation should accept real deposits until the outstanding decisions, independent reviews and operational drills are complete.

## 1. Identity, marriages and the ballot

Use a permanent person ID with a replaceable controller, a separate ID per marriage, and one vote per eligible person per motion. A new controller inherits the existing voting history and sanctions. A second marriage never creates a second ballot. A spouse's death is an event on the person, applicable across all their marriages. Closing a marriage leaves its historical record intact.

| Event | Required effect | Must remain separate |
| --- | --- | --- |
| Parents register a dependent | State 0, linked to the House of origin | No invitation, marriage or vote |
| Independent admission or qualifying transition | State 1, Prince or Princess with personal wallet control | No inherited expulsion |
| Marriage initiated | Both parties agree to identical terms and a distinct King, Queen or founding developer witnesses | No self-witness, including a second wallet |
| Marriage completed | State 2, all earlier invitation rights retained | One additional marriage cannot increase vote count |
| Widowhood | A widowed King retains his ballot if otherwise eligible. A widowed Queen may remarry | A new marriage grants no authority over an earlier treasury |
| Confirmed divorce in any marriage | Zero council and common treasury votes for that King even with other wives | An allegation has no such effect. Remarriage cannot reset a valid finding |
| Parish expulsion | Revoke parish privileges after the required high threshold | No automatic dissolution, forfeiture or sanction on children |

**Proposed voting mechanics.** Count unique eligible Kings at the start of a motion. Exclude later entrants. Recheck eligibility at ballot time. Record ballots by person ID. A valid ballot cast before a later disqualification stands for that motion unless the council chooses a different finality rule. A deceased King casts no future vote. Confirm finality, recusals, quorum and appeal rules before implementation.

## 2. Exit and succession

**Proposal for review.** At formation require both parties to sign one versioned plan per marriage. Bind the House, chain, parties, exit shares, protected share, named heirs, fallback order, custodians, review authority and notice policy. Require both spouses for amendments. Require a separate vault per marriage. No implicit rights over another marriage’s balance. Preserve the latest undisputed plan during any proceeding.

| Trigger | Who may begin | Effect before a final decision | Proposed settlement |
| --- | --- | --- | --- |
| Mutual exit | Both spouses | Invalidate pending payment approvals when both agree | Apply the signed plan. Closing a vault alone does not establish divorce |
| Refusal or prolonged disappearance | Either spouse or nominated representative | Start notice and independent review. No unilateral payout or presumption of death | After appeal, allow only the agreed exit split if the specified conditions are met |
| Lost controller | Affected party via independent recovery channel or other spouse | Verify continuity with existing person ID | Replace one signer, invalidate stale requests, preserve ownership |
| First death | Survivor, nominated executor or guardian | Notify subject, reserve controller and affected Houses. No expanded access while contested | Apply survivor terms only after review and appeal |
| Both deaths, including simultaneous loss | Named executor, guardian or documented beneficiary representative | Verify both deaths independently. Hold the estate when a second report arrives before the first settles | Route the remainder under the succession plan without requiring a living spouse or developer |

No report by itself grants custody or freezes ordinary payments. A hold on disputed assets requires independent authorisation, a defined expiry and an appeal path. A second report must not enable indefinite unilateral freezes. If both deaths are confirmed together, processing them in either order must produce identical allocations. A completed survivor withdrawal before a later death cannot be undone.

**Owner decisions required.** Choose whether the original divorce forfeiture rule survives, who can certify a divorce, what counts as abandonment and how to handle deadlock with no reachable reviewer. A council that could receive the proceeds should not also decide the transfer. Council expulsion must never be accepted as evidence of divorce. No discretionary council sweep.

Choose between full survivor access and a protected share for children. Full access leaves only the remainder for heirs. Decide whether a joint designation overrides firstborn priority, how to determine priority across Houses, and what to do with minors, deceased heirs, unavailable keys, disputes, late deposits and no living beneficiary. Treat a caretaker’s authority, beneficial ownership and voting rights separately. Test the payout sum including rounding, reject repeated claims, and keep each beneficiary able to claim independently.

## 3. Retiring the registrar and preventing invented dependents

**Proposal for review.** Keep invitations separate from endorsements. A Prince or King invites a Prince. A Princess or Queen invites a Princess. Ordinary entrants start in state 1. Before activation require endorsements from independent established Houses and evidence of unique personhood. Count distinct endorsing persons and Houses. Several wives of one King cannot provide independent endorsements through that King. Exclude the originating House, applicant, sponsor and conflicted reviewers. Endorsements must bind the applicant, action, expiry and admission round.

Parents may record a dependent privately. No parental declaration, number of wallets or passage of time by itself proves a unique person. At independence require control of a wallet and independent eligibility verification, including a route without parental cooperation. Children of expelled Houses can start afresh. A wallet change must not let an expelled adult start again. No identifying child records on a public ledger.

The developer may seed the network only during a bounded founding period. Cap founding admissions, require a public record of the transition and retire all special authority irreversibly. Test loss of the founder before and after retirement. Do not let a falling population restore developer privilege. The founding cap, fallback, endorsement threshold, independence criteria and privacy-preserving uniqueness method are unresolved. Endorsements alone do not prove uniqueness.

## 4. Death evidence and independent appeal

**Proposal for review.** Record an opaque case ID and scope attestations to the person, claim type, affected Houses, evidence version and chain. Keep documents and personal evidence off chain. Independent reviewers must verify the issuing authority and correct person. Neither claimant nor payout recipient can certify their own claim.

1. File a report. Distinguish incapacity, missing keys, absence and death.
2. Record verified evidence and attempted notice through previously enrolled independent channels. Failure to deliver routes to review. Silence alone cannot count as consent.
3. Start the challenge period after the required notice finding. Allow an objection through a reserve signer, independent guardian or off-chain identity process even when the primary key is gone.
4. A dispute suspends exceptional powers pending a separate appeal panel. Define deadlines, replacement reviewers, conflicting official records and corrections before activation.
5. After finality and a separate payout hold, settle only to pre-authorised recipients. Retire earlier approvals and disallow duplicate settlement across cases.

**Release gates.** No real funds until review independence, actual notice delivery, challenge duration, emergency limits, jurisdiction-specific estate review and the fate of a permanently disputed balance are settled. A simulation of signatures cannot validate a real death certificate.

## 5. Mandatory future tests

These are specification cases, not passing tests of v0.1.

- Four marriages give one vote. A fourth-wife divorce yields zero, even after controller rotation. Widowhood alone gives one. A second wallet cannot witness its own wedding.
- Two parents registering twelve fictional dependents create zero additional votes. An independently verified child of expelled parents can still join.
- A missing-key subject can challenge a false report. Conflicted reviewers cannot supply quorum. No funds move while an appeal is open.
- Two deaths reported in reverse order produce identical shares. A minor cannot be deprived by replacing the caretaker. No heir inherits an extra council vote.
- A hostile majority cannot access a House by expulsion. An abandoned spouse can invoke the agreed exit process without the developer. Test no reachable reviewer and a vacancy on the appeal panel.
