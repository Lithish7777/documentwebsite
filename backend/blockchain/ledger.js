const pool = require('../config/database');
const { generateSHA256 } = require('../utils/hash');

class Blockchain {
  async addBlock(documentHash, documentId, issuedBy, metadata = {}) {
    try {
      const latestBlock = await pool.query(
        'SELECT * FROM blockchain_ledger ORDER BY block_id DESC LIMIT 1'
      );
      const previousHash = latestBlock.rows.length > 0 
        ? latestBlock.rows[0].current_hash 
        : '0x0000000000000000000000000000000000000000';
      const blockId = latestBlock.rows.length > 0 
        ? latestBlock.rows[0].block_id + 1 
        : 1;

      const blockData = JSON.stringify({
        blockId,
        documentHash,
        documentId,
        issuedBy,
        timestamp: new Date().toISOString(),
        ...metadata,
      });

      const currentHash = generateSHA256(blockData + previousHash);
      const signature = `POA_SIGNED_${Date.now()}`;

      const result = await pool.query(
        `INSERT INTO blockchain_ledger 
        (block_id, previous_hash, document_hash, document_id, issued_by, data, current_hash, signature, verified)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id, block_id, current_hash`,
        [blockId, previousHash, documentHash, documentId, issuedBy, blockData, currentHash, signature, true]
      );
      
      return {
        blockId: result.rows[0].block_id,
        transactionId: `tx_${result.rows[0].id}`,
        hash: currentHash,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new Error(`Blockchain error: ${error.message}`);
    }
  }

  async verifyHash(documentHash) {
    try {
      const result = await pool.query(
        'SELECT * FROM blockchain_ledger WHERE document_hash = $1 AND verified = true',
        [documentHash]
      );
      if (result.rows.length === 0) {
        return { verified: false, reason: 'Hash not found in blockchain' };
      }
      
      const block = result.rows[0];
      const blockData = JSON.parse(block.data);
      const expectedHash = generateSHA256(JSON.stringify(blockData) + (block.previous_hash || '0x0000'));
      
      if (expectedHash !== block.current_hash) {
        return { verified: false, reason: 'Hash chain broken - possible tampering' };
      }
      
      return {
        verified: true,
        blockId: block.block_id,
        transactionId: `tx_${block.id}`,
        timestamp: block.created_at,
        signature: block.signature,
      };
    } catch (error) {
      throw new Error(`Verification error: ${error.message}`);
    }
  }
}
module.exports = new Blockchain();
