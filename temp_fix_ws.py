from pathlib import Path
path = Path(r"src/features/workspaces/overview/WorkspaceOverview.tsx")
text = path.read_text()
text = text.replace("Compart? el workspace", "Comparte el workspace")
text = text.replace("Tama?o desconocido", "Tamano desconocido")
text = text.replace("Compartila", "Comparte")
path.write_text(text)
