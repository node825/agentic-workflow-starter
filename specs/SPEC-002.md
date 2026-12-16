# SPEC-002: Monthly expense summary by category

Function summarizeByMonth(expenses, month, today), exported from src/expenses.js next to validateExpense. Inputs: expenses is an array of { amount, date, category }; month is a string in YYYY-MM format; today is a YYYY-MM-DD string, passed as is to validateExpense from SPEC-001 (assumed implemented, not part of this spec). Output: a plain object (not a Map) that maps each category to the sum of the amounts of the valid expenses of that category in that month, for example { travel: 80 }. If month is not in YYYY-MM format, it throws an Error with code invalid_month.

## Rules
1. A month that is not in YYYY-MM format makes the function throw an Error whose code property is invalid_month. The month is checked before the expenses are looked at, so it throws even when expenses is empty. → throws Error with code invalid_month
2. Assumption: a valid month is a string of the form YYYY-MM where MM is 01 to 12. Strings like 2026-13 and 2026-00, a full date like 2026-12-01, a non-padded month like 2026-1, and values that are not strings are all invalid. → invalid_month
3. Assumption: the thrown error is a standard Error whose message is also invalid_month, so it can be checked as error.code === 'invalid_month'. → error.code === 'invalid_month' and error.message === 'invalid_month'
4. An expense belongs to the requested month when its date is a YYYY-MM-DD string whose first 7 characters equal month. Expenses from other months are not counted. → only expenses whose date starts with month are summed
5. Assumption: an expense whose date is not a string in YYYY-MM-DD format is not counted, and validateExpense is not called for it. → expense ignored
6. An expense is counted only if validateExpense(expense, today) returns { ok: true }. today is passed unchanged. An expense that is rejected (invalid_amount, future_date, too_old) is not counted. → rejected expense ignored
7. An expense whose amount is not a number is not counted. Numeric strings such as '50' are not numbers. → expense ignored
8. Assumption: NaN and Infinity are not valid amounts, so an expense with such an amount is not counted. The same applies to an array entry that is not an object (null, for example): it is ignored and does not throw. → expense ignored
9. An expense with no category, or with an empty category (empty string), is not counted. A category that is not a string is also not counted. → expense ignored
10. Assumption: categories are used exactly as given, with no trimming and no case change, so 'Travel' and 'travel' are two different categories. → separate keys for 'Travel' and 'travel'
11. Amounts of the counted expenses in the same category are added together as they are, with no rounding. → plain sum, e.g. 0.1 + 0.2 gives 0.30000000000000004
12. A category with no counted expense in the month does not appear in the result. If nothing is counted, the result is an empty object. → {}
13. The function returns a plain object, not a Map, and does not change the expenses array or the expenses in it. → plain object

## Acceptance tests
- **Two travel expenses in the same month are summed**: summarizeByMonth([{ amount: 50, date: '2026-12-01', category: 'travel' }, { amount: 30, date: '2026-12-10', category: 'travel' }], '2026-12', '2026-12-16') → { travel: 80 }
- **Several categories are separated**: summarizeByMonth([{ amount: 50, date: '2026-12-01', category: 'travel' }, { amount: 20, date: '2026-12-05', category: 'food' }, { amount: 30, date: '2026-12-10', category: 'travel' }], '2026-12', '2026-12-16') → { travel: 80, food: 20 }
- **Expense from another month is not counted**: summarizeByMonth([{ amount: 40, date: '2026-11-30', category: 'travel' }, { amount: 10, date: '2026-12-01', category: 'travel' }], '2026-12', '2026-12-16') → { travel: 10 }
- **Future-dated expense is rejected by validateExpense and not counted**: summarizeByMonth([{ amount: 25, date: '2026-12-17', category: 'food' }], '2026-12', '2026-12-16') → {}
- **Expense with amount 0 or negative is not counted**: summarizeByMonth([{ amount: 0, date: '2026-12-02', category: 'food' }, { amount: -5, date: '2026-12-03', category: 'food' }, { amount: 7, date: '2026-12-04', category: 'food' }], '2026-12', '2026-12-16') → { food: 7 }
- **Expense from exactly 90 days ago is counted, 91 days ago is not (today passed as is)**: summarizeByMonth([{ amount: 20, date: '2026-09-17', category: 'food' }, { amount: 99, date: '2026-09-16', category: 'food' }], '2026-09', '2026-12-16') → { food: 20 }
- **Missing category is not counted**: summarizeByMonth([{ amount: 15, date: '2026-12-02' }, { amount: 5, date: '2026-12-03', category: 'food' }], '2026-12', '2026-12-16') → { food: 5 }
- **Empty category is not counted**: summarizeByMonth([{ amount: 15, date: '2026-12-02', category: '' }], '2026-12', '2026-12-16') → {}
- **Non-numeric amount is not counted**: summarizeByMonth([{ amount: '50', date: '2026-12-02', category: 'travel' }, { amount: 8, date: '2026-12-03', category: 'travel' }], '2026-12', '2026-12-16') → { travel: 8 }
- **Assumption: NaN, Infinity and null entries are ignored**: summarizeByMonth([{ amount: NaN, date: '2026-12-02', category: 'travel' }, { amount: Infinity, date: '2026-12-02', category: 'travel' }, null, { amount: 4, date: '2026-12-03', category: 'travel' }], '2026-12', '2026-12-16') → { travel: 4 }
- **Assumption: expense with a malformed date is ignored**: summarizeByMonth([{ amount: 9, date: '2026-12', category: 'food' }, { amount: 3, date: 'not-a-date', category: 'food' }], '2026-12', '2026-12-16') → {}
- **Assumption: categories are case-sensitive and not trimmed**: summarizeByMonth([{ amount: 1, date: '2026-12-02', category: 'Travel' }, { amount: 2, date: '2026-12-03', category: 'travel' }], '2026-12', '2026-12-16') → { Travel: 1, travel: 2 }
- **No rounding**: summarizeByMonth([{ amount: 0.1, date: '2026-12-02', category: 'food' }, { amount: 0.2, date: '2026-12-03', category: 'food' }], '2026-12', '2026-12-16') → { food: 0.30000000000000004 }
- **Empty expenses list gives an empty object**: summarizeByMonth([], '2026-12', '2026-12-16') → {}
- **Result is a plain object, not a Map**: Object.getPrototypeOf(summarizeByMonth([{ amount: 5, date: '2026-12-02', category: 'food' }], '2026-12', '2026-12-16')) === Object.prototype → true
- **Month in the wrong format throws invalid_month**: summarizeByMonth([], '12-2026', '2026-12-16') → throws Error with code invalid_month
- **Assumption: month number out of range throws invalid_month**: summarizeByMonth([], '2026-13', '2026-12-16') → throws Error with code invalid_month
- **Full date used as month throws invalid_month**: summarizeByMonth([], '2026-12-01', '2026-12-16') → throws Error with code invalid_month
- **Non-string month throws invalid_month**: summarizeByMonth([], 202612, '2026-12-16') → throws Error with code invalid_month
- **Assumption: error has code and message both equal to invalid_month**: try { summarizeByMonth([], '2026-1', '2026-12-16') } catch (e) { [e.code, e.message] } → ['invalid_month', 'invalid_month']

Source: issue #5