"use client";

import Link from "next/link";
import Logo from "@/components/Logo";

export default function Sidebar() {
    return (
        <aside className="w-20 lg:w-64 bg-white dark:bg-[#1a1c2e] border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between shrink-0 z-20">
            <div className="flex flex-col gap-6 p-4">
                <Link href="/" className="flex items-center gap-3 px-2">
                    <div className="size-10">
                        <Logo size={40} />
                    </div>
                    <div className="hidden lg:flex flex-col">
                        <h1 className="text-slate-900 dark:text-white text-base font-bold leading-none">SíndicoDoc</h1>
                        <p className="text-slate-500 dark:text-slate-400 text-xs font-normal mt-1">Gestão Inteligente</p>
                    </div>
                </Link>
                <nav className="flex flex-col gap-2 mt-4">
                    <Link className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 group transition-colors" href="/">
                        <span className="material-symbols-outlined text-slate-500 dark:text-slate-400 group-hover:text-primary transition-colors">home</span>
                        <span className="hidden lg:block text-slate-600 dark:text-slate-300 text-sm font-medium group-hover:text-primary transition-colors">Nova Análise</span>
                    </Link>
                    <Link className="flex items-center gap-3 px-3 py-3 rounded-xl bg-primary/10 group transition-colors" href="/resultado">
                        <span className="material-symbols-outlined text-primary">description</span>
                        <span className="hidden lg:block text-primary text-sm font-medium">Resultado</span>
                    </Link>
                    <Link className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 group transition-colors" href="/historico">
                        <span className="material-symbols-outlined text-slate-500 dark:text-slate-400 group-hover:text-primary transition-colors">history</span>
                        <span className="hidden lg:block text-slate-600 dark:text-slate-300 text-sm font-medium group-hover:text-primary transition-colors">Histórico</span>
                    </Link>
                </nav>
            </div>
        </aside>
    );
}
