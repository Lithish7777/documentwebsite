const pool = require('../config/database');
const blockchain = require('../blockchain/ledger');

class VerificationService {
  async verifyDocument(documentId, verifierId, uploadedHash) {
    try {
      const docQuery = await pool.query('SELECT * FROM documents WHERE id = $1', [documentId]);
      if (docQuery.rows.length === 0) throw new Error('Document not found');
      
      const document = docQuery.rows[0];
      let verificationResult = 'failed';
      let details = 'Hash mismatch';
      
      if (document.document_hash === uploadedHash) {
        const bcResult = await blockchain.verifyHash(uploadedHash);
        if (bcResult.verified) {
          verificationResult = 'verified';
          details = 'Blockchain verified';
        } else {
          details = bcResult.reason;
        }
      }
      
      await pool.query(
        'INSERT INTO verifications (document_id, verifier_id, verification_result) VALUES ($1, $2, $3)',
        [documentId, verifierId, verificationResult]
      );
      
      await pool.query(
        'UPDATE documents SET status = $1 WHERE id = $2',
        [verificationResult === 'verified' ? 'verified' : 'rejected', documentId]
      );
      
      return { status: verificationResult, details };
    } catch (error) {
      throw error;
    }
  }

  async getVerificationRequests(userId) {
    try {
      const result = await pool.query(`
        SELECT d.uuid, d.file_name, d.document_type, d.status, d.created_at, u.full_name as citizen_name
        FROM documents d
        JOIN users u ON d.user_id = u.id
        WHERE d.status IN ('uploaded', 'pending')
        ORDER BY d.created_at ASC
      `);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }
}
module.exports = new VerificationService();
