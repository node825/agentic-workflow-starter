# Plan for SPEC-002

1. Write the plan in plans/PLAN-002.md and wait for approval (per AGENTS.md).
2. Write the failing tests for all rules and acceptance tests in a new file tests/summary.test.js, without touching tests/expenses.test.js.
3. Run npm test and confirm the new tests fail for the right reason (summarizeByMonth is not defined yet).
4. Add summarizeByMonth to src/expenses.js: validate month first, then loop over the expenses, skipping those in other months, with a bad category or amount, or rejected by validateExpense(expense, today), and sum the rest into a plain object.
5. Run npm test until it is green (this requires validateExpense from SPEC-001 to be implemented).
6. Check that no existing test was changed and no npm package was added.

## Files
- specs/SPEC-002.md
- plans/PLAN-002.md
- tests/summary.test.js
- src/expenses.js

Status: waiting for human approval