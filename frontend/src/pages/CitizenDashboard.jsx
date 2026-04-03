import React, { useState, useEffect } from 'react';
import { FileText, Download, CheckCircle, Clock } from 'lucide-react';
import UploadForm from '../components/UploadForm';
import { documentAPI } from '../services/api';
import { motion } from 'framer-motion';

export default function CitizenDashboard() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upload');

  useEffect(() => {
    if (activeTab === 'documents') {
      fetchDocuments();
    }
  }, [activeTab]);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const response = await documentAPI.getMyDocuments();
      setDocuments(response.data.documents || []);
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-6xl mx-auto"
    >
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Citizen <span className="glow-text-cyan">Portal</span></h1>
      </div>

      <div className="flex gap-4 mb-8 bg-black/20 p-2 rounded-xl inline-flex border border-white/5">
        <button
          onClick={() => setActiveTab('upload')}
          className={`px-6 py-2.5 rounded-lg font-medium transition-all ${
            activeTab === 'upload'
              ? 'bg-cyan-500/20 text-cyan-300 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] border border-cyan-500/30'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Deploy Document
        </button>
        <button
          onClick={() => setActiveTab('documents')}
          className={`px-6 py-2.5 rounded-lg font-medium transition-all ${
            activeTab === 'documents'
              ? 'bg-cyan-500/20 text-cyan-300 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] border border-cyan-500/30'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          My Ledger
        </button>
      </div>

      <div className="min-h-[400px]">
        {activeTab === 'upload' && <UploadForm onUploadSuccess={() => setActiveTab('documents')} />}
        
        {activeTab === 'documents' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
              </div>
            ) : documents.length === 0 ? (
              <div className="glass-panel text-center p-12 rounded-2xl border-dashed">
                <FileText className="mx-auto h-12 w-12 text-gray-500 mb-4" />
                <h3 className="text-lg font-medium text-white">No documents deployed</h3>
                <p className="mt-2 text-gray-400">Deploy your first document to secure it on the ledger.</p>
                <button onClick={() => setActiveTab('upload')} className="mt-6 text-cyan-400 hover:text-cyan-300 font-semibold underline underline-offset-4">Get Started</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {documents.map((doc, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    key={doc.uuid} 
                    className="glass-panel p-5 justify-between rounded-xl hover:-translate-y-1 transition-transform cursor-default relative overflow-hidden group"
                  >
                    <div className="absolute top-0 right-0 p-2 bg-black/40 rounded-bl-lg border-b border-l border-white/10">
                       {doc.status === 'verified' ? <CheckCircle className="text-emerald-400 w-4 h-4" /> : <Clock className="text-amber-400 w-4 h-4" />}
                    </div>
                    <div className="flex items-start gap-4 mb-4">
                      <div className="p-3 bg-cyan-500/10 rounded-lg text-cyan-400 group-hover:bg-cyan-500/20 transition-colors">
                        <FileText size={24} />
                      </div>
                      <div className="flex-1 pr-4">
                        <h3 className="font-bold text-white truncate w-40" title={doc.file_name}>{doc.file_name}</h3>
                        <p className="text-xs uppercase tracking-wider text-gray-400 mt-1">{doc.document_type}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2 pt-4 border-t border-white/5">
                      <div className="text-[10px] text-gray-500 font-mono break-all line-clamp-2" title={doc.document_hash}>
                        HASH: {doc.document_hash}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
