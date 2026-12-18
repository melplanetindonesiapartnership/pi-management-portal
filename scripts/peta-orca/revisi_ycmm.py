"""Revisi desa YCMM di peta ORCA (public/monitoring/peta-mitra-pesisir.html).

Desa program YCMM menjadi satu hamparan Pulau Pagai Selatan: Sinaka, Bulasat, Malakopa, Makalo
(revisi Des 2026; sebelumnya Muara Sikabaluan, Betumonga, Malakopa, Makalo).
Fitur org YCMM di ZONA, ADMIN, MANGROVE dan HUTAN diganti; mitra lain tidak disentuh.
Metode sama dengan pembuatan awal peta:
- batas desa: BIG Batas Desa/Kel (gdb 2026-06-01)
- Jalur IA 0-2 mil / IB 2-4 mil dari batas desa; batas samping antar-desa = garis sama-jarak
  (Voronoi titik pantai 250 m, daratan = semua desa Kab. Kepulauan Mentawai), UTM 47S
- mangrove: GMW v4.1.12 (2025), di dalam desa + Jalur IA desa itu
- kawasan hutan: KLHK fungsi kawasan hutan Sumatera, dipotong per desa + konteks 15 km

usage: python revisi_ycmm.py <html> <desa.gdb> <folder kawasan hutan> [mangrove_desa_mitra.geojson]
"""
import json, sys, time, urllib.parse, urllib.request
import numpy as np, pyproj, shapefile, shapely
from pyogrio.raw import read
from pyproj import Geod
from shapely.geometry import MultiPoint, box, mapping, shape
from shapely.ops import transform, unary_union
from shapely.strtree import STRtree

HTML, GDB, KH = sys.argv[1:4]
MG_GJ = sys.argv[4] if len(sys.argv) > 4 else None
ORG = 'YCMM'
PILIH = ['13.09.10.2001', '13.09.10.2002', '13.09.10.2003', '13.09.10.2004']  # Sinaka, Bulasat, Malakopa, Makalo
# klaim proposal (ha Jalur IA) dari proposal lama; desa baru belum punya angka klaim
KLAIM = {'Makalo': 7449.77, 'Malakopa': 16052.98}
NM = 1852.0
fwd = pyproj.Transformer.from_crs(4326, 32747, always_xy=True).transform  # UTM 47S
inv = pyproj.Transformer.from_crs(32747, 4326, always_xy=True).transform
geod = Geod(ellps='WGS84'); gha = lambda x: abs(geod.geometry_area_perimeter(x)[0]) / 1e4

def rnd(c, nd=5): return [rnd(x, nd) for x in c] if isinstance(c[0], (list, tuple)) else [round(c[0], nd), round(c[1], nd)]
def feat(geom, props, nd=5):
    g = mapping(geom); g = {'type': g['type'], 'coordinates': rnd(g['coordinates'], nd)}
    return {'type': 'Feature', 'geometry': g, 'properties': props}
def polys(x):
    return unary_union([y for y in getattr(x, 'geoms', [x]) if y.geom_type in ('Polygon', 'MultiPolygon')])

# ---- batas desa Mentawai (BIG)
meta, _, geom, fields = read(GDB, layer='BATAS_DESAKEL_AR', where="WADMKK LIKE '%Mentawai%'")
col = {c: fields[i] for i, c in enumerate(meta['fields'])}
desa = []
for k in range(len(geom)):
    if not col['KDEPUM'][k]: continue  # 'Area Tidak Terdefinisi'
    g = shapely.force_2d(shapely.from_wkb(geom[k])).buffer(0)
    desa.append(({'NAMOBJ': col['NAMOBJ'][k], 'WADMKC': col['WADMKC'][k], 'KDEPUM': col['KDEPUM'][k]}, g))
assert sorted(p['KDEPUM'] for p, _ in desa if p['KDEPUM'] in PILIH) == PILIH, 'desa YCMM tidak lengkap di gdb'
desa_u = [(p, transform(fwd, g).buffer(0)) for p, g in desa]

# ---- Jalur I (metode ycmm_zona.py awal)
land = unary_union([g for _, g in desa_u]).buffer(0)
x0, y0, x1, y1 = land.bounds; bb = box(x0 - 15000, y0 - 15000, x1 + 15000, y1 + 15000)
sea = bb.difference(land)
xy = shapely.get_coordinates(shapely.segmentize(land.boundary, 250))
pts = shapely.points(xy)
owner = STRtree([g for _, g in desa_u]).query_nearest(pts, all_matches=False)[1]
cells = list(shapely.voronoi_polygons(MultiPoint(xy), extend_to=bb).geoms)
cell_of = STRtree(cells).query(pts, predicate='within')

