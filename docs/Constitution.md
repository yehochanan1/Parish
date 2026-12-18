# Constitutional draft | v0.2

This document states intended behaviour. It supersedes older design notes where they conflict. The v0.1 contracts remain a historical implementation. No rule here establishes civil status or resolves legal ownership.

## One parish

There is one main council and one common treasury, previously called the Dev Treasury. Kings may pool resources for a shared purpose without establishing independent parishes. The developer helps initialise the network and should become unnecessary after a few dozen Kings have married. The exact retirement trigger remains open. The final design must work even if the developer disappears early.

## People and Houses

| State | Entry | Rights |
| --- | --- | --- |
| 0 · Dependent | A King and Queen jointly register a child | A possible successor to the originating House. No independent invitation or ballot. |
| 1 · Independent | Invited adult or dependent assuming control of a personal wallet | A Prince can invite Princes. A Princess can invite Princesses. Cross-invitations are excluded. |
| 2 · Married | Both parties consent and a third party witnesses | A King retains the Prince’s rights and a Queen retains the Princess’s rights. Both may jointly register dependents and manage household payments. |

The ideal is a lifelong marriage between one man and one woman. The protocol must also handle multiple wives and divorce. A wedding requires one additional witness at initiation, either another King, another Queen or the developer wallet during founding. Neither spouse may witness their own marriage. A widowed Queen can remarry.

## Governance and discipline

One eligible King has one vote across all marriages. In the absence of other disqualifications, widowhood preserves the vote. Any confirmed divorce disqualifies the King from the main council and all votes directing the common treasury. If his fourth marriage ends in divorce and three marriages continue, he has zero votes. A fresh wallet or another marriage cannot erase that history. A disputed allegation is distinct from a confirmed divorce. Define finality, corrections and the treatment of ballots already cast before implementation.

The common treasury collects fees. Kings may approve payments to themselves. A high council threshold is required for dismissing a person or House for hostility or knowingly evil conduct. Evidence standards, conflicts of interest, quorum, thresholds and appeals remain open. Earlier percentage examples are proposals only.

Blacklisting applies to parish participation. It does not dissolve a marriage, seize its funds or transfer control of a vault. A dependent of a blacklisted House can start independently as a Prince or Princess without inherited sanctions or a starting allocation. Inheritance eligibility is a separate question.

## Custody

Anyone can deposit. Ordinary withdrawals require both spouses. A confirmed death allows the survivor to act alone. If both parents die, a dependent of that House may succeed to its treasury. Firstborn priority and the power to designate an heir must be reconciled. A marriage record alone grants no access to a spouse’s previous treasury.

The earlier divorce proposal included closing the House, barring both parties and transferring assets to the common treasury. These consequences require further review. The King’s loss of voting rights is settled. No council power to confiscate funds is implemented. Recovery should restore access without allowing decision-makers to redirect assets to themselves.

## Proposed governance test cases

| Event | Expected main council votes |
| --- | --- |
| One King with four current wives | 1 |
| One of those marriages ends in confirmed divorce | 0 |
| The same King changes wallet or remarries | 0 |
| Last wife dies, with no divorce or blacklist | 1 |
| A widow remarries | No additional ballot for her new husband if he already votes |
| A King is blacklisted | 0, with no automatic change to private custody |
