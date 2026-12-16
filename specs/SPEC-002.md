# SPEC-002: Monthly expense summary by category

summarizeByMonth(expenses, month, today) takes an array of expenses { amount, date, category }, a month string in YYYY-MM format, and today as a YYYY-MM-DD string (the same reference date used by validateExpense in SPEC-001). It returns a plain object that maps each category to the sum of the amounts of the valid expenses in that month, for example { travel: 80 }. If month is not valid it throws an Error whose code is invalid_month. The spec assumes validateExpense from SPEC-001 is already implemented; implementing it is not part of this task. Existing tests are not changed.

## Rules
1. The function returns a plain object (not a Map) whose keys are categories and whose values are the sum of the amounts of the counted expenses in that category for the given month. → e.g. { travel: 80 }
2. If month is not in YYYY-MM format, the function throws an Error with code invalid_month. The month is checked first, before any expense is looked at, so this happens even when the expenses array is empty. → invalid_month
3. Assumption: the error code is exposed as the `code` property of the thrown Error (error.code === "invalid_month"). → error.code === "invalid_month"
4. Assumption: a valid month is exactly 4 digits, a hyphen, and a month number from 01 to 12. Values such as 2026-13, 2026-00, 2026-1, 2026-12-01, an empty string, or a non-string value are invalid. → invalid_month
5. An expense is counted only if validateExpense(expense, today) returns { ok: true }. today is passed to validateExpense exactly as received. An expense that fails validation (invalid_amount, future_date, too_old) is not counted. → expense not counted
6. An expense belongs to the month only if its date is a string that starts with the month followed by a hyphen (for example date 2026-12-10 belongs to month 2026-12). Expenses from other months are not counted. → expense not counted
7. An expense with no category, an empty-string category, or a category that is not a string is not counted. → expense not counted
8. An expense whose amount is not a number (typeof amount is not "number", for example the string "50") is not counted. → expense not counted
9. A category with no counted expense in the month does not appear in the result. If nothing is counted (including an empty expenses array), the result is an empty object. → {}
10. No rounding: amounts are summed as they are with ordinary JavaScript addition. → e.g. 0.1 + 0.2 gives 0.30000000000000004

## Acceptance tests
- **Two travel expenses in the month are summed**: summarizeByMonth([{ amount: 50, date: "2026-12-10", category: "travel" }, { amount: 30, date: "2026-12-01", category: "travel" }], "2026-12", "2026-12-16") → { travel: 80 }
- **Several categories are summed separately**: summarizeByMonth([{ amount: 50, date: "2026-12-10", category: "travel" }, { amount: 20, date: "2026-12-11", category: "food" }, { amount: 5, date: "2026-12-12", category: "food" }], "2026-12", "2026-12-16") → { travel: 50, food: 25 }
- **Result is a plain object, not a Map**: Object.getPrototypeOf(summarizeByMonth([], "2026-12", "2026-12-16")) === Object.prototype → true
- **Month in the wrong format throws invalid_month**: summarizeByMonth([], "2026/12", "2026-12-16") → throws an Error with error.code === "invalid_month"
- **Month is checked before the expenses, even with valid expenses**: summarizeByMonth([{ amount: 50, date: "2026-12-10", category: "travel" }], "12-2026", "2026-12-16") → throws an Error with error.code === "invalid_month"
- **Assumption: month number 13 is invalid**: summarizeByMonth([], "2026-13", "2026-12-16") → throws an Error with error.code === "invalid_month"
- **Assumption: a full date is not a valid month**: summarizeByMonth([], "2026-12-01", "2026-12-16") → throws an Error with error.code === "invalid_month"
- **Assumption: a non-string month is invalid**: summarizeByMonth([], undefined, "2026-12-16") → throws an Error with error.code === "invalid_month"
- **Expense with amount 0 is not counted (invalid_amount)**: summarizeByMonth([{ amount: 0, date: "2026-12-10", category: "travel" }, { amount: 40, date: "2026-12-10", category: "food" }], "2026-12", "2026-12-16") → { food: 40 }
- **Future expense in the month is not counted (future_date)**: summarizeByMonth([{ amount: 40, date: "2026-12-20", category: "travel" }, { amount: 15, date: "2026-12-16", category: "travel" }], "2026-12", "2026-12-16") → { travel: 15 }
- **Too old expense is not counted (too_old)**: summarizeByMonth([{ amount: 40, date: "2026-05-30", category: "travel" }], "2026-05", "2026-12-16") → {}
- **Older month that is still within 90 days is counted**: summarizeByMonth([{ amount: 10, date: "2026-09-20", category: "food" }], "2026-09", "2026-12-16") → { food: 10 }
- **Expenses from other months are not counted**: summarizeByMonth([{ amount: 50, date: "2026-11-30", category: "travel" }, { amount: 30, date: "2026-12-01", category: "travel" }], "2026-12", "2026-12-16") → { travel: 30 }
- **Expense with no category is not counted**: summarizeByMonth([{ amount: 50, date: "2026-12-10" }, { amount: 30, date: "2026-12-10", category: "travel" }], "2026-12", "2026-12-16") → { travel: 30 }
- **Expense with an empty category is not counted**: summarizeByMonth([{ amount: 50, date: "2026-12-10", category: "" }], "2026-12", "2026-12-16") → {}
- **Expense with a non-numeric amount is not counted**: summarizeByMonth([{ amount: "50", date: "2026-12-10", category: "travel" }, { amount: 30, date: "2026-12-10", category: "travel" }], "2026-12", "2026-12-16") → { travel: 30 }
- **A category with no valid expense does not appear**: summarizeByMonth([{ amount: -5, date: "2026-12-10", category: "lodging" }, { amount: 20, date: "2026-12-10", category: "food" }], "2026-12", "2026-12-16") → { food: 20 }
- **Empty expenses array gives an empty object**: summarizeByMonth([], "2026-12", "2026-12-16") → {}
- **No rounding of amounts**: summarizeByMonth([{ amount: 0.1, date: "2026-12-10", category: "food" }, { amount: 0.2, date: "2026-12-10", category: "food" }], "2026-12", "2026-12-16") → { food: 0.30000000000000004 }

Source: issue #10