Z, A, IA = [], [], {}
for i, (pr, g) in enumerate(desa_u):
    if pr['KDEPUM'] not in PILIH: continue
    nama, kec, kode = pr['NAMOBJ'], pr['WADMKC'], pr['KDEPUM']
    A.append(feat(transform(inv, g), {'nama': nama, 'kecamatan': kec, 'peran': 'Lokasi program', 'luas_ha': round(g.area / 1e4), 'org': ORG}))
    region = unary_union([cells[k] for k in set(cell_of[1][owner[cell_of[0]] == i])]).buffer(0)
    for jalur, a, b in (('IA', 0, 2), ('IB', 2, 4)):
        ring = g.buffer(b * NM, 64)
        if a: ring = ring.difference(g.buffer(a * NM, 64))
        z = shapely.make_valid(ring.intersection(sea).intersection(region))
        z = unary_union([p for p in getattr(z, 'geoms', [z]) if p.geom_type == 'Polygon' and p.area > 1e4])
        if z.is_empty: continue
        zw = transform(inv, z)
        if jalur == 'IA': IA[kode] = zw
        Z.append(feat(zw, {'nama': nama, 'kecamatan': kec, 'kode_desa': kode, 'peran': 'Lokasi program', 'jalur': jalur,
                           'jarak': f'{a}-{b} mil laut', 'luas_ha': round(z.area / 1e4), 'klaim_ha': KLAIM.get(nama, 0) if jalur == 'IA' else 0,
                           'dasar': 'Permen KP No. 18/2021 (Jalur Penangkapan Ikan)',
                           'catatan': 'Indikatif: dari batas desa BIG, bukan garis surut terendah resmi', 'org': ORG, 'inti': True}))
        print(f'{nama:10} {jalur} {round(z.area / 1e4):>7} ha')

# ---- mangrove GMW 2025 (metode mangrove.py awal)
GMW = 'https://services.arcgis.com/F7DSX1DSNSiWmOqh/arcgis/rest/services/Global_Mangrove_Watch_2025_Extent/FeatureServer/43/query'
def gmw(bounds, pad=0.02):
    x0, y0, x1, y1 = bounds; out, off = [], 0
    while True:
        q = urllib.parse.urlencode({'geometry': f'{x0-pad},{y0-pad},{x1+pad},{y1+pad}', 'geometryType': 'esriGeometryEnvelope',
             'inSR': 4326, 'spatialRel': 'esriSpatialRelIntersects', 'outFields': 'fid', 'returnGeometry': 'true',
             'outSR': 4326, 'resultOffset': off, 'resultRecordCount': 2000, 'f': 'geojson'})
        for t in range(5):
            try:
                d = json.load(urllib.request.urlopen(urllib.request.Request(GMW + '?' + q, headers={'User-Agent': 'map-lookup-script/1.0'}), timeout=120)); break
            except Exception as e: print('  retry', e, flush=True); time.sleep(5 * (t + 1))
        else: sys.exit('GMW gagal')
        out += d.get('features', [])
        if not d.get('properties', {}).get('exceededTransferLimit') and not d.get('exceededTransferLimit'): break
        off += 2000
    return [shapely.make_valid(shape(f['geometry'])) for f in out if f.get('geometry')]
M = []
for pr, g in desa:
    if pr['KDEPUM'] not in PILIH: continue
    area = unary_union([g, IA.get(pr['KDEPUM'], g)]).buffer(0)
    m = polys(unary_union(gmw(area.bounds)).intersection(area))
    ha = 0.0 if m.is_empty else round(transform(fwd, m).area / 1e4, 2)
    props = {'org': ORG, 'nama': pr['NAMOBJ'], 'kecamatan': pr['WADMKC'], 'kode_desa': pr['KDEPUM'], 'luas_ha': ha,
             'sumber': 'Global Mangrove Watch v4.1.12 (2025)'}
    M.append(feat(m, props) if not m.is_empty else {'type': 'Feature', 'geometry': None, 'properties': props})
    print(f"mangrove {pr['NAMOBJ']:10} {ha} ha")

