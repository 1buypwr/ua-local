"""Build the Home Assistant package from the current standalone UA Local release.

Run with Python 3 and PyYAML. Use --check to verify without writing files.
"""
import argparse
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import re
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

import yaml

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / 'ua_local'
FILES = ('config.yaml', 'Dockerfile', 'server.py', 'ua-local.js', 'uakino.js', 'README.md',
         'DOCS.md', 'CHANGELOG.md', 'translations/uk.yaml')


def build(check):
    version = yaml.safe_load((APP / 'config.yaml').read_bytes())['version']
    if not re.fullmatch(r'\d+\.\d+\.\d+', version):
        raise ValueError('Expected a release version such as 2.3.0')
    client = version.rsplit('.', 1)[0]
    source = (ROOT / f'ua-local_v{client}.js').read_bytes()
    files = {name: source if name == 'ua-local.js' else (APP / name).read_bytes()
             for name in FILES}
    if (f'VERSION = "{version}"'.encode() not in files['server.py'].splitlines()
            or f'CLIENT_VERSION = "{client}"'.encode() not in files['server.py'].splitlines()
            or f"window.uaLocalVersion = '{client}';".encode() not in source):
        raise ValueError('Server, client and config.yaml versions must agree')
    files['SHA256SUMS'] = ''.join(f'{sha256(data).hexdigest()}  {name}\n'
                                  for name, data in files.items()).encode()
    buffer = BytesIO()
    with ZipFile(buffer, 'w') as archive:
        for name, data in files.items():
            entry = ZipInfo('ua_local/' + name)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    outputs = {APP / 'ua-local.js': source, APP / 'SHA256SUMS': files['SHA256SUMS'],
               ROOT / f'UA-Local-HAOS-{version}.zip': buffer.getvalue()}
    for path, data in outputs.items():
        if check:
            if not path.exists() or path.read_bytes() != data:
                raise SystemExit(f'Out of date: {path.name}')
        else:
            path.write_bytes(data)
        print(sha256(data).hexdigest(), path.relative_to(ROOT))


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--check', action='store_true')
    build(cli.parse_args().check)
