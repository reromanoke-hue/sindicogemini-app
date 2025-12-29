"use client";

import React from 'react';

interface ProcessingModalProps {
    progress: number;
    fileType: 'document' | 'audio' | 'mixed';
    onCancel: () => void;
}

export default function ProcessingModal({ progress, fileType, onCancel }: ProcessingModalProps) {
    const isAudio = fileType === 'audio' || fileType === 'mixed';

    // Status message based on progress
    const getStatusMessage = () => {
        if (progress < 20) return "Iniciando processamento...";
        if (progress < 40) return isAudio ? "Analisando áudio..." : "Lendo documento...";
        if (progress < 60) return "Extraindo informações chave...";
        if (progress < 80) return "Gerando resumo executivo...";
        if (progress < 90) return "Formatando relatório...";
        return "Finalizando...";
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop with blur */}
            <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md" />

            {/* Modal Card */}
            <div className="relative bg-white dark:bg-[#1a1c2e] rounded-3xl shadow-2xl w-full max-w-md p-8 flex flex-col items-center justify-center border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-300">

                {/* Icon Animation Container */}
                <div className="relative mb-6">
                    {/* Pulsing Circles */}
                    <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping opacity-75"></div>
                    <div className="absolute -inset-2 bg-primary/10 rounded-full animate-pulse"></div>

                    {/* Circular Border Spinner */}
                    <div className="absolute -inset-1 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>

                    {/* Icon Container */}
                    <div className="relative size-20 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center shadow-inner border border-slate-100 dark:border-slate-700 z-10">
                        {isAudio ? (
                            <div className="flex items-center justify-center gap-1 h-8">
                                <span className="w-1 bg-primary rounded-full h-3 animate-[soundwave_1s_ease-in-out_infinite]"></span>
                                <span className="w-1 bg-primary rounded-full h-6 animate-[soundwave_1.2s_ease-in-out_infinite]"></span>
                                <span className="w-1 bg-primary rounded-full h-8 animate-[soundwave_0.8s_ease-in-out_infinite]"></span>
                                <span className="w-1 bg-primary rounded-full h-5 animate-[soundwave_1.1s_ease-in-out_infinite]"></span>
                                <span className="w-1 bg-primary rounded-full h-3 animate-[soundwave_0.9s_ease-in-out_infinite]"></span>
                            </div>
                        ) : (
                            <span className="material-symbols-outlined text-4xl text-primary animate-pulse">description</span>
                        )}
                    </div>
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 text-center">
                    {isAudio ? 'Processando Áudio' : 'Processando Documento'}
                </h3>

                <p className="text-sm text-slate-500 text-center mb-8 max-w-[260px] leading-relaxed">
                    Estamos analisando o conteúdo e extraindo as informações do {isAudio ? 'áudio' : 'documento'} enviado.
                </p>

                {/* Progress Section */}
                <div className="w-full space-y-3 mb-8">
                    <div className="flex justify-between items-center text-xs font-semibold">
                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                            {getStatusMessage()}
                        </div>
                        <span className="text-primary">{Math.round(progress)}%</span>
                    </div>

                    <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden w-full">
                        <div
                            className="h-full bg-primary transition-all duration-300 ease-out relative overflow-hidden"
                            style={{ width: `${progress}%` }}
                        >
                            <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite] -skew-x-12 translate-x-[-100%]"></div>
                        </div>
                    </div>

                    <div className="flex justify-center mt-2">
                        <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-400 px-2 py-1 rounded-full flex items-center gap-1">
                            <span className="material-symbols-outlined text-[10px]">schedule</span>
                            Tempo estimado: 2 minutos
                        </span>
                    </div>
                </div>

                {/* Cancel Button */}
                <button
                    onClick={onCancel}
                    className="flex items-center gap-2 text-xs font-bold text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 px-4 py-2 rounded-lg transition-colors"
                >
                    <span className="material-symbols-outlined text-sm">cancel</span>
                    Cancelar Processamento
                </button>
            </div>

            <style jsx>{`
                @keyframes soundwave {
                    0%, 100% { height: 30%; }
                    50% { height: 100%; }
                }
                @keyframes shimmer {
                    100% { transform: translateX(200%); }
                }
            `}</style>
        </div>
    );
}
