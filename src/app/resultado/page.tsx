"use client";

import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/context/AppContext";
import ChatPanel from "@/components/ChatPanel";
import Sidebar from "@/components/Sidebar";
import Logo from "@/components/Logo";

// Function to render markdown bold text and placeholders
function renderMarkdown(text: string): React.ReactNode {
    if (!text) return null;

    const lines = text.split('\n');

    return lines.map((line, lineIndex) => {
        // Match bold (**...**), italic (*...*), or placeholders (____...)
        const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|_{3,})/g);

        const renderedParts = parts.filter(Boolean).map((part, partIndex) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={`${lineIndex}-${partIndex}`} className="font-bold">{part.slice(2, -2)}</strong>;
            }
            if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
                return <strong key={`${lineIndex}-${partIndex}`} className="font-bold">{part.slice(1, -1)}</strong>;
            }
            // Handle placeholders (____) as signature/input lines
            if (part.match(/_{3,}/)) {
                return (
                    <span
                        key={`${lineIndex}-${partIndex}`}
                        className="inline-block border-b-2 border-slate-300 dark:border-slate-600 w-32 mx-1 translate-y-1"
                        aria-hidden="true"
                    ></span>
                );
            }
            return part;
        });

        return (
            <span key={lineIndex} className="block min-h-[1.5em] my-1">
                {renderedParts}
            </span>
        );
    });
}

