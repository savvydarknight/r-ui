'use client';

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
}

interface SourceEntry {
  label: string;
  url?: string;
}

function parseNotes(notes: string): { lines: ConditionLine[]; sources: SourceEntry[] } {
  const lines: ConditionLine[] = [];
  const sources: SourceEntry[] = [];

  for (const raw of notes.split("\n")) {
    const bulletMatch = raw.match(/^(\s*)-\s(.*)$/);
    const depth = bulletMatch ? bulletMatch[1].length / 2 : 0;
    const content = bulletMatch ? bulletMatch[2] : raw;

    const refMatch = content.match(/^\[([^\]]+)\]\s*(.*)$/);
    if (bulletMatch && refMatch) {
      const { text, links } = extractLinks(refMatch[2]);
      const cleaned = cleanLine(text);
      if (cleaned || links[0]) {
        sources.push({
          label: cleaned ? truncate(cleaned, 90) : hostnameOf(links[0]),
          url: links[0],
        });
      }
      continue;
    }

    const { text, links } = extractLinks(content);
    const cleaned = cleanLine(text);
    if (cleaned) {
      lines.push({ text: cleaned, depth, bullet: !!bulletMatch, links });
    }
  }

  return { lines, sources };
}

interface Props {
  notes: string;
  sourceUrl?: string;
  reciprocity?: string;
}

export default function ConditionText({ notes, sourceUrl, reciprocity }: Props) {
  const { lines, sources } = notes ? parseNotes(notes) : { lines: [], sources: [] };
  if (lines.length === 0 && sources.length === 0 && !reciprocity && !sourceUrl) return null;

  return (
    <div className="space-y-2">
      {reciprocity && (
        <span
          className={
            "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium " +
            (reciprocity === "Yes"
              ? "bg-[#3fb950]/10 text-[#3fb950]"
              : "bg-[#f85149]/10 text-[#f85149]")
          }
        >
          Reciprocity: {reciprocity}
        </span>
      )}

      {lines.length > 0 && (
        <div className="space-y-1">
          {lines.map((line, i) => (
            <p
              key={i}
              className="text-sm text-muted leading-relaxed"
              style={line.depth > 0 ? { paddingLeft: `${line.depth * 0.9}rem` } : undefined}
            >
              {line.bullet && <span className="mr-1.5 opacity-60">·</span>}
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
            </p>
          ))}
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
              <LinkIcon />
              Wikipedia
            </a>
          )}
          {sources.map((s, i) =>
            s.url ? (
              <a
                key={i}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-accent transition-colors"
                title={s.label}
              >
                <LinkIcon />
                {hostnameOf(s.url)}
              </a>
            ) : (
              <span key={i} className="text-[11px] text-muted/60" title={s.label}>
                {s.label}
              </span>
            )
          )}
        </div>
      )}
    </div>
  );
}
