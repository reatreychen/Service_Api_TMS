import { Injectable, Logger } from '@nestjs/common';

export interface AiSuggestResult {
  suggestedCategoryId: string | null;
  suggestedCategoryName: string | null;
  confidence: 'high' | 'medium' | 'low';
  kbArticles: AiKbArticle[];
  reasoning: string;
}

export interface AiKbArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  relevanceScore: number;
}

export interface AiDraftResult {
  draft: string;
}

interface GeminiCategory {
  id: string;
  name: string;
}

interface GeminiArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  content: string;
  published: boolean;
}

@Injectable()
export class AiAssistService {
  private readonly logger = new Logger(AiAssistService.name);
  private readonly geminiApiKey = process.env.GEMINI_API_KEY || '';
  private readonly geminiUrl =
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

  /**
   * Main suggestion endpoint: given a ticket description, suggest a category
   * and return matching KB articles.
   * Falls back to local keyword matching if Gemini key is invalid/missing.
   */
  async suggest(
    subject: string,
    description: string,
    categories: GeminiCategory[],
    articles: GeminiArticle[],
  ): Promise<AiSuggestResult> {
    const publishedArticles = articles.filter((a) => a.published).slice(0, 30);

    // Try Gemini first if a real key is configured
    const isKeyValid =
      this.geminiApiKey &&
      this.geminiApiKey !== 'YOUR_GEMINI_API_KEY_HERE' &&
      this.geminiApiKey.startsWith('AIza');

    if (isKeyValid) {
      const geminiResult = await this.callGeminiSuggest(
        subject,
        description,
        categories,
        publishedArticles,
      );
      if (geminiResult) return geminiResult;
      this.logger.warn('Gemini call failed — falling back to local keyword matching');
    } else {
      this.logger.warn(
        `GEMINI_API_KEY not valid (value starts with "${this.geminiApiKey.slice(0, 8)}…") — using local keyword fallback`,
      );
    }

    // Always fall back to local keyword matching so the UI panel always appears
    return this.localKeywordFallback(subject, description, categories, publishedArticles);
  }

