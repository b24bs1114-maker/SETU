import type { TextbookChunk } from "@/lib/types/backend";

/**
 * Replace these excerpts/page numbers with verified source material before demo.
 * Never present placeholder citation metadata as a verified textbook citation.
 */
export const textbookChunks: TextbookChunk[] = [
  {
    id: "demo-matter-inputs-001",
    grade: 8,
    conceptId: "photosynthesis.matter_inputs",
    book: "Science Textbook — verified source required",
    chapter: "Photosynthesis",
    page: 75,
    excerpt:
      "Plants use water and carbon dioxide to make food in the presence of light; verify the exact wording and page against the selected source.",
    sourceUrl: "",
    keywords: ["soil", "food", "water", "minerals", "carbon dioxide", "मिट्टी", "भोजन", "पानी"],
  },
  {
    id: "demo-respiration-001",
    grade: 8,
    conceptId: "photosynthesis.respiration",
    book: "Science Textbook — verified source required",
    chapter: "Photosynthesis",
    page: 76,
    excerpt:
      "Plants respire continuously; verify the exact wording and page against the selected source.",
    sourceUrl: "",
    keywords: ["respire", "respiration", "night", "breathe", "सांस", "रात"],
  },
  {
    id: "demo-chlorophyll-001",
    grade: 8,
    conceptId: "photosynthesis.chlorophyll",
    book: "Science Textbook — verified source required",
    chapter: "Photosynthesis",
    page: 75,
    excerpt:
      "Chlorophyll helps a leaf absorb light; verify the exact wording and page against the selected source.",
    sourceUrl: "",
    keywords: ["chlorophyll", "green", "light", "क्लोरोफिल", "प्रकाश"],
  },
];

export function retrieveTextbookChunks(conceptId: string, query = "") {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const chunks = textbookChunks.filter((chunk) => chunk.conceptId === conceptId);

  return chunks
    .map((chunk) => ({
      chunk,
      score: terms.reduce(
        (score, term) =>
          score + (chunk.keywords.some((keyword) => keyword.toLowerCase().includes(term)) ? 1 : 0),
        0
      ),
    }))
    .sort((a, b) => b.score - a.score)
    .map(({ chunk }) => chunk);
}
