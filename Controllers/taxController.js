const { calculateIncomeTax } = require('../Services/taxCalculationService'); 
const db = require('../Config/db');

const calculateTax = async (req, res) => {
    try {
        const { monthlyGrossSalary, monthlySocialInsurance } = req.body;
        const userId = req.user.user_id;

        const result = await calculateIncomeTax(
            monthlyGrossSalary,
            monthlySocialInsurance
        );
        await db.query(
        `INSERT INTO tax_calculations
        (user_id, tax_year_id, total_income, total_deductions,
        taxable_income, estimated_tax, currency_code, calculation_details)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
        userId,
        result.taxYearId,
        result.annualGrossSalary,
        result.annualSocialInsurance + result.personalAllowance,
        result.taxableIncomeAfterAllowance,
        result.annualTax,
        'EGP',
        JSON.stringify(result)
    ]
    );

        return res.status(200).json({
            status: 'success',
            message: 'Tax calculated successfully.',
            data: result
        });

    } catch (error) {
        return res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

const getTaxHistory = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [calculations] = await db.query(
            `SELECT
            calculation_id,
            tax_year_id,
            calculation_date,
            total_income,
            total_deductions,
            taxable_income,
            estimated_tax,
            currency_code,
            calculation_details
            FROM tax_calculations
            WHERE user_id = ?
            ORDER BY calculation_date DESC`,
            [userId]
    );

    return res.status(200).json({
        status: 'success',
        message: 'Tax history retrieved successfully.',
        results: calculations.length,
        data: calculations
    });

    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message
        });
    }

};



module.exports = {
    calculateTax,
    getTaxHistory
};