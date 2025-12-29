# SíndicoDoc - Analisador Inteligente de Documentos

Aplicação Next.js completa para análise inteligente de documentos e áudios de condomínio com IA.

## 🚀 Funcionalidades

✅ **Tela Home**
- Upload de arquivos (PDF, DOCX, MP3, WAV, OGG)
- Drag and drop de arquivos
- Sidebar com histórico de análises recentes
- Interface moderna com tema claro/escuro

✅ **Telas de Carregamento**
- Loading de documentos com progress bar animado
- Loading de áudio com visualização de ondas sonoras
- Indicadores de progresso e tempo estimado

✅ **Tela de Resultado - Documento**
- Resumo da análise do documento
- Tags categorizadas (#Orçamento, #Segurança, etc.)
- Informações estruturadas (participantes, presidente, etc.)
- Deliberações principais com ícones de status
- Modal com visualização da ATA completa
- Chat contextual com IA

✅ **Tela de Resultado - Áudio**
- Player de áudio integrado com controles
- Controle de velocidade de reprodução (1.0x, 1.5x, 2.0x)
- Seek bar interativo
- Controle de volume
- Resumo da transcrição
- Chat contextual com IA

✅ **Tela de Histórico**
- Grid de cards com análises anteriores
- Busca por nome de arquivo
- Filtros por tipo (Todos, Documentos, Áudios)
- Paginação
- Cards com preview e metadata

✅ **Chat com IA**
- Interface de chat contextual
- Respostas da IA baseadas no contexto do documento
- Histórico de mensagens
- Indicador de digitação
- Input com envio por Enter

✅ **Componentes Reutilizáveis**
- Sidebar com navegação
- Chat Panel
- Layouts consistentes

## 🎨 Design

- Interface baseada no Google Stitch Design System
- Tailwind CSS para estilização
- Material Symbols para ícones
- Fontes Inter e Merriweather
- Animações suaves e transições
- Suporte a tema dark mode
- Design responsivo

## 📦 Tecnologias

- **Next.js 15** (App Router)
- **TypeScript** 
- **Tailwind CSS** com plugins
- **React Hooks** para gerenciamento de estado
- **Material Symbols** para ícones

## 🛠️ Instalação e Execução

```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev

# Build para produção
npm run build

# Rodar em produção
npm start
```

A aplicação estará disponível em `http://localhost:3000`

## 📁 Estrutura de Páginas

```
/                           → Home (upload de arquivos)
/loading-doc                → Loading de documento
/loading-audio              → Loading de áudio
/resultado-doc              → Resultado da análise de documento
/resultado-audio            → Resultado da análise de áudio
/historico                  → Histórico de todas as análises
```

## 🎯 Fluxo de Navegação

1. **Home** → Upload de arquivo
2. **Loading** → Processar arquivo (3-4 segundos)
3. **Resultado** → Visualizar análise + Chat com IA
4. **Histórico** → Ver todas as análises anteriores

## 🎨 Temas de Cores

```css
Primary: #6467f2 (Indigo)
Background Light: #f6f6f8
Background Dark: #101122
Surface Light: #ffffff
Surface Dark: #1a1c2e
```

## ✨ Funcionalidades Futuras

- [ ] Integração com API real de análise de documentos
- [ ] Autenticação de usuários
- [ ] Armazenamento em banco de dados
- [ ] Exportação de PDFs
- [ ] Compartilhamento de análises
- [ ] Notificações em tempo real

## 📝 Notas

- A aplicação está 100% funcional com dados simulados
- O upload de arquivos detecta automaticamente o tipo (documento vs áudio)
- As rotas de loading redirecionam automaticamente para as páginas de resultado
- O chat com IA simula respostas após 1.5 segundos
- Todas as interfaces foram copiadas fielmente dos arquivos HTML originais

## 👨‍💻 Desenvolvimento

Criado com Next.js 15 e TypeScript, seguindo as melhores práticas de desenvolvimento React e mantendo 100% de fidelidade ao design original do Google Stitch.

---

**Desenvolvido por:** Antigravity AI
**Data:** Dezembro 2024
