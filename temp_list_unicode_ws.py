from pathlib import Path
text = Path(r"src/features/workspaces/overview/WorkspaceOverview.tsx").read_text()
for idx, ch in enumerate(text):
    if ord(ch) > 126:
        snippet = text[max(0, idx-30):idx+30]
        print(idx, repr(ch), repr(snippet))
