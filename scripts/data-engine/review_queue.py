"""Build the non-publishing review queue. No writes to original or published words.

Run after the normalized open datasets and translation checkpoints are available.
The proposed Vietnamese meanings are keyed by both headword and reading.
Only independent direct drafts and existing checkpoints are shown to editors.
"""
import collections
import csv
import json
import re
import unicodedata
from pathlib import Path

DATA = Path(__file__).resolve().parents[2] / 'content/data'
OPEN = DATA / 'open-vocabulary'
OUT = DATA.parents[1] / 'output/vocabulary'
QUEUE = DATA / 'vocabulary_review_queue.jsonl'
OUT.mkdir(parents=True, exist_ok=True)
suggestions = json.loads((OPEN/'zh-gloss-suggestions.json').read_text())

def lines(path):
    with path.open(encoding='utf-8') as stream:
        for line in stream:
            if line.strip():
                yield json.loads(line)

def norm(text):
    return ' '.join(unicodedata.normalize('NFC', text or '').lower().split())

def phon(text):
    return re.sub('[^a-z]', '', unicodedata.normalize('NFD', norm(text).replace('ü','v')))

def key(r):
    term = r.get('lemma') if r['languageCode'] == 'de' else r['word']
    return (r['languageCode'],r['frameworkId'],norm(term or r['word']))

all_rows = json.loads((DATA/'staging_vocabulary_records.json').read_text())
raw = [r for r in all_rows if r['verificationStatus'] in ('extracted','needs_review')]
published = collections.defaultdict(list)
for record in json.loads((DATA/'published_vocabulary_seed.json').read_text()):
    published[key(record)].append(record)
reference = collections.defaultdict(list)
by_id = {}
drafts = {}
for language in ('de','zh'):
    for item in json.loads((OPEN/'.generated'/f'{language}.normalized.json').read_text())['records']:
        by_id[item['id']] = item
        if language == 'zh' and item['frameworkId'] == 'hsk_3_0':
            reference[key(item)].append(item)
    for draft in lines(OPEN/'translations'/f'{language}.jsonl'):
        assert draft['id'] in by_id and by_id[draft['id']]['languageCode'] == language
        drafts[draft['id']] = draft

# Independent suggestions on problematic source rows. Keep the originals intact.
corrections = {
 'Radfahren': ('Rad fahren','đi xe đạp','Ich fahre jeden Tag Rad.','Tôi đi xe đạp mỗi ngày.'),
 'Das Radfahren': ('das Radfahren','việc đi xe đạp','Radfahren macht mir Spaß.','Tôi thích đi xe đạp.'),
 'Sich Entspannen': ('sich entspannen','thư giãn','Ich entspanne mich nach der Arbeit.','Tôi thư giãn sau giờ làm.'),
}
# Clear OCR contamination and abbreviations. Never infer missing characters from a reading alone.
inspect_source = {
 '酋爸|爸':'爸爸 / 爸', '：飞机':'飞机', '姐姐|姐':'姐姐 / 姐', '妈妈｜妈':'妈妈 / 妈',
 '⋯-半':'一半', '⋯・下儿':'一下儿', '有时候|':'有时候', '第（第二）':'第', '子（桌子）':'子',
}
labels = {
 'duplicate':'Đã có cùng từ, nghĩa, loại từ và mạo từ trong kho',
 'compare':'Đối chiếu mục cùng từ hoặc khác nghĩa',
 'source':'Xem lại trang gốc hoặc bổ sung nguồn',
 'reading':'Kiểm tra cách đọc, chữ viết hoặc từ đồng âm',
 'level':'Kiểm tra lại cấp độ',
 'draft':'Soát nghĩa gợi ý và bổ sung ví dụ',
 'rewrite':'Soát bản sửa và ví dụ đề xuất',
 'repeated':'Đối chiếu dòng lặp trong hàng chờ',
}
seen = {}
queue = []
for r in raw:
    lang, framework, term = key(r)
    canonical = published[key(r)]
    word = r['word']
    x = dict(id=r['id'], word=word, group='source')
    if lang == 'de':
        identical = [a for a in canonical if all(norm(a.get(field)) == norm(r.get(field))
                     for field in ('word','translationVi','partOfSpeech','deArticle','levelCode'))]
        if term in ('die','der','das'):
            x['note'] = 'Chỉ còn mạo từ, thiếu danh từ gốc.'
        elif identical:
            x.update(group='duplicate', related=identical[0]['id'])
        elif canonical:
            a = canonical[0]
            x.update(group='compare',related=a['id'],vi=a['translationVi'],proposal=a['word'],origin='catalog')
        elif word in corrections:
            proposal,vi,example,meaning = corrections[word]
            x.update(group='rewrite',vi=vi,proposal=proposal,example=example,exampleVi=meaning,origin='suggestion')
    else:
        matches = reference[key(r)]
        if canonical:
            x['related'] = canonical[0]['id']
        if not re.fullmatch(r'[\u3400-\u9fff]+', word) or word in inspect_source:
            if word in inspect_source:
                x['proposal'] = inspect_source[word]
            x['note'] = 'Có ký hiệu hoặc nhiều dạng từ trên một dòng.'
        elif len(matches) > 1:
            x.update(group='reading',note='Nhiều mục từ đối chiếu. Cần xác định nghĩa theo ngữ cảnh.')
        elif len(matches) == 1:
            a = matches[0]
            draft = drafts.get(a['id'],{})
            gloss = a.get('sourceGlossEn') or ''
            reading, suggestion = suggestions.get(word, ('',''))
            if reading and reading == a.get('zhPinyin'):
                x.update(vi=suggestion, origin='direct')
            elif draft.get('translationVi'):
                x.update(vi=draft['translationVi'], origin='checkpoint')
            x.update(ref=a['id'],pinyin=a.get('zhPinyin'),traditional=a.get('zhTraditional'),
                     level=a['levelCode'],pos=a.get('partOfSpeech'),gloss=gloss)
            if canonical:
                x['group']='compare'
            elif not phon(r.get('zhPinyin')) or phon(r.get('zhPinyin')) != phon(x['pinyin']):
                x['group']='reading'
            elif r['levelCode'] != a['levelCode']:
                x['group']='level'
            elif x.get('vi'):
                x['group']='draft'
            else:
                x['note']='Cần biên tập nghĩa tiếng Việt từ bản gốc.'
        else:
            x['note']='Chưa khớp chính xác với một mục cùng hệ HSK.'
    identity = (*key(r),norm(word),norm(r.get('zhPinyin')),norm(r['translationVi']),r['levelCode'],r.get('partOfSpeech'))
    if identity in seen and x['group'] not in ('duplicate','source'):
        x.update(group='repeated',related=seen[identity])
    seen.setdefault(identity,r['id'])
    queue.append({k:v for k,v in x.items() if v})
