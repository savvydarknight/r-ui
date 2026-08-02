function cleanLine(text: string): string {
  return text
    .replace(/\[\s*(?:\d+|note\s*\d+)\s*\]/gi, "")
    .replace(/[ \t]+/g, " ")
    .replace(/[ \t]+([.,;:)])/g, "$1")
    .trim();
}

interface Line {
  text: string
  depth: number
  bullet: boolean
}

function parseLines(notes: string): Line[] {
  return notes
    .split("\n")
    .map((raw) => {
      const match = raw.match(/^(\s*)-\s(.*)$/);
      if (match) {
        return { text: cleanLine(match[2]), depth: match[1].length / 2, bullet: true };
      }
      return { text: cleanLine(raw), depth: 0, bullet: false };
    })
    .filter((l) => l.text.length > 0);
}

interface Props {
  notes: string
  sourceUrl?: string
  reciprocity?: string
}

export default function ConditionText({ notes, sourceUrl, reciprocity }: Props) {
  const lines = notes ? parseLines(notes) : []
  if (lines.length === 0 && !reciprocity) return null

  return (
    <div className="space-y-1.5">
      {reciprocity && (
        <p className="text-[11px] font-medium text-muted uppercase tracking-wide">
          Reciprocity: <span className="text-text">{reciprocity}</span>
        </p>
      )}
      {lines.map((line, i) => (
        <p
          key={i}
          className="text-sm text-muted leading-relaxed"
          style={line.depth > 0 ? { paddingLeft: `${line.depth * 0.9}rem` } : undefined}
        >
          {line.bullet && <span className="mr-1.5 opacity-60">·</span>}
          {line.text}
          {i === lines.length - 1 && sourceUrl && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center ml-1.5 -translate-y-px opacity-60 hover:opacity-100 transition-opacity"
              title="View source on Wikipedia"
            >
              <img src="https://cdn.simpleicons.org/wikipedia/7d8590" alt="" width={12} height={12} className="inline" />
            </a>
          )}
        </p>
      ))}
    </div>
  )
}
