import { test } from "node:test";
import assert from "node:assert/strict";
import { validateExpense } from "../src/expenses.js";

test("הוצאה תקינה מהיום מתקבלת", () => {
  assert.deepEqual(validateExpense({ amount: 120, date: "2026-12-16" }, "2026-12-16"), { ok: true });
});

test("הוצאה מלפני 200 יום נדחית", () => {
  assert.deepEqual(validateExpense({ amount: 120, date: "2026-05-30" }, "2026-12-16"), { ok: false, code: "too_old" });
});
