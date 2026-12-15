"""Optional GeoNames dataset builder. No third-party Python packages required.
Usage: python tools/update_cities.py [cities15000.zip or extracted TXT]
Default: fetch GeoNames cities15000.zip. Existing dataset replaced only after validation.
"""
from pathlib import Path
import io, json, sys, urllib.request, zipfile
ROOT = Path(__file__).resolve().parent.parent
URL = 'https://download.geonames.org/export/dump/cities15000.zip'
seed = (ROOT/'tools/cities_seed.js').read_text(encoding='utf-8')
country, initial = seed.split(';\nlet CITIES=', 1)
rows = json.loads(initial.strip().removesuffix(';'))
if len(sys.argv)>1:
    data = Path(sys.argv[1]).read_bytes()
else:
    req = urllib.request.Request(URL, headers={'User-Agent':'MawaqitDiagram/1.0 GeoNames updater'})
    with urllib.request.urlopen(req, timeout=90) as r:
        data = r.read(50_000_001)
if len(data)>50_000_000:
    raise SystemExit('Source too large; use cities15000 or cities5000')
if zipfile.is_zipfile(io.BytesIO(data)):
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        name = next(n for n in z.namelist() if n.endswith('.txt') and 'cities' in n)
        if z.getinfo(name).file_size>100_000_000: raise SystemExit('TXT too large')
        data=z.read(name)
found=[]
for ln in data.decode('utf-8').splitlines():
    a=ln.split('\t')
    if len(a)<19 or a[6]!='P' or not a[17]: continue
    try:
        lat,lon=float(a[4]),float(a[5])
    except ValueError: continue
    if not (-90<lat<90 and -180<=lon<=180): continue
    found.append([a[1],a[8],lat,lon,a[17]])
if len(found)<1000: raise SystemExit('Invalid or incomplete GeoNames source; no output changed')
seen={(r[0].casefold(),r[1],round(r[2],2),round(r[3],2)) for r in rows}
for r in found:
    key=(r[0].casefold(),r[1],round(r[2],2),round(r[3],2))
    if key not in seen: rows.append(r);seen.add(key)
rows.sort(key=lambda r:(r[1],r[0].casefold(),r[2],r[3]))
output=country+';\nlet CITIES='+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\n'
(ROOT/'cities.js').write_text(output,encoding='utf-8')
print(f'{len(rows)} cities / reference points; includes GeoNames CC BY 4.0')
