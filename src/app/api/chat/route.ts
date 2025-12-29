import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error('GEMINI_API_KEY not configured');
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

export async function POST(request: NextRequest) {
    try {
        const { messages, analysisContext } = await request.json();

        if (!messages || !Array.isArray(messages)) {
            return NextResponse.json(
                { error: 'Messages array is required' },
                { status: 400 }
            );
        }

        if (!apiKey) {
            return NextResponse.json(
                { error: 'API key not configured' },
                { status: 500 }
            );
        }

        // System prompt for document analysis context
        let systemPrompt = `Você é um assistente de IA especializado em análise de documentos de condomínios.
Você ajuda síndicos e moradores a entender documentos como atas de assembleias, orçamentos, regimentos internos, etc.

Suas características:
- Sempre responda em português brasileiro
- Seja objetivo e profissional
- Cite trechos específicos do documento quando relevante
- Se não souber algo, admita
- Forneça informações práticas e úteis`;

        // Add document context if available
        if (analysisContext) {
            systemPrompt += `\n\nCONTEXTO DO DOCUMENTO ANALISADO:
Título: ${analysisContext.title || 'Não informado'}
Tipo: ${analysisContext.documentType || 'Não informado'}
Data: ${analysisContext.date || 'Não informado'}
Resumo: ${analysisContext.summary || 'Não disponível'}

${analysisContext.deliberations && analysisContext.deliberations.length > 0 ? `Deliberações:
${analysisContext.deliberations.map((d: any, i: number) => `${i + 1}. ${d.title}: ${d.description}`).join('\n')}` : ''}

${analysisContext.transcription ? `Transcrição: ${analysisContext.transcription.substring(0, 1000)}...` : ''}

Use essas informações para responder perguntas específicas sobre este documento.`;
        }

        systemPrompt += '\n\nResponda de forma clara e concisa.';

        // Combine system prompt with user messages
        const fullPrompt = `${systemPrompt}\n\nConversa:\n${messages.map((m: any) => `${m.role === 'user' ? 'Usuário' : 'Assistente'}: ${m.content}`).join('\n')}\n\nAssistente:`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: fullPrompt,
        });

        const text = response.text || '';

        return NextResponse.json({ message: text });
    } catch (error) {
        console.error('Chat API Error:', error);
        return NextResponse.json(
            { error: 'Failed to get AI response', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}
