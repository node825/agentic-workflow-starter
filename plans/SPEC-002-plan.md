# Plan for SPEC-002

1. Write the plan in plans/PLAN-002.md and wait for approval, as AGENTS.md requires.
2. Write failing tests in the new file tests/summarize.test.js, covering every acceptance test above. Do not touch tests/expenses.test.js. The tests use the real validateExpense, so they need SPEC-001 to be implemented.
3. Run npm test and confirm that the new tests fail because summarizeByMonth does not exist yet.
4. Add and export summarizeByMonth in src/expenses.js, with no change to validateExpense. First check the month format and throw an Error with code invalid_month. Then, for each expense, skip it if the category is missing or empty, the amount is not a number, the date is not in the month, or validateExpense does not return ok. Add the amounts of the remaining expenses to a plain object.
5. Run npm test and make sure everything passes, including the existing tests.
6. Check that no npm package was added and that all example data in the tests is made up.

## Files
- specs/SPEC-002.md
- plans/PLAN-002.md
- tests/summarize.test.js
- src/expenses.js

Status: waiting for human approval