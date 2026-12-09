const express = require('express');
const router = express.Router();

const { calculateTax,
    calculateFreelancerTaxController,
    getTaxHistory 
} = require('../Controllers/taxController');

router.post('/calculate', calculateTax);
router.post('/freelancer/calculate', calculateFreelancerTaxController);
router.get('/history', getTaxHistory);

module.exports = router;