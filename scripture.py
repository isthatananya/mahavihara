"""Rebuild the offline reader from the Nalanda research collection.

Usage: python scripture.py [directory-containing-Nalanda-Data-and-Texts]
The generated JSON includes original rights notices for the reader.
"""
from pathlib import Path
import collections
import hashlib
import html
import json
import re
import sys
import unicodedata as ud
import xml.etree.ElementTree as ET

HERE = Path(__file__).resolve().parent
ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parents[1] / "outputs" / "Nalanda"
read_json = lambda p: json.loads((ROOT / p).read_bytes())
files = {f["path"]: f for f in read_json("Data/Files-and-credits.json")}


def read(name):
    content = (ROOT / name).read_bytes()
    assert hashlib.sha256(content).hexdigest() == files[name]["sha256"], name
    return content.decode("utf-8-sig")


def source(path, title, lang, edition, credit, description, notice, rows):
    assert len({r[1] for r in rows}) == len(rows)
    assert all(a and b and c for a, b, c in rows)
    return dict(title=title, lang=lang, edition=edition, credit=credit,
                description=description, notice=notice,
                url=files[path]["source_url"], path=path,
                sha256=files[path]["sha256"], rows=rows)


def stripped(s):
    return "".join(s.split())


def norm(s):
    return "".join(c for c in ud.normalize('NFC', s) if ud.category(c)[0] in 'LM')


def plain(s):
    return html.unescape(re.sub(r'<[^>]+>', '', s))


def xml(path):
    text = read(path)
    header = text[:text.index("</teiHeader>") + len("</teiHeader>")]
    body = ET.fromstring(text).find(".//{*}body")
    assert body is not None
    return text, header, body


def body_lines(s):
    on = False
    for n, line in enumerate(s.splitlines(), 1):
        if "</body>" in line:
            return
        if on and line.strip():
            yield str(n), line
        if "<body>" in line:
            on = True


def wisdom():
    path = 'Texts/GRETIL/Eight-Thousand-Lines.xml'
    s, header, body = xml(path)
    rows = []
    chapter = 1
    for loc, line in body_lines(s):
        if line.startswith('<note><hi rend="bold">Vaidya '):
            chapter += 1
        if mo := re.search(r'ASP_(\d+):', line):
            chapter = int(mo[1])
        if '<hi rend="it">' in line:
            assert loc == '1489'
            line = re.sub(r'<hi rend="it">(.*?)</hi>', r'⟦\1⟧', line)
        if text := plain(line).strip():
            rows.append([f'Chapter {chapter}', loc, text])
    assert len({r[0] for r in rows}) == 32
    out = ''.join(r[2] for r in rows).replace('⟦', '').replace('⟧', '')
    assert stripped(out) == stripped(''.join(body.itertext()))
    return source(path, 'Aṣṭasāhasrikā Prajñāpāramitā', 'sa',
                  'GRETIL · P. L. Vaidya, 1960 · Buddhist Sanskrit Texts 4',
                  'Digital Sanskrit Buddhist Canon Input Project and GRETIL, SUB Göttingen · CC BY-NC-SA 4.0',
                  'The Perfection of Wisdom in Eight Thousand Lines in 32 chapters. '
                  'Locators refer to XML lines. Vaidya markers retain the print page numbers. '
                  'Double brackets ⟦ ⟧ on line 1489 mark the italicized passage restored by the editors from Karashima’s study. '
                  'XML markup has been removed for reading.', header, rows)


def conduct():
    path = 'Texts/GRETIL/Bodhicaryavatara.xml'
    s, header, body = xml(path)
    rows = []
    ids = []
    for chapter, div in enumerate(body.findall('{*}div'), 1):
        line = ''
        for idx, el in enumerate(div, 1):
            text = ''.join(el.itertext()).strip()
            # A number of verses have p markup. Two successive elements
            # make up 8.124 and both printed instances of 6.86 are retained.
            if text.startswith('kaḥ paṇḍitastamātmānamicchedrakṣetprapūjayet'):
                line = text + '\n'
                continue
            if line:
                assert 'SBca_8.124' in text
                text, line = line + text, ''
            if mo := re.search(r'SBca_(\d+\.\d+)', text):
                loc = mo[1]
                ids.append(loc)
                if loc == '6.86':
                    loc += f' ({ids.count(loc)})'
            else:
                loc = 'XML ' + str(next(n for n, raw in body_lines(s) if text in plain(raw)))
            rows.append([f'Chapter {chapter}', loc, text])
        assert not line
    assert len(ids) == 913
    assert stripped(''.join(r[2] for r in rows)) == stripped(''.join(body.itertext()))
    return source(path, 'Bodhicaryāvatāra', 'sa',
                  'Śāntideva · GRETIL · P. L. Vaidya, 1960 · Buddhist Sanskrit Texts 12',
                  'Digital Sanskrit Buddhist Canon Input Project and GRETIL, SUB Göttingen · CC BY-NC-SA 4.0',
                  'Ten chapters of Śāntideva’s work. Verse labels follow this Sanskrit e-text, including its two entries numbered 6.86. '
                  'The two lines of 8.124 were joined into one record. Headings and colophons use XML lines. '
                  'GRETIL notes supplements from Richard Mahoney’s version.', header, rows)


