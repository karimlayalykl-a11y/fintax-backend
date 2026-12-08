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

module.exports = {
    calculateIncomeTax
};