assert len(set(r['id'] for r in queue)) == len(raw)
with QUEUE.open('w',encoding='utf-8') as f:
    for row in queue:
        f.write(json.dumps(row,ensure_ascii=False,separators=(',',':'))+'\n')

def write_csv(name, rows):
    with (OUT/name).open('w',encoding='utf-8-sig',newline='') as f:
        writer = csv.writer(f)
        for row in rows:
            writer.writerow(["'"+s if isinstance(s,str) and s.startswith(('=','+','-','@')) else s for s in row])

rows=[['Mã gốc','Ngôn ngữ','Hệ','Cấp gốc','Trang','Từ gốc','Nghĩa gốc','Phiên âm gốc','Hướng xử lý','Ghi chú','Mã liên quan','Dạng đề xuất','Nghĩa tham khảo chưa duyệt','Phiên âm tham khảo','Phồn thể tham khảo','Cấp tham khảo','Từ loại tham khảo','Ví dụ đề xuất','Dịch ví dụ','ID HearMandarin','Nghĩa tiếng Anh','Nguồn nghĩa gợi ý','Thiếu ví dụ gốc','Đủ điều kiện xuất bản']]
origins={'direct':'Gợi ý AI trực tiếp từ chữ Hán, chưa duyệt','checkpoint':'Nháp máy có sẵn','suggestion':'Gợi ý biên tập','catalog':'Nghĩa của mục cùng từ trong kho'}
for r,x in zip(raw,queue):
    rows.append([r['id'],r['languageCode'],r['frameworkId'],r['levelCode'],r['sourcePage'],r['word'],r['translationVi'],r.get('zhPinyin'),labels[x['group']],x.get('note'),
      *[x.get(k) for k in ['related','proposal','vi','pinyin','traditional','level','pos','example','exampleVi','ref','gloss']],
      origins.get(x.get('origin')), 'Có' if not r.get('exampleSentence') else 'Không','Không'])