  /** Calls Gemini API for category + KB matching. Returns null on any failure. */
  private async callGeminiSuggest(
    subject: string,
    description: string,
    categories: GeminiCategory[],
    publishedArticles: GeminiArticle[],
  ): Promise<AiSuggestResult | null> {
    const prompt = `You are an AI assistant for a customer support ticketing system.

A customer is submitting a support ticket with the following details:
Subject: "${subject}"
Description: "${description}"

Available categories:
${categories.map((c) => `- ID: ${c.id}, Name: ${c.name}`).join('\n')}

Available knowledge base articles:
${publishedArticles
  .map(
    (a) =>
      `- ID: ${a.id}, Title: "${a.title}", Category: "${a.category}", Slug: "${a.slug}", Content: "${a.content.slice(0, 150)}..."`,
  )
  .join('\n')}

Tasks:
1. Select the most appropriate category for this ticket. Return the exact category ID from the list above.
2. Rate your confidence: "high" if very certain, "medium" if somewhat certain, "low" if unsure.
3. Select up to 3 knowledge base articles that are most relevant and might help the customer resolve their issue without needing to submit a ticket. Return their exact IDs.
4. Write one sentence explaining your reasoning.

Respond ONLY with valid JSON in this exact format (no markdown, no explanation outside JSON):
{
  "categoryId": "<category_id_or_null>",
  "confidence": "high|medium|low",
  "articleIds": ["<id1>", "<id2>"],
  "reasoning": "<one sentence>"
}`;

    try {
      const response = await fetch(`${this.geminiUrl}?key=${this.geminiApiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 512 },
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        this.logger.error(`Gemini API error ${response.status}: ${errText}`);
        return null;
      }

      const data = await response.json();
      const rawText: string =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

      if (!rawText) {
        this.logger.warn(`Gemini returned empty response: ${JSON.stringify(data)}`);
        return null;
      }

      const parsed = this.parseJson(rawText);
      if (!parsed) {
        this.logger.warn(`Could not parse Gemini JSON: ${rawText}`);
        return null;
      }

      const matchedCategory = categories.find((c) => c.id === parsed.categoryId) ?? null;

      const matchedArticles: AiKbArticle[] = (parsed.articleIds ?? [])
        .map((id: string, idx: number) => {
          const article = publishedArticles.find((a) => a.id === id);
          if (!article) return null;
          return {
            id: article.id,
            title: article.title,
            slug: article.slug,
            category: article.category,
            excerpt:
              article.content.slice(0, 200) + (article.content.length > 200 ? '…' : ''),
            relevanceScore: 3 - idx,
          };
        })
        .filter(Boolean) as AiKbArticle[];

      return {
        suggestedCategoryId: matchedCategory?.id ?? null,
        suggestedCategoryName: matchedCategory?.name ?? null,
        confidence: parsed.confidence ?? 'medium',
        kbArticles: matchedArticles,
        reasoning: parsed.reasoning ?? '',
      };
    } catch (err: any) {
      this.logger.error(`Gemini suggest call threw: ${err?.message}`);
      return null;
    }
  }

  /**
   * Local keyword-based fallback — works with NO API key.
   * Scores categories/articles by keyword overlap with the ticket text.
   */
  private localKeywordFallback(
    subject: string,
    description: string,
    categories: GeminiCategory[],
    articles: GeminiArticle[],
  ): AiSuggestResult {
    const text = `${subject} ${description}`.toLowerCase();
    const words = (text.match(/\b\w{3,}\b/g) ?? []) as string[];

    // Score categories by keyword overlap
    const categoryScores = categories.map((cat) => {
      const catWords = cat.name.toLowerCase().split(/\W+/);
      const score = catWords.filter((w) => w && words.includes(w)).length;
      return { cat, score };
    });
    categoryScores.sort((a, b) => b.score - a.score);
    const bestCat = categoryScores[0]?.score > 0 ? categoryScores[0].cat : null;

    // Score articles by keyword overlap in title + content
    const articleScores = articles.map((art) => {
      const artText = `${art.title} ${art.content}`.toLowerCase();
      const score = words.filter((w) => artText.includes(w)).length;
      return { art, score };
    });
    articleScores.sort((a, b) => b.score - a.score);
    const topArticles = articleScores
      .filter((a) => a.score > 0)
      .slice(0, 3)
      .map(({ art }, idx) => ({
        id: art.id,
        title: art.title,
        slug: art.slug,
        category: art.category,
        excerpt:
          art.content.slice(0, 200) + (art.content.length > 200 ? '…' : ''),
        relevanceScore: 3 - idx,
      }));

    return {
      suggestedCategoryId: bestCat?.id ?? null,
      suggestedCategoryName: bestCat?.name ?? null,
      confidence: bestCat ? 'medium' : 'low',
      kbArticles: topArticles,
      reasoning: bestCat
        ? `Matched "${bestCat.name}" based on keywords in your description.`
        : 'No strong category match found — please select manually.',
    };
  }

  /**
   * Draft a professional first response for an agent based on ticket details.
   */
  async draftReply(
    ticketSubject: string,
    ticketDescription: string,
    customerName: string,
    agentName: string,
    categoryName: string,
    priority: string,
  ): Promise<AiDraftResult> {
    const isKeyValid =
      this.geminiApiKey &&
      this.geminiApiKey !== 'YOUR_GEMINI_API_KEY_HERE' &&
      this.geminiApiKey.startsWith('AIza');

    if (!isKeyValid) {
      this.logger.warn('GEMINI_API_KEY not valid — returning placeholder draft');
      return this.fallbackDraft(customerName, agentName);
    }

    const prompt = `You are a professional customer support agent named "${agentName}" at a tech support company.

Write a helpful, empathetic, and professional first response to the following support ticket.

Ticket Subject: "${ticketSubject}"
Customer Name: "${customerName}"
Category: "${categoryName}"
Priority: "${priority}"
Customer's Description:
"${ticketDescription}"

Guidelines:
- Address the customer by their first name
- Acknowledge their issue specifically
- Express empathy
- Outline the immediate next step you will take
- Keep it concise (3-5 sentences)
- Sign off with your name: ${agentName}
- Do NOT include a subject line
- Do NOT use markdown formatting like ** or ##
- Use a warm, professional tone

Write ONLY the response message text, nothing else.`;

    try {
      const response = await fetch(`${this.geminiUrl}?key=${this.geminiApiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 300 },
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        this.logger.error(`Gemini draft API error ${response.status}: ${errText}`);
        return this.fallbackDraft(customerName, agentName);
      }

      const data = await response.json();
      const draft: string =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

      return { draft: draft.trim() || this.fallbackDraft(customerName, agentName).draft };
    } catch (err: any) {
      this.logger.error(`AI draft reply failed: ${err?.message}`);
      return this.fallbackDraft(customerName, agentName);
    }
  }

  // ─── Helpers ───────────────────────────────────────────────────────────────

  private fallbackDraft(customerName: string, agentName: string): AiDraftResult {
    const firstName = customerName.split(' ')[0] || customerName;
    return {
      draft: `Hi ${firstName},\n\nThank you for contacting support. I've received your ticket and will begin investigating this issue right away.\n\nI'll update you as soon as I have more information.\n\nBest regards,\n${agentName}`,
    };
  }

  private parseJson(text: string): any {
    try {
      const cleaned = text
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      return JSON.parse(cleaned);
    } catch {
      const match = text.match(/\{[\s\S]*\}/);
      if (match) {
        try {
          return JSON.parse(match[0]);
        } catch {
          return null;
        }
      }
      return null;
    }
  }
}
