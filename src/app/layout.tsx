import type { Metadata } from "next";
import { AppProvider } from "@/context/AppContext";

export const metadata: Metadata = {
  title: "SíndicoDoc - Analisador Inteligente",
  description: "Centralize e analise documentos de condomínio com IA",
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="light">
      <head>
        <link href="https://fonts.googleapis.com" rel="preconnect" />
        <link crossOrigin="" href="https://fonts.gstatic.com" rel="preconnect" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;900&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
        <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              tailwind.config = {
                darkMode: "class",
                theme: {
                  extend: {
                    colors: {
                      "primary": "#6467f2",
                      "background-light": "#f6f6f8",
                      "background-dark": "#101122",
                    },
                    fontFamily: {
                      "display": ["Inter", "sans-serif"]
                    },
                    borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" },
                  },
                },
              }
            `,
          }}
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              body {
                font-family: 'Inter', sans-serif;
              }
              .glass-effect {
                background: rgba(255, 255, 255, 0.95);
                backdrop-filter: blur(10px);
              }
              .dark .glass-effect {
                background: rgba(30, 41, 59, 0.95);
              }
              .sidebar-scroll::-webkit-scrollbar {
                width: 4px;
              }
              .sidebar-scroll::-webkit-scrollbar-track {
                background: transparent;
              }
              .sidebar-scroll::-webkit-scrollbar-thumb {
                background: #cbd5e1;
                border-radius: 4px;
              }
              .dark .sidebar-scroll::-webkit-scrollbar-thumb {
                background: #475569;
              }
            `,
          }}
        />
      </head>
      <body className="bg-background-light dark:bg-background-dark text-[#111118] dark:text-white min-h-screen flex flex-col font-display antialiased selection:bg-primary selection:text-white">
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
