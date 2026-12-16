# תוכנית ל-SPEC-002

1. לכתוב תוכנית ב-plans/PLAN-002.md ולחכות לאישור לפני שממשיכים.
2. לכתוב קובץ בדיקות חדש tests/summarize.test.js עם כל בדיקות הקבלה שלמעלה, בלי לשנות את tests/expenses.test.js.
3. להריץ npm test ולוודא שהבדיקות החדשות נכשלות מהסיבה הנכונה.
4. לממש ב-src/expenses.js את בדיקת הפורמט של החודש (invalid_month) ואת החזרת {} לרשימה ריקה.
5. לממש את הסינון (חודש, קטגוריה, amount, validateExpense עם today) ואת סכימת הקטגוריות לאובייקט רגיל.
6. להריץ npm test ולוודא שהכול ירוק. הבדיקות של SPEC-002 תלויות בכך ש-validateExpense ממומש לפי SPEC-001.

## קבצים
- plans/PLAN-002.md
- tests/summarize.test.js
- src/expenses.js

סטטוס: ממתין לאישור אדם