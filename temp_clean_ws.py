from pathlib import Path
path = Path(r"src/features/workspaces/overview/WorkspaceOverview.tsx")
text = path.read_text()
text = text.replace("?", "")
text = text.replace("\xad", "")
path.write_text(text)
