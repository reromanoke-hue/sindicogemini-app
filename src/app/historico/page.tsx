"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import Logo from "@/components/Logo";
import ConfirmModal from "@/components/ConfirmModal";
import React from "react";

// Function to render markdown bold text
function renderMarkdown(text: string): React.ReactNode {
    if (!text) return null;

    // Simple inline rendering for cards (no line breaks needed)
    const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);

    return parts.filter(Boolean).map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={idx} className="font-bold">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
            return <strong key={idx} className="font-bold">{part.slice(1, -1)}</strong>;
        }
        return part;
    });
}

export default function Historico() {
    const router = useRouter();
    const { analyses, deleteAnalysis, setCurrentAnalysis } = useApp();
    const [searchTerm, setSearchTerm] = useState("");
    const [filter, setFilter] = useState<'all' | 'document' | 'audio'>('all');
    const [menuOpen, setMenuOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [analysisToDelete, setAnalysisToDelete] = useState<string | null>(null);

    const filteredAnalyses = analyses.filter(analysis => {
        const matchesSearch = analysis.fileName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filter === 'all' || analysis.fileType === filter;
        return matchesSearch && matchesFilter;
    });

    const handleDelete = (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setAnalysisToDelete(id);
        setDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (analysisToDelete) {
            deleteAnalysis(analysisToDelete);
        }
        setDeleteModalOpen(false);
        setAnalysisToDelete(null);
    };

    const cancelDelete = () => {
        setDeleteModalOpen(false);
        setAnalysisToDelete(null);
    };

    const getFileIcon = (fileType: string, fileName: string, title?: string) => {
        // Check if it's a consolidated analysis (multiple files)
        const isConsolidated = title?.includes('Consolidada') || fileName.includes('+');

        if (isConsolidated) {
            return {
                icon: 'layers',
                iconSecondary: 'graphic_eq',
                bg: 'bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20',
                text: 'text-primary',
                isDouble: true
            };
        }

        if (fileType === 'audio') {
            if (fileName.includes('.mp3')) return { icon: 'mic', bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400', isDouble: false };
            return { icon: 'graphic_eq', bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400', isDouble: false };
        }
        if (fileName.includes('.pdf')) return { icon: 'picture_as_pdf', bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-600 dark:text-red-400', isDouble: false };
        if (fileName.includes('.docx')) return { icon: 'article', bg: 'bg-indigo-50 dark:bg-indigo-900/20', text: 'text-indigo-600 dark:text-indigo-400', isDouble: false };
        return { icon: 'description', bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400', isDouble: false };
    };

    return (
        <div className="bg-background-light dark:bg-background-dark font-display text-[#111118] dark:text-white antialiased">
            <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
                {/* Header */}
                <header className="sticky top-0 z-50 flex items-center justify-between border-b border-[#f0f0f4] bg-white px-6 py-4 dark:border-gray-800 dark:bg-[#1a1b2e] lg:px-10">
                    <Link href="/" className="flex items-center gap-4">
                        <div className="flex size-8 items-center justify-center">
                            <Logo size={32} />
                        </div>
                        <h2 className="text-xl font-bold leading-tight tracking-[-0.015em] text-[#111118] dark:text-white">
                            SíndicoDoc
                        </h2>
                    </Link>
                    <div className="flex items-center gap-6">
                        {/* Navigation Links (Hidden on mobile) */}
                        <nav className="hidden gap-6 md:flex">
                            <div className="text-sm font-bold text-primary">
                                Histórico
                            </div>
                        </nav>
                        <div className="flex items-center gap-4">
                            <Link
                                href="/"
                                className="hidden h-10 min-w-[120px] cursor-pointer items-center justify-center rounded-lg bg-primary px-4 text-sm font-bold text-white transition-opacity hover:opacity-90 sm:flex"
                            >
                                <span className="mr-2 material-symbols-outlined text-[18px]">add</span>
                                <span>Nova Análise</span>
                            </Link>
                        </div>
                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setMenuOpen(!menuOpen)}
                            className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <span className="material-symbols-outlined">{menuOpen ? 'close' : 'menu'}</span>
                        </button>
                    </div>
                </header>

                {/* Mobile Menu */}
                {menuOpen && (
                    <div className="md:hidden bg-white dark:bg-[#1a1b2e] border-b border-gray-200 dark:border-gray-800 px-6 py-4">
                        <nav className="flex flex-col gap-4">
                            <div className="text-sm font-bold text-primary" onClick={() => setMenuOpen(false)}>
                                Histórico
                            </div>
                        </nav>
                    </div>
                )}

                {/* Main Content */}
                <main className="flex flex-1 justify-center px-4 py-8 sm:px-8 lg:px-12">
                    <div className="flex w-full max-w-[1200px] flex-col gap-8">
                        {/* Page Heading */}
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <h1 className="text-3xl font-black leading-tight tracking-tight text-[#111118] dark:text-white sm:text-4xl">
                                    Histórico de Análises
                                </h1>
                                <p className="mt-2 text-base text-gray-500 dark:text-gray-400">
                                    Gerencie seus documentos, áudios e visualizações anteriores.
                                </p>
                            </div>
                            {/* Mobile only button */}
                            <Link
                                href="/"
                                className="mt-4 flex h-10 w-full cursor-pointer items-center justify-center rounded-lg bg-primary px-4 text-sm font-bold text-white sm:hidden"
                            >
                                Nova Análise
                            </Link>
                        </div>

                        {/* Filters / Search */}
                        <div className="flex flex-col gap-4 rounded-xl bg-white p-4 shadow-sm dark:bg-[#1a1b2e] sm:flex-row sm:items-center">
                            <div className="relative flex-1">
                                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">search</span>
                                <input
                                    className="h-10 w-full rounded-lg border-0 bg-[#f6f6f8] pl-10 pr-4 text-sm text-[#111118] ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-primary dark:bg-[#101122] dark:text-white dark:ring-gray-700"
                                    placeholder="Buscar por nome do arquivo..."
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
                                <button
                                    onClick={() => setFilter('all')}
                                    className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold ${filter === 'all'
                                        ? 'bg-primary/10 text-primary hover:bg-primary/20'
                                        : 'bg-transparent text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                                        }`}
                                >
                                    Todos
                                </button>
                                <button
                                    onClick={() => setFilter('document')}
                                    className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium ${filter === 'document'
                                        ? 'bg-primary/10 text-primary font-bold hover:bg-primary/20'
                                        : 'bg-transparent text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                                        }`}
                                >
                                    Documentos
                                </button>
                                <button
                                    onClick={() => setFilter('audio')}
                                    className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium ${filter === 'audio'
                                        ? 'bg-primary/10 text-primary font-bold hover:bg-primary/20'
                                        : 'bg-transparent text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                                        }`}
                                >
                                    Áudios
                                </button>
                            </div>
                        </div>

                        {/* Empty State */}
                        {filteredAnalyses.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 text-center">
                                <div className="flex size-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
                                    <span className="material-symbols-outlined text-3xl text-gray-400">folder_open</span>
                                </div>
                                <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-2">
                                    {searchTerm || filter !== 'all' ? 'Nenhuma análise encontrada' : 'Nenhuma análise ainda'}
                                </h3>
                                <p className="text-gray-500 dark:text-gray-400 mb-6">
                                    {searchTerm || filter !== 'all' ? 'Tente alterar os filtros de busca' : 'Comece enviando seu primeiro documento ou áudio'}
                                </p>
                                <Link
                                    href="/"
                                    className="flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-bold text-white hover:opacity-90"
                                >
                                    <span className="material-symbols-outlined text-[18px]">add</span>
                                    Nova Análise
                                </Link>
                            </div>
                        ) : (
                            <>
                                {/* Card Grid */}
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {filteredAnalyses.map((analysis) => {
                                        const fileStyle = getFileIcon(analysis.fileType, analysis.fileName, analysis.title);
                                        return (
                                            <div
                                                key={analysis.id}
                                                className="group relative flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-[#1a1b2e]"
                                            >
                                                <div className="mb-4 flex items-start justify-between">
                                                    {fileStyle.isDouble ? (
                                                        <div className="relative size-12">
                                                            <div className={`absolute top-0 left-0 flex size-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-2 border-white dark:border-[#1a1b2e] z-10`}>
                                                                <span className="material-symbols-outlined text-[20px]">description</span>
                                                            </div>
                                                            <div className={`absolute bottom-0 right-0 flex size-10 items-center justify-center rounded-lg bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 border-2 border-white dark:border-[#1a1b2e]`}>
                                                                <span className="material-symbols-outlined text-[20px]">graphic_eq</span>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className={`flex size-12 items-center justify-center rounded-xl ${fileStyle.bg} ${fileStyle.text}`}>
                                                            <span className="material-symbols-outlined text-[28px]">{fileStyle.icon}</span>
                                                        </div>
                                                    )}
                                                    <button
                                                        onClick={(e) => handleDelete(analysis.id, e)}
                                                        className="rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-red-500 dark:hover:bg-gray-800"
                                                    >
                                                        <span className="material-symbols-outlined text-[20px]">delete</span>
                                                    </button>
                                                </div>
                                                <div className="flex-1">
                                                    <div className="mb-1 flex items-center justify-between">
                                                        <h3 className="line-clamp-1 text-lg font-bold text-[#111118] dark:text-white" title={analysis.fileName}>
                                                            {analysis.fileName}
                                                        </h3>
                                                    </div>
                                                    <p className="mb-3 flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                                                        <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                                                        {analysis.uploadDate}
                                                    </p>
                                                    <p className="mb-6 line-clamp-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                                                        {analysis.summary ? renderMarkdown(analysis.summary) : 'Análise em processamento...'}
                                                    </p>
                                                </div>
                                                <div
                                                    onClick={() => { setCurrentAnalysis(analysis); router.push("/resultado"); }}
                                                    className="cursor-pointer flex w-full items-center justify-center rounded-lg bg-primary py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-primary/90 hover:shadow-md"
                                                >
                                                    Ver Análise
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>


                            </>
                        )}
                    </div>
                </main>
            </div>

            {/* Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={deleteModalOpen}
                title="Excluir Análise"
                message="Tem certeza que deseja excluir esta análise? Esta ação não pode ser desfeita."
                confirmText="Excluir"
                cancelText="Cancelar"
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
                variant="danger"
            />
        </div>
    );
}
