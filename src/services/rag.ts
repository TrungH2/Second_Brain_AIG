// ═══════════════════════════════════════════════════════════════
// RAG — Retrieval-Augmented Generation for Second Brain
// ═══════════════════════════════════════════════════════════════
//
// Lightweight client-side RAG: ranks notes by relevance to the
// user's question, then feeds only the top-K full contents into
// the AI context window.  No vector database needed.
// ═══════════════════════════════════════════════════════════════

import type { Note } from '../types';

// ─── Types ───────────────────────────────────────────────────

export interface RankedNote {
  note: Note;
  score: number;        // 0..1  higher = more relevant
  matchedTerms: string[];
}

export interface RAGContext {
  rankedNotes: RankedNote[];
  contextText: string;  // formatted text ready for LLM prompt
  totalNotes: number;
  retrievedCount: number;
}

// ─── Config ──────────────────────────────────────────────────

const MAX_CONTEXT_NOTES = 8;          // top-K notes to include
const MAX_CONTENT_PER_NOTE = 2000;    // chars per note
const MIN_RELEVANCE_SCORE = 0.05;     // ignore notes below this

// ─── Text Processing ─────────────────────────────────────────

const STOP_WORDS = new Set([
  'the','a','an','is','are','was','were','be','been','being',
  'have','has','had','do','does','did','will','would','could',
  'should','may','might','shall','can','need','dare','ought',
  'used','to','of','in','for','on','with','at','by','from',
  'as','into','through','during','before','after','above',
  'below','between','out','off','over','under','again',
  'further','then','once','here','there','when','where',
  'why','how','all','each','every','both','few','more',
  'most','other','some','such','no','nor','not','only',
  'own','same','so','than','too','very','just','because',
  'but','and','or','if','while','about','this','that',
  'these','those','i','me','my','we','our','you','your',
  'he','him','his','she','her','it','its','they','them',
  'their','what','which','who','whom',
  // Vietnamese stop words
  'la','cua','va','co','trong','cho','den','nhu','cac',
  'mot','nhung','thi','da','se','duoc','khong','nay',
  'voi','tai','tu','ve','o','khi','noi','hay','gi',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1 && !STOP_WORDS.has(w));
}

function extractNGrams(tokens: string[], n: number): string[] {
  const grams: string[] = [];
  for (let i = 0; i <= tokens.length - n; i++) {
    grams.push(tokens.slice(i, i + n).join(' '));
  }
  return grams;
}

// ─── TF-IDF Scoring ──────────────────────────────────────────

interface TFIDFIndex {
  docFreq: Map<string, number>;   // term -> number of docs containing it
  totalDocs: number;
}

function buildIndex(notes: Note[]): TFIDFIndex {
  const docFreq = new Map<string, number>();
  for (const note of notes) {
    const text = ${'$'}{note.title} {note.summary} {note.tags.join(' ')} {note.raw_content};
    const uniqueTokens = new Set(tokenize(text));
    for (const token of uniqueTokens) {
      docFreq.set(token, (docFreq.get(token) ?? 0) + 1);
    }
  }
  return { docFreq, totalDocs: notes.length };
}

function scoreNote(
  note: Note,
  queryTokens: string[],
  queryBigrams: string[],
  index: TFIDFIndex,
): { score: number; matchedTerms: string[] } {
  const titleText = note.title.toLowerCase();
  const summaryText = note.summary.toLowerCase();
  const tagsText = note.tags.join(' ').toLowerCase();
  const contentText = note.raw_content.toLowerCase();
  const fullText = ${'$'}{titleText} {summaryText} {tagsText} {contentText};
  const docTokens = tokenize(fullText);
  const docTokenSet = new Set(docTokens);

  let score = 0;
  const matchedTerms: string[] = [];

  // 1. Token matching with TF-IDF weighting
  for (const qt of queryTokens) {
    if (!docTokenSet.has(qt)) continue;

    matchedTerms.push(qt);
    const tf = docTokens.filter(t => t === qt).length / docTokens.length;
    const df = index.docFreq.get(qt) ?? 1;
    const idf = Math.log(1 + index.totalDocs / df);

    let weight = tf * idf;

    // Boost: title match (3x)
    if (titleText.includes(qt)) weight *= 3;
    // Boost: tag match (2.5x)
    if (tagsText.includes(qt)) weight *= 2.5;
    // Boost: summary match (1.5x)
    if (summaryText.includes(qt)) weight *= 1.5;

    score += weight;
  }

  // 2. Bigram matching bonus (phrase proximity)
  const docBigrams = extractNGrams(docTokens, 2);
  const docBigramSet = new Set(docBigrams);
  for (const qb of queryBigrams) {
    if (docBigramSet.has(qb)) {
      score += 0.5;  // bonus for consecutive word match
    }
  }

  // 3. Tag exact match bonus
  for (const tag of note.tags) {
    if (queryTokens.includes(tag.toLowerCase())) {
      score += 1.0;  // strong bonus
    }
  }

  // Normalize
  const maxPossible = queryTokens.length * 3 + queryBigrams.length * 0.5 + note.tags.length;
  const normalized = maxPossible > 0 ? Math.min(score / maxPossible, 1) : 0;

  return { score: normalized, matchedTerms: [...new Set(matchedTerms)] };
}

// ─── Main RAG Retrieval ──────────────────────────────────────

export function retrieveRelevantNotes(
  question: string,
  notes: Note[],
  maxNotes: number = MAX_CONTEXT_NOTES,
): RAGContext {
  if (!notes.length) {
    return {
      rankedNotes: [],
      contextText: 'No notes saved yet.',
      totalNotes: 0,
      retrievedCount: 0,
    };
  }

  const queryTokens = tokenize(question);
  const queryBigrams = extractNGrams(queryTokens, 2);
  const index = buildIndex(notes);

  // Score all notes
  const ranked: RankedNote[] = notes
    .map(note => {
      const { score, matchedTerms } = scoreNote(note, queryTokens, queryBigrams, index);
      return { note, score, matchedTerms };
    })
    .filter(r => r.score >= MIN_RELEVANCE_SCORE)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxNotes);

  // If no notes matched, include top 3 by recency as fallback
  if (ranked.length === 0) {
    const recent = notes
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 3)
      .map(note => ({ note, score: 0, matchedTerms: [] as string[] }));
    ranked.push(...recent);
  }

  // Build context text
  const contextText = ranked
    .map((r, i) => {
      const n = r.note;
      const content = n.raw_content.length > MAX_CONTENT_PER_NOTE
        ? n.raw_content.slice(0, MAX_CONTENT_PER_NOTE) + '...'
        : n.raw_content;
      return [
        [Note {i + 1}] {n.title},
        Tags: {n.tags.join(', ')},
        Summary: {n.summary},
        Content: {content},
        Relevance: {(r.score * 100).toFixed(0)}%,
      ].join('\n');
    })
    .join('\n\n---\n\n');

  return {
    rankedNotes: ranked,
    contextText,
    totalNotes: notes.length,
    retrievedCount: ranked.length,
  };
}

// ─── Format for Chat Display ─────────────────────────────────

export function formatRAGInfo(ctx: RAGContext): string {
  if (ctx.retrievedCount === 0) return '';
  const titles = ctx.rankedNotes
    .slice(0, 5)
    .map(r => "{r.note.title}" ({(r.score * 100).toFixed(0)}%))
    .join(', ');
  return 📚 Found {ctx.retrievedCount} relevant notes out of {ctx.totalNotes}: {titles};
}
