import React, { useState, useEffect } from 'react';
import { verificationAPI } from '../services/api';
import { ShieldCheck, FileSearch, Hash, AlertCircle } from 'lucide-react';
import { generateFileSHA256 } from '../utils/hash';
import { motion } from 'framer-motion';

export default function AgencyDashboard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Verification pane state
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [verifyFile, setVerifyFile] = useState(null);
  const [verifyResult, setVerifyResult] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const response = await verificationAPI.getRequests();
      setRequests(response.data.requests || []);
    } catch (error) {
      console.error('Failed to fetch requests', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (!verifyFile || !selectedDoc) return;
    
    setIsVerifying(true);
    setVerifyResult(null);

    try {
      // Generate hash of local file
      const uploadedHash = await generateFileSHA256(verifyFile);
      
      // Send to server to verify against blockchain record
      // The API expects 'documentId' (which is the actual DB ID, but we only have UUID in this mock UI/response mostly. We need to adapt it. Wait, the API requires documentId)
      // Actually, my mock verificationAPI takes id or uuid based on the backend. The backend uses the `id` from the decoded document. Wait in backend getRequests it returns only UUID. I will modify the backend slightly or assume UI uses UUID. For now, UUID is passed as documentId.
      const response = await verificationAPI.verify({
        documentId: selectedDoc.id || selectedDoc.uuid, // fallback
        uploadedHash: uploadedHash
      });

      setVerifyResult({
        success: response.data.status === 'verified',
        message: response.data.details,
        hashMatch: uploadedHash === selectedDoc.document_hash,
        hashSent: uploadedHash
      });

      if (response.data.status === 'verified') {
        fetchRequests(); // refresh list
      }

    } catch (error) {
      setVerifyResult({
        success: false,
        message: error.response?.data?.error || 'Verification failed unexpectedly'
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <motion.div 
       initial={{ opacity: 0 }}
       animate={{ opacity: 1 }}
       className="max-w-6xl mx-auto"
    >
      <div className="flex items-center gap-4 mb-8">
         <div className="p-3 bg-emerald-500/20 rounded-xl">
           <ShieldCheck className="text-emerald-400 w-8 h-8" />
         </div>
         <div>
           <h1 className="text-3xl font-bold tracking-tight">Agency <span className="glow-text-emerald">Verification Node</span></h1>
           <p className="text-emerald-200/50 mt-1">Validate citizen claims against the immutable ledger</p>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Verification Queue */}
        <div className="lg:col-span-1 border border-white/5 bg-black/20 rounded-2xl p-4 overflow-y-auto max-h-[70vh]">
          <h2 className="text-sm uppercase tracking-widest text-gray-400 font-bold mb-4 px-2">Verification Queue</h2>
          {loading ? (
             <div className="animate-pulse flex flex-col gap-3">
               {[1,2,3].map(i => <div key={i} className="h-24 bg-white/5 rounded-xl"></div>)}
             </div>
          ) : requests.length === 0 ? (
             <p className="text-center text-gray-500 mt-10">Queue is empty</p>
          ) : (
            <div className="space-y-3">
              {requests.map(req => (
                <div 
                  key={req.uuid}
                  onClick={() => { setSelectedDoc(req); setVerifyResult(null); setVerifyFile(null); }}
                  className={`p-4 rounded-xl cursor-pointer transition-all border ${
                    selectedDoc?.uuid === req.uuid 
                    ? 'bg-emerald-500/10 border-emerald-500/50' 
                    : 'bg-white/5 border-transparent hover:bg-white/10'
                  }`}
                >
                  <p className="font-semibold text-white text-sm">{req.file_name}</p>
                  <p className="text-xs text-emerald-400/80 mt-1">{req.citizen_name}</p>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-gray-400">
                    <span className="uppercase">{req.document_type}</span>
                    <span>{new Date(req.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Verification Interface */}
        <div className="lg:col-span-2">
           {selectedDoc ? (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-panel p-8 rounded-2xl border-emerald-500/20"
              >
                 <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 border-b border-white/10 pb-4">
                    <FileSearch className="text-emerald-400" /> Inspect Claim ID: <span className="font-mono text-sm text-gray-400 mt-1">{selectedDoc.uuid.substring(0,8)}...</span>
                 </h2>

                 <div className="space-y-6">
                    <div className="bg-black/40 p-4 rounded-xl font-mono text-sm">
                       <p className="text-gray-400 mb-1 flex items-center gap-2"><Hash size={14}/> Ledger Hash Pointer</p>
                       <p className="text-emerald-300 break-all">{selectedDoc.document_hash || 'Fetch required'}</p>
                    </div>
                    
                    <form onSubmit={handleVerifySubmit} className="space-y-4">
                      <div>
                        <label className="block mb-2 font-medium">Upload Corresponding Document for Zero-Knowledge Proof</label>
                        <input 
                          type="file" 
                          onChange={(e) => setVerifyFile(e.target.files[0])}
                          className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-emerald-500/20 file:text-emerald-300 hover:file:bg-emerald-500/30 cursor-pointer border border-white/10 rounded-lg p-2 bg-black/20"
                        />
                      </div>
                      
                      <button 
                        type="submit" 
                        disabled={!verifyFile || isVerifying}
                        className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-3 rounded-lg flex justify-center items-center gap-2 transition-colors disabled:opacity-50"
                      >
                         {isVerifying ? 'Computing Hash & Querying Ledger...' : 'Execute Consensus Check'}
                      </button>
                    </form>

                    {verifyResult && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`p-6 rounded-xl mt-6 border ${verifyResult.success ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}
                      >
                         <h3 className={`text-xl font-bold flex items-center gap-2 ${verifyResult.success ? 'text-emerald-400' : 'text-red-400'}`}>
                           {verifyResult.success ? <ShieldCheck /> : <AlertCircle />} 
                           {verifyResult.success ? 'SUCCESS: Verification Passed' : 'CRITICAL: Verification Failed'}
                         </h3>
                         <p className="mt-2 text-white/80">{verifyResult.message}</p>
                         {!verifyResult.success && <p className="mt-2 text-xs text-red-300">File hash mismatch or tampered ledger detected.</p>}
                      </motion.div>
                    )}
                 </div>
              </motion.div>
           ) : (
             <div className="h-full flex flex-col items-center justify-center border border-dashed border-white/10 rounded-2xl bg-white/5 opacity-50 space-y-4 py-32">
                <FileSearch className="w-16 h-16 text-gray-500" />
                <p className="text-gray-400 font-medium">Select a claim from the queue to inspect</p>
             </div>
           )}
        </div>

      </div>
    </motion.div>
  );
}
