import { LAWS_CATALOG, getLawMetadata } from '../data/lawsCatalog';
import { LawId, LawMetadata, LegalSection } from '../types/legal';

const sectionsCache = new Map<LawId, LegalSection[]>();
const pendingLoads = new Map<LawId, Promise<LegalSection[]>>();

function cleanText(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val).replace(/\r\n/g, '\n').trim();
}

function buildPlainSummary(originalText: string, title: string): string {
  if (!originalText) {
    return title
      ? `This provision covers "${title}". Refer to the official statutory text for full details.`
      : 'No provision text is available for this entry.';
  }
  const normalized = originalText.replace(/\s+/g, ' ').trim();
  const sentences = normalized.split(/(?<=[.!?])\s+/);
  const preview = sentences.slice(0, 2).join(' ');
  const clipped = preview.length > 260 ? `${preview.slice(0, 257).trim()}...` : preview;
  return `Based on the statutory text: ${clipped}`;
}

function extractKeyPoints(originalText: string): string[] {
  if (!originalText) return [];
  const lines = originalText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 20);
  if (lines.length >= 2) {
    return lines.slice(0, 4).map((l) => (l.length > 220 ? `${l.slice(0, 217)}...` : l));
  }
  const sentences = originalText
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .filter((s) => s.trim().length > 15);
  return sentences.slice(0, 3);
}

