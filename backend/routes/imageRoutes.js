const express = require('express');
const router = express.Router();
const {
  generateImage,
  getHistory,
  deleteGeneration,
} = require('../controllers/imageController');

router.post('/generate', generateImage);
router.get('/history', getHistory);
router.delete('/history/:id', deleteGeneration);

module.exports = router;
