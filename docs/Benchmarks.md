# Local gas measurements

From core, run `node gas.cjs` or `node clone.cjs` after installing the test dependencies. Both scripts compile for Shanghai and run on a local Shanghai VM. The clone script rewrites Solidity in memory for an experimental ERC-1167 comparison. Keep the original source unchanged. The two saved logs contain the function selectors and gas used in transaction order.

| Example | Original | Clone |
| --- | ---: | ---: |
| Deploy parish | 3,643,905 | 3,713,437 |
| Subsequent proposal | 141,671 | 141,671 |
| Subsequent acceptance | 1,711,696 | 613,621 |
| Both wedding calls | 1,853,367 | 755,292 |
| ETH deposit | 22,474 | 25,131 |

Gas units vary by state. Multiply by gas price in gwei and divide by one billion for ETH. Figures exclude the parish fee, invitations and off-chain expenses. The experiment trades lower creation costs for shared implementation risk and some higher call costs. No audit has been conducted.

[Original log](../core/gas-baseline.txt) · [Clone log](../core/gas-clone.txt)
