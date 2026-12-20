"""Audit all bindings and photographs. --online compares text with the original providers."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET
import sys, json, hashlib, re, time

ROOT=Path(__file__).resolve().parent
read=lambda name:json.loads((ROOT/name).read_bytes())
collection=read('collection.json')
headers=read('cbeta-headers.json')
digest=lambda data:hashlib.sha256(data).hexdigest()
online='--online' in sys.argv
def fetch(url,expected=None):
    for retry in range(3):
        try:
            with urlopen(Request(url,headers={'User-Agent':'Mahavihara/1.2 (non-commercial study)'}),timeout=60) as response:
                data=response.read()
            break
        except OSError:
            if retry==2:raise
            time.sleep(2+retry)
    if expected:assert digest(data)==expected,url
    return data

def extract(data):
 s=data.decode('utf-8-sig')
 head=s[s.index('<teiHeader>'):s.index('</teiHeader>')+12]
 b=ET.fromstring(data).find('.//{*}body')
 started=False
 lines={}
 line=None
 def add(t):
  if t and started and line:
   lines[line]=lines.get(line,'')+re.sub(r'[\r\n\t]','',t)
 def walk(el):
  nonlocal line,started
  tag=el.tag.split('}')[-1]
  if tag=='lb' and el.get('ed')=='T':
   line=el.get('n')
  if tag=='byline' and not started:
   if re.search('義淨|玄奘|義靜',''.join(el.itertext())): started=True
   return
  if tag in ('note','mulu','docNumber','juan','byline','rdg','figDesc','milestone'):return
  if el.get('type') in ('xu','postface'):return
  add(el.text)
  for x in el:
   walk(x)
   add(x.tail)
 walk(b)
 lines=[[a,t.strip()] for a,t in lines.items() if t.strip()]
 return head,lines

def bibliography():
    # Immutable TEI snapshots are exact. External reference pages may change on later visits.
    for tag,source in collection['references'].items():
        if tag=='cb':continue
        page=fetch(source['url'])
        if tag in ('peacock','source'):
            assert digest(page)==source['sha256']
        elif digest(page)!=source['sha256']:
            print('Review changed source bytes for',tag,source['url'])
        if tag=='source':
            assert '法師在寺聽《瑜伽》三遍' in re.sub(r'<[^>]+>|\s','',page.decode())
        if tag=='peacock':assert '義淨譯' in page.decode()
    print('Checked',len(collection['references']),'catalogue and context references')

def check(row):
    key=row['id']
    if row['kind']=='scan':
        if online:
            iiif=json.loads(fetch(row['url']))
            assert iiif['label'].split(' (MS ')[0]==row['title'],key
            assert iiif['attribution']==row['licence'],key
        for pic in row['images']:
            assert digest((ROOT/'scans'/pic['file']).read_bytes())==pic['sha256']
            if online:
                c=iiif['sequences'][0]['canvases'][pic['number']-1]
                service=c['images'][0]['resource']['service']['@id'].replace('http://','https://')
                assert pic['url']==service+'/full/1600,/0/default.jpg'
                assert c['label']==pic['label'].removeprefix('Scan ')
                fetch(pic['url'],pic['sha256'])
                time.sleep(.18)
        return
    if row['kind']=='pair':
        for ms in (1464,1643):
            if online:
                iiif=json.loads(fetch('https://cudl.lib.cam.ac.uk/iiif/MS-ADD-0'+str(ms)))
            for filename,pic in read('leaf-index.json')['leaves'].items():
                if pic['shelfmark']!='MS Add.'+str(ms):continue
                assert (ROOT/'assets'/filename).is_file()
                if online:
                    c=iiif['sequences'][0]['canvases'][pic['position']-1]
                    assert c['label']==pic['label']
                    assert pic['source'].startswith(c['images'][0]['resource']['service']['@id'].replace('http://','https://')+'/')
        return
    if row['kind']=='pali':
        assert re.search(r'nā[lḷ]and',row['locationPali'],re.I)
        if online:
            for language in ['pali','english']:
                raw=json.loads(fetch(row[language+'File'],row[language+'Sha256']))
                loc=row['locationId']
                assert raw[loc].strip()==row['location'+language.title()]
                ids=list(raw)
                passage=ids[ids.index(row['first']):ids.index(row['last'])+1]
                assert loc in passage
                text=' '.join(re.sub('<[^>]+>','',raw[k]).strip() for k in passage if raw[k].strip())
                assert text==row[language],key
        return
    assert row['kind']=='tang'
    assert row['original'] in headers[key]
    assert ('玄奘' if row['translator']=='Xuanzang' else '義淨') in headers[key]
    assert row['excerpt']
    if online:
        source=fetch(row['xml'],row['sha256'])
        header,rows=extract(source)
        assert headers[key]==header and rows[:len(row['excerpt'])]==row['excerpt'],key
        that=[r for r in catalogue.splitlines() if r.startswith('T ') and ' , '+key[1:].zfill(4)+' , ' in r]
        assert any(row['original'] in r and row['attribution'].split()[-1] in r for r in that),key
        if key=='t1680':
            assert '義淨於那爛陀寺譯' in re.sub('<[^>]*>','',source.decode())
        time.sleep(.15)

if __name__=='__main__':
    pos=collection['positions']
    slots=pos['gallery']+pos['left']+pos['right']+[pos['entrance'],pos['desk']]
    records=collection['records']
    assert len(slots)==len(set(slots))==len(records)==len({r['title'] for r in records})
    assert set(slots)=={r['id'] for r in records}
    assert len(headers)==sum(r['kind']=='tang' for r in records)
    refs=collection['references']
    def verify(row):
        try:check(row)
        except Exception as e:raise RuntimeError(row['id']) from e
    if online:
        catalogue=fetch(refs['cb']['url'],refs['cb']['sha256']).decode('utf-8-sig')
    with ThreadPoolExecutor(3) as pool:list(pool.map(verify,records))
    if online:bibliography()
    print('PASS',len(records),'unique works. Verified', 'against provider records and pinned editions.' if online else 'with local metadata and scan digests.')
