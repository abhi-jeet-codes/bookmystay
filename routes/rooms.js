const router = require('express').Router();
const { listAvailable, getOne } = require('../controllers/roomController');

router.get('/', listAvailable);
router.get('/:id', getOne);

module.exports = router;
