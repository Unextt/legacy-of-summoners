import hashlib, json, pathlib, sys, zipfile
expected = '7903734232e585c6785725ada41ab6d2c330622c5fe50bba4bfe1eec775d7ed5'
archive = pathlib.Path(sys.argv[1])
assert hashlib.sha256(archive.read_bytes()).hexdigest() == expected, 'Unexpected transfer ZIP checksum'
manifest = json.loads(pathlib.Path('design/boss-cards/manifest.json').read_text())
cards = [c for a in manifest['atlases'] for c in a['cards']]
allowed = {c['path'] for c in cards} | {'boss_art_import.json'}
assert len(allowed) == 33
with zipfile.ZipFile(archive) as z:
    names = z.namelist()
    assert len(names) == len(set(names)) == len(allowed) and set(names) == allowed
    for name in names:
        info = z.getinfo(name)
        assert info.file_size < 500_000 and not info.is_dir()
        p = pathlib.Path(name)
        assert not p.exists(), 'Refusing to overwrite ' + name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(z.read(name))
print('Verified and unpacked 32 approved cards + transfer manifest')
