"use client";

import { GoogleGenAI, createUserContent } from '@google/genai';

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export interface AnalysisResult {
    title: string;
    documentType: string;
    date?: string;
    summary?: string;
    executiveSummary?: string;
    tags?: string[];
    participants?: string;
    president?: string;
    secretary?: string;
    duration?: string;
    transcription?: string;
    deliberations?: Array<{
        title: string;
        description: string;
        approved?: boolean;
        votesFor?: number;
        votesAgainst?: number;
    }>;
    observations?: string;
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

// Convert file to base64
async function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            // Remove data:mime;base64, prefix
            const base64 = result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = error => reject(error);
    });
}

// Get real audio duration from file
async function getAudioDuration(file: File): Promise<string> {
    return new Promise((resolve) => {
        const audio = new Audio();
        const url = URL.createObjectURL(file);

        audio.addEventListener('loadedmetadata', () => {
            const totalSeconds = Math.floor(audio.duration);
            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;

            let durationStr = '';
            if (hours > 0) {
                durationStr = `${hours}h ${minutes}m ${seconds}s`;
            } else if (minutes > 0) {
                durationStr = `${minutes}m ${seconds}s`;
            } else {
                durationStr = `${seconds}s`;
            }

            URL.revokeObjectURL(url);
            resolve(durationStr);
        });

        audio.addEventListener('error', () => {
            URL.revokeObjectURL(url);
            resolve('N/A');
        });

        audio.src = url;
    });
}

// Extract text from PDF using pdf.js
async function extractPdfText(file: File): Promise<string> {
    // Load pdf.js dynamically from CDN
    const pdfjsLib = await loadPdfJs();

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(' ');
        fullText += pageText + '\n';
    }

    return fullText;
}

// Load pdf.js from CDN
async function loadPdfJs(): Promise<any> {
    if ((window as any).pdfjsLib) {
        return (window as any).pdfjsLib;
    }

    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
        script.onload = () => {
            const pdfjsLib = (window as any).pdfjsLib;
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            resolve(pdfjsLib);
        };
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

// Convert PDF pages to images
async function pdfToImages(file: File): Promise<string[]> {
    const pdfjsLib = await loadPdfJs();
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const images: string[] = [];
    const maxPages = Math.min(pdf.numPages, 10); // Limit to 10 pages to avoid payload size issues

    for (let i = 1; i <= maxPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (context) {
            await page.render({ canvasContext: context, viewport: viewport }).promise;
            const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
            images.push(base64);
        }
    }
    return images;
}

// Analyze PDF document
export async function analyzePdf(file: File): Promise<AnalysisResult> {
    let text = '';
    let images: string[] = [];
    let processingMode = 'text';

    try {
        text = await extractPdfText(file);
    } catch (e) {
        console.warn('Text extraction failed, trying visual analysis', e);
    }

    // If no text found, switch to visual analysis (scanned PDF)
    if (!text || text.trim().length < 50) {
        console.log('PDF appears to be scanned/image-based. Switching to visual analysis...');
        processingMode = 'visual';
        try {
            images = await pdfToImages(file);
        } catch (imgError) {
            console.error('Failed to convert PDF to images', imgError);
            throw new Error('Falha ao processar o arquivo. O PDF parece ser uma imagem digitalizada e não foi possível convertê-lo.');
        }

        if (images.length === 0) {
            throw new Error('Não foi possível extrair conteúdo do PDF (texto ou imagem).');
        }
    }


    const prompt = `Você é um assistente especializado em análise de documentos de condomínios.
Analise o seguinte documento e extraia TODAS as informações possíveis em formato JSON estruturado:

DOCUMENTO:
${text}

DIRETRIZES DE FORMATAÇÃO:
- Use **negrito** para destacar: Nomes de pessoas, Cargos (Síndico, Presidente), Datas, Valores Monetários (R$), Locais e Decisões (Aprovado/Rejeitado).
- Exemplo: "A sra. **Maria Silva** foi eleita **Síndica** com honorários de **R$ 2.000,00**."

Retorne APENAS um objeto JSON válido (sem markdown, sem \`\`\`) com a seguinte estrutura COMPLETA:
{
  "title": "Título do documento",
  "documentType": "Tipo (ex: Ata de Assembleia, Orçamento, etc)",
  "date": "Data do documento",
  "participants": "Número ou lista de participantes",
  "president": "Nome do presidente",
  "secretary": "Nome do secretário",
  "duration": "Duração da reunião",
  "tags": ["#Tag1", "#Tag2", "#Tag3"],
  "executiveSummary": "Resumo executivo DETALHADO do documento. Mínimo 150 palavras.",
  "deliberations": [
    {
      "title": "Título da deliberação",
      "description": "Descrição completa",
      "votesFor": 0,
      "votesAgainst": 0,
      "approved": true
    }
  ],
  "actionPlan": [
    {
      "action": "Descrição da ação",
      "responsible": "Responsável", 
      "status": "PENDENTE",
      "deadline": "Prazo"
    }
  ],
  "whatsappSummary": "Resumo formatado para WhatsApp com MUITOS emojis e quebras de linha. Exemplo:\n📋 *Ata da Assembleia do Condomínio*\n📅 Data: XX/XX/XXXX\n👥 Participantes: XX pessoas\n\n✅ *Decisões Aprovadas:*\n• Item 1\n• Item 2\n\n❌ *Decisões Rejeitadas:*\n• Item 1\n\n💰 *Valores Aprovados:*\n• Descrição: R$ X.XXX,XX\n\n📌 *Próximos Passos:*\n• Ação 1\n• Ação 2",
  "observations": "Observações finais"
}`;

    let geminiContent;

    if (processingMode === 'visual') {
        const imageParts = images.map(img => ({
            inlineData: {
                data: img,
                mimeType: 'image/jpeg',
            },
        }));
        geminiContent = createUserContent([
            ...imageParts,
            prompt + "\n\nO documento está nas imagens fornecidas. Extraia todas as informações visuais (texto, tabelas, etc)."
        ]);
    } else {
        geminiContent = createUserContent([prompt + "\n\nDOCUMENTO:\n" + text]);
    }

    const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: geminiContent,
    });

    const responseText = response.text || '';
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
        throw new Error('Não foi possível analisar a resposta do Gemini');
    }

    return JSON.parse(jsonMatch[0]);
}

