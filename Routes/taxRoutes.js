const express = require('express');
const router = express.Router();

const { calculateTax,
    getTaxHistory 
} = require('../Controllers/taxController');

router.post('/calculate', calculateTax);
router.get('/history', getTaxHistory);

module.exports = router;