def tibetan(conduct=False):
    work = 'Tengyur' if conduct else 'Kangyur'
    path = 'Texts/Esukhia/' + ('Tengyur-105.txt' if conduct else 'Kangyur-033-D12.txt')
    notice = read(f'Texts/Esukhia/{work}-readme.md')
    s = read(path).splitlines()
    if conduct:
        assert '{D3872}' in s[625] and s[625].startswith('[41b.1]{D3872}')
        s = s[:625]
    last = 40 if conduct else 286
    rows = []
    for line in s:
        if re.fullmatch(r'\[\d+[ab]\]', line):
            continue
        ref = re.fullmatch(r'\[((\d+)[ab]\.\d+)\](.+)', line)
        assert ref, line[:20]
        first = ((int(ref[2])-1)//10)*10+1
        rows.append([f'Folios {first}–{min(last, first+9)}', ref[1], ref[3]])
    assert rows[-1][1] == ('40a.7' if conduct else '286a.6')
    assert ''.join(r[2] for r in rows) == ''.join(re.sub(r'^\[[^]]+\]', '', l) for l in s)
    return source(path, 'Bodhicaryāvatāra' if conduct else 'Aṣṭasāhasrikā Prajñāpāramitā', 'bo',
                  'Degé Tengyur · 105, la · D3871' if conduct else 'Degé Kangyur · 33, ka · D12',
                  'Esukhia and Barom Theksum Choling · Transcription identified as public domain by the project',
                  ('Śāntideva’s work through folio 40a.7, ending before the commentary D3872. '
                   if conduct else 'The Eight Thousand Lines through folio 286a.6, including the title leaf and colophon. ')
                  + 'Each locator gives a folio, side and printed line. Editorial marks remain. '
                  'Groups of ten folios are navigation aids.', notice, rows)


def chinese():
    path = 'Texts/CBETA/T08n0227.xml'
    s, header, body = xml(path)
    rows = []
    for n, line in body_lines(s):
        if j := re.search(r'<milestone n="(\d+)" unit="juan"', line):
            juan = j[1]
            continue
        if line.startswith('<pb '):
            assert not plain(line).strip()
            continue
        lb = re.search(r'<lb n="([0-9]+[abc][0-9]+)" ed="T"', line)
        assert lb, line[:50]
        line = re.sub(r'<cb:mulu [^>]*?(/>|>.*?</cb:mulu>)', '', line)
        line = re.sub(r'<note place="inline">(.*?)</note>', r'〔\1〕', line)
        if text := plain(line).strip():
            rows.append([f'Fascicle {juan}', lb[1], text])
    assert len({x[0] for x in rows}) == 10
    # Independent XML walk. The duplicate table-of-contents labels are
    # navigation metadata, and not part of the underlying Chinese text.
    for el in body.findall('.//{*}mulu'):
        el.text = ''
    out = ''.join(r[2] for r in rows)
    assert stripped(out.replace('〔','').replace('〕','')) == stripped(''.join(body.itertext()))
    return source(path, '小品般若波羅蜜經', 'zh', 'Kumārajīva · Taishō 8, no. 227 · CBETA',
                  'CBETA Foundation · Noncommercial use with original header retained · See CBETA terms and exceptions',
                  'Ten fascicles with Taishō page, column and line references. '
                  'This reading view includes the preface and marks two inline notes with 〔 〕. '
                  'It omits repeated contents labels, empty lines and the separate apparatus of variants.', header, rows)


NOTES = {
    2135: 'The paired words puruṣo vā strī vā and 若男若女 come just before a jewel enters the story.',
    3970: 'Compare the references to people of a later time in paścimāyā janatāyā and 後世人.',
    7946: 'The sequence of gestures is especially clear in Chinese as Ānanda rises, kneels and joins his palms.',
    9966: 'The Sanskrit lists colors in a long compound while the Chinese names four before speaking of countless colors.',
    9968: 'The numeral in triḥ and 三匝 marks three circuits as the rays return.',
    10419: 'The second comparison diverges here, with meru in Sanskrit and 日照 in Chinese, so check the surrounding lines.',
    10439: 'The Sanskrit compound kuśalākuśala appears alongside two separate Chinese phrases, 善法 and 不善法.',
    10597: 'The parenthesis Vaidya 239 marks a modern edition page in the middle of the Sanskrit sentence.',
    10648: 'Track the question of when the teaching will be heard through Sanskrit kadā and Chinese 何時.',
    10740: 'Compare the contracted Sanskrit form ’vinivartanīyā (expanded avinivartanīyā) with 不退轉, then find the corresponding wording in the Tibetan line.',
    10980: 'The Sanskrit selection stops at purato while the Chinese continues into an introduction to speech.',
    11117: 'Compare the number in pañcadārikāśataiḥ with the Chinese 五百 as the group approaches the pavilion.',
    11366: 'The height of the ascent is expressed in palm trees, with sapta and 七 both marking seven.',
    11474: 'The Sanskrit repeats forms of evaṃrūpa before three qualities while Chinese groups the qualities closely together.',
    11499: 'Two parallel comparisons set space and the ocean side by side, visible in 虛空 and 大海.',
}


def matches(versions):
    ts = [read('Texts/Parallel/' + name + '.tsv').splitlines()
          for name in ('Sanskrit-Tibetan','Sanskrit-Chinese','Tibetan-Chinese')]
    results = []
    for item in read_json('Data/Eight-thousand-crosswalk.json'):
        if item['status'] != 'Located in three editions':
            continue
        x, y, z = [tab[item[k+'_row']-1].split('\t') for tab,k in zip(ts,('sa_bo','sa_zh','bo_zh'))]
        assert x[:2] == y[:2] and x[2:] == z[:2] and y[2:] == z[2:]
        row = dict(note=NOTES[int(x[0].split(':')[1])])
        for v, lang, values, refkey in zip(versions, ('sa','bo','zh'), (x[:2],x[2:],z[2:]),
                                          ('sa_GRETIL_xml_line','bo_Esukhia_line','zh_CBETA_T')):
            id_, text = values
            assert item[lang+'_id'] == id_
            ref = item[refkey]
            bounds = ref.split('–')
            lines = [r[1] for r in v['rows']]
            selection = v['rows'][lines.index(bounds[0]):lines.index(bounds[-1])+1]
            assert norm(text) in norm(''.join(l[2] for l in selection)), (lang,ref)
            row.update({lang:text,lang+'Ref':ref,lang+'Id':id_})
        results.append(row)
    assert len(results) == 15
    return results


if __name__ == '__main__':
    v = [wisdom(), tibetan(), chinese(), conduct(), tibetan(True)]
    m = matches(v)
    p = read_json("Pilot/reference-private.json")
    assert p['sanskrit']['text'] == next(t for _, loc, t in v[3]['rows'] if loc == '1.12')
    assert norm(p['tibetan']['text']) in norm(''.join(t for _, loc, t in v[4]['rows'] if loc in ('2b.2', '2b.3')))
    for version in v:
        a = version['rows']
        print(version['path'], len(a), len(set(row[0] for row in a)), sum(len(row[2]) for row in a))
    payload = dict(versions=v, matches=m, pilot=p,
                   matchesCredit='Dharmamitra · Sebastian Nehrdich and Kurt Keutzer · MITRA text pairs. '
                   'Noncommercial research use under CC BY-NC-SA 4.0 pending clarification. '
                   'Selected excerpts linked across language files by shared IDs. The English notes are reading prompts. '
                   'Text locations alone cannot establish translation equivalence.',
                   matchesUrls=[item['source_url'] for path, item in files.items() if path.startswith('Texts/Parallel/')])
    out = HERE / 'scripture.json'
    out.write_text(json.dumps(payload, ensure_ascii=False, separators=(',',':')).replace('<',r'\u003c'), encoding='utf-8')
    assert json.loads(out.read_bytes()) == payload
    print(out.name, out.stat().st_size)
