const express = require('express');
const multer = require('multer');
const { uploadDocument, getDocuments, getDocumentStatus } = require('../controllers/documentController');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

const upload = multer({ storage: multer.memoryStorage() });

router.post('/upload', authMiddleware, upload.single('file'), uploadDocument);
router.get('/my-documents', authMiddleware, getDocuments);
router.get('/:documentId/status', authMiddleware, getDocumentStatus);

module.exports = router;
