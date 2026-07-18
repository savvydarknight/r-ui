function stripCitations(text: string): string {
  return text
    .replace(/\[\s*(?:\d+|note\s*\d+)\s*\]/gi, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:)])/g, "$1")
    .trim();
}

interface Props {
  notes: string
  sourceUrl?: string
}

export default function ConditionText({ notes, sourceUrl }: Props) {
  if (!notes) return null
  const clean = stripCitations(notes)
  if (!clean) return null

  return (
    <p className="text-sm text-muted leading-relaxed">
      {clean}
      {sourceUrl && (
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
  )
}
