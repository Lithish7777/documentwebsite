const pool = require('../config/database');
const blockchain = require('../blockchain/ledger');
const { hashFile } = require('../utils/hash');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class DocumentService {
  async uploadDocument(userId, file, documentType, issueDate, expiryDate) {
    try {
      const documentHash = hashFile(file.buffer);
      
      const existing = await pool.query(
        'SELECT id FROM documents WHERE document_hash = $1',
        [documentHash]
      );
      if (existing.rows.length > 0) {
        throw new Error('Document already uploaded (identical file)');
      }
      
      const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads');
      await fs.mkdir(uploadDir, { recursive: true });
      const fileName = `${uuidv4()}_${file.originalname}`;
      const filePath = path.join(uploadDir, fileName);
      
      await fs.writeFile(filePath, file.buffer);
      
      const docUuid = uuidv4();
      const result = await pool.query(
        `INSERT INTO documents 
        (uuid, user_id, file_name, file_path, file_size, file_type, document_hash, document_type, issue_date, expiry_date, status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING id, uuid, document_hash, status`,
        [docUuid, userId, file.originalname, filePath, file.size, file.mimetype, documentHash, documentType, issueDate, expiryDate, 'uploaded']
      );
      
      const document = result.rows[0];
      
      const blockchainResult = await blockchain.addBlock(
        documentHash,
        document.id,
        'Citizen Portal',
        {
          fileName: file.originalname,
          fileSize: file.size,
          documentType: documentType,
        }
      );
      
      await pool.query(
        'UPDATE documents SET blockchain_tx_id = $1 WHERE id = $2',
        [blockchainResult.transactionId, document.id]
      );
      
      return {
        documentId: document.uuid,
        hash: documentHash,
        transactionId: blockchainResult.transactionId,
        status: document.status,
        timestamp: blockchainResult.timestamp,
      };
    } catch (error) {
      throw error;
    }
  }

  async getDocumentById(documentId) {
    try {
      const result = await pool.query(
        'SELECT * FROM documents WHERE uuid = $1',
        [documentId]
      );
      if (result.rows.length === 0) {
        throw new Error('Document not found');
      }
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getUserDocuments(userId) {
    try {
      const result = await pool.query(
        'SELECT uuid, file_name, document_type, status, document_hash, created_at FROM documents WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );
      return result.rows;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new DocumentService();