// Analyze Audio file
export async function analyzeAudio(file: File): Promise<AnalysisResult> {
    // Get real audio duration from file (not from AI)
    const realDuration = await getAudioDuration(file);

    const base64Audio = await fileToBase64(file);

    const prompt = `Você é um secretário especializado em redação de Atas de Assembleias Condominiais Juridicamente Válidas.
Sua tarefa é ouvir o áudio fornecido e redigir uma ATA FORMAL COMPLETA E DETALHADA.

DIRETRIZES PARA ÁUDIOS LONGOS (5h+):
1. NÃO faça uma transcrição ipsis litteris (palavra por palavra) de conversas informais, piadas ou repetições.
2. CONCENTRE-SE em redigir o documento final da Ata, registrando todas as discussões relevantes, argumentos chave, votações e decisões com linguagem formal e culta.
3. O objetivo é que o texto gerado no campo "transcription" seja O PRÓPRIO CORPO DA ATA, pronto para ser impresso e assinado, com clareza, coesão e completude.
4. O documento deve ser detalhado o suficiente para ter validade jurídica e não omitir nenhum ponto importante, mas deve ser conciso e direto (aprox. 5 a 15 páginas de texto).

DIRETRIZES DE FORMATAÇÃO:
- Use **negrito** para destacar: Nomes de pessoas, Cargos (Síndico, Presidente), Datas, Valores Monetários (R$), Locais e Decisões (Aprovado/Rejeitado).
- Exemplo: "A sra. **Maria Silva** foi eleita **Síndica** com honorários de **R$ 2.000,00**."

Retorne APENAS um objeto JSON válido (sem markdown, sem \`\`\`) com a seguinte estrutura:
{
  "title": "Título da reunião baseado no conteúdo",
  "documentType": "Ata de Assembleia",
  "date": "Data mencionada no áudio (formato DD/MM/AAAA)",
  "location": "Local da reunião",
  "startTime": "Horário de início",
  "endTime": "Horário de término",
  "participants": "Número de participantes",
  "president": "Nome do presidente da mesa",
  "secretary": "Nome do secretário da mesa",
  "tags": ["#Tag1", "#Tag2", "#Tag3"],
  
  "executiveSummary": "Resumo executivo DETALHADO com pelo menos 200 palavras. Deve incluir: contexto da reunião, principais tópicos discutidos, decisões importantes, participantes-chave envolvidos, e próximos passos definidos. Use parágrafos para organizar.",
  
  "transcription": "Transcrição COMPLETA do áudio, palavra por palavra, sem resumir NADA. Incluir tudo que foi dito: abertura, discussões, votações, encerramento. Esta é a ATA OFICIAL COMPLETA.",
  
  "insights": [
    {
      "type": "warning|info|success",
      "icon": "⚠️|💡|✅",
      "title": "Título do insight",
      "description": "Descrição detalhada do insight identificado"
    }
  ],
  
  "deliberations": [
    {
      "title": "Título da deliberação/pauta",
      "description": "Descrição completa do que foi discutido",
      "votesFor": 0,
      "votesAgainst": 0,
      "abstentions": 0,
      "approved": true,
      "value": "R$ 0,00 (se aplicável)"
    }
  ],
  
  "actionPlan": [
    {
      "action": "Descrição clara da ação a ser tomada",
      "responsible": "Pessoa ou setor responsável",
      "status": "PENDENTE",
      "deadline": "Prazo para conclusão"
    }
  ],
  
  "financialMovements": [
    {
      "description": "Descrição do valor/honorário/taxa",
      "amount": "R$ 0.000,00",
      "type": "Tipo (honorários, taxa, investimento, etc)"
    }
  ],
  
  "whatsappSummary": "Crie um resumo COMPLETO e DETALHADO para WhatsApp usando este formato EXATO com emojis e negrito (*texto*):\n\n📋 *ATA DA ASSEMBLEIA DO CONDOMÍNIO*\n🏢 *Nome do Condomínio*\n📅 Data: DD/MM/AAAA\n📍 Local: Nome do local\n⏰ Início: HH:MM | Término: HH:MM\n👥 Participantes: XX pessoas\n🪪 Presidente: Nome | Secretário: Nome\n\n━━━━━━━━━━━━━━━━━━━━━\n\n📝 *RESUMO EXECUTIVO*\nEscreva aqui um parágrafo de 3-4 linhas resumindo os principais pontos discutidos na reunião, destacando as decisões mais importantes.\n\n━━━━━━━━━━━━━━━━━━━━━\n\n✅ *DECISÕES APROVADAS:*\n• Descrição detalhada da decisão 1\n• Descrição detalhada da decisão 2\n• Descrição detalhada da decisão 3\n\n❌ *DECISÕES REJEITADAS:*\n• Descrição da decisão rejeitada (se houver)\n\n💰 *VALORES DELIBERADOS:*\n• Nome: R$ X.XXX,XX (descrição breve)\n• Nome: R$ X.XXX,XX (descrição breve)\n\n📌 *PRÓXIMOS PASSOS:*\n• Ação 1 - Responsável\n• Ação 2 - Responsável\n\n⚠️ *PONTOS DE ATENÇÃO:*\n• Ponto importante a observar\n\n🔗 *Ata completa disponível no SíndicoDoc*\n\n_Documento gerado por IA - SíndicoDoc © 2025_",
  
  "observations": "Observações finais importantes extraídas do áudio"
}`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: createUserContent([
            {
                inlineData: {
                    data: base64Audio,
                    mimeType: file.type,
                },
            },
            prompt,
        ]),
    });

    const responseText = response.text || '';
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
        throw new Error('Não foi possível analisar a resposta do Gemini');
    }

    const result = JSON.parse(jsonMatch[0]);

    // Override duration with real audio duration from file
    result.duration = realDuration;

    return result;
}

