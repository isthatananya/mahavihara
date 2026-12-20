"""Extract the DDBC Mahāvyutpatti from the checked local TEI file."""
from pathlib import Path
import collections
import hashlib
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET

here = Path(__file__).resolve().parent
root = Path(sys.argv[1]) if len(sys.argv)>1 else here.parents[1]/'outputs'/'Nalanda'
file = 'Texts/Dictionaries/Mahavyutpatti-TEI.zip'
record = next(r for r in json.loads((root/'Data/Files-and-credits.json').read_bytes()) if r['path']==file)
assert hashlib.sha256((root/file).read_bytes()).hexdigest()==record['sha256']
with zipfile.ZipFile(root/file) as z:
    xml = z.read('mahavyutpatti.dila.tei.p5.xml').decode('utf-8')
header=xml[:xml.index('</teiHeader>')+len('</teiHeader>')]
tree=ET.fromstring(xml)
lang='{http://www.w3.org/XML/1998/namespace}lang'
cols=['san-Latn','san-Deva','bod-Tibt','bod-Latn','zho-Hant']
rows=[]
def render(el):
    # DDBC corrections replace sic text. Additions enter the reading.
    if el.tag.rsplit('}',1)[-1] in {'del','sic'}:
        return ''
    return (el.text or '')+''.join(render(child)+(child.tail or '') for child in el)
for chapter in tree.findall('.//{*}body/{*}div'):
    title=chapter.findtext('{*}head','').strip()
    for entry in chapter.findall('{*}entry'):
        values=collections.defaultdict(list)
        for item in entry.findall('{*}form/{*}orth')+entry.findall('{*}cit'):
            tag=item.get(lang)
            assert tag in cols
            text=' '.join(render(item).split())
            if text:
                values[tag].append(text)
        rows.append([entry.get('key').strip(),title,*[' · '.join(values[c]) for c in cols]])
assert len(rows)==len(tree.findall('.//{*}entry'))==9379
assert next(r for r in rows if r[0]=='4518')[2:]==['kadalī','कदली','ཆུ་ཤིང་','chu shing','芭蕉']
print('Repeated keys',[(k,n)for k,n in collections.Counter(r[0] for r in rows).items()if n>1])
print('Missing fields',[sum(not r[i] for r in rows) for i in range(7)])
out=dict(rows=rows,credit='Glossaries Team, Dharma Drum Buddhist College (DDBC), Taiwan · DILA digital edition',
         url='https://glossaries.dila.edu.tw/glossaries/MVP?locale=en',source=record['source_url'],
         rights='DILA considers the text likely to be in the public domain. The XML header supplies no separate licence.',
         notice=header,sha256=record['sha256'])
(here/'glossary.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c'),encoding='utf-8')
print(len(rows),'entries')
