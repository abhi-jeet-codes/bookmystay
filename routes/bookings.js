const router = require('express').Router();
const { create, cancel } = require('../controllers/bookingController');

router.post('/', create);
router.delete('/:reference', cancel);

module.exports = router;
