import { Lead } from "../types";

export const generateLeadsForNiche = async (niche: string): Promise<Partial<Lead>[]> => {
  // A chamada ao Gemini roda em api/leads.ts (server-side).
  const res = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ niche }),
  });
  if (!res.ok) throw new Error(`Falha ao gerar leads (HTTP ${res.status})`);
  const { text } = await res.json();

  try {
    if (!text) return [];
    
    const data = JSON.parse(text);
    return data.leads;
  } catch (error) {
    console.error("Erro ao processar JSON do Gemini:", error);
    return [];
  }
};
