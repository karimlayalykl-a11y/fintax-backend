const { calculateIncomeTax,
        calculateFreelancerTax
 } = require('../Services/taxCalculationService'); 
const db = require('../Config/db');

//////////////////////////////////////////////TAX EMPLOYEE//////////////////////////////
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

///////////////////////////////////////////////////TAX FREELANCER//////////////////////////

const calculateFreelancerTaxController = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const result = await calculateFreelancerTax(userId);

        await db.query(
            `INSERT INTO tax_calculations
            (user_id, tax_year_id, income_type, total_income,
            total_deductions, taxable_income, estimated_tax,
            currency_code, calculation_details)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                result.taxYearId,
                'freelance',
                result.totalIncome,
                result.totalBusinessExpenses + result.personalAllowance,
                result.taxableIncome,
                result.annualTax,
                'EGP',
                JSON.stringify(result)
            ]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Freelancer tax calculated successfully.',
            data: result
        });

    } catch (error) {
        console.error('Freelancer tax calculation failed:', error.message);

        return res.status(400).json({
            status: 'error',
            message: error.message
        });
    }
};

///////////////////////////////////////////TAX HISTORY/////////////////////////

const getTaxHistory = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [calculations] = await db.query(
            `SELECT
            calculation_id,
            tax_year_id,
            income_type,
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
    calculateFreelancerTaxController,
    getTaxHistory
};