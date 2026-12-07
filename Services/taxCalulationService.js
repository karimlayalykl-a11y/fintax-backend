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
    const annualSocialInsurance = monthlySocialInsurance * 12;

    const taxableIncome = Math.max(0, annualGrossSalary - annualSocialInsurance);

    const taxableIncomeAfterAllowance = Math.max(
    0, taxableIncome - 20000
    );

    const [brackets] = await db.query(
        `SELECT minimum_income, `

    )
};