export default function Resultado() {
    const { currentAnalysis } = useApp();
    const [showFullTranscription, setShowFullTranscription] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    if (!currentAnalysis) {
        return (
            <div className="bg-background-light dark:bg-background-dark min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="text-slate-600 dark:text-slate-400 text-lg mb-4">Nenhuma análise selecionada</p>
                    <Link href="/historico" className="text-primary hover:underline font-medium">
                        → Ver histórico de análises
                    </Link>
                </div>
            </div>
        );
    }

    const analysis = currentAnalysis;

    const handleDownloadPDF = async () => {
        try {
            // Dynamic import of jsPDF
            const { jsPDF } = await import('jspdf');

            const doc = new jsPDF();
            const pageWidth = doc.internal.pageSize.getWidth();
            const margin = 20;
            const maxWidth = pageWidth - margin * 2;
            let y = 20;

            // Helper function to add text with word wrap
            const addText = (text: string, fontSize: number, isBold = false, color = '#1F2937') => {
                doc.setFontSize(fontSize);
                doc.setFont('helvetica', isBold ? 'bold' : 'normal');
                doc.setTextColor(color);
                const lines = doc.splitTextToSize(text, maxWidth);
                lines.forEach((line: string) => {
                    if (y > 280) {
                        doc.addPage();
                        y = 20;
                    }
                    doc.text(line, margin, y);
                    y += fontSize * 0.5;
                });
                y += 5;
            };

            // Title
            doc.setFillColor(100, 103, 242);
            doc.rect(0, 0, pageWidth, 40, 'F');
            doc.setTextColor('#FFFFFF');
            doc.setFontSize(20);
            doc.setFont('helvetica', 'bold');
            doc.text('SíndicoDoc - Relatório Oficial', margin, 25);
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, margin, 35);

            y = 55;

            // Document Title
            addText(analysis.title || analysis.fileName, 16, true);
            y += 5;

            // Metadata
            if (analysis.date) addText(`Data: ${analysis.date}`, 10);
            if (analysis.metadata?.duration) addText(`Duração: ${analysis.metadata.duration}`, 10);
            if (analysis.metadata?.participants) addText(`Participantes: ${analysis.metadata.participants}`, 10);
            if (analysis.metadata?.president) addText(`Presidente: ${analysis.metadata.president}`, 10);
            if (analysis.metadata?.secretary) addText(`Secretário: ${analysis.metadata.secretary}`, 10);
            y += 10;

            // Executive Summary
            if (analysis.executiveSummary || analysis.summary) {
                addText('RESUMO EXECUTIVO', 14, true, '#6467F2');
                const summaryText = (analysis.executiveSummary || analysis.summary || '').replace(/\*\*/g, '').replace(/\\n/g, '\n');
                addText(summaryText, 10);
                y += 10;
            }

            // Deliberations
            if (analysis.deliberations && analysis.deliberations.length > 0) {
                addText('DELIBERAÇÕES', 14, true, '#6467F2');
                analysis.deliberations.forEach((delib, idx) => {
                    addText(`${idx + 1}. ${delib.title}`, 11, true);
                    addText(delib.description, 10);
                    addText(`Status: ${delib.approved ? '✓ APROVADO' : '✗ REJEITADO'}`, 10, false, delib.approved ? '#059669' : '#DC2626');
                    y += 5;
                });
                y += 10;
            }

            // Action Plan
            if (analysis.actionPlan && analysis.actionPlan.length > 0) {
                addText('PLANO DE AÇÃO', 14, true, '#6467F2');
                analysis.actionPlan.forEach((action, idx) => {
                    addText(`${idx + 1}. ${action.action}`, 11, true);
                    addText(`Responsável: ${action.responsible}`, 10);
                    addText(`Status: ${action.status}`, 10);
                    if (action.deadline) addText(`Prazo: ${action.deadline}`, 10);
                    y += 5;
                });
                y += 10;
            }

            // Transcription (if exists)
            if (analysis.transcription) {
                addText('TRANSCRIÇÃO COMPLETA', 14, true, '#6467F2');
                addText(analysis.transcription, 9);
            }

            // Footer
            const pageCount = doc.internal.pages.length - 1;
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.setTextColor('#9CA3AF');
                doc.text(`Página ${i} de ${pageCount} | SíndicoDoc © 2025`, margin, 290);
            }

            // Save
            doc.save(`${analysis.fileName || 'relatorio'}.pdf`);

        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Erro ao gerar PDF. Tente novamente.');
        }
    };

    const handleCopyWhatsApp = () => {
        const text = (analysis.whatsappSummary || analysis.summary || '').replace(/\\n/g, '\n');
        navigator.clipboard.writeText(text);
        // Open WhatsApp app
        window.open('https://wa.me/', '_blank');
    };

    return (
        <div className="bg-background-light dark:bg-background-dark min-h-screen flex text-slate-900 dark:text-slate-100">
            {/* Sidebar - Hidden on mobile */}
            <div className="hidden lg:block">
                <Sidebar />
            </div>

            <main className="flex-1 flex flex-col w-full">
                {/* Mobile Header */}
                <header className="h-auto min-h-16 px-4 sm:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#1a1c2e] border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2 text-slate-500 text-sm">
                        <Link href="/" className="lg:hidden">
                            <Logo size={28} />
                        </Link>
                        <span className="hidden sm:inline">{analysis.fileType === 'audio' ? 'Áudios' : 'Documentos'}</span>
                        <span className="hidden sm:inline">›</span>
                        <span className="text-slate-900 dark:text-white font-medium">Análise Completa</span>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                        <button
                            onClick={handleDownloadPDF}
                            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-xs sm:text-sm font-medium transition-colors"
                        >
                            <span className="material-symbols-outlined text-[18px] sm:text-[20px]">download</span>
                            <span className="hidden xs:inline">Baixar</span>
                        </button>
                        {analysis.fileType === 'audio' && (
                            <button
                                onClick={() => setShowFullTranscription(true)}
                                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg text-xs sm:text-sm font-medium transition-colors"
                            >
                                <span className="material-symbols-outlined text-[18px] sm:text-[20px]">visibility</span>
                                <span className="hidden xs:inline">Ver Ata</span>
                            </button>
                        )}
                        <Link href="/" className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs sm:text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800">
                            <span className="material-symbols-outlined text-[18px] sm:text-[20px]">add</span>
                            <span className="hidden sm:inline">Nova Análise</span>
                        </Link>
                    </div>
                </header>

                {/* Main Layout */}
                <div className="flex-1 flex">
                    {/* Content Column - Scrollable */}
                    <div className="flex-1 xl:mr-[420px] px-4 sm:px-6 lg:px-8 py-4 sm:py-6 overflow-y-auto">
                        <section className="max-w-4xl space-y-6">
                            {/* Header with Logo */}
                            <div className="bg-white dark:bg-[#1a1c2e] rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
                                <div className="flex items-start justify-between mb-6">
                                    <div className="flex items-center gap-3">
                                        <Logo size={40} />
                                        <div>
                                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">SÍNDICODOC</h2>
                                            <p className="text-xs text-slate-400">Relatório Inteligente de Gestão Condominial</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-slate-400 uppercase tracking-wide">DATA DE EMISSÃO</p>
                                        <p className="text-lg font-bold text-slate-900 dark:text-white">{new Date().toLocaleDateString('pt-BR')}</p>
                                    </div>
                                </div>

                                {/* Metadata Cards */}
                                {(analysis.metadata?.duration || analysis.date || analysis.metadata?.participants) && (
                                    <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                                        {analysis.date && (
                                            <div className="flex flex-col p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700">
                                                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-1">DATA</span>
                                                <span className="font-bold text-slate-900 dark:text-white text-sm">{renderMarkdown(analysis.date)}</span>
                                            </div>
                                        )}
                                        {analysis.metadata?.duration && (
                                            <div className="flex flex-col p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700">
                                                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-1">DURAÇÃO</span>
                                                <span className="font-bold text-slate-900 dark:text-white text-sm">{renderMarkdown(analysis.metadata.duration)}</span>
                                            </div>
                                        )}
                                        {analysis.metadata?.participants && (
                                            <div className="flex flex-col p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700">
                                                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-1">PARTICIPANTES</span>
                                                <span className="font-bold text-slate-900 dark:text-white text-sm">{renderMarkdown(analysis.metadata.participants)}</span>
                                            </div>
                                        )}
                                        {analysis.metadata?.president && (
                                            <div className="flex flex-col p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700">
                                                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-1">PRESIDENTE</span>
                                                <span className="font-bold text-slate-900 dark:text-white text-sm">{renderMarkdown(analysis.metadata.president)}</span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {analysis.tags && (
                                    <div className="flex gap-2 flex-wrap">
                                        {analysis.tags.map((tag, idx) => (
                                            <span key={idx} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">{tag}</span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Executive Summary */}
                            {(analysis.executiveSummary || analysis.summary) && (
                                <div className="bg-white dark:bg-[#1a1c2e] rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-1 h-6 bg-primary rounded-full"></div>
                                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Resumo Executivo</h2>
                                    </div>
                                    <div className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                                        {renderMarkdown((analysis.executiveSummary || analysis.summary || '').replace(/\\n/g, '\n'))}
                                    </div>
                                </div>
                            )}

                            {/* Insights de Gestão */}
                            {analysis.insights && analysis.insights.length > 0 && (
                                <div className="bg-white dark:bg-[#1a1c2e] rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-2xl">💡</span>
                                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Insights de Gestão</h2>
                                    </div>
                                    <p className="text-xs text-slate-400 mb-6">Pontos críticos e oportunidades detectadas pela IA</p>
                                    <div className="space-y-4">
                                        {analysis.insights.map((insight, idx) => (
                                            <div
                                                key={idx}
                                                className={`p-5 rounded-xl border-l-4 bg-white dark:bg-slate-800/30 shadow-sm ${insight.type === 'warning' ? 'border-red-500' :
                                                    insight.type === 'success' ? 'border-green-500' :
                                                        'border-blue-500'
                                                    }`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <span className={`size-6 rounded-full flex items-center justify-center text-white text-sm ${insight.type === 'warning' ? 'bg-red-500' :
                                                        insight.type === 'success' ? 'bg-green-500' :
                                                            'bg-blue-500'
                                                        }`}>
                                                        {insight.type === 'warning' ? '!' : insight.type === 'success' ? '✓' : 'i'}
                                                    </span>
                                                    <div>
                                                        <h3 className="font-bold text-slate-900 dark:text-white text-base mb-2">{insight.title}</h3>
                                                        <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{insight.description}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Deliberations */}
                            {analysis.deliberations && analysis.deliberations.length > 0 && (
                                <div className="bg-white dark:bg-[#1a1c2e] rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
                                    <div className="flex items-center gap-2 mb-4">
                                        <span className="material-symbols-outlined text-primary">how_to_vote</span>
                                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Deliberações e Votações</h2>
                                    </div>
                                    <div className="space-y-4">
                                        {analysis.deliberations.map((delib, idx) => (
                                            <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="flex-1">
                                                        <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-2">{delib.title}</h3>
                                                        <p className="text-slate-600 dark:text-slate-300 text-sm">{delib.description}</p>
                                                    </div>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${delib.approved ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                                        'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                        }`}>
                                                        {delib.approved ? '✅ APROVADO' : '❌ REJEITADO'}
                                                    </span>
                                                </div>
                                                {(delib.votesFor !== undefined || delib.votesAgainst !== undefined) && (
                                                    <div className="flex gap-4 mt-3 text-xs">
                                                        <span className="text-green-600">👍 {delib.votesFor || 0} a favor</span>
                                                        <span className="text-red-600">👎 {delib.votesAgainst || 0} contra</span>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Action Plan - Responsive Card Style */}
                            {analysis.actionPlan && analysis.actionPlan.length > 0 && (
                                <div className="bg-white dark:bg-[#1a1c2e] rounded-2xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800">
                                    <div className="flex items-center gap-2 mb-4 sm:mb-6">
                                        <span className="text-2xl">📋</span>
                                        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Plano de Ação Estruturado</h2>
                                    </div>

                                    {/* Desktop Header - Hidden on mobile */}
                                    <div className="hidden sm:grid grid-cols-12 gap-4 px-4 py-3 bg-slate-50 dark:bg-slate-800/30 rounded-t-xl border-b border-slate-200 dark:border-slate-700">
                                        <div className="col-span-6 text-xs font-bold text-slate-500 uppercase tracking-wide">AÇÃO NECESSÁRIA</div>
                                        <div className="col-span-3 text-xs font-bold text-slate-500 uppercase tracking-wide">RESPONSÁVEL</div>
                                        <div className="col-span-3 text-xs font-bold text-slate-500 uppercase tracking-wide text-right">STATUS</div>
                                    </div>

                                    {/* Action Items */}
                                    <div className="space-y-3 sm:space-y-0">
                                        {analysis.actionPlan.map((action, idx) => (
                                            <div key={idx} className="bg-slate-50 dark:bg-slate-800/30 rounded-xl sm:rounded-none sm:bg-white sm:dark:bg-slate-800/20 p-4 sm:grid sm:grid-cols-12 sm:gap-4 sm:px-4 sm:py-4 border border-slate-100 dark:border-slate-700/50 sm:border-x-0 sm:border-t-0 sm:last:border-b-0">
                                                {/* Action Description */}
                                                <div className="sm:col-span-6 mb-3 sm:mb-0">
                                                    <p className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">{action.action}</p>
                                                    {action.deadline && (
                                                        <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                                                            <span className="material-symbols-outlined text-[14px]">schedule</span>
                                                            PRAZO: {action.deadline}
                                                        </p>
                                                    )}
                                                </div>

                                                {/* Responsible & Status - Side by side on mobile */}
                                                <div className="flex items-center justify-between sm:contents gap-2">
                                                    <div className="sm:col-span-3 sm:flex sm:items-center">
                                                        <div>
                                                            <span className="text-[10px] text-slate-400 uppercase sm:hidden">Responsável: </span>
                                                            <span className="text-sm text-slate-600 dark:text-slate-300">{renderMarkdown(action.responsible)}</span>
                                                        </div>
                                                    </div>
                                                    <div className="sm:col-span-3 sm:flex sm:items-center sm:justify-end">
                                                        <span className={`px-3 sm:px-4 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-bold ${action.status === 'PENDENTE' ? 'bg-amber-100 text-amber-700' :
                                                            action.status === 'EM ANDAMENTO' ? 'bg-blue-100 text-blue-700' :
                                                                'bg-green-100 text-green-700'
                                                            }`}>
                                                            {action.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Financial Movements */}
                            {analysis.financialMovements && analysis.financialMovements.length > 0 && (
                                <div className="bg-white dark:bg-[#1a1c2e] rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
                                    <div className="flex items-center gap-2 mb-6">
                                        <span className="text-2xl">💰</span>
                                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Movimentações Financeiras</h2>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {analysis.financialMovements.map((mov, idx) => (
                                            <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-100 dark:border-slate-700">
                                                <div className="flex justify-between items-start gap-4">
                                                    <div>
                                                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">{mov.description}</h4>
                                                        {mov.type && <p className="text-xs text-slate-400 mt-1">{mov.type}</p>}
                                                    </div>
                                                    <p className={`text-lg font-bold whitespace-nowrap ${mov.type === 'despesa' ? 'text-red-600' : 'text-primary'}`}>
                                                        {mov.amount}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* WhatsApp Summary */}
                            {(analysis.whatsappSummary || analysis.summary) && (
                                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl p-6 border border-green-200 dark:border-green-800">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Resumo para WhatsApp</h2>
                                            <p className="text-xs text-slate-500">Pronto para enviar aos moradores</p>
                                        </div>
                                        <button onClick={handleCopyWhatsApp} className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors">
                                            <span className="material-symbols-outlined text-[18px]">content_copy</span>
                                            Copiar e Enviar
                                        </button>
                                    </div>
                                    <div className="bg-white dark:bg-slate-800 rounded-lg p-4 font-mono text-sm text-slate-700 dark:text-slate-200">
                                        {renderMarkdown((analysis.whatsappSummary || analysis.summary || '').replace(/\\n/g, '\n'))}
                                    </div>
                                </div>
                            )}

                            {/* Contexto Unificado Banner */}
                            <div className="bg-gradient-to-r from-primary to-purple-600 rounded-2xl p-6 text-white relative overflow-hidden">
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20">
                                    <span className="material-symbols-outlined text-[120px]">lightbulb</span>
                                </div>
                                <div className="relative max-w-[80%]">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="material-symbols-outlined text-[20px]">link</span>
                                        <h3 className="font-bold">Contexto Unificado</h3>
                                    </div>
                                    <p className="text-sm text-white/90 leading-relaxed">
                                        A inteligência artificial do SíndicoDoc processou simultaneamente todos os arquivos para identificar relações, pendências e decisões. Use o chat ao lado para explorar detalhes específicos.
                                    </p>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="bg-white dark:bg-[#1a1c2e] rounded-2xl p-6 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div className="flex items-start gap-3">
                                    <span className="material-symbols-outlined text-primary text-2xl">verified_user</span>
                                    <div>
                                        <p className="text-slate-900 dark:text-white text-sm font-medium">© 2025 SíndicoDoc - Todos os direitos reservados</p>
                                        <p className="text-slate-400 text-xs italic mt-1">Documento sintetizado por Inteligência Artificial avançada.</p>
                                    </div>
                                </div>
                                <button onClick={handleDownloadPDF} className="px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-bold transition-colors whitespace-nowrap">
                                    RELATÓRIO EXECUTIVO OFICIAL
                                </button>
                            </div>
                        </section>
                    </div>

                    {/* Fixed Chat Panel Column - Desktop Only */}
                    <div className="hidden xl:block fixed top-16 right-0 bottom-0 w-[420px] p-6 z-20 pointer-events-none">
                        <div className="h-full pointer-events-auto">
                            <ChatPanel />
                        </div>
                    </div>

                    {/* Mobile Chat FAB Button */}
                    <button
                        onClick={() => setIsChatOpen(true)}
                        className="xl:hidden fixed bottom-6 right-6 z-50 w-16 h-16 bg-primary hover:bg-primary/90 text-white rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                        aria-label="Abrir chat com IA"
                    >
                        <span className="material-symbols-outlined text-3xl">chat</span>
                    </button>

                    {/* Mobile Chat Drawer */}
                    {isChatOpen && (
                        <div className="xl:hidden fixed inset-0 z-50">
                            {/* Backdrop */}
                            <div
                                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                                onClick={() => setIsChatOpen(false)}
                            />
                            {/* Drawer */}
                            <div className="absolute bottom-0 left-0 right-0 h-[85vh] bg-white dark:bg-[#1a1b2e] rounded-t-3xl shadow-2xl flex flex-col animate-slide-up">
                                {/* Drawer Handle */}
                                <div className="flex items-center justify-center pt-3 pb-2">
                                    <div className="w-12 h-1.5 bg-slate-300 dark:bg-slate-600 rounded-full" />
                                </div>
                                {/* Close Button */}
                                <button
                                    onClick={() => setIsChatOpen(false)}
                                    className="absolute top-4 right-4 z-50 w-10 h-10 flex items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors shadow-lg"
                                >
                                    <span className="material-symbols-outlined text-xl">close</span>
                                </button>
                                {/* Chat Panel */}
                                <div className="flex-1 overflow-hidden px-4 pb-4">
                                    <ChatPanel />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* ATA Completa Modal - Official Document Style */}
            {showFullTranscription && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-8">
                    {/* Backdrop */}
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowFullTranscription(false)} />

                    {/* Modal Card */}
                    <div className="relative flex flex-col w-full h-full max-w-[1100px] max-h-[90vh] bg-white dark:bg-[#1a1b2e] rounded-xl shadow-2xl overflow-hidden ring-1 ring-white/10">

                        {/* Modal Header */}
                        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-primary to-[#4c4ebc] text-white shrink-0">
                            <div className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-2xl">description</span>
                                <div>
                                    <h2 className="text-lg font-bold leading-tight">ATA Completa</h2>
                                    <p className="text-xs text-white/80 font-normal">Visualização do documento oficial</p>
                                </div>
                            </div>
                            <button onClick={() => setShowFullTranscription(false)} className="flex items-center justify-center size-8 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white cursor-pointer">
                                <span className="material-symbols-outlined text-xl">close</span>
                            </button>
                        </div>

                        {/* Modal Body (Scrollable Document View) */}
                        <div className="flex-1 overflow-y-auto bg-[#F3F4F6] dark:bg-[#0d0e1c] p-4 sm:p-8 md:p-10">
                            {/* The "Paper" Document */}
                            <div className="max-w-[800px] mx-auto bg-white min-h-[800px] shadow-lg border border-gray-200 rounded-sm p-8 sm:p-12 md:p-16 text-[#1F2937] font-serif relative">

                                {/* Document Heading */}
                                <div className="flex flex-col items-center text-center mb-12">
                                    <h1 className="text-2xl sm:text-3xl font-bold text-black uppercase tracking-wide mb-4 leading-relaxed border-b-2 border-black/10 pb-4">
                                        {analysis.title || 'Ata de Assembleia Geral Ordinária'}
                                    </h1>
                                    {analysis.metadata?.type && (
                                        <h2 className="text-xl font-semibold text-gray-700">{analysis.metadata.type}</h2>
                                    )}
                                </div>

                                {/* Metadata Grid */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 font-display">
                                    {analysis.date && (
                                        <div className="flex flex-col p-3 bg-gray-50 rounded border border-gray-100">
                                            <span className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">Data</span>
                                            <span className="font-bold text-gray-900">{analysis.date}</span>
                                        </div>
                                    )}
                                    {analysis.metadata?.duration && (
                                        <div className="flex flex-col p-3 bg-gray-50 rounded border border-gray-100">
                                            <span className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">Duração</span>
                                            <span className="font-bold text-gray-900">{analysis.metadata.duration}</span>
                                        </div>
                                    )}
                                    {analysis.metadata?.participants && (
                                        <div className="flex flex-col p-3 bg-gray-50 rounded border border-gray-100">
                                            <span className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">Participantes</span>
                                            <span className="font-bold text-gray-900">{analysis.metadata.participants}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Participants Section */}
                                {(analysis.metadata?.president || analysis.metadata?.secretary) && (
                                    <div className="mb-10">
                                        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 font-display mb-3">Participantes Presentes</h3>
                                        <ul className="list-disc pl-5 space-y-1 text-gray-800 leading-relaxed text-sm">
                                            {analysis.metadata.president && <li><strong>Presidente da Mesa:</strong> {analysis.metadata.president}</li>}
                                            {analysis.metadata.secretary && <li><strong>Secretário(a):</strong> {analysis.metadata.secretary}</li>}
                                        </ul>
                                    </div>
                                )}

                                {/* Transcription Section */}
                                <div className="mb-10">
                                    <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 font-display mb-3">Transcrição Completa</h3>
                                    <div className="text-gray-700 leading-relaxed text-justify whitespace-pre-wrap text-sm">
                                        {analysis.transcription || analysis.executiveSummary || analysis.summary || 'Transcrição não disponível.'}
                                    </div>
                                </div>

                                {/* Deliberations in Document Style */}
                                {analysis.deliberations && analysis.deliberations.length > 0 && (
                                    <div className="mb-10">
                                        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 font-display mb-6">Deliberações</h3>
                                        {analysis.deliberations.map((delib, idx) => (
                                            <div key={idx} className="mb-6 group">
                                                <div className="flex items-center gap-3 mb-4">
                                                    <div className="size-8 rounded-full bg-gray-900 text-white flex items-center justify-center font-bold font-display text-sm">{idx + 1}</div>
                                                    <h4 className="text-lg font-bold text-gray-900 border-b border-gray-200 flex-1 pb-1">{delib.title}</h4>
                                                </div>
                                                <div className="pl-11 border-l border-gray-200 ml-4 pb-4">
                                                    <p className="text-gray-700 leading-relaxed mb-4">{delib.description}</p>
                                                    <div className={`p-5 rounded-lg flex gap-4 items-start ${delib.approved ? 'bg-[#ECFDF5] border border-[#A7F3D0]' : 'bg-red-50 border border-red-200'}`}>
                                                        <div className={`shrink-0 pt-0.5 ${delib.approved ? 'text-[#059669]' : 'text-red-600'}`}>
                                                            <span className="material-symbols-outlined">{delib.approved ? 'check_circle' : 'cancel'}</span>
                                                        </div>
                                                        <div>
                                                            <h5 className={`font-bold font-display text-sm uppercase tracking-wide mb-1 ${delib.approved ? 'text-[#065F46]' : 'text-red-800'}`}>Deliberação</h5>
                                                            <p className={`text-sm leading-relaxed ${delib.approved ? 'text-[#064E3B]' : 'text-red-700'}`}>
                                                                {delib.approved ? <strong>APROVADO</strong> : <strong>REJEITADO</strong>}
                                                                {delib.votesFor !== undefined && ` com ${delib.votesFor} votos a favor`}
                                                                {delib.votesAgainst !== undefined && ` e ${delib.votesAgainst} votos contra`}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Observations / Closing */}
                                {analysis.observations && (
                                    <div className="mb-16">
                                        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 font-display mb-3">Observações Finais</h3>
                                        <p className="text-gray-700 leading-relaxed text-justify">{analysis.observations}</p>
                                    </div>
                                )}

                                {/* Signatures */}
                                {(analysis.metadata?.president || analysis.metadata?.secretary) && (
                                    <div className="flex flex-wrap justify-between gap-10 mt-20 pt-10">
                                        {analysis.metadata.president && (
                                            <div className="flex flex-col flex-1 min-w-[200px] border-t border-black/80 pt-4">
                                                <span className="font-bold text-gray-900">{analysis.metadata.president}</span>
                                                <span className="text-sm text-gray-600">Presidente da Mesa</span>
                                                <span className="text-xs text-gray-400 mt-1 font-display">Assinado digitalmente</span>
                                            </div>
                                        )}
                                        {analysis.metadata.secretary && (
                                            <div className="flex flex-col flex-1 min-w-[200px] border-t border-black/80 pt-4">
                                                <span className="font-bold text-gray-900">{analysis.metadata.secretary}</span>
                                                <span className="text-sm text-gray-600">Secretário(a)</span>
                                                <span className="text-xs text-gray-400 mt-1 font-display">Assinado digitalmente</span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Watermark */}
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none overflow-hidden">
                                    <div className="transform -rotate-45 text-8xl font-black font-display text-black whitespace-nowrap">
                                        DOCUMENTO OFICIAL
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="flex items-center justify-between px-6 py-4 bg-white dark:bg-[#1a1b2e] border-t border-gray-200 dark:border-gray-700 shrink-0 z-10">
                            <div className="text-xs text-gray-500 hidden sm:block">
                                Gerado pelo SíndicoDoc v2.4
                            </div>
                            <div className="flex gap-3 ml-auto">
                                <button onClick={() => setShowFullTranscription(false)} className="flex items-center justify-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-transparent dark:text-gray-300 dark:border-gray-600 dark:hover:bg-white/5 transition-colors">
                                    Cancelar
                                </button>
                                <button onClick={handleDownloadPDF} className="flex items-center gap-2 justify-center px-6 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary/90 transition-all shadow-md hover:shadow-lg">
                                    <span className="material-symbols-outlined text-[20px]">download</span>
                                    Baixar ATA em PDF
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
