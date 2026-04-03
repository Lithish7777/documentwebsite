import React, { useState } from 'react';
import { documentAPI } from '../services/api';
import { UploadCloud, File, AlertCircle, CheckCircle } from 'lucide-react';
import { generateFileSHA256 } from '../utils/hash';
import { motion } from 'framer-motion';

export default function UploadForm({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [documentType, setDocumentType] = useState('identity');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [status, setStatus] = useState(null);
  const [progress, setProgress] = useState(0);
  const [localHash, setLocalHash] = useState('');

  const handleFileChange = async (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      // Optional: Generate local hash for citizen to see before upload
      try {
         const hash = await generateFileSHA256(selected);
         setLocalHash(hash);
      } catch (err) {
         console.error('Failed to hash locally', err);
      }
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentType', documentType);
    if(issueDate) formData.append('issueDate', issueDate);
    if(expiryDate) formData.append('expiryDate', expiryDate);

    setStatus({ type: 'info', message: 'Encrypting and uploading...' });
    setProgress(30);

    try {
      await documentAPI.upload(formData);
      setProgress(100);
      setStatus({ type: 'success', message: 'Document secured on the blockchain ledger.' });
      setTimeout(() => {
        setFile(null);
        setLocalHash('');
        setStatus(null);
        setProgress(0);
        if (onUploadSuccess) onUploadSuccess();
      }, 3000);
    } catch (err) {
      setProgress(0);
      setStatus({ type: 'error', message: err.response?.data?.error || 'Upload failed' });
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-6 rounded-xl border border-cyan-500/20 shadow-lg shadow-cyan-500/10"
    >
      <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
        <UploadCloud className="text-cyan-400" /> Secure Document Upload
      </h2>

      {status && (
        <div className={`p-4 rounded-lg mb-6 flex items-start gap-3 border ${
          status.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-300' :
          status.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' :
          'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
        }`}>
          {status.type === 'error' ? <AlertCircle size={20} className="mt-0.5 shrink-0" /> : <CheckCircle size={20} className="mt-0.5 shrink-0" />}
          <div>{status.message}</div>
        </div>
      )}

      <form onSubmit={handleUpload} className="space-y-6">
        <div className="bg-black/30 border-2 border-dashed border-cyan-500/30 rounded-xl p-8 text-center hover:border-cyan-400/50 hover:bg-cyan-900/10 transition-colors relative">
          <input
            type="file"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            accept=".pdf,.png,.jpg,.jpeg"
          />
          <div className="flex flex-col items-center justify-center pointer-events-none">
             {file ? (
                <>
                  <File className="text-cyan-400 w-12 h-12 mb-3" />
                  <p className="font-semibold text-white">{file.name}</p>
                  <p className="text-xs text-gray-400 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  {localHash && (
                    <div className="mt-4 break-all bg-black/50 p-2 rounded text-[10px] text-cyan-300 font-mono border border-cyan-500/20">
                      SHA-256: {localHash}
                    </div>
                  )}
                </>
             ) : (
                <>
                  <UploadCloud className="text-gray-400 w-12 h-12 mb-3" />
                  <p className="font-medium text-gray-300 relative z-20">Drop document here or click to browse</p>
                  <p className="text-xs text-gray-500 mt-2">Supports PDF, PNG, JPG (Max 10MB)</p>
                </>
             )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Document Type</label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="input-field w-full rounded-lg px-4 py-2 bg-transparent"
            >
              <option value="identity" className="bg-gray-800">Identity Card / Passport</option>
              <option value="certificate" className="bg-gray-800">Educational Certificate</option>
              <option value="contract" className="bg-gray-800">Legal Contract</option>
              <option value="other" className="bg-gray-800">Other Document</option>
            </select>
          </div>
          <div>
             <label className="block text-sm text-gray-400 mb-1">Issue Date</label>
             <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="input-field w-full rounded-lg px-4 py-2" />
          </div>
        </div>

        {progress > 0 && (
          <div className="w-full bg-gray-800 rounded-full h-2 min-h-2 overflow-hidden shadow-inner">
            <div className="bg-gradient-to-r from-cyan-400 to-blue-500 h-full rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
          </div>
        )}

        <button
          type="submit"
          disabled={!file || status?.type === 'info'}
          className="primary-btn w-full py-3 rounded-lg flex items-center justify-center gap-2 hover:shadow-cyan-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <UploadCloud size={20} /> Deploy to Ledger
        </button>
      </form>
    </motion.div>
  );
}
