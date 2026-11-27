USE moneywise_tracker;

START TRANSACTION;

-- Re-running this script preserves existing accounts and records.
INSERT INTO categories (name, category_type)
SELECT sample.name, sample.category_type
FROM (
  SELECT 'Salary' AS name, 'income' AS category_type
  UNION ALL SELECT 'Freelance', 'income'
  UNION ALL SELECT 'Business', 'income'
  UNION ALL SELECT 'Investments', 'income'
  UNION ALL SELECT 'Bonus', 'income'
  UNION ALL SELECT 'Part-Time', 'income'
  UNION ALL SELECT 'Commission', 'income'
  UNION ALL SELECT 'Rental', 'income'
  UNION ALL SELECT 'Gift', 'income'
  UNION ALL SELECT 'Food', 'expense'
  UNION ALL SELECT 'Housing', 'expense'
  UNION ALL SELECT 'Transport', 'expense'
  UNION ALL SELECT 'Utilities', 'expense'
  UNION ALL SELECT 'Education', 'expense'
  UNION ALL SELECT 'Entertainment', 'expense'
) AS sample
WHERE NOT EXISTS (
  SELECT 1 FROM categories c
  WHERE c.user_id IS NULL AND c.name = sample.name AND c.category_type = sample.category_type
);

-- Both fictional demo accounts use MoneyWise123! (stored as a bcrypt hash).
INSERT INTO users (username, email, password_hash)
SELECT 'moneywise_demo', 'demo@moneywise.local', '$2b$12$gmpqrODkHLDhW0LM2kqNaOWD6gvcxM0ok3YAIDWsEqUi9a7oKVAXq'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'moneywise_demo' OR email = 'demo@moneywise.local');

INSERT INTO users (username, email, password_hash)
SELECT 'second_demo', 'second@moneywise.local', '$2b$12$gmpqrODkHLDhW0LM2kqNaOWD6gvcxM0ok3YAIDWsEqUi9a7oKVAXq'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'second_demo' OR email = 'second@moneywise.local');

INSERT INTO incomes (user_id, category_id, title, description, amount, income_date, status)
SELECT u.id, c.id, sample.title, sample.description, sample.amount, sample.record_date, sample.status
FROM (
  SELECT 'demo@moneywise.local' AS email, 'Salary' AS category, 'November salary' AS title,
    'Monthly salary from a fictional employer.' AS description, 1250.00 AS amount,
    '2026-11-01' AS record_date, 'cleared' AS status
  UNION ALL SELECT 'demo@moneywise.local', 'Freelance', 'Website project', 'Fictional freelance payment.', 350.00, '2026-11-08', 'pending'
  UNION ALL SELECT 'second@moneywise.local', 'Salary', 'Part-time salary', 'Fictional part-time income.', 480.00, '2026-11-05', 'cleared'
) AS sample
JOIN users u ON u.email = sample.email
JOIN categories c ON c.name = sample.category AND c.user_id IS NULL AND c.category_type = 'income'
WHERE NOT EXISTS (SELECT 1 FROM incomes i WHERE i.user_id = u.id AND i.title = sample.title);

INSERT INTO expenses (user_id, category_id, title, description, amount, expense_date, status)
SELECT u.id, c.id, sample.title, sample.description, sample.amount, sample.record_date, sample.status
FROM (
  SELECT 'demo@moneywise.local' AS email, 'Food' AS category, 'Weekly groceries' AS title,
    'Food and household supplies.' AS description, 85.50 AS amount,
    '2026-11-03' AS record_date, 'cleared' AS status
  UNION ALL SELECT 'demo@moneywise.local', 'Housing', 'Apartment rent', 'Fictional apartment rent.', 420.00, '2026-11-04', 'cleared'
  UNION ALL SELECT 'demo@moneywise.local', 'Transport', 'Fuel refill', 'Fuel for commuting.', 40.00, '2026-11-06', 'cleared'
  UNION ALL SELECT 'demo@moneywise.local', 'Utilities', 'Electricity bill', 'Fictional electricity charge.', 32.75, '2026-11-10', 'pending'
  UNION ALL SELECT 'demo@moneywise.local', 'Education', 'Backend textbook', 'Course reference book.', 28.00, '2026-11-12', 'cleared'
  UNION ALL SELECT 'demo@moneywise.local', 'Entertainment', 'Cinema ticket', 'Weekend movie ticket.', 8.00, '2026-11-14', 'cleared'
  UNION ALL SELECT 'second@moneywise.local', 'Transport', 'Bus pass', 'Monthly bus pass.', 18.00, '2026-11-15', 'pending'
) AS sample
JOIN users u ON u.email = sample.email
JOIN categories c ON c.name = sample.category AND c.user_id IS NULL AND c.category_type = 'expense'
WHERE NOT EXISTS (SELECT 1 FROM expenses e WHERE e.user_id = u.id AND e.title = sample.title);

COMMIT;
