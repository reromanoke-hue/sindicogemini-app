"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { analyzeFile, chatWithDocument, AnalysisResult } from '@/services/gemini';

export interface Analysis {
    id: string;
    fileName: string;
    fileType: 'document' | 'audio';
    uploadDate: string;
    status: 'processing' | 'completed' | 'error';
    progress?: number;

    // Analysis data from Gemini
    title?: string;
    documentType?: string;
    date?: string;
    summary?: string;
    executiveSummary?: string;
    tags?: string[];
    metadata?: {
        type?: string;
        participants?: string;
        president?: string;
        secretary?: string;
        duration?: string;
    };
    deliberations?: Array<{
        title: string;
        description: string;
        approved?: boolean;
        votesFor?: number;
        votesAgainst?: number;
    }>;
    observations?: string;
    transcription?: string;
    insights?: Array<{
        type: string;
        icon: string;
        title: string;
        description: string;
    }>;
    actionPlan?: Array<{
        action: string;
        responsible: string;
        status: string;
        deadline?: string;
    }>;
    financialMovements?: Array<{
        description: string;
        amount: string;
        type: string;
    }>;
    whatsappSummary?: string;
}

export interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
}

interface AppContextType {
    analyses: Analysis[];
    currentAnalysis: Analysis | null;
    chatMessages: Message[];
    isProcessing: boolean;
    progress: number;

    uploadAndAnalyze: (files: File[]) => Promise<void>;
    setCurrentAnalysis: (analysis: Analysis | null) => void;
    deleteAnalysis: (id: string) => void;
    addChatMessage: (message: Message) => void;
    clearChat: () => void;
    sendChatMessage: (content: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
    const [analyses, setAnalyses] = useState<Analysis[]>([]);
    const [currentAnalysis, setCurrentAnalysisState] = useState<Analysis | null>(null);
    const [chatMessages, setChatMessages] = useState<Message[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);

    // Load from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('sindicodoc_analyses');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setAnalyses(parsed);
            } catch {
                setAnalyses([]);
            }
        }
    }, []);

    // Save to localStorage when analyses change
    useEffect(() => {
        localStorage.setItem('sindicodoc_analyses', JSON.stringify(analyses));
    }, [analyses]);

    const uploadAndAnalyze = useCallback(async (files: File[]) => {
        setIsProcessing(true);
        setProgress(0);

        const hasAudio = files.some(f => f.type.startsWith("audio/"));
        const hasDocument = files.some(f => !f.type.startsWith("audio/"));
        const isAudio = hasAudio && !hasDocument;

        const newAnalysis: Analysis = {
            id: Date.now().toString(),
            fileName: files.length > 1 ? `Análise Consolidada (${files.length} arquivos)` : files[0].name.replace(/\.[^/.]+$/, ''),
            fileType: isAudio ? 'audio' : 'document',
            uploadDate: new Date().toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }),
            status: 'processing',
            progress: 0,
        };

        setAnalyses(prev => [newAnalysis, ...prev]);
        setCurrentAnalysisState(newAnalysis);

        try {
            setProgress(10);

            // Analyze all files directly in the browser
            const analysisResults: AnalysisResult[] = [];
            const progressPerFile = 70 / files.length;

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                console.log(`Analyzing file ${i + 1}/${files.length}: ${file.name}`);

                try {
                    const result = await analyzeFile(file);
                    analysisResults.push(result);
                } catch (fileError) {
                    console.error(`Error analyzing ${file.name}:`, fileError);
                    throw new Error(`Falha ao analisar ${file.name}: ${fileError instanceof Error ? fileError.message : 'Erro desconhecido'}`);
                }

                setProgress(10 + (i + 1) * progressPerFile);
            }

            setProgress(80);

            // Consolidate all analyses into one
            const consolidatedSummary = analysisResults
                .map((r, idx) => `**${files[idx].name}**:\n${r.summary || r.executiveSummary || ''}`)
                .join('\n\n---\n\n');

            const allTags = [...new Set(analysisResults.flatMap(r => r.tags || []))];
            const firstResult = analysisResults[0] || {};

            const completedAnalysis: Analysis = {
                ...newAnalysis,
                status: 'completed',
                progress: 100,
                title: files.length > 1 ? `Análise Consolidada de ${files.length} Arquivos` : firstResult.title,
                documentType: firstResult.documentType,
                date: firstResult.date,
                summary: consolidatedSummary,
                executiveSummary: consolidatedSummary,
                tags: allTags,
                transcription: firstResult.transcription,
                deliberations: analysisResults.flatMap(r => r.deliberations || []),
                actionPlan: analysisResults.flatMap(r => r.actionPlan || []),
                insights: analysisResults.flatMap(r => r.insights || []),
                financialMovements: analysisResults.flatMap(r => r.financialMovements || []),
                whatsappSummary: firstResult.whatsappSummary,
                observations: analysisResults.map(r => r.observations).filter(Boolean).join('\n\n'),
                metadata: {
                    type: files.length > 1 ? `Análise Consolidada (${files.length} arquivos)` : firstResult.documentType,
                    participants: firstResult.participants,
                    president: firstResult.president,
                    secretary: firstResult.secretary,
                    duration: firstResult.duration,
                },
            };

            setProgress(100);
            setAnalyses(prev => prev.map(a => a.id === newAnalysis.id ? completedAnalysis : a));
            setCurrentAnalysisState(completedAnalysis);
            setIsProcessing(false);

        } catch (error) {
            console.error('Analysis error:', error);
            const errorAnalysis = { ...newAnalysis, status: 'error' as const, progress: 0 };
            setAnalyses(prev => prev.map(a => a.id === newAnalysis.id ? errorAnalysis : a));
            setIsProcessing(false);
            throw error; // Re-throw to be caught by the caller
        }
    }, []);

    const setCurrentAnalysis = useCallback((analysis: Analysis | null) => {
        setCurrentAnalysisState(analysis);
        setChatMessages([]); // Clear chat when changing analysis
    }, []);

    const deleteAnalysis = useCallback((id: string) => {
        setAnalyses(prev => prev.filter(a => a.id !== id));
        if (currentAnalysis?.id === id) {
            setCurrentAnalysisState(null);
        }
    }, [currentAnalysis]);

    const addChatMessage = useCallback((message: Message) => {
        setChatMessages(prev => [...prev, message]);
    }, []);

    const clearChat = useCallback(() => {
        setChatMessages([]);
    }, []);

    const sendChatMessage = useCallback(async (content: string) => {
        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content,
            timestamp: new Date().toISOString(),
        };

        addChatMessage(userMessage);

        try {
            const messages = [...chatMessages, userMessage].map(m => ({
                role: m.role,
                content: m.content,
            }));

            const response = await chatWithDocument(messages, currentAnalysis as AnalysisResult | null);

            const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: response,
                timestamp: new Date().toISOString(),
            };

            addChatMessage(assistantMessage);
        } catch (error) {
            console.error('Chat error:', error);
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: 'Desculpe, ocorreu um erro ao processar sua mensagem.',
                timestamp: new Date().toISOString(),
            };
            addChatMessage(errorMessage);
        }
    }, [chatMessages, currentAnalysis, addChatMessage]);

    return (
        <AppContext.Provider value={{
            analyses,
            currentAnalysis,
            chatMessages,
            isProcessing,
            progress,
            uploadAndAnalyze,
            setCurrentAnalysis,
            deleteAnalysis,
            addChatMessage,
            clearChat,
            sendChatMessage,
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
}
