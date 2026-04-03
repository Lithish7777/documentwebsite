const express = require('express');
const { verifyDocument, getVerificationRequests } = require('../controllers/verificationController');
const { authMiddleware, roleBasedAccess } = require('../middleware/auth');
const router = express.Router();

router.post('/verify', authMiddleware, roleBasedAccess(['agency']), verifyDocument);
router.get('/requests', authMiddleware, roleBasedAccess(['agency', 'issuing_authority']), getVerificationRequests);

module.exports = router;