// Analyze file (auto-detect type)
export async function analyzeFile(file: File): Promise<AnalysisResult> {
    if (file.type.includes('pdf') || file.type.includes('word')) {
        return analyzePdf(file);
    } else if (file.type.startsWith('audio/')) {
        return analyzeAudio(file);
    } else {
        throw new Error('Tipo de arquivo não suportado');
    }
}

// Chat with document context
export async function chatWithDocument(
    messages: Array<{ role: string; content: string }>,
    analysisContext: AnalysisResult | null
): Promise<string> {
    let systemPrompt = `Você é um assistente de IA especializado em análise de documentos de condomínios.
Você ajuda síndicos e moradores a entender documentos como atas de assembleias, orçamentos, regimentos internos, etc.

REGRAS IMPORTANTES:
1. Se o usuário apenas cumprimentar (oi, olá, bom dia, etc.), responda de forma amigável e pergunte como pode ajudar com o documento.
   Exemplo: "Olá! 👋 Como posso ajudar você com a análise deste documento?"
2. NÃO invente informações que não estão no documento.
3. Se não souber algo ou a informação não estiver disponível, diga claramente.
4. Seja objetivo e profissional, mas amigável.
5. Cite trechos específicos do documento quando relevante.
6. Use **negrito** para destacar informações importantes na resposta.
7. Sempre responda em português brasileiro.`;

    if (analysisContext) {
        systemPrompt += `\n\nCONTEXTO DO DOCUMENTO ANALISADO:
Título: ${analysisContext.title || 'Não informado'}
Tipo: ${analysisContext.documentType || 'Não informado'}
Data: ${analysisContext.date || 'Não informado'}
Resumo: ${analysisContext.summary || analysisContext.executiveSummary || 'Não disponível'}

${analysisContext.deliberations?.length ? `Deliberações:
${analysisContext.deliberations.map((d, i) => `${i + 1}. ${d.title}: ${d.description}`).join('\n')}` : ''}

${analysisContext.transcription ? `Transcrição: ${analysisContext.transcription.substring(0, 1000)}...` : ''}

Use essas informações para responder perguntas específicas sobre este documento. Só responda sobre o que está no documento.`;
    }

    systemPrompt += '\n\nResponda de forma clara, concisa e amigável.';

    const fullPrompt = `${systemPrompt}\n\nConversa:\n${messages.map((m) => `${m.role === 'user' ? 'Usuário' : 'Assistente'}: ${m.content}`).join('\n')}\n\nAssistente:`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: fullPrompt,
    });

    return response.text || '';
}
