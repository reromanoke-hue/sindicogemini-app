"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import ProcessingModal from "@/components/ProcessingModal";
import Logo from "@/components/Logo";

export default function Home() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const { analyses, uploadAndAnalyze, isProcessing, progress, setCurrentAnalysis } = useApp();

    const handleCancelProcessing = () => {
        // Simple reload to cancel for now, as context doesn't support aborting yet
        window.location.reload();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files ? Array.from(e.target.files) : [];
        if (files.length > 0) {
            setSelectedFiles(prev => [...prev, ...files]);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const files = e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
        if (files.length > 0) {
            setSelectedFiles(prev => [...prev, ...files]);
        }
    };

    const removeFile = (index: number) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const removeAllFiles = () => {
        setSelectedFiles([]);
    };

    const handleAnalyze = async () => {
        if (selectedFiles.length === 0) return;
        try {
            await uploadAndAnalyze(selectedFiles);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    useEffect(() => {
        if (!isProcessing && progress >= 100 && selectedFiles.length > 0 && analyses.length > 0) {
            // Give a small delay for the user to see 100%
            const timeout = setTimeout(() => {
                router.push('/resultado');
            }, 500);
            return () => clearTimeout(timeout);
        }
    }, [isProcessing, progress, selectedFiles, analyses, router]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-background-light via-white to-indigo-50/30 dark:from-background-dark dark:via-slate-900 dark:to-slate-800 flex flex-col">
            {isProcessing && (
                <ProcessingModal
                    progress={progress}
                    fileType={selectedFiles.some(f => f.type.includes('audio')) ? 'audio' : 'document'}
                    onCancel={handleCancelProcessing}
                />
            )}

            {/* Header */}
            <header className="px-6 py-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
                <Link href="/" className="flex items-center gap-3">
                    <Logo size={40} />
                    <div>
                        <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-indigo-600 bg-clip-text text-transparent">SíndicoDoc</h1>
                        <p className="text-xs text-slate-500">Gestão Inteligente</p>
                    </div>
                </Link>
                <nav className="hidden md:flex gap-4">
                    <Link href="/" className="px-4 py-2 bg-primary/10 text-primary rounded-lg font-medium text-sm">Nova Análise</Link>
                    <Link href="/historico" className="px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-sm">Histórico</Link>
                </nav>
                <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden">
                    <span className="material-symbols-outlined">{menuOpen ? 'close' : 'menu'}</span>
                </button>
            </header>

            {/* Mobile Menu */}
            {menuOpen && (
                <div className="md:hidden bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4">
                    <Link href="/" className="block px-4 py-3 bg-primary/10 text-primary rounded-lg mb-2">Nova Análise</Link>
                    <Link href="/historico" className="block px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg">Histórico</Link>
                </div>
            )}

            {/* Main Content */}
            <main className="flex-1 p-6 max-w-[1600px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Upload Section */}
                <section className="lg:col-span-8 space-y-6">
                    <div className="text-center">
                        <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">Nova Análise</h2>
                        <p className="text-slate-600 dark:text-slate-400">Centralize e analise documentos de condomínio com IA</p>
                    </div>

                    <div className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-slate-200 dark:border-slate-700">
                        {selectedFiles.length === 0 ? (
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                className={`rounded-xl border-2 border-dashed ${isDragging ? 'border-primary bg-primary/10' : 'border-slate-300 dark:border-slate-600'} p-12 text-center cursor-pointer hover:border-primary transition-all`}
                            >
                                <div className="size-20 rounded-full bg-white dark:bg-slate-700 mx-auto mb-4 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-4xl text-slate-400">cloud_upload</span>
                                </div>
                                <p className="text-lg font-bold text-slate-900 dark:text-white mb-1">Arraste arquivos aqui</p>
                                <p className="text-sm text-slate-500 mb-4">ou clique para selecionar</p>
                                <button className="px-6 py-2 bg-white dark:bg-slate-700 border rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors">
                                    Selecionar do Computador
                                </button>
                                <input ref={fileInputRef} type="file" accept=".pdf,.docx,.mp3,.wav,.ogg" multiple onChange={handleFileChange} className="hidden" />
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selectedFiles.length} arquivo(s) selecionado(s)</h3>
                                    <button onClick={removeAllFiles} className="text-red-600 hover:text-red-700 text-sm font-medium">Remover todos</button>
                                </div>
                                <div className="space-y-2">
                                    {selectedFiles.map((file, index) => {
                                        const isAudio = file.type.startsWith('audio/');
                                        const isPDF = file.type === 'application/pdf';
                                        return (
                                            <div key={index} className="flex items-center gap-3 p-3 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg hover:border-primary/50 transition-colors">
                                                <div className={`size-10 rounded-lg flex items-center justify-center ${isPDF ? 'bg-red-100 dark:bg-red-900/30' : isAudio ? 'bg-purple-100 dark:bg-purple-900/30' : 'bg-blue-100 dark:bg-blue-900/30'}`}>
                                                    <span className={`material-symbols-outlined text-xl ${isPDF ? 'text-red-600' : isAudio ? 'text-purple-600' : 'text-blue-600'}`}>
                                                        {isPDF ? 'picture_as_pdf' : isAudio ? 'audio_file' : 'description'}
                                                    </span>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{file.name}</p>
                                                    <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                                                </div>
                                                <button onClick={() => removeFile(index)} className="size-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 flex items-center justify-center transition-colors">
                                                    <span className="material-symbols-outlined text-slate-400 hover:text-red-600 text-xl">delete</span>
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                                <button onClick={() => fileInputRef.current?.click()} className="w-full py-2.5 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg text-sm font-medium hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2">
                                    <span className="material-symbols-outlined">add</span>
                                    Adicionar mais arquivos
                                </button>
                                <input ref={fileInputRef} type="file" accept=".pdf,.docx,.mp3,.wav,.ogg" multiple onChange={handleFileChange} className="hidden" />
                            </div>
                        )}

                        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
                            <p className="text-xs uppercase font-semibold text-slate-500 mb-3">Formatos Suportados</p>
                            <div className="flex gap-2">
                                <span className="px-3 py-1.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-xs font-medium text-red-700 dark:text-red-400 flex items-center gap-1.5">
                                    <span className="material-symbols-outlined text-sm">picture_as_pdf</span>PDF
                                </span>
                                <span className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-xs font-medium text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
                                    <span className="material-symbols-outlined text-sm">description</span>DOCX
                                </span>
                                <span className="px-3 py-1.5 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg text-xs font-medium text-purple-700 dark:text-purple-400 flex items-center gap-1.5">
                                    <span className="material-symbols-outlined text-sm">audio_file</span>MP3/WAV
                                </span>
                            </div>
                        </div>

                        <button onClick={handleAnalyze} disabled={selectedFiles.length === 0} className="mt-6 w-full h-14 bg-primary hover:bg-primary/90 disabled:bg-slate-300 text-white disabled:text-slate-500 rounded-xl font-bold shadow-lg disabled:shadow-none transition-all flex items-center justify-center gap-2 disabled:cursor-not-allowed">
                            <span className="material-symbols-outlined">analytics</span>
                            {selectedFiles.length > 1 ? 'Iniciar Análise Combinada' : 'Iniciar Análise'}
                        </button>

                        {/* Rodapé de Confiança LGPD */}
                        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                            <span className="material-symbols-outlined text-emerald-600 text-lg">verified_user</span>
                            <span>Suas informações são criptografadas e processadas de forma privada conforme a LGPD.</span>
                        </div>
                    </div>
                </section>

                {/* Sidebar - Recent Analyses */}
                <aside className="lg:col-span-4">
                    <div className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-slate-200 dark:border-slate-700 sticky top-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Últimas Análises</h3>
                            {analyses.length > 0 && <Link href="/historico" className="text-primary text-sm font-medium hover:text-primary/80">Ver tudo</Link>}
                        </div>
                        {analyses.length === 0 ? (
                            <div className="text-center py-12">
                                <div className="size-16 rounded-full bg-slate-100 dark:bg-slate-700 mx-auto mb-4 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-3xl text-slate-400">description</span>
                                </div>
                                <p className="text-slate-500 text-sm">Nenhuma análise ainda</p>
                                <p className="text-slate-400 text-xs mt-1">Suas análises aparecerão aqui</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {analyses.slice(0, 5).map((item) => (
                                    <div key={item.id} onClick={() => { setCurrentAnalysis(item); router.push('/resultado'); }} className="cursor-pointer bg-white dark:bg-[#22243a] rounded-xl border border-slate-200 dark:border-slate-700 p-4 hover:border-primary/50 transition-all hover:shadow-lg">
                                        <div className="flex items-start gap-3">
                                            <div className={`size-10 rounded-lg flex items-center justify-center ${item.fileType === 'audio' ? 'bg-purple-100 dark:bg-purple-900/30' : 'bg-blue-100 dark:bg-blue-900/30'}`}>
                                                <span className={`material-symbols-outlined text-xl ${item.fileType === 'audio' ? 'text-purple-600' : 'text-blue-600'}`}>
                                                    {item.fileType === 'audio' ? 'audio_file' : 'description'}
                                                </span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-semibold text-sm text-slate-900 dark:text-white truncate">{item.fileName}</h4>
                                                <p className="text-xs text-slate-500 mt-1">{item.uploadDate}</p>
                                                {item.status === 'processing' && (
                                                    <div className="mt-2 h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                                        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${item.progress || 0}%` }} />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </aside>
            </main>
        </div>
    );
}
