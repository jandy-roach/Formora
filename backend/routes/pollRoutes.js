const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/pollController');

router.post('/create', ctrl.createPoll);
router.get('/:id', ctrl.getPoll);
router.post('/vote', ctrl.vote);
router.get('/:id/results', ctrl.getResults);

module.exports = router;
