///////////////////////////////////////////////INCOME TAX EMPLOYED/////////////////////////////////////
const db = require('../Config/db');

const calculateIncomeTax = async (monthlyGrossSalary, monthlySocialInsurance) => {

    if (
        typeof monthlyGrossSalary !== 'number' ||
        typeof monthlySocialInsurance !== 'number' ||
        !Number.isFinite(monthlyGrossSalary) ||
        !Number.isFinite(monthlySocialInsurance)
    ) {
        throw new Error('Salary and social insurance must be valid numbers.');
    }

    if (monthlyGrossSalary <= 0) {
        throw new Error('Monthly gross salary must be greater than zero.');
    }

    if (
        monthlySocialInsurance < 0 ||
        monthlySocialInsurance > monthlyGrossSalary
    ) {
        throw new Error('Invalid social insurance contribution.');
    }

    const annualGrossSalary = monthlyGrossSalary * 12;
    const [taxYears] = await db.query(
        `SELECT tax_year_id
        FROM tax_years
        WHERE jurisdiction_id = 1
        AND is_active = 1
        ORDER BY start_date DESC
        LIMIT 1`
    );

    if (taxYears.length === 0) {
        throw new Error('No active tax year configured.');
    }

    const taxYearId = taxYears[0].tax_year_id;

    const annualSocialInsurance = monthlySocialInsurance * 12;

    const taxableIncome = Math.max(0, annualGrossSalary - annualSocialInsurance);

    const [deductions] = await db.query(
        `SELECT deduction_value
        FROM tax_deductions
        WHERE tax_year_id = ?
        AND deduction_name = 'Personal Allowance'
        AND is_active = 1`,
        [taxYearId]
    );

    if (deductions.length === 0) {
        throw new Error('No personal allowance configured for this tax year.');
    }

    const personalAllowance = Number(deductions[0].deduction_value);

    const taxableIncomeAfterAllowance = Math.max(
    0,
    taxableIncome - personalAllowance
    );


    const [brackets] = await db.query(
        `SELECT minimum_income, maximum_income, tax_rate
        FROM tax_brackets
        WHERE tax_year_id = ?
        ORDER BY minimum_income ASC`,
        [taxYearId]
    );

    if (brackets.length === 0) {
        throw new Error('No tax brackets found for this tax year.');
    }
    let annualTax = 0;

    for (const bracket of brackets) {
        const minimum = Number(bracket.minimum_income);
        const maximum = bracket.maximum_income === null
        ? Infinity
        : Number(bracket.maximum_income);

    const rate = Number(bracket.tax_rate) / 100;

    if (taxableIncomeAfterAllowance > minimum) {
        const taxableAmount = Math.min(
            taxableIncomeAfterAllowance,
            maximum
        ) - minimum;

        annualTax += taxableAmount * rate;
    }
    }

    const monthlyTax = annualTax / 12;
    const monthlyTakeHomeSalary = monthlyGrossSalary - monthlySocialInsurance - monthlyTax;

    return {
        annualGrossSalary,
        taxYearId,
        annualSocialInsurance,
        taxableIncome,
        personalAllowance,
        taxableIncomeAfterAllowance,
        annualTax,
        monthlyTax,
        monthlyTakeHomeSalary,
    };

};

///////////////////////////////////////////////////////////INCOME TAX FREELANCER////////////////////////

const calculateFreelancerTax = async (userId) => {

    if (!Number.isInteger(Number(userId)) || Number(userId) <= 0) {
        throw new Error('Invalid user ID.');
    }

    const [taxYears] = await db.query(
        `SELECT tax_year_id, start_date, end_date
        FROM tax_years
        WHERE jurisdiction_id = 1
        AND is_active = 1
        ORDER BY start_date DESC
        LIMIT 1`
    );

    if (taxYears.length === 0) {
        throw new Error('No active tax year configured.');
    }

    const taxYearId = taxYears[0].tax_year_id;
    const startDate = taxYears[0].start_date;
    const endDate = taxYears[0].end_date;

    const [freelanceIncome] = await db.query(
    `SELECT currency_code, SUM(amount) AS total_income
    FROM income
    WHERE user_id = ?
    AND category_id IN (
        SELECT category_id
        FROM income_categories
        WHERE income_type = 'freelance'
        AND is_active = TRUE)
    AND income_date BETWEEN ? AND ?
    AND currency_code = 'EGP'
    GROUP BY currency_code`,
    [userId, startDate, endDate]
    );

    const [businessExpenses] = await db.query(
    `SELECT currency_code, SUM(amount) AS total_expenses
    FROM expenses
    WHERE user_id = ?
    AND expense_type = 'business'
    AND is_tax_deductible = TRUE
    AND expense_date BETWEEN ? AND ?
    AND currency_code = 'EGP'
    GROUP BY currency_code`,
    [userId, startDate, endDate]
    );

    const freelanceSummary = {};

    for (const income of freelanceIncome) {
        const currency = income.currency_code;

        freelanceSummary[currency] = {
            totalIncome: Number(income.total_income),
            totalExpenses: 0,
            netProfit: 0
        };
    }

    for (const expense of businessExpenses) {
        const currency = expense.currency_code;

        if (!freelanceSummary[currency]) {
                freelanceSummary[currency] = {
                totalIncome: 0,
                totalExpenses: 0,
                netProfit: 0
        };
    }

    freelanceSummary[currency].totalExpenses =
        Number(expense.total_expenses);
    }

    for (const currency of Object.keys(freelanceSummary)) {
    freelanceSummary[currency].netProfit =
        freelanceSummary[currency].totalIncome -
        freelanceSummary[currency].totalExpenses;
    }

    const [deductions] = await db.query(
        `SELECT deduction_value
        FROM tax_deductions
        WHERE tax_year_id = ?
        AND deduction_name = 'Personal Allowance'
        AND is_active = 1`,
        [taxYearId]
    );

    if (deductions.length === 0) {
        throw new Error('No personal allowance configured for this tax year.');
    }

    const personalAllowance = Number(deductions[0].deduction_value);

    const egpSummary = freelanceSummary.EGP || {
        totalIncome: 0,
        totalExpenses: 0,
        netProfit: 0
    };

    const taxableIncome = Math.max(0, egpSummary.netProfit - personalAllowance);

    const [brackets] = await db.query(
        `SELECT minimum_income, maximum_income, tax_rate
        FROM tax_brackets
        WHERE tax_year_id = ?
        ORDER BY minimum_income ASC`,
        [taxYearId]
    );

    if (brackets.length === 0) {
        throw new Error('No tax brackets found for this tax year.');
    }

    let annualTax = 0;

    for (const bracket of brackets) {
        const minimum = Number(bracket.minimum_income);

        const maximum = bracket.maximum_income === null
            ? Infinity
            : Number(bracket.maximum_income);

        const rate = Number(bracket.tax_rate) / 100;

        if (taxableIncome > minimum) {
            const taxableAmount = Math.min(
                taxableIncome,
                maximum
            ) - minimum;

        annualTax += taxableAmount * rate;
        }
    }
    const monthlyTax = annualTax / 12;

    return {
        taxYearId,
        startDate,
        endDate,
        totalIncome: egpSummary.totalIncome,
        totalBusinessExpenses: egpSummary.totalExpenses,
        netProfit: egpSummary.netProfit,
        personalAllowance,
        taxableIncome,
        annualTax,
        monthlyTax,
        currencyCode: 'EGP',
        freelanceSummary
    };
};

module.exports = {
    calculateIncomeTax,
    calculateFreelancerTax
};