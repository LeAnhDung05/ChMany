"""Validate the internal enrichment snapshot without modifying editorial records."""

import csv
import json
from collections import Counter
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "content/data"
DRAFTS = DATA / "legacy-enrichment"
OUT = ROOT / "output/vocabulary"


def read_json(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def require(ok, message):
    if not ok:
        raise ValueError(message)


def check_link(row, draft, catalog):
    entry = catalog.get(draft["catalogId"])
    require(entry and entry.get("isPublished") and entry["editorialStatus"] == "approved"
            and entry["verificationStatus"] == "published", row["id"])
    require(entry["languageCode"] == row["languageCode"] == "de", row["id"])
    for key, field in [("word", "proposal"), ("translationVi", "vi"),
                       ("partOfSpeech", "pos"), ("deArticle", "article"), ("levelCode", "level")]:
        values = (row.get(key), draft.get(field), entry.get(key))
        require(len({(v or "").strip().casefold() for v in values}) == 1, (row["id"], key))
    for key, field in [("pronunciationIpa", "ipa"), ("exampleSentence", "example"),
                       ("exampleTranslationVi", "exampleVi")]:
        require(entry[key] == draft[field], (row["id"], key))


def main():
    pending = [r for r in read_json("staging_vocabulary_records.json")
               if r["verificationStatus"] in {"needs_review", "extracted"}]
    original = {r["id"]: r for r in pending}
    require(len(pending) == len(original), "Duplicate source ID")
    catalog = {r["id"]: r for r in read_json("published_vocabulary_seed.json")}
    seen, linked, missing = set(), set(), []
    flags, stages, meanings, examples = Counter(), Counter(), Counter(), Counter()
    by_lang = {lang: Counter() for lang in ("de", "zh")}
    for lang, totals in by_lang.items():
        with (DRAFTS / f"{lang}.jsonl").open(encoding="utf-8") as stream:
            for line in stream:
                d = json.loads(line)
                key, stage = d["id"], d["stage"]
                require(key in original and key not in seen, key)
                seen.add(key)
                r = original[key]
                require(r["word"] == d["word"] and lang == r["languageCode"] == d["language"], key)
                require(not r.get("commercialUseAllowed") and
                        r.get("translationStatus") not in {"human_reviewed", "approved"}, key)
                require(stage in {"draft", "check_source", "catalog_linked", "unresolved"}, key)
                require(not {"verificationStatus", "translationStatus", "isPublished"} & d.keys(), key)
                flags.update(d["flags"])
                stages[stage] += 1
                totals[stage] += 1
                if stage == "unresolved":
                    require("unreadable" in d["flags"] and len(d) == 5, key)
                    missing.append([key, "Đức" if lang == "de" else "Trung", r["word"],
                                    r.get("zhPinyin") or r.get("pronunciationIpa") or "",
                                    r["sourcePage"], r["sourceRowIndex"], r["sourceDocId"]])
                    continue
                required = ["proposal", "example", "exampleVi", "vi", "exampleSource", "meaningSource"]
                required += ["pinyin", "examplePinyin", "traditional"] if lang == "zh" else ["ipa"]
                for field in required:
                    value = d[field].strip()
                    require(value and "⁇" not in value and "�" not in value and
                            "Chờ biên tập" not in value, (key, field))
                if lang == "zh":
                    require(d["proposal"] in d["example"] and "ipa" not in d, key)
                else:
                    require("pinyin" not in d and "examplePinyin" not in d, key)
                require((stage == "check_source") == ("ocr" in d["flags"]), key)
                if stage == "catalog_linked":
                    check_link(r, d, catalog)
                    linked.add(d["catalogId"])
                meanings[d["meaningSource"]] += 1
                examples[d["exampleSource"]] += 1
    require(seen == original.keys(), "Missing IDs in enrichment snapshot")
    report = {
        "scope": "local_staging_snapshot",
        "pending": len(seen), "completeProposals": len(seen) - len(missing),
        "byStage": stages, "byLanguage": by_lang, "distinctLinkedCatalogIds": len(linked),
        "meaningSources": meanings, "exampleSources": examples, "overlappingFlags": flags,
        "newApprovals": 0, "newPublications": 0,
        "note": "Chưa có xác nhận biên tập của con người và quyền phát hành từ bản quét.",
    }
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "kiem-tra-bo-sung.json").write_text(
        json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    with (OUT / "can-ban-goc.csv").open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.writer(stream)
        writer.writerow(["Mã dòng", "Ngôn ngữ", "Bản quét", "Phiên âm gốc", "Trang", "Dòng", "Mã tài liệu"])
        writer.writerows(sorted(missing, key=lambda x: (x[6], x[4], x[5])))
    print(json.dumps(report, ensure_ascii=False))


if __name__ == "__main__":
    main()
