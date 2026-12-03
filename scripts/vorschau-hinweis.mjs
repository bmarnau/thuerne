// Hook (PostToolUse): Nach einem Git-Commit erinnert er Claude daran, die Vorschau
// zu aktualisieren. Siehe CLAUDE.md, Abschnitt "Vorschau", und /vorschau.
let eingabe = "";
process.stdin.on("data", (teil) => { eingabe += teil; });
process.stdin.on("end", () => {
  try {
    const befehl = JSON.parse(eingabe)?.tool_input?.command ?? "";
    if (/\bgit\b[^\n]*\bcommit\b/.test(befehl)) {
      console.log(JSON.stringify({
        hookSpecificOutput: {
          hookEventName: "PostToolUse",
          additionalContext: "Neue Version committed: Die Vorschau (Claude-Artifact) bitte aktualisieren, siehe CLAUDE.md Abschnitt Vorschau und /vorschau."
        }
      }));
    }
  } catch {
    // Ein Hinweis-Hook darf nie einen Arbeitsschritt stören.
  }
});
