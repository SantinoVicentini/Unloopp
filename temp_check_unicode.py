from pathlib import Path
files = [
    Path(r"src/features/workspaces/overview/WorkspaceOverview.tsx"),
    Path(r"src/components/clients/ClientPage.tsx"),
    Path(r"src/components/clients/ClientPage/ClientFullPage.tsx"),
    Path(r"src/components/clients/ClientPage/LeftSidebar.tsx"),
]
for path in files:
    text = path.read_text()
    bad = []
    for idx, ch in enumerate(text):
        if ord(ch) > 126:
            bad.append((idx, ch))
    if bad:
        print(path)
        print(len(bad), "non-ascii chars")
        break
else:
    print("ASCII check passed")
