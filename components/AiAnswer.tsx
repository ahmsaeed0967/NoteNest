// Shows the AI's answer nicely. Gemini replies in simple Markdown, e.g.
// "* item" for bullet points and "**text**" for bold. Instead of adding a
// Markdown library, we handle just those two cases ourselves. All text is
// rendered as normal React text, so no HTML from the AI is ever injected.

interface AiAnswerProps {
  text: string;
}

// Turns "a **b** c" into: a <strong>b</strong> c
function renderBold(line: string) {
  const parts = line.split("**");
  return parts.map((part, index) =>
    index % 2 === 1 ? <strong key={index}>{part}</strong> : part
  );
}

export default function AiAnswer({ text }: AiAnswerProps) {
  const lines = text.split("\n").filter((line) => line.trim() !== "");

  return (
    <div className="space-y-1">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        const isBullet = trimmed.startsWith("* ") || trimmed.startsWith("- ");

        if (isBullet) {
          return (
            <p key={index} className="flex gap-2 pl-2">
              <span>•</span>
              <span>{renderBold(trimmed.slice(2).trim())}</span>
            </p>
          );
        }

        // Headings like "## Title" are shown in bold.
        if (trimmed.startsWith("#")) {
          return (
            <p key={index} className="font-semibold">
              {trimmed.replace(/^#+\s*/, "")}
            </p>
          );
        }

        return <p key={index}>{renderBold(trimmed)}</p>;
      })}
    </div>
  );
}