# ---- kawasan hutan (metode clip.py dan kh_ctx2.py awal)
s = open(HTML, encoding='utf-8', newline='').read().split('\n')
line = lambda name: next(k for k, x in enumerate(s) if x.startswith(f'const {name} = '))
def load(name): i = line(name); return i, json.loads(s[i][len(f'const {name} = '):].rstrip().rstrip(';'))
_, ADM = load('ADMIN')
others = [shape(f['geometry']).buffer(0) for f in ADM['features'] if f['properties'].get('org') != ORG and 'tingkat' not in f['properties']]
yd = [(f['properties']['nama'], shape(f['geometry']).buffer(0)) for f in A]
desa_all = unary_union(others + [g for _, g in yd])
ctx = unary_union([g.buffer(15 / 111) for _, g in yd]).difference(desa_all)
H, Hc = [], []
sf = shapefile.Reader(f'{KH}/fungsikawasanhutan_sumatera')
env = ctx.union(unary_union([g for _, g in yd])).bounds
for sr in sf.iterShapeRecords():
    b = sr.shape.bbox
    if b[2] < env[0] or b[0] > env[2] or b[3] < env[1] or b[1] > env[3]: continue
    poly, r = None, sr.record.as_dict()
    for nama, d in yd + [(None, ctx)]:
        if not box(*b).intersects(d): continue
        poly = poly or shape(sr.shape.__geo_interface__).buffer(0)
        x = polys(poly.intersection(d))
        if x.is_empty: continue
        if nama:
            a = gha(x)
            if a < 0.05: continue
            H.append(feat(x.simplify(0.00004), {'org': ORG, 'desa': nama, 'kode': r['KODE'].strip(), 'ket': r['KETERANGAN'], 'luas_ha': round(a, 1), 'sk': r['NSKJUK']}))
        elif x.area >= 2e-7:
            Hc.append(feat(x.simplify(0.0003), {'org': ORG, 'desa': 'sekitar lokasi ' + ORG, 'kode': r['KODE'].strip(), 'ket': r['KETERANGAN'], 'sk': r.get('NSKJUK', '-'), 'ctx': True}, 4))
for nama, d in yd:  # self-check: potongan kawasan hutan menutup daratan desa
    cov = sum(f['properties']['luas_ha'] for f in H if f['properties']['desa'] == nama); luas = gha(d)
    print(f'KH {nama:10} {cov:9.1f} / {luas:9.1f} ha')
    assert abs(cov - luas) / luas < 0.05, f'kawasan hutan tidak menutup {nama}'

# ---- tulis ulang data YCMM di HTML (posisi fitur YCMM lama dipertahankan)
def swap(name, new, keep=lambda f: False):
    i, fc = load(name)
    fs = fc['features']; at = next(k for k, f in enumerate(fs) if f['properties'].get('org') == ORG)
    rest = [f for f in fs if f['properties'].get('org') != ORG or keep(f)]
    at = sum(1 for f in fs[:at] if f['properties'].get('org') != ORG)
    fc['features'] = rest[:at] + new + rest[at:]
    s[i] = f'const {name} = ' + json.dumps(fc, ensure_ascii=False, separators=(',', ':')) + ';'
    print(name, len(fs), '->', len(fc['features']))
swap('ZONA', Z); swap('ADMIN', A); swap('MANGROVE', M)
i, HF = load('HUTAN')
n0 = len(HF['features'])
desa_part = [f for f in HF['features'] if not f['properties'].get('ctx')]
ctx_part = [f for f in HF['features'] if f['properties'].get('ctx')]
def put(lst, new):
    at = next((k for k, f in enumerate(lst) if f['properties'].get('org') == ORG), len(lst))
    rest = [f for f in lst if f['properties'].get('org') != ORG]
    at = sum(1 for f in lst[:at] if f['properties'].get('org') != ORG)
    return rest[:at] + new + rest[at:]
HF['features'] = put(desa_part, H) + put(ctx_part, Hc)
s[i] = 'const HUTAN = ' + json.dumps(HF, ensure_ascii=False, separators=(',', ':')) + ';'
print('HUTAN', n0, '->', len(HF['features']))

i, P = load('PROFIL')
y = P[ORG]
y['wilayah'] = 'Sinaka, Bulasat, Malakopa, dan Makalo (Kecamatan Pagai Selatan, satu hamparan Pulau Pagai Selatan), Kepulauan Mentawai'
y['masalah'] = [t.replace(', sedimentasi muara, dan abrasi di Sikabaluan.', ' dan sedimentasi muara.') for t in y['masalah']]
assert not any('Sikabaluan' in t or 'Betumonga' in t for t in json.dumps(y, ensure_ascii=False).split('"')), 'masih ada desa lama di profil'
s[i] = 'const PROFIL = ' + json.dumps(P, ensure_ascii=False, separators=(',', ':')) + ';'
open(HTML, 'w', encoding='utf-8', newline='').write('\n'.join(s))

# ---- shp/mangrove_desa_mitra.geojson ikut diperbarui (dipakai skrip lain)
if MG_GJ:
    G = json.load(open(MG_GJ, encoding='utf-8'))
    G['features'] = put(G['features'], M)
    json.dump(G, open(MG_GJ, 'w', encoding='utf-8'), ensure_ascii=False)
    print('mangrove_desa_mitra.geojson', len(G['features']), 'fitur')
print('OK')