write_csv('doi-soat-8995.csv',rows)
gloss_review = {x['id']:x for x in lines(OPEN/'gloss-review.jsonl')}
checks=[['Mã','Từ','Ngôn ngữ','Cấp','Nghĩa nháp','Ví dụ','Nghĩa ví dụ','Kiểm tra bổ sung','Kết quả soát nghĩa bằng AI','Nghĩa đề xuất','Trạng thái']]
for i,d in drafts.items():
    r=by_id[i]
    flags=[]
    if r['levelCode']=='UNASSIGNED': flags.append('thiếu cấp CEFR')
    if not d.get('translationVi') or not d.get('partOfSpeech'): flags.append('thiếu nghĩa hoặc từ loại')
    if not (d.get('exampleSentence') and d.get('exampleTranslationVi')): flags.append('thiếu cặp ví dụ')
    if r['languageCode']=='de':
        if d.get('partOfSpeech')=='noun' and d.get('deArticle') not in ('der','die','das'): flags.append('thiếu mạo từ')
        if not d.get('pronunciationIpa'): flags.append('thiếu IPA')
    else:
        if not (r.get('zhPinyin') and r.get('zhTraditional') and d.get('zhExamplePinyin')): flags.append('thiếu phiên âm hoặc phồn thể')
        if r['word'] not in (d.get('exampleSentence') or ''): flags.append('soát cách dùng trong ví dụ')
    if published[key(r)]: flags.append('cùng từ trong kho, kiểm tra nghĩa')
    audit=gloss_review.get(i,{})
    current=audit.get('original')==d.get('translationVi') and audit.get('word')==r['word']
    replacement=audit.get('suggested') if current else None
    result='Đề xuất sửa' if replacement else 'Đề xuất giữ nghĩa cơ bản' if current else 'Cần soát lại'
    checks.append([i,r['word'],r['languageCode'],r['levelCode'],d.get('translationVi'),d.get('exampleSentence'),d.get('exampleTranslationVi'),', '.join(flags) or 'Đủ trường cơ bản, cần soát ngữ nghĩa',result,replacement,'Chờ biên tập viên'])
write_csv('ban-nhap-nguon-mo.csv',checks)
summary = dict(original=len(raw), groups=dict(collections.Counter(x['group'] for x in queue)), referenceMatches=sum('ref' in x for x in queue),
               draftOrigins=dict(collections.Counter(x['origin'] for x in queue if 'origin' in x)),
               missingExamples=sum(not r.get('exampleSentence') for r in raw), openDrafts=len(drafts), publishedByReview=0)
print(json.dumps(summary,ensure_ascii=False,indent=2))
(OUT/'tong-hop.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')

manifest = json.loads((OPEN/'source-manifest.json').read_text(encoding='utf-8'))['sources']
notes = [
    'Đối soát từ vựng nội bộ',
    '',
    'Mỗi dòng trong doi-soat-8995.csv giữ mã, trang và trường gốc để truy lại tài liệu. Mỗi mã chỉ có một hướng xử lý chính. Một dòng có thể còn nhiều vấn đề khác.',
    'So khớp theo đúng ngôn ngữ và hệ trình độ. Với tiếng Đức, phân loại trùng còn yêu cầu từ, nghĩa, từ loại, mạo từ và cấp giống nhau sau khi chuẩn hóa. Không tự xóa dòng trùng.',
    'Với tiếng Trung, chỉ ghép khi tìm thấy duy nhất một mục cùng mặt chữ trong nguồn HSK 3.0. Phiên âm gốc thường mất dấu. So khớp âm tiết bỏ dấu chưa xác nhận được thanh điệu. Cần nghe và kiểm tra lại theo nghĩa.',
    'Cột nghĩa tham khảo tách biệt với nghĩa đã duyệt. Cột nguồn cho biết gợi ý trực tiếp của AI, nháp máy có sẵn, nghĩa trong kho hoặc đề xuất biên tập. Đối chiếu lại nghĩa, cấp, từ loại, cách đọc và ví dụ song ngữ trước khi xác nhận.',
    'ban-nhap-nguon-mo.csv là đợt kiểm tra riêng cho các bản dịch từ nguồn mở. Không cộng số dòng với kho gốc. Đề xuất giữ nghĩa cơ bản không xác nhận ví dụ, cấp độ hay quyền xuất bản.',
    'Không có mục nào được duyệt chính thức hoặc xuất bản trong lần đối soát này.',
    '',
    'Nguồn tham khảo và thay đổi',
]
for lang in ('de','zh'):
    source=manifest[lang]
    notes.extend(['',source['attribution'],source['licenseUrl'],
                  'Dữ liệu tham khảo đã được chọn lọc, đối chiếu và bổ sung gợi ý tiếng Việt. Phần phái sinh từ nguồn này giữ giấy phép '+source['license']+'.'])
notes.extend(['','Các giấy phép trên không áp dụng cho tài liệu OCR nội bộ hoặc xác nhận quyền sử dụng thương mại của tài liệu gốc.'])
(OUT/'nguon-va-pham-vi.txt').write_text('\n'.join(notes)+'\n',encoding='utf-8')
