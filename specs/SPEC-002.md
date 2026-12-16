# SPEC-002: Monthly expense summary by category

summarizeByMonth(expenses, month, today) takes an array of expenses { amount, date, category }, a month string in YYYY-MM format, and today as a YYYY-MM-DD string. It returns a plain object that maps each category to the sum of the amounts of the valid expenses in that month, for example { travel: 80 }. An expense is valid if validateExpense(expense, today) from SPEC-001 returns { ok: true }. The function is added to src/expenses.js. It assumes validateExpense is implemented as SPEC-001 describes. This spec does not implement it.

## Rules
1. month must be a string in YYYY-MM format: four digits, a hyphen, and a month from 01 to 12. Otherwise the function throws an Error whose code property is invalid_month. The month is checked before any expense is looked at, so the error is thrown even when expenses is empty. → invalid_month
2. An expense is counted only if validateExpense(expense, today) returns { ok: true }. today is passed to validateExpense exactly as received, with no change. An expense that validateExpense rejects (invalid_amount, future_date, too_old) is not counted. → not counted
3. An expense is counted only if its date falls in the requested month, meaning the first 7 characters of date equal month. Expenses from other months are not counted. → not counted
4. An expense with no category, or with an empty string as its category, is not counted. → not counted
5. An expense whose amount is not a number (typeof amount is not "number") is not counted. This check is done by summarizeByMonth itself and does not depend on validateExpense. → not counted
6. The total for a category is the plain sum of the counted amounts. No rounding is done. → sum as is, e.g. 0.1 + 0.2 gives 0.30000000000000004
7. The return value is a plain object (not a Map) whose keys are category names and whose values are totals. A category with no counted expense in the month does not appear in it. → plain object
8. When no expense is counted (including an empty list), the function returns an empty object. → {}
9. Assumption: a month with a well-formed shape but an impossible month number, such as 2026-00 or 2026-13, is not valid YYYY-MM and gives invalid_month. → invalid_month
10. Assumption: a month that is not a string (undefined, null, or a number) gives invalid_month. → invalid_month
11. Assumption: a category is used exactly as it is given. It is not trimmed and its case is not changed. A category made only of spaces is a non-empty category and is counted, and "Travel" and "travel" are two different categories. → category kept as is

## Acceptance tests
- **Example from the issue: two travel expenses are summed**: summarizeByMonth([{ amount: 50, date: "2026-12-10", category: "travel" }, { amount: 30, date: "2026-12-05", category: "travel" }], "2026-12", "2026-12-16") → { travel: 80 }
- **Several categories**: summarizeByMonth([{ amount: 50, date: "2026-12-10", category: "travel" }, { amount: 20, date: "2026-12-11", category: "food" }, { amount: 5, date: "2026-12-12", category: "food" }], "2026-12", "2026-12-16") → { travel: 50, food: 25 }
- **Expense from another month is not counted**: summarizeByMonth([{ amount: 50, date: "2026-12-10", category: "travel" }, { amount: 40, date: "2026-11-20", category: "travel" }], "2026-12", "2026-12-16") → { travel: 50 }
- **The same data summed for the other month**: summarizeByMonth([{ amount: 50, date: "2026-12-10", category: "travel" }, { amount: 40, date: "2026-11-20", category: "travel" }], "2026-11", "2026-12-16") → { travel: 40 }
- **Future-date expense is not counted**: summarizeByMonth([{ amount: 50, date: "2026-12-10", category: "travel" }, { amount: 99, date: "2026-12-20", category: "travel" }], "2026-12", "2026-12-16") → { travel: 50 }
- **Expense older than 90 days is not counted, and its category does not appear**: summarizeByMonth([{ amount: 120, date: "2026-05-30", category: "hotel" }], "2026-05", "2026-12-16") → {}
- **Expense with amount 0 is not counted, and its category does not appear**: summarizeByMonth([{ amount: 0, date: "2026-12-10", category: "food" }, { amount: 10, date: "2026-12-10", category: "travel" }], "2026-12", "2026-12-16") → { travel: 10 }
- **Expense with no category is not counted**: summarizeByMonth([{ amount: 50, date: "2026-12-10" }, { amount: 7, date: "2026-12-10", category: "food" }], "2026-12", "2026-12-16") → { food: 7 }
- **Expense with an empty category is not counted**: summarizeByMonth([{ amount: 50, date: "2026-12-10", category: "" }], "2026-12", "2026-12-16") → {}
- **Expense whose amount is a string is not counted**: summarizeByMonth([{ amount: "50", date: "2026-12-10", category: "travel" }, { amount: 8, date: "2026-12-10", category: "travel" }], "2026-12", "2026-12-16") → { travel: 8 }
- **No rounding**: summarizeByMonth([{ amount: 0.1, date: "2026-12-10", category: "food" }, { amount: 0.2, date: "2026-12-10", category: "food" }], "2026-12", "2026-12-16") → { food: 0.30000000000000004 }
- **Empty list gives an empty plain object**: summarizeByMonth([], "2026-12", "2026-12-16") → {} (a plain object: Object.getPrototypeOf(result) === Object.prototype, not a Map)
- **The result is a plain object, not a Map**: summarizeByMonth([{ amount: 50, date: "2026-12-10", category: "travel" }], "2026-12", "2026-12-16") → result instanceof Map is false, and deepEqual(result, { travel: 50 }) is true
- **Month in the wrong format: month and year order, missing zero**: summarizeByMonth([], "2026-1", "2026-12-16") → throws an Error with code "invalid_month"
- **Month in the wrong format: a full date**: summarizeByMonth([], "2026-12-01", "2026-12-16") → throws an Error with code "invalid_month"
- **Month in the wrong format: free text**: summarizeByMonth([{ amount: 50, date: "2026-12-10", category: "travel" }], "December", "2026-12-16") → throws an Error with code "invalid_month"
- **Assumption: month number 13 is invalid**: summarizeByMonth([], "2026-13", "2026-12-16") → throws an Error with code "invalid_month"
- **Assumption: month number 00 is invalid**: summarizeByMonth([], "2026-00", "2026-12-16") → throws an Error with code "invalid_month"
- **Assumption: a month that is not a string is invalid**: summarizeByMonth([], undefined, "2026-12-16") → throws an Error with code "invalid_month"
- **Assumption: categories are not trimmed and are case-sensitive**: summarizeByMonth([{ amount: 10, date: "2026-12-10", category: "Travel" }, { amount: 5, date: "2026-12-10", category: "travel" }, { amount: 3, date: "2026-12-10", category: " travel" }], "2026-12", "2026-12-16") → { Travel: 10, travel: 5, " travel": 3 }

Source: issue #3