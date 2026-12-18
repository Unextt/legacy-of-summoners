"""Prove the local catalog archive gate catches broken release files."""
import importlib.util
from pathlib import Path
import tempfile
import zipfile

file = Path(__file__).resolve().parents[1] / "tools/package-yandex-lab.py"
spec = importlib.util.spec_from_file_location("catalog_package", file)
package = importlib.util.module_from_spec(spec)
spec.loader.exec_module(package)
PAYLOAD = {"index.html": b"<main>Guest</main>", "ASSET-CREDITS.md": b"Attribution", "assets/ui/icon.png": b"PNG"}


def expect_rejection(path, entries, message):
    with zipfile.ZipFile(path, "w") as archive:
        for name, body in entries:
            archive.writestr(name, body)
    try:
        package.verify_zip(path, PAYLOAD)
    except ValueError as err:
        assert message in str(err), str(err)
    else:
        raise AssertionError(f"Bad catalog ZIP accepted: {path.name}")


with tempfile.TemporaryDirectory() as work:
    loc = Path(work)
    good = loc / "good.zip"
    package.build_zip(good, PAYLOAD)
    assert package.verify_zip(good, PAYLOAD)["files"] == 3
    before = good.read_bytes()
    try:
        package.build_zip(good, PAYLOAD)
    except FileExistsError:
        pass
    else:
        raise AssertionError("Builder overwrote an existing archive")
    assert good.read_bytes() == before
    expect_rejection(loc / "stale.zip", {**PAYLOAD, "assets/ui/icon.png": b"XYZ"}.items(), "Archive content differs")
    expect_rejection(loc / "missing.zip", [(k,v) for k,v in PAYLOAD.items() if k != "ASSET-CREDITS.md"], "missing=")
    expect_rejection(loc / "extra.zip", [*PAYLOAD.items(), ("sw.js", b"legacy")], "excluded catalog path")
    expect_rejection(loc / "case.zip", [*PAYLOAD.items(), ("assets/UI/icon.png", b"extra")], "Duplicate")
    expect_rejection(loc / "spaces.zip", [*PAYLOAD.items(), ("later file", b"extra")], "Unsupported catalog path")
print("Yandex lab archive: valid verified; existing zip protected; all five invalid cases rejected")
