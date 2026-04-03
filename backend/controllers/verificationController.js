const verificationService = require('../services/verificationService');

const verifyDocument = async (req, res, next) => {
  try {
    const { documentId, uploadedHash } = req.body;
    if (!documentId || !uploadedHash) {
      return res.status(400).json({ error: 'Missing documentId or uploadedHash' });
    }
    const result = await verificationService.verifyDocument(
      parseInt(documentId),
      req.user.id,
      uploadedHash
    );
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

const getVerificationRequests = async (req, res, next) => {
  try {
    const requests = await verificationService.getVerificationRequests(req.user.id);
    res.status(200).json({ success: true, requests });
  } catch (error) {
    next(error);
  }
};

module.exports = { verifyDocument, getVerificationRequests };
