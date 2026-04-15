import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Type, Link2, FileText, Sparkles, Loader2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { summarizeContent } from '../services/openrouter';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { useNotesStore } from '../store/useNotesStore';
import type { NoteType, Note } from '../types';

interface CaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'text' | 'url' | 'pdf';

export default function CaptureModal({ isOpen, onClose }: CaptureModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('text');
  const [content, setContent] = useState('');
  const [url, setUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [pdfFileName, setPdfFileName] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addNote = useNotesStore((s) => s.addNote);

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'text', label: 'Text', icon: <Type className="w-4 h-4" /> },
    { id: 'url', label: 'URL', icon: <Link2 className="w-4 h-4" /> },
    { id: 'pdf', label: 'PDF', icon: <FileText className="w-4 h-4" /> },
  ];

  const resetForm = () => {
    setContent('');
    setUrl('');
    setError('');
    setStatus('');
    setPdfFileName('');
    setIsProcessing(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  // ─── PDF Text Extraction ───
  const extractTextFromFile = async (file: File): Promise<string> => {
    if (file.size > 10 * 1024 * 1024) {
      throw new Error('File too large. Maximum size is 10MB.');
    }

    // For text files, read directly
    if (file.type === 'text/plain' || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      return await file.text();
    }

    // For PDFs, extract readable text using basic approach
    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);

      // Extract text between stream markers in PDF
      const textChunks: string[] = [];
      const streamRegex = /stream\s*([\s\S]*?)endstream/g;
      let match;
      while ((match = streamRegex.exec(text)) !== null) {
        // Filter readable ASCII text from PDF streams
        const chunk = match[1]
          .replace(/[^\x20-\x7E\n\r\t]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (chunk.length > 20) {
          textChunks.push(chunk);
        }
      }

      // Also try extracting text between parentheses (PDF text objects)
      const parenRegex = /\(([^)]+)\)/g;
      while ((match = parenRegex.exec(text)) !== null) {
        const chunk = match[1].replace(/\\/g, '').trim();
        if (chunk.length > 3) {
          textChunks.push(chunk);
        }
      }

      const extracted = textChunks.join('\n').trim();
      if (extracted.length < 50) {
        // If PDF text extraction yields too little, inform user
        return `[PDF: ${file.name}]\n\nNote: Limited text could be extracted from this PDF. The file may contain mainly images or scanned content.\n\nExtracted text:\n${extracted || '(No readable text found)'}`;
      }
      return `[PDF: ${file.name}]\n\n${extracted}`;
    }

    throw new Error('Unsupported file type. Please upload a PDF or text file.');
  };

  const handleFileSelect = async (file: File) => {
    setError('');
    setPdfFileName(file.name);
    setStatus('Reading file...');

    try {
      const text = await extractTextFromFile(file);
      setContent(text);
      setStatus('');
    } catch (err) {
      setError((err as Error).message);
      setStatus('');
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleFetchUrl = async () => {
    if (!url.trim()) return;
    try {
      new URL(url);
    } catch {
      setError('Please enter a valid URL');
      return;
    }
    setStatus('Fetching URL content...');
    setError('');
    try {
      // Use a CORS proxy for client-side fetching
      const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
      const res = await fetch(proxyUrl);
      if (!res.ok) throw new Error('Failed to fetch URL');
      const data = await res.json();
      const html = data.contents || '';
      // Extract text from HTML
      const doc = new DOMParser().parseFromString(html, 'text/html');
      // Remove scripts, styles, nav, footer
      doc.querySelectorAll('script, style, nav, footer, header, aside, iframe').forEach((el) => el.remove());
      const title = doc.querySelector('title')?.textContent || '';
      const body = doc.body?.textContent || '';
      const cleaned = body.replace(/\s+/g, ' ').trim().slice(0, 6000);
      if (cleaned.length < 20) throw new Error('Could not extract meaningful content from this URL');
      setContent(`${title ? `Title: ${title}\n\n` : ''}${cleaned}`);
      setStatus('');
      toast.success('URL content fetched');
    } catch (err) {
      setError(`Could not fetch URL content: ${(err as Error).message}. You can paste the content manually.`);
      setStatus('');
    }
  };

  const handleSave = async () => {
    const rawContent = activeTab === 'url' ? url + '\n\n' + content : content;

    if (!rawContent.trim()) {
      setError('Please enter some content to save.');
      return;
    }

    if (rawContent.trim().length < 10) {
      setError('Content is too short. Please enter at least 10 characters.');
      return;
    }

    if (activeTab === 'url' && url) {
      try {
        new URL(url);
      } catch {
        setError('Please enter a valid URL (e.g. https://example.com)');
        return;
      }
    }

    setIsProcessing(true);
    setError('');
    setStatus('Analyzing content...');

    try {
      const aiResult = await summarizeContent(rawContent);
      setStatus('Saving...');

      const noteType: NoteType = activeTab;
      const now = new Date().toISOString();

      if (isSupabaseConfigured) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');

        const newNote = {
          user_id: user.id,
          type: noteType,
          title: aiResult.title,
          raw_content: rawContent,
          summary: aiResult.summary,
          tags: aiResult.tags,
          source_url: activeTab === 'url' ? url : null,
        };

        const { data, error: dbError } = await supabase
          .from('notes')
          .insert(newNote)
          .select()
          .single();

        if (dbError) throw dbError;
        if (data) addNote(data as Note);
      } else {
        const localNote: Note = {
          id: crypto.randomUUID(),
          user_id: 'preview-user',
          type: noteType,
          title: aiResult.title,
          raw_content: rawContent,
          summary: aiResult.summary,
          tags: aiResult.tags,
          source_url: activeTab === 'url' ? url : null,
          created_at: now,
          updated_at: now,
        };
        addNote(localNote);
      }

      setStatus('Done!');
      toast.success('Note saved successfully!');
      setTimeout(() => {
        handleClose();
      }, 400);
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      toast.error('Failed to save note');
      setStatus('');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl z-50"
          >
            <div className="bg-surface border border-surface-border rounded-xl shadow-2xl mx-4 flex flex-col max-h-[90vh]">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border shrink-0">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-accent" />
                  <h2 className="text-lg font-display text-text-primary">Add New Note</h2>
                </div>
                <button
                  id="btn-close-capture"
                  onClick={handleClose}
                  className="p-1.5 rounded-lg hover:bg-primary text-text-muted hover:text-text-primary transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 px-6 pt-4 shrink-0">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    id={`tab-capture-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      activeTab === tab.id
                        ? 'bg-accent/10 text-accent border border-accent/20'
                        : 'text-text-secondary hover:text-text-primary hover:bg-primary'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Content */}
              <div className="p-6 space-y-4 flex-1 overflow-y-auto min-h-0 custom-scrollbar">
                {activeTab === 'url' && (
                  <div className="flex gap-2">
                    <input
                      id="input-url"
                      type="url"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://example.com/article..."
                      className="flex-1 px-4 py-2.5 bg-primary border border-surface-border rounded-lg text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors outline-none font-mono"
                    />
                    <button
                      type="button"
                      onClick={handleFetchUrl}
                      disabled={!url.trim() || isProcessing}
                      className="px-3 py-2 bg-accent/10 text-accent border border-accent/20 rounded-lg text-sm font-medium hover:bg-accent/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
                    >
                      Fetch
                    </button>
                  </div>
                )}

                <textarea
                  id="input-content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={
                    activeTab === 'text'
                      ? 'Paste or type any content here...\n\nArticles, code snippets, ideas, research notes — anything you want to remember.'
                      : activeTab === 'url'
                      ? 'Optional: Add any notes or context about this URL...'
                      : 'PDF content will appear here after upload...'
                  }
                  maxLength={8000}
                  rows={8}
                  className="w-full px-4 py-3 bg-primary border border-surface-border rounded-lg text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors outline-none resize-none leading-relaxed"
                />
                <div className="flex justify-end">
                  <span className={`text-xs font-mono ${content.length > 7500 ? 'text-red-400' : 'text-text-muted'}`}>
                    {content.length.toLocaleString()} / 8,000
                  </span>
                </div>

                {activeTab === 'pdf' && (
                  <>
                    {/* Hidden file input */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.txt,.md"
                      onChange={handleFileInputChange}
                      className="hidden"
                      id="pdf-file-input"
                    />
                    {/* Drop zone */}
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
                        isDragOver
                          ? 'border-accent bg-accent/5'
                          : pdfFileName
                          ? 'border-accent/30 bg-accent/5'
                          : 'border-surface-border hover:border-accent/30'
                      }`}
                    >
                      {pdfFileName ? (
                        <>
                          <FileText className="w-8 h-8 text-accent mx-auto mb-2" />
                          <p className="text-accent text-sm font-medium">{pdfFileName}</p>
                          <p className="text-text-muted text-xs mt-1">Click to choose a different file</p>
                        </>
                      ) : (
                        <>
                          <Upload className="w-8 h-8 text-text-muted mx-auto mb-2" />
                          <p className="text-text-secondary text-sm">
                            Drag & drop a PDF here, or <span className="text-accent">click to browse</span>
                          </p>
                          <p className="text-text-muted text-xs mt-1">PDF, TXT, MD — Max size: 10MB</p>
                        </>
                      )}
                    </div>
                  </>
                )}

                {/* Error */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Status */}
                {status && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2 text-accent text-sm"
                  >
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {status}
                  </motion.div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-surface-border shrink-0">
                <button
                  id="btn-cancel-capture"
                  onClick={handleClose}
                  className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors"
                >
                  Cancel
                </button>
                <button
                  id="btn-save-capture"
                  onClick={handleSave}
                  disabled={isProcessing}
                  className="flex items-center gap-2 px-5 py-2 bg-accent hover:bg-accent-hover text-primary font-medium text-sm rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  Save & Summarize
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
