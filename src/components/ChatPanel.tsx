"use client";

import { useApp } from "@/context/AppContext";
import { useEffect, useRef, useState } from "react";
import React from "react";

import Logo from "@/components/Logo";

// Function to render markdown bold text
function renderMarkdown(text: string): React.ReactNode {
    if (!text) return null;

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

export default function ChatPanel() {
    const { chatMessages, sendChatMessage, currentAnalysis } = useApp();
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [chatMessages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const message = input;
        setInput('');
        setIsTyping(true);

        try {
            await sendChatMessage(message);
        } catch (error) {
            console.error(error);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <section className="flex flex-col bg-white dark:bg-[#1a1c2e] rounded-2xl shadow-xl overflow-hidden h-full border border-slate-200 dark:border-slate-800">
            <div className="bg-white dark:bg-slate-800 p-4 flex items-center justify-between shrink-0 border-b border-slate-100 dark:border-slate-700 z-10">
                <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center p-1 bg-slate-50 dark:bg-slate-700 rounded-full border border-slate-100 dark:border-slate-600">
                        <Logo size={32} />
                    </div>
                    <div className="flex flex-col">
                        <h2 className="text-slate-900 dark:text-white text-sm font-bold leading-tight">SíndicoDoc Chat</h2>
                        <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                            <span className="text-green-600 dark:text-green-400 text-xs font-medium">Especialista Condominial</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col gap-6 bg-slate-50/50 dark:bg-[#151726]">
                <div className="flex justify-center">
                    <span className="bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">Hoje</span>
                </div>

                {chatMessages.length === 0 && (
                    <div className="flex gap-3 max-w-[90%]">
                        <div className="size-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center shrink-0 mt-1 border border-indigo-200 dark:border-indigo-800">
                            <span className="material-symbols-outlined text-primary text-sm">smart_toy</span>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="bg-white dark:bg-slate-800 p-3.5 rounded-2xl rounded-tl-none shadow-sm border border-slate-100 dark:border-slate-700">
                                <p className="text-slate-700 dark:text-slate-200 text-sm leading-relaxed">
                                    Olá! {currentAnalysis ? `Analisei o documento "${currentAnalysis.title || currentAnalysis.fileName}". ` : ''}
                                    Como posso ajudar com este documento?
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {chatMessages.map((message, idx) => (
                    message.role === 'assistant' ? (
                        <div key={idx} className="flex gap-3 max-w-[90%]">
                            <div className="size-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center shrink-0 mt-1 border border-indigo-200 dark:border-indigo-800">
                                <span className="material-symbols-outlined text-primary text-sm">smart_toy</span>
                            </div>
                            <div className="flex flex-col gap-1">
                                <div className="bg-white dark:bg-slate-800 p-3.5 rounded-2xl rounded-tl-none shadow-sm border border-slate-100 dark:border-slate-700">
                                    <p className="text-slate-700 dark:text-slate-200 text-sm leading-relaxed whitespace-pre-wrap">{renderMarkdown(message.content)}</p>
                                </div>
                                <span className="text-slate-400 text-[10px] ml-1">
                                    {new Date(message.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div key={idx} className="flex flex-col gap-1 items-end self-end max-w-[85%]">
                            <div className="bg-primary p-3.5 rounded-2xl rounded-tr-none shadow-md shadow-primary/20 text-white">
                                <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                            </div>
                            <span className="text-slate-400 text-[10px] mr-1">
                                {new Date(message.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    )
                ))}

                {isTyping && (
                    <div className="flex gap-3 max-w-[90%] animate-pulse">
                        <div className="size-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center shrink-0 mt-1">
                            <span className="material-symbols-outlined text-primary text-sm">smart_toy</span>
                        </div>
                        <div className="bg-white dark:bg-slate-800 py-3 px-4 rounded-2xl rounded-tl-none shadow-sm border border-slate-100 dark:border-slate-700 flex gap-1 items-center h-10">
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white dark:bg-[#1a1c2e] border-t border-slate-200 dark:border-slate-800 shrink-0">
                <div className="relative flex items-center gap-2">
                    <input
                        className="w-full h-11 pl-4 pr-12 rounded-xl bg-slate-50 dark:bg-slate-900 border-none text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-primary/50 transition-all shadow-inner"
                        placeholder="Pergunte sobre o documento..."
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || isTyping}
                        className="absolute right-1 top-1 w-9 h-9 bg-primary hover:bg-indigo-600 text-white rounded-lg flex items-center justify-center transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <span className="material-symbols-outlined text-[18px]">send</span>
                    </button>
                </div>
                <p className="text-center text-[10px] text-slate-400 mt-2">Powered by Gemini AI • As respostas são baseadas no contexto do documento.</p>
            </div>
        </section>
    );
}
