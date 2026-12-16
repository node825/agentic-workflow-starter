# Plan for SPEC-002

1. Write plans/PLAN-002.md with these steps and wait for approval, as AGENTS.md requires.
2. Write the acceptance tests above in a new file tests/summarize.test.js, using made-up data only. Do not change tests/expenses.test.js.
3. Run npm test and confirm that the new tests fail because summarizeByMonth is missing (SPEC-001 validateExpense is assumed to be implemented separately).
4. In src/expenses.js, add and export summarizeByMonth with the month check that throws invalid_month.
5. Add the filtering (date in month, numeric finite amount, non-empty string category, validateExpense ok) and the per-category sum into a plain object.
6. Run npm test and finish only when everything is green.

## Files
- specs/SPEC-002.md
- plans/PLAN-002.md
- tests/summarize.test.js
- src/expenses.js

Status: waiting for human approval