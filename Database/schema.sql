CREATE DATABASE IF NOT EXISTS fintax_db;

USE fintax_db;

-- ----------------------------------------TAX JURISDICTIONS---------------------------------


CREATE TABLE IF NOT EXISTS tax_jurisdictions (
    jurisdiction_id INT AUTO_INCREMENT PRIMARY KEY,
    jurisdiction_name VARCHAR(100) NOT NULL,
    country_code CHAR(2) NOT NULL UNIQUE,
    currency_code CHAR(3) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);


-- -----------------------------------------------USERS------------------------------------


CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    jurisdiction_id INT NOT NULL,

    CONSTRAINT fk_users_tax_jurisdictions
    FOREIGN KEY (jurisdiction_id)
    REFERENCES tax_jurisdictions(jurisdiction_id)
);


-- -------------------------------------------INCOME CATEGORIES-----------------------------------------


CREATE TABLE IF NOT EXISTS income_categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    income_type ENUM ('employment', 'freelance', 'other')
        NOT NULL DEFAULT 'other',
    user_id INT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_income_categories_users
    FOREIGN KEY (user_id)
    REFERENCES users(user_id)
);


-- -------------------------------------------------INCOME-----------------------------------------


CREATE TABLE IF NOT EXISTS income (
    income_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NOT NULL,
    source_name VARCHAR(150),
    amount DECIMAL(15,2) NOT NULL,
    currency_code CHAR(3) NOT NULL DEFAULT 'EGP',
    income_date DATE NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_income_users
    FOREIGN KEY (user_id)
    REFERENCES users(user_id),

    CONSTRAINT fk_income_categories
    FOREIGN KEY (category_id)
    REFERENCES income_categories(category_id)
);


-- -------------------------------------------EXPENSE CATEGORIES----------------------------------------


CREATE TABLE IF NOT EXISTS expense_categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    user_id INT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_expense_categories_users
    FOREIGN KEY (user_id)
    REFERENCES users(user_id)
);


-- ----------------------------------------------------EXPENSES----------------------------------------


CREATE TABLE IF NOT EXISTS expenses (
    expense_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NOT NULL,
    expense_name VARCHAR(150) NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    currency_code CHAR(3) NOT NULL DEFAULT 'EGP',
    expense_date DATE NOT NULL,
    expense_type ENUM('personal', 'business') NOT NULL,
    is_tax_deductible BOOLEAN NOT NULL DEFAULT FALSE,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_expenses_users
    FOREIGN KEY (user_id)
    REFERENCES users(user_id),

    CONSTRAINT fk_expenses_categories
    FOREIGN KEY (category_id)
    REFERENCES expense_categories(category_id)
);


-- -------------------------------------------RECURRING INCOME------------------------------------------


CREATE TABLE IF NOT EXISTS recurring_income (
    recurring_income_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NOT NULL,
    source_name VARCHAR(150),
    amount DECIMAL(15,2) NOT NULL,
    currency_code CHAR(3) NOT NULL DEFAULT 'EGP',
    frequency ENUM('weekly', 'monthly', 'annually') NOT NULL,
    day_of_month TINYINT,
    start_date DATE NOT NULL,
    end_date DATE,
    next_expected_date DATE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_recurring_income_users
    FOREIGN KEY (user_id)
    REFERENCES users(user_id),

    CONSTRAINT fk_recurring_income_categories
    FOREIGN KEY (category_id)
    REFERENCES income_categories(category_id)
);


-- -------------------------------------------RECURRING EXPENSES---------------------------------------


CREATE TABLE IF NOT EXISTS recurring_expenses (
    recurring_expense_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NOT NULL,
    expense_name VARCHAR(150) NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    currency_code CHAR(3) NOT NULL DEFAULT 'EGP',
    expense_type ENUM('personal', 'business') NOT NULL,
    frequency ENUM('weekly', 'monthly', 'annually') NOT NULL,
    day_of_month TINYINT,
    start_date DATE NOT NULL,
    end_date DATE,
    next_expected_date DATE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_recurring_expenses_users
    FOREIGN KEY (user_id)
    REFERENCES users(user_id),

    CONSTRAINT fk_recurring_expenses_categories
    FOREIGN KEY (category_id)
    REFERENCES expense_categories(category_id)
);


-- -------------------------------------------------TAX YEARS--------------------------------------------


CREATE TABLE IF NOT EXISTS tax_years (
    tax_year_id INT AUTO_INCREMENT PRIMARY KEY,
    jurisdiction_id INT NOT NULL,
    tax_year_name VARCHAR(20) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_jurisdiction_tax_year
    UNIQUE (jurisdiction_id, tax_year_name),

    CONSTRAINT fk_tax_years_jurisdictions
    FOREIGN KEY (jurisdiction_id)
    REFERENCES tax_jurisdictions(jurisdiction_id)
);


-- ------------------------------------------------TAX BRACKETS--------------------------------------------


CREATE TABLE IF NOT EXISTS tax_brackets (
    bracket_id INT AUTO_INCREMENT PRIMARY KEY,
    tax_year_id INT NOT NULL,
    minimum_income DECIMAL(15,2) NOT NULL,
    maximum_income DECIMAL(15,2),
    tax_rate DECIMAL(5,2) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_tax_brackets_years
    FOREIGN KEY (tax_year_id)
    REFERENCES tax_years(tax_year_id)
);


-- -------------------------------------------TAX DEDUCTIONS---------------------------------------


CREATE TABLE IF NOT EXISTS tax_deductions (
    deduction_id INT AUTO_INCREMENT PRIMARY KEY,
    tax_year_id INT NOT NULL,
    deduction_name VARCHAR(150) NOT NULL,
    description TEXT,
    deduction_type ENUM('fixed', 'percentage') NOT NULL,
    deduction_value DECIMAL(15,2) NOT NULL,
    maximum_amount DECIMAL(15,2),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_tax_deductions_years
    FOREIGN KEY (tax_year_id)
    REFERENCES tax_years(tax_year_id)
);


-- -------------------------------------------TAX CALCULATIONS-----------------------------------


CREATE TABLE IF NOT EXISTS tax_calculations (
    calculation_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    tax_year_id INT NOT NULL,
    income_type ENUM('employment', 'freelance', 'combined')
        NOT NULL DEFAULT 'employment',
    calculation_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    total_income DECIMAL(15,2) NOT NULL,
    total_deductions DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    taxable_income DECIMAL(15,2) NOT NULL,
    estimated_tax DECIMAL(15,2) NOT NULL,
    currency_code CHAR(3) NOT NULL DEFAULT 'EGP',
    calculation_details JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_tax_calculations_users
    FOREIGN KEY (user_id)
    REFERENCES users(user_id),

    CONSTRAINT fk_tax_calculations_years
    FOREIGN KEY (tax_year_id)
    REFERENCES tax_years(tax_year_id)
);


-- --------------------------------------------NOTIFICATIONS----------------------------------------


CREATE TABLE IF NOT EXISTS notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    notification_type ENUM(
        'monthly_summary',
        'recurring_reminder',
        'tax_deadline',
        'tax_rule_update',
        'spending_alert',
        'general'
    ) NOT NULL DEFAULT 'general',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_notifications_users
    FOREIGN KEY (user_id)
    REFERENCES users(user_id)
);


-- -------------------------------------------AUDIT LOGS-------------------------------------------------

CREATE TABLE IF NOT EXISTS audit_logs (
    audit_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id INT,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_audit_logs_users
    FOREIGN KEY (user_id)
    REFERENCES users(user_id)
);