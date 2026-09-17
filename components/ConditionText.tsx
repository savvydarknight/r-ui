'use client';

import SourceQuote from './SourceQuote';

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function extractLinks(text: string): { text: string; links: string[] } {
  const links: string[] = [];
  const cleaned = text
    .replace(/\(?(https?:\/\/[^\s)]+)\)?/g, (_match, url) => {
      links.push(url);
      return "";
    })
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+([.,;:)])/g, "$1")
    .replace(/\(\s*\)/g, "")
    .trim();
  return { text: cleaned, links };
}

function cleanLine(text: string): string {
  return text
    .replace(/\[\s*(?:\d+|note\s*\d+)\s*\]/gi, "")
    .replace(/[ \t]+/g, " ")
    .replace(/[ \t]+([.,;:)])/g, "$1")
    .trim();
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, "") + "…";
}

const LinkIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="inline shrink-0">
    <path d="M7 17L17 7M17 7H8M17 7V16" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

interface ConditionLine {
  text: string;
  depth: number;
  bullet: boolean;
  links: string[];
  newSection: boolean;
}

interface SourceEntry {
  id: string;
  label: string;
  url?: string;
}

function parseNotes(notes: string): { lines: ConditionLine[]; sources: SourceEntry[] } {
  const lines: ConditionLine[] = [];
  const sources: SourceEntry[] = [];
  let pendingBreak = false;

  for (const raw of notes.split("\n")) {
    if (raw.trim() === "") {
      pendingBreak = true;
      continue;
    }

    const bulletMatch = raw.match(/^(\s*)-\s(.*)$/);
    const depth = bulletMatch ? bulletMatch[1].length / 2 : 0;
    const content = bulletMatch ? bulletMatch[2] : raw;

    const refMatch = content.match(/^\[([^\]]+)\]\s*(.*)$/);
    if (bulletMatch && refMatch) {
      const { text, links } = extractLinks(refMatch[2]);
      const cleaned = cleanLine(text);
      if (cleaned || links[0]) {
        sources.push({
          id: refMatch[1],
          label: cleaned ? truncate(cleaned, 90) : hostnameOf(links[0]),
          url: links[0],
        });
      }
      continue;
    }

    const { text, links } = extractLinks(content);
    const cleaned = cleanLine(text);
    if (cleaned) {
      lines.push({ text: cleaned, depth, bullet: !!bulletMatch, links, newSection: pendingBreak });
      pendingBreak = false;
    }
  }

  return { lines, sources };
}

function resolveFootnotes(footnoteIds: string | undefined, references: Record<string, string> | undefined): SourceEntry[] {
  if (!footnoteIds) return [];
  const ids = footnoteIds.split(";").filter(Boolean);
  return ids.map((id) => {
    const raw = references?.[id];
    if (!raw) return { id, label: `[${id}]` };
    const { text, links } = extractLinks(raw);
    const cleaned = cleanLine(text);
    return {
      id,
      label: cleaned ? truncate(cleaned, 90) : links[0] ? hostnameOf(links[0]) : `[${id}]`,
      url: links[0],
    };
  });
}

interface Props {
  notes: string;
  sourceUrl?: string;
  reciprocity?: string;
  footnoteIds?: string;
  references?: Record<string, string>;
}

export default function ConditionText({ notes, sourceUrl, reciprocity, footnoteIds, references }: Props) {
  const { lines, sources: legacySources } = notes ? parseNotes(notes) : { lines: [], sources: [] };
  const resolvedSources = resolveFootnotes(footnoteIds, references);

  const seen = new Set<string>();
  const sources: SourceEntry[] = [];
  for (const s of [...resolvedSources, ...legacySources]) {
    if (seen.has(s.id)) continue;
    seen.add(s.id);
    sources.push(s);
  }

  if (lines.length === 0 && sources.length === 0 && !reciprocity && !sourceUrl) return null;

  return (
    <div className="space-y-2">
      {reciprocity && (
        <div className="flex justify-end">
          <span
            className={
              "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium " +
              (reciprocity === "Yes"
                ? "text-[#3fb950]"
                : "text-[#f85149]")
            }
          >
            {reciprocity === "Yes" ? "Reciprocity" : "No reciprocity"}
          </span>
        </div>
      )}

      {lines.length > 0 && (
        <div>
          {(() => {
            const rootBulletCount = lines.filter((l) => l.depth === 0 && l.bullet).length
            return lines.map((line, i) => (
            <div
              key={i}
              className={`flex text-sm text-muted leading-relaxed ${
                i === 0 ? "" : line.newSection ? "mt-4" : line.depth === 0 ? "mt-2.5" : "mt-1"
              }`}
              style={line.depth > 0 ? { paddingLeft: `${line.depth * 0.9}rem` } : undefined}
            >
              {line.bullet && line.depth === 0 && rootBulletCount > 1 && (
                <span className="mr-2 text-[15px] leading-none relative top-px opacity-75 shrink-0">•</span>
              )}
              {line.bullet && line.depth > 0 && (
                <span className="mr-1.5 opacity-60 shrink-0">—</span>
              )}
              <span>
                {line.text}
                {line.links.map((url, j) => (
                  <a
                    key={j}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-0.5 ml-1.5 text-accent/80 hover:text-accent align-middle"
                  >
                    <LinkIcon />
                    <span className="text-xs">{hostnameOf(url)}</span>
                  </a>
                ))}
              </span>
            </div>
            ))
          })()}
        </div>
      )}

      {(sources.length > 0 || sourceUrl) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1.5 border-t border-border/60">
          {sourceUrl && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-accent transition-colors"
            >
              Wikipedia
              <LinkIcon />
            </a>
          )}
          {sources.map((s) =>
            s.url ? (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-accent transition-colors"
                title={s.label}
              >
                {hostnameOf(s.url)}
                <LinkIcon />
              </a>
            ) : (
              <span key={s.id} onClick={(e) => e.stopPropagation()}>
                <SourceQuote text={s.label} />
              </span>
            )
          )}
        </div>
      )}
    </div>
  );
}