function extractKeywords(title: string, chapter?: string): string[] {
  const raw = `${title} ${chapter ?? ''}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !['that', 'this', 'with', 'from', 'shall', 'under', 'section', 'chapter'].includes(w));
  return Array.from(new Set(raw)).slice(0, 6);
}

function makeSection(
  meta: LawMetadata,
  number: string,
  title: string,
  originalText: string,
  chapter?: string,
  indexFallback?: number
): LegalSection {
  const secNum = cleanText(number) || String(indexFallback ?? 0);
  const secTitle = cleanText(title) || `Section ${secNum}`;
  const text = cleanText(originalText);
  return {
    id: encodeURIComponent(secNum),
    lawId: meta.id,
    lawName: meta.name,
    abbreviation: meta.abbreviation,
    number: secNum,
    title: secTitle,
    chapter: cleanText(chapter) || undefined,
    originalText: text,
    plainSummary: buildPlainSummary(text, secTitle),
    keyPoints: extractKeyPoints(text),
    keywords: extractKeywords(secTitle, chapter),
    relatedSections: [],
  };
}

function parseJsonlSanhita(raw: string, meta: LawMetadata): LegalSection[] {
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const sections: LegalSection[] = [];
  for (let i = 0; i < lines.length; i++) {
    try {
      const obj = JSON.parse(lines[i]) as Record<string, unknown>;
      sections.push(
        makeSection(
          meta,
          cleanText(obj.section_number),
          cleanText(obj.section_title),
          cleanText(obj.text),
          cleanText(obj.chapter),
          i + 1
        )
      );
    } catch (err) {
      console.error(`[${meta.fileName}] Failed to parse JSONL line ${i + 1}:`, err);
    }
  }
  return sections;
}

function parseConstitution(raw: string, meta: LawMetadata): LegalSection[] {
  const parsed = JSON.parse(raw) as unknown;
  if (!Array.isArray(parsed) || !Array.isArray(parsed[0])) {
    throw new Error('Unexpected Constitution.json structure');
  }
  const articles = parsed[0] as Array<Record<string, unknown>>;
  const parts = Array.isArray(parsed[1]) ? (parsed[1] as Array<Record<string, unknown>>) : [];

  const articleToPart = new Map<string, string>();
  for (const part of parts) {
    const partNo = cleanText(part.PartNo);
    const partName = cleanText(part.Name);
    const partLabel = partNo ? `Part ${partNo}: ${partName}` : partName;
    if (Array.isArray(part.Articles)) {
      for (const art of part.Articles) {
        articleToPart.set(cleanText(art), partLabel);
      }
    }
  }

  return articles.map((art, idx) => {
    const artNo = cleanText(art.ArtNo);
    const name = cleanText(art.Name);
    const descParts: string[] = [];
    if (art.ArtDesc) descParts.push(cleanText(art.ArtDesc));
    if (Array.isArray(art.Clauses)) {
      for (const cl of art.Clauses as Array<Record<string, unknown>>) {
        const clNo = cleanText(cl.ClauseNo);
        const clDesc = cleanText(cl.ClauseDesc);
        if (clDesc) descParts.push(clNo ? `(${clNo}) ${clDesc}` : clDesc);
      }
    }
    if (Array.isArray(art.Explanations)) {
      for (const exp of art.Explanations as Array<Record<string, unknown>>) {
        const expText = cleanText(exp.Explanation ?? exp.text ?? exp);
        if (expText) descParts.push(`Explanation: ${expText}`);
      }
    }
    const chapter = articleToPart.get(artNo) || cleanText(art.SubHeading);
    return makeSection(meta, artNo === '0' ? 'Preamble' : `Article ${artNo}`, name, descParts.join('\n\n'), chapter, idx);
  });
}

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        currentRow.push(currentField);
        currentField = '';
      } else if (ch === '\n') {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else if (ch !== '\r') {
        currentField += ch;
      }
    }
  }
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }
  return rows;
}

function parseHinduMarriageAct(raw: string, meta: LawMetadata): LegalSection[] {
  const arr = JSON.parse(raw) as Array<Record<string, unknown>>;
  const key = 'chapter,section,section_title,section_desc';
  const joinedCsv = arr.map((row) => cleanText(row[key])).join('\n');
  const csvRows = parseCsvRows(joinedCsv);

  const sections: LegalSection[] = [];
  for (let i = 0; i < csvRows.length; i++) {
    const cols = csvRows[i];
    if (cols.length < 4) continue;
    const [chapter, secNum, title, ...rest] = cols;
    const desc = rest.join(',').trim();
    if (!secNum && !title && !desc) continue;
    sections.push(makeSection(meta, secNum, title, desc, chapter ? `Chapter ${chapter}` : undefined, i + 1));
  }
  return sections;
}

function parseStandardArray(raw: string, meta: LawMetadata): LegalSection[] {
  const arr = JSON.parse(raw) as Array<Record<string, unknown>>;
  return arr.map((row, idx) => {
    const secNum = cleanText(row.section ?? row.section_number);
    const title = cleanText(row.title ?? row.section_title);
    const desc = cleanText(row.description ?? row.section_desc ?? row.text);
    const chapter = cleanText(row.chapter);
    return makeSection(meta, secNum, title, desc, chapter || undefined, idx + 1);
  });
}

function linkSequentialRelatedSections(sections: LegalSection[]): LegalSection[] {
  return sections.map((sec, idx) => {
    const related: string[] = [];
    if (idx > 0) related.push(sections[idx - 1].number);
    if (idx < sections.length - 1) related.push(sections[idx + 1].number);
    return { ...sec, relatedSections: related };
  });
}

export async function loadLawSections(lawId: LawId): Promise<LegalSection[]> {
  const cached = sectionsCache.get(lawId);
  if (cached) return cached;

  const pending = pendingLoads.get(lawId);
  if (pending) return pending;

  const meta = getLawMetadata(lawId);
  if (!meta) {
    throw new Error(`Unknown legal source: ${lawId}`);
  }

  const promise = (async () => {
    const res = await fetch(`/data/${meta.fileName}`);
    if (!res.ok) {
      throw new Error(`Could not load ${meta.fileName} (HTTP ${res.status})`);
    }
    const raw = await res.text();

    let parsed: LegalSection[];
    if (lawId === 'bns' || lawId === 'bnss' || lawId === 'bsa') {
      parsed = parseJsonlSanhita(raw, meta);
    } else if (lawId === 'constitution') {
      parsed = parseConstitution(raw, meta);
    } else if (lawId === 'hindu-marriage-act') {
      parsed = parseHinduMarriageAct(raw, meta);
    } else {
      parsed = parseStandardArray(raw, meta);
    }

    const withLinks = linkSequentialRelatedSections(parsed);
    sectionsCache.set(lawId, withLinks);
    return withLinks;
  })();

  pendingLoads.set(lawId, promise);
  try {
    return await promise;
  } finally {
    pendingLoads.delete(lawId);
  }
}

export async function loadAllLawsSections(): Promise<Record<LawId, LegalSection[]>> {
  const entries = await Promise.all(
    LAWS_CATALOG.map(async (meta) => {
      const sections = await loadLawSections(meta.id);
      return [meta.id, sections] as const;
    })
  );
  return Object.fromEntries(entries) as Record<LawId, LegalSection[]>;
}

export function findSectionInList(sections: LegalSection[], sectionIdOrNumber: string): LegalSection | undefined {
  const decoded = decodeURIComponent(sectionIdOrNumber).trim().toLowerCase();
  return sections.find(
    (s) =>
      s.id.toLowerCase() === sectionIdOrNumber.toLowerCase() ||
      s.number.toLowerCase() === decoded ||
      s.number.toLowerCase() === `article ${decoded}`
  );
}
