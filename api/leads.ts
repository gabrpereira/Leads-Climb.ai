import { GoogleGenAI, Type } from "@google/genai";

// Função serverless da Vercel: a GEMINI_API_KEY fica só no servidor. O prompt é montado aqui para o endpoint não virar proxy aberto do Gemini.
export async function POST(request: Request) {
  const { niche } = await request.json().catch(() => ({}));
  if (typeof niche !== "string" || !niche.trim() || niche.length > 200) {
    return Response.json({ error: "niche é obrigatório (até 200 caracteres)" }, { status: 400 });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return Response.json({ error: "GEMINI_API_KEY não configurada no servidor" }, { status: 500 });

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Gere uma lista de 5 leads realistas (pessoas físicas ou jurídicas) para o nicho: "${niche}". 
    Alguns devem ser marcados com status "PROSPECTADO" (leads que já tiveram contato) e outros como "NOVO" (leads recém-descobertos).
    Retorne nomes brasileiros, emails válidos e telefones no formato (XX) 9XXXX-XXXX.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          leads: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                nome: { type: Type.STRING },
                email: { type: Type.STRING },
                telefone: { type: Type.STRING },
                nicho: { type: Type.STRING },
                status: { 
                  type: Type.STRING,
                  description: "Deve ser 'PROSPECTADO' ou 'NOVO'"
                },
                empresa: { type: Type.STRING },
                cargo: { type: Type.STRING }
              },
              required: ["nome", "email", "telefone", "nicho", "status"]
            }
          }
        },
        required: ["leads"]
      }
    }
  });
  return Response.json({ text: response.text || "" });
}
