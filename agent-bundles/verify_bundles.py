"""Check published ZIP structure, manifest paths, and deterministic rebuilds."""
import argparse
import hashlib
import json
import tempfile
import tomllib
from pathlib import Path, PurePosixPath
from zipfile import ZipFile

from build_bundles import checked_definitions, make_packages

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    output = parser.parse_args().output
    skills, agents, version = checked_definitions()
    assert len(skills) == len(agents) == 10
    names = {"netratel-agent-assets.zip", "netratel-claude-plugin.zip", "netratel-codex-plugin.zip"}
    expected = {}
    for line in (output / "SHA256SUMS").read_text(encoding="ascii").splitlines():
        digest, name = line.split("  ", 1)
        assert name in names and name not in expected
        expected[name] = digest
    assert set(expected) == names
    with tempfile.TemporaryDirectory() as tmp:
        a, b = Path(tmp) / "a", Path(tmp) / "b"
        make_packages(a)
        make_packages(b)
        for name in names | {"SHA256SUMS"}:
            assert (a / name).read_bytes() == (b / name).read_bytes() == (output / name).read_bytes(), name
    for name in sorted(names):
        path = output / name
        assert hashlib.sha256(path.read_bytes()).hexdigest() == expected[name], name
        with ZipFile(path) as z:
            assert z.testzip() is None
            paths = z.namelist()
            assert len(paths) == len(set(paths))
            assert all(not PurePosixPath(p).is_absolute() and ".." not in PurePosixPath(p).parts and "\\" not in p for p in paths)
            assert "README.md" in paths
            assert sum(p.endswith("/SKILL.md") for p in paths) == 10
            for p in paths:
                if p.endswith(".json"):
                    json.loads(z.read(p))
                if p.endswith(".toml"):
                    tomllib.loads(z.read(p).decode())
            if name == "netratel-agent-assets.zip":
                assert set(paths) == {"README.md", *skills, *(f"subagents/{n}.md" for n in agents)}
            elif name == "netratel-claude-plugin.zip":
                manifest = json.loads(z.read(".claude-plugin/plugin.json"))
                assert manifest["version"] == version
                assert manifest["userConfig"]["mcp_bearer"]["sensitive"]
                assert set(paths) == {"README.md", ".claude-plugin/plugin.json", ".mcp.json", *skills, *(f"agents/{n}.md" for n in agents)}
            else:
                root = "plugins/netratel/"
                manifest = json.loads(z.read(root + ".codex-plugin/plugin.json"))
                assert manifest["version"] == version
                assert manifest["skills"] == "./skills/" and manifest["mcpServers"] == "./.mcp.json"
                marketplace = json.loads(z.read(".agents/plugins/marketplace.json"))
                assert marketplace["plugins"][0]["source"]["path"] == "./plugins/netratel"
                assert set(paths) == {"README.md", ".agents/plugins/marketplace.json", root + ".codex-plugin/plugin.json", root + ".mcp.json", *(root + p for p in skills), *(f"codex-agents/{n}.toml" for n in agents)}
        print(f"{expected[name]}  {name}")
    print("Verified 3 archives, 10 skills and 10 agents per layout, manifests and two identical rebuilds.")

if __name__ == "__main__":
    main()
