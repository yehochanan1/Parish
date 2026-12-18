# Local gas measurements

From core, run `node gas.cjs` or `node clone.cjs` after installing the test dependencies. Both scripts compile for Shanghai and run on a local Osaka VM. The clone script rewrites Solidity in memory for an experimental ERC-1167 comparison. Keep the original source unchanged. The two saved logs contain the function selectors and gas used in transaction order.

| Example | Original | Clone |
| --- | ---: | ---: |
| Deploy parish | 3,115,031 | 3,183,992 |
| Subsequent proposal | 141,638 | 141,638 |
| Subsequent acceptance | 1,525,039 | 613,633 |
| Both wedding calls | 1,666,677 | 755,271 |
| ETH deposit | 22,474 | 25,131 |

Gas units vary by state. Multiply by gas price in gwei and divide by one billion for ETH. Figures exclude the parish fee, invitations and off-chain expenses. The experiment trades lower creation costs for shared implementation risk and some higher call costs. No audit has been conducted.

[Original log](../core/gas-baseline.txt) · [Clone log](../core/gas-clone.txt)
