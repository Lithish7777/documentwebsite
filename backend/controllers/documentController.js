const documentService = require('../services/documentService');
const { validateFile } = require('../utils/validators');
const pool = require('../config/database');

const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }
    const validation = validateFile(req.file);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }
    const { documentType, issueDate, expiryDate } = req.body;
    const result = await documentService.uploadDocument(
      req.user.id,
      req.file,
      documentType,
      issueDate,
      expiryDate
    );
    res.status(201).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

const getDocuments = async (req, res, next) => {
  try {
    const documents = await documentService.getUserDocuments(req.user.id);
    res.status(200).json({ success: true, documents });
  } catch (error) {
    next(error);
  }
};

const getDocumentStatus = async (req, res, next) => {
  try {
    const { documentId } = req.params;
    const document = await documentService.getDocumentById(documentId);
    
    let verResult = { rows: [] };
    if (document && document.id) {
       verResult = await pool.query(
        `SELECT verification_result, created_at FROM verifications 
        WHERE document_id = $1 ORDER BY created_at DESC LIMIT 1`,
        [document.id]
      );
    }
    res.status(200).json({
      success: true,
      document: {
        id: document.uuid,
        name: document.file_name,
        type: document.document_type,
        status: document.status,
        hash: document.document_hash,
        uploadedAt: document.created_at,
        verification: verResult.rows[0] || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadDocument, getDocuments, getDocumentStatus };
