USE fintax_db;


-- -----------------------------TAX JURISDICTIONS---------------------------------


INSERT INTO tax_jurisdictions (
    jurisdiction_name,
    country_code,
    currency_code
)
VALUES (
    'Egypt',
    'EG',
    'EGP'
)
ON DUPLICATE KEY UPDATE
    jurisdiction_name = VALUES(jurisdiction_name),
    currency_code = VALUES(currency_code);

   
-- ---------------------------------DEFAULT INCOME CATEGORIES----------------------------


INSERT INTO income_categories
(category_name, description, income_type, user_id)
SELECT category_name, description, income_type, NULL
FROM (
    SELECT 'Salary' AS category_name,
           'Regular income received from employment.' AS description,
           'employment' AS income_type
    UNION ALL
    SELECT 'Freelance',
           'Income earned from freelance and contract work.',
           'freelance'
    UNION ALL
    SELECT 'Business Income',
           'Income generated from business activities.',
           'freelance'
    UNION ALL
    SELECT 'Investment Returns',
           'Income received from dividends and investments.',
           'other'  
    UNION ALL
    SELECT 'Rental Income',
           'Income generated from renting property.',
           'other'
    UNION ALL
    SELECT 'Bonuses',
           'Bonuses and additional employment incentives.',
           'employment'
    UNION ALL
    SELECT 'Commission',
           'Income earned through sales commissions.',
           'employment'
    UNION ALL
    SELECT 'Other Income',
           'Income that does not fit into other categories.',
           'other'
) AS default_categories
WHERE NOT EXISTS (
    SELECT 1
    FROM income_categories existing
    WHERE existing.category_name = default_categories.category_name
      AND existing.user_id IS NULL
);


-- --------------------------------DEFAULT EXPENSE CATEGORIES----------------------------------


INSERT INTO expense_categories
(category_name, description, user_id)
SELECT category_name, description, NULL
FROM (
    SELECT 'Food & Groceries' AS category_name,
           'Food, groceries and household supplies.' AS description
    UNION ALL
    SELECT 'Transportation',
           'Transport, fuel and commuting expenses.'
    UNION ALL
    SELECT 'Housing',
           'Rent, utilities and housing expenses.'
    UNION ALL
    SELECT 'Healthcare',
           'Medical and healthcare expenses.'
    UNION ALL
    SELECT 'Entertainment',
           'Entertainment and leisure activities.'
    UNION ALL
    SELECT 'Shopping',
           'Personal shopping and purchases.'
    UNION ALL
    SELECT 'Education',
           'Education, courses and learning expenses.'
    UNION ALL
    SELECT 'Subscriptions',
           'Recurring subscriptions and memberships.'
    UNION ALL
    SELECT 'Gym & Fitness',
           'Gym memberships and fitness expenses.'
    UNION ALL
    SELECT 'Other Expenses',
           'Expenses that do not fit into other categories.'
) AS default_categories
WHERE NOT EXISTS (
    SELECT 1
    FROM expense_categories existing
    WHERE existing.category_name = default_categories.category_name
      AND existing.user_id IS NULL
);


-- ---------------------------------DEFAULT TAX YEAR---------------------------------------


INSERT INTO tax_years (
    jurisdiction_id,
    tax_year_name,
    start_date,
    end_date,
    is_active
)
SELECT
    jurisdiction_id,
    '2026',
    '2026-01-01',
    '2026-12-31',
    TRUE
FROM tax_jurisdictions
WHERE country_code = 'EG'
AND NOT EXISTS (
    SELECT 1
    FROM tax_years
    WHERE jurisdiction_id = tax_jurisdictions.jurisdiction_id
    AND tax_year_name = '2026'
);


-- ----------------------------------------------DEFAULT TAX BRACKETS---------------------------------


INSERT INTO tax_brackets
(tax_year_id, minimum_income, maximum_income, tax_rate)
SELECT
    ty.tax_year_id,
    brackets.minimum_income,
    brackets.maximum_income,
    brackets.tax_rate
FROM tax_years ty
CROSS JOIN (
    SELECT 0.00 AS minimum_income, 40000.00 AS maximum_income, 0.00 AS tax_rate
    UNION ALL
    SELECT 40000.00, 100000.00, 10.00
    UNION ALL
    SELECT 100000.00, 200000.00, 15.00
    UNION ALL
    SELECT 200000.00, 400000.00, 20.00
    UNION ALL
    SELECT 400000.00, NULL, 25.00
) AS brackets
WHERE ty.tax_year_name = '2026'
AND ty.jurisdiction_id = (
    SELECT jurisdiction_id
    FROM tax_jurisdictions
    WHERE country_code = 'EG'
)
AND NOT EXISTS (
    SELECT 1
    FROM tax_brackets existing
    WHERE existing.tax_year_id = ty.tax_year_id
    AND existing.minimum_income = brackets.minimum_income
);


-- ---------------------------------------------PERSONAL ALLOWANCE-----------------------------


INSERT INTO tax_deductions (
    tax_year_id,
    deduction_name,
    description,
    deduction_type,
    deduction_value,
    maximum_amount,
    is_active
)
SELECT
    ty.tax_year_id,
    'Personal Allowance',
    'Illustrative annual personal tax allowance.',
    'fixed',
    20000.00,
    20000.00,
    TRUE
FROM tax_years ty
WHERE ty.tax_year_name = '2026'
AND ty.jurisdiction_id = (
    SELECT jurisdiction_id
    FROM tax_jurisdictions
    WHERE country_code = 'EG'
)
AND NOT EXISTS (
    SELECT 1
    FROM tax_deductions td
    WHERE td.tax_year_id = ty.tax_year_id
    AND td.deduction_name = 'Personal Allowance'
);