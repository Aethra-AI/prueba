import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Bot, MessageSquare, Send, X, Plus, Loader2, FileText, Download, File, ExternalLink, ZoomIn, AlertCircle, Settings, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useFloatingChat } from './useFloatingChat';
import { useResponsive } from '@/hooks/useResponsive';
import { AgentControlPanel } from './AgentControlPanel';
import logoImg from '@/assets/Logo.jpeg';
import { cn } from '@/lib/utils';
import './FloatingChat.css';

const renderMarkdown = (text: string) => {
  if (!text) return null;
  let html = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-white">$1</strong>');
  html = html.replace(/^\s*-\s+(.*)$/gm, '<li class="ml-4 list-disc">$1</li>');
  html = html.replace(/\n/g, '<br />');
  return <div dangerouslySetInnerHTML={{ __html: html }} className="markdown-content" />;
};

const MessageContent = ({ content, onImageClick }: { content: any, onImageClick: (url: string) => void }) => {
  const handleFileClick = (url: string, type: string) => {
    if (type.includes('pdf') || type.startsWith('image/')) {
      window.open(url, '_blank');
    } else {
      const link = document.createElement('a');
      link.href = url;
      link.download = 'archivo';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (typeof content === 'string') return renderMarkdown(content);

  if (Array.isArray(content)) {
    return (
      <div className="space-y-3">
        {content.map((block, i) => {
          if (block.type === 'text') return <div key={i}>{renderMarkdown(block.text)}</div>;
          if (block.type === 'image_url') return (
            <div key={i} className="group relative cursor-zoom-in overflow-hidden rounded-xl border border-white/10 shadow-lg" onClick={() => onImageClick(block.image_url.url)}>
              <img src={block.image_url.url} className="max-w-full h-auto transition-transform duration-300 group-hover:scale-105" alt="Imagen" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                 <ZoomIn className="w-8 h-8 text-white" />
                 <span className="text-white text-[10px] font-bold bg-primary/80 px-3 py-1 rounded-full uppercase">Ver en grande</span>
              </div>
            </div>
          );
          if (block.type === 'file') {
            const isPDF = block.file.type?.includes('pdf');
            return (
              <div key={i} onClick={() => handleFileClick(block.file.url, block.file.type)} className="flex items-center gap-3 p-3 rounded-xl bg-zinc-950/50 border border-white/10 hover:border-primary/50 cursor-pointer transition-all group">
                <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                  {isPDF ? <FileText className="w-6 h-6" /> : <File className="w-6 h-6" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-white truncate">{block.file.name}</p>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-tighter">{isPDF ? 'Documento PDF' : 'Archivo'}</p>
                </div>
                <div className="text-zinc-500 group-hover:text-white">{isPDF ? <ExternalLink className="w-4 h-4" /> : <Download className="w-4 h-4" />}</div>
              </div>
            );
          }
          return null;
        })}
      </div>
    );
  }
  return <span className="text-xs italic text-zinc-500">[Contenido no soportado]</span>;
};

export const ChatButton: React.FC = () => {
  const { token, isAuthenticated } = useAuth();
  const { isMobile } = useResponsive();
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [inputText, setInputText] = useState('');
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { messages, isLoading, sendMessage, loadMore, hasMore, pendingFiles, addPendingFile, removePendingFile } = useFloatingChat({ authToken: token });

  useEffect(() => {
    if (messagesEndRef.current && isOpen && !showSettings) messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen, showSettings]);

  if (!isAuthenticated) return null;

  const handleSend = async () => {
    if ((!inputText.trim() && pendingFiles.length === 0)) return;
    const text = inputText;
    setInputText('');
    await sendMessage(text);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (f) => addPendingFile({ name: file.name, url: f.target?.result as string, type: file.type });
      reader.readAsDataURL(file);
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <>
      {fullscreenImage && createPortal(
        <div className="fixed inset-0 z-[10001] bg-black/98 flex items-center justify-center p-4 cursor-zoom-out animate-in fade-in duration-200 pointer-events-auto" onClick={() => setFullscreenImage(null)}>
          <div className="relative max-w-full max-h-full flex flex-col items-center">
            <img src={fullscreenImage} className="max-w-full max-h-full object-contain rounded-lg shadow-[0_0_50px_rgba(0,0,0,0.8)]" alt="Full" />
            <Button variant="ghost" size="icon" className="absolute top-4 right-4 text-white hover:bg-white/20 bg-black/40 rounded-full md:-right-12 md:top-0" onClick={(e) => { e.stopPropagation(); setFullscreenImage(null); }}>
               <X className="w-8 h-8" />
            </Button>
          </div>
        </div>,
        document.body
      )}

      <Button variant="ghost" size="sm" className="relative hover:bg-white/10 transition-colors" onClick={() => setIsOpen(true)}><MessageSquare className="w-5 h-5" /></Button>

      {isOpen && createPortal(
        <div className="fixed inset-0 z-[9999] pointer-events-none">
          <div className={cn("fixed bg-black border border-white/10 shadow-2xl flex flex-col pointer-events-auto overflow-hidden animate-in fade-in duration-300", isMobile ? "inset-0 w-full h-full rounded-0" : "bottom-4 right-4 w-[400px] h-[600px] rounded-2xl slide-in-from-bottom-4")}>
            
            {/* Header Restaurado con Tuerca de Configuración */}
            <div className="p-4 border-b border-white/10 bg-zinc-950 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {showSettings ? (
                  <Button variant="ghost" size="icon" onClick={() => setShowSettings(false)} className="text-zinc-500 hover:text-white">
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center border border-white/5 overflow-hidden">
                    <img src={logoImg} alt="Logo" className="w-full h-full object-cover" />
                  </div>
                )}
                <div>
                  <h3 className="font-bold text-white text-sm">{showSettings ? 'Configuración' : 'ESC Assistant'}</h3>
                  <div className="flex items-center gap-1">
                     <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                     <span className="text-[10px] text-zinc-500 uppercase tracking-widest">En Tiempo Real</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-1">
                {!showSettings && (
                  <Button variant="ghost" size="icon" onClick={() => setShowSettings(true)} className="text-zinc-500 hover:text-white">
                    <Settings className="w-4 h-4" />
                  </Button>
                )}
                <Button variant="ghost" size="icon" onClick={() => { setIsOpen(false); setShowSettings(false); }} className="text-zinc-500 hover:text-white">
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Contenido Dinámico: Chat o Panel de Control */}
            <div className="flex-1 relative overflow-hidden bg-[#050505]">
              {showSettings ? (
                <AgentControlPanel />
              ) : (
                <>
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.05]"><img src={logoImg} alt="Watermark" className="w-64 h-64 grayscale contrast-125" /></div>
                  <div className="absolute inset-0 overflow-y-auto p-4 space-y-4 custom-scrollbar z-10">
                    {hasMore && (
                      <div className="flex justify-center pb-2">
                        <Button variant="ghost" onClick={loadMore} className="text-[10px] text-zinc-600 hover:text-primary uppercase tracking-tighter h-auto py-1">Cargar anteriores</Button>
                      </div>
                    )}
                    {messages.map((m) => (
                      <div key={m.id} className={`flex flex-col ${m.type === 'user' ? 'items-end' : 'items-start'}`}>
                        <div className={cn("max-w-[85%] rounded-2xl p-3 text-sm shadow-sm transition-all duration-300", 
                          m.status === 'sending' ? 'bg-zinc-900/50 text-zinc-500 scale-[0.98]' : 
                          m.status === 'error' ? 'bg-red-950/20 border-red-500/50 text-red-200' :
                          m.type === 'user' ? 'bg-zinc-800 text-white rounded-tr-none border border-white/10' : 'bg-zinc-900 text-zinc-300 border border-white/5 rounded-tl-none backdrop-blur-md'
                        )}>
                          <MessageContent content={m.content} onImageClick={setFullscreenImage} />
                        </div>
                        {m.status === 'sending' && <div className="flex items-center gap-1 mt-1 px-1"><Loader2 className="w-2.5 h-2.5 animate-spin text-zinc-600" /><span className="text-[9px] text-zinc-600 uppercase tracking-tighter">Enviando...</span></div>}
                        {m.status === 'error' && <div className="flex items-center gap-1 mt-1 px-1 text-red-500"><AlertCircle className="w-2.5 h-2.5" /><span className="text-[9px] uppercase tracking-tighter">Error de conexión</span></div>}
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </>
              )}
            </div>

            {/* Input solo visible en modo Chat */}
            {!showSettings && (
              <div className="p-4 bg-zinc-950 border-t border-white/10 z-20">
                {pendingFiles.length > 0 && (
                  <div className="mb-3 flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                     {pendingFiles.map((file, idx) => (
                       <div key={idx} className="relative flex-shrink-0 w-16 h-16 animate-in zoom-in-50 duration-200">
                          {file.type.startsWith('image/') ? <img src={file.url} className="w-full h-full object-cover rounded-lg border border-primary/50" alt="Queue" /> : <div className="w-full h-full rounded-lg border border-primary/50 bg-zinc-900 flex items-center justify-center"><FileText className="w-8 h-8 text-primary" /></div>}
                          <button onClick={() => removePendingFile(idx)} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow-lg z-30"><X className="w-3 h-3" /></button>
                       </div>
                     ))}
                  </div>
                )}
                <div className="flex gap-2 items-end bg-zinc-900 rounded-xl p-2 border border-white/5 focus-within:border-primary/50 transition-all shadow-inner">
                  <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" accept="image/*,application/pdf" multiple />
                  <Button variant="ghost" size="icon" onClick={() => fileInputRef.current?.click()} className="h-9 w-9 text-zinc-500 hover:text-white hover:bg-white/5 transition-colors"><Plus className="w-6 h-6" /></Button>
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={pendingFiles.length > 0 ? "Añadir comentario..." : "Escribe un mensaje..."}
                    className="flex-1 bg-transparent border-0 text-white text-sm resize-none focus:ring-0 min-h-[36px] max-h-32 py-2 placeholder:text-zinc-700"
                    rows={1}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                  />
                  <Button onClick={handleSend} disabled={(!inputText.trim() && pendingFiles.length === 0)} className="h-9 w-9 bg-primary text-white rounded-lg p-0 hover:bg-primary/90 transition-all">
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default ChatButton;
