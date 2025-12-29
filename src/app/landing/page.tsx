"use client";

import Link from "next/link";
import Logo from "@/components/Logo";

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-background-light via-white to-indigo-50/50 dark:from-background-dark dark:via-[#161830] dark:to-background-dark text-slate-900 dark:text-white overflow-hidden font-display antialiased">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-50 dark:opacity-100">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 dark:bg-primary/5 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 dark:bg-indigo-900/10 rounded-full blur-[120px] animate-pulse delay-1000"></div>
            </div>

            {/* Header */}
            <header className="relative z-10 px-6 py-6 flex items-center justify-between max-w-7xl mx-auto">
                <div className="flex items-center gap-3">
                    <Logo size={48} className="shadow-lg shadow-primary/20" />
                    <div>
                        <h1 className="text-2xl font-black bg-gradient-to-r from-primary to-indigo-600 bg-clip-text text-transparent tracking-tight">SíndicoDoc</h1>
                        <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500 dark:text-slate-400">Inteligência Condominial</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <Link href="/historico" className="hidden sm:block text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors">Histórico</Link>
                    <Link href="/" className="px-6 py-2.5 bg-primary text-white shadow-lg shadow-primary/30 rounded-full text-sm font-bold transition-all hover:scale-105 hover:bg-primary/90">
                        Acessar App
                    </Link>
                </div>
            </header>

            {/* Hero Section */}
            <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32">
                <div className="text-center max-w-4xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-xs font-bold text-primary mb-10 border border-primary/20 uppercase tracking-wider">
                        <span className="material-symbols-outlined text-sm font-bold">auto_awesome</span>
                        Powered by Google Gemini 2.0
                    </div>

                    <h2 className="text-5xl md:text-8xl font-black leading-[0.9] mb-8 tracking-tighter text-slate-900 dark:text-white">
                        Suas reuniões agora têm{" "}
                        <span className="bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">
                            memória infinita.
                        </span>
                    </h2>

                    <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-300 mb-12 max-w-2xl mx-auto leading-relaxed font-medium">
                        Transforme áudios e documentos de condomínio em atas profissionais, análises jurídicas e resumos executivos em segundos.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/" className="group px-10 py-5 bg-primary text-white rounded-2xl font-bold text-xl shadow-2xl shadow-primary/40 transition-all hover:scale-105 hover:shadow-primary/50 flex items-center justify-center gap-3">
                            Começar Agora
                            <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform font-bold">arrow_forward</span>
                        </Link>
                        <a href="#beneficios" className="px-10 py-5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-2xl font-bold text-xl transition-all flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-xl shadow-black/5">
                            Saiba Mais
                        </a>
                    </div>
                </div>

                {/* Benefits Section */}
                <section id="beneficios" className="mt-40 grid md:grid-cols-3 gap-10">
                    <div className="group p-10 bg-white dark:bg-slate-800/80 backdrop-blur-md rounded-[2.5rem] border border-slate-200 dark:border-slate-700 hover:border-primary/50 transition-all shadow-xl shadow-black/5">
                        <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                            <span className="material-symbols-outlined text-3xl text-primary font-bold">mic</span>
                        </div>
                        <h3 className="text-2xl font-black mb-4 dark:text-white">Transcrição Inteligente</h3>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                            Análise profunda de áudios de reuniões, identificando vozes, pautas e decisões tomadas com precisão cirúrgica.
                        </p>
                    </div>

                    <div className="group p-10 bg-white dark:bg-slate-800/80 backdrop-blur-md rounded-[2.5rem] border border-slate-200 dark:border-slate-700 hover:border-primary/50 transition-all shadow-xl shadow-black/5">
                        <div className="size-16 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                            <span className="material-symbols-outlined text-3xl text-indigo-600 dark:text-indigo-400 font-bold">gavel</span>
                        </div>
                        <h3 className="text-2xl font-black mb-4 dark:text-white">Conformidade Legal</h3>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                            Geração automática de minutas e documentos seguindo as normas condominiais e requisitos da LGPD.
                        </p>
                    </div>

                    <div className="group p-10 bg-white dark:bg-slate-800/80 backdrop-blur-md rounded-[2.5rem] border border-slate-200 dark:border-slate-700 hover:border-primary/50 transition-all shadow-xl shadow-black/5">
                        <div className="size-16 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                            <span className="material-symbols-outlined text-3xl text-emerald-600 dark:text-emerald-400 font-bold">bolt</span>
                        </div>
                        <h3 className="text-2xl font-black mb-4 dark:text-white">Agilidade Total</h3>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                            O que levava dias para ser redigido agora fica pronto em minutos. Economize tempo e evite conflitos.
                        </p>
                    </div>
                </section>

                {/* Trust Badge */}
                <section className="mt-32 text-center">
                    <div className="inline-flex items-center gap-3 px-8 py-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-2xl shadow-black/5 transition-transform hover:scale-105">
                        <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-3xl font-bold">verified_user</span>
                        <div className="text-left">
                            <p className="text-slate-900 dark:text-white font-bold leading-none mb-1">Privacidade Garantida</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-none">Seus dados são processados de forma privada e segura sob a LGPD.</p>
                        </div>
                    </div>
                </section>

                {/* Final CTA */}
                <section className="mt-40 text-center">
                    <div className="p-16 bg-primary rounded-[3rem] shadow-2xl shadow-primary/20 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32 animate-pulse"></div>
                        <div className="relative z-10">
                            <h3 className="text-4xl md:text-6xl font-black mb-6 text-white leading-tight text-center">Pronto para revolucionar seu condomínio?</h3>
                            <p className="text-xl text-indigo-100 mb-10 max-w-xl mx-auto font-medium opacity-90">Junte-se a centenas de síndicos que já usam inteligência artificial para uma gestão mais transparente e eficiente.</p>
                            <Link href="/" className="inline-flex items-center gap-3 px-12 py-6 bg-white text-primary hover:bg-slate-50 rounded-2xl font-bold text-2xl shadow-2xl transition-all hover:scale-105 active:scale-95">
                                <span className="material-symbols-outlined font-bold">rocket_launch</span>
                                Começar Agora Free
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="relative z-10 border-t border-slate-200 dark:border-slate-800 py-12 mt-20 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-4">
                        <Logo size={32} />
                        <div>
                            <span className="font-black text-xl bg-gradient-to-r from-primary to-indigo-600 bg-clip-text text-transparent">SíndicoDoc</span>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Tecnologia para Condomínios</p>
                        </div>
                    </div>
                    <div className="flex gap-8 text-sm font-bold text-slate-500 dark:text-slate-400">
                        <Link href="/" className="hover:text-primary transition-colors">App</Link>
                        <Link href="/historico" className="hover:text-primary transition-colors">Histórico</Link>
                        <a href="#" className="hover:text-primary transition-colors">Privacidade</a>
                    </div>
                    <p className="text-sm font-bold text-slate-400">© 2024 SíndicoDoc. Inteligência que conecta.</p>
                </div>
            </footer>
        </div>
    );
}
