import Foundation
import PDFKit
import Vision
import AppKit

struct GermanVocabItem: Codable {
    let id: String
    let topicId: Int
    let topicNameVi: String
    let topicNameDe: String
    let word: String
    let lemma: String
    let article: String?
    let translationVi: String
    let partOfSpeech: String
    let sourcePage: Int
    let sourceDocument: String
    let levelCode: String
    let frameworkId: String
}

struct TopicMeta: Codable {
    let id: Int
    let nameVi: String
    let nameDe: String
    let level: String
}

struct ExtractionResult: Codable {
    let sourceFile: String
    let totalPages: Int
    let vocabularyPagesScanned: Int
    let totalTopicsFound: Int
    let totalItemsExtracted: Int
    let uniqueLemmasCount: Int
    let articleBreakdown: [String: Int]
    let topics: [TopicMeta]
    let items: [GermanVocabItem]
}

let args = CommandLine.arguments
let pdfPath = args.count > 1 ? args[1] : "/Users/admin/Downloads/[studocu.com] - TU' LUYÊN 5555+ TỪ VỰNG TIẾNG ĐỨC THÔNG DỤNG - CẤP A1-B1.pdf"
let outJsonPath = args.count > 2 ? args[2] : "content/data/german_a1_extracted.json"
let outCsvPath = args.count > 3 ? args[3] : "content/data/german_a1_extracted.csv"

guard let doc = PDFDocument(url: URL(fileURLWithPath: pdfPath)) else {
    fputs("Error: Could not open PDF at \(pdfPath)\n", stderr)
    exit(1)
}

print("Loaded PDF: \(pdfPath) (\(doc.pageCount) pages)")

func ocrPageBoxes(page: PDFPage) -> [(text: String, x: CGFloat, y: CGFloat, w: CGFloat, h: CGFloat)] {
    let pageRect = page.bounds(for: .mediaBox)
    let renderer = NSImage(size: pageRect.size)
    renderer.lockFocus()
    guard let ctx = NSGraphicsContext.current?.cgContext else {
        renderer.unlockFocus()
        return []
    }
    ctx.setFillColor(NSColor.white.cgColor)
    ctx.fill(pageRect)
    page.draw(with: .mediaBox, to: ctx)
    renderer.unlockFocus()

    guard let tiffData = renderer.tiffRepresentation,
          let bitmap = NSBitmapImageRep(data: tiffData),
          let cgImage = bitmap.cgImage else {
        return []
    }

    let request = VNRecognizeTextRequest()
    request.recognitionLanguages = ["vi-VT", "de-DE", "en-US"]
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = true

    let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
    try? handler.perform([request])

    guard let results = request.results else { return [] }
    return results.compactMap { obs in
        guard let candidate = obs.topCandidates(1).first?.string else { return nil }
        let b = obs.boundingBox
        return (candidate, b.origin.x, b.origin.y, b.size.width, b.size.height)
    }
}

// 1. Parse Table of Contents from pages 4-8 (0-indexed: 3..7)
print("Parsing Table of Contents...")
var tocMap: [Int: (nameVi: String, nameDe: String)] = [:]
var allTopics: [TopicMeta] = []
var currentTocLevel = "A1"

func parseTopicString(_ str: String) -> (id: Int, vi: String, de: String)? {
    let trimmed = str.trimmingCharacters(in: .whitespacesAndNewlines)
    guard let chuDeRange = trimmed.range(of: "Chủ Đề", options: .caseInsensitive) else { return nil }
    let afterChuDe = String(trimmed[chuDeRange.upperBound...]).trimmingCharacters(in: .whitespaces)

    // Match number
    let scanner = Scanner(string: afterChuDe)
    guard let num = scanner.scanInt() else { return nil }

    var remainder = afterChuDe.replacingOccurrences(of: "^\\d+[:\\.]?\\s*", with: "", options: .regularExpression)
    remainder = remainder.replacingOccurrences(of: "\\.{2,}.*$", with: "", options: .regularExpression)

    var de = ""
    var vi = remainder
    if let parenOpen = remainder.range(of: "("), let parenClose = remainder.range(of: ")") {
        de = String(remainder[parenOpen.upperBound..<parenClose.lowerBound]).trimmingCharacters(in: .whitespaces)
        vi = String(remainder[..<parenOpen.lowerBound]).trimmingCharacters(in: .whitespaces)
    }
    vi = vi.trimmingCharacters(in: CharacterSet(charactersIn: " .:;-"))
    de = de.trimmingCharacters(in: CharacterSet(charactersIn: " .:;-"))
    return (num, vi, de)
}

for tocIdx in 3...7 {
    guard let page = doc.page(at: tocIdx) else { continue }
    let boxes = ocrPageBoxes(page: page).sorted { $0.y > $1.y }
    for b in boxes {
        let t = b.text.trimmingCharacters(in: .whitespacesAndNewlines)
        if t.contains("Bậc A1") { currentTocLevel = "A1" }
        else if t.contains("Bậc A2") { currentTocLevel = "A2" }
        else if t.contains("Bậc B1") { currentTocLevel = "B1" }

        if let parsed = parseTopicString(t) {
            if currentTocLevel == "A1" && tocMap[parsed.id] == nil {
                tocMap[parsed.id] = (parsed.vi, parsed.de)
            }
            if !allTopics.contains(where: { $0.id == parsed.id && $0.level == currentTocLevel }) {
                allTopics.append(TopicMeta(id: parsed.id, nameVi: parsed.vi, nameDe: parsed.de, level: currentTocLevel))
            }
        }
    }
}
print("Catalog topics parsed: \(allTopics.count) (A1: \(allTopics.filter { $0.level == "A1" }.count), A2: \(allTopics.filter { $0.level == "A2" }.count), B1: \(allTopics.filter { $0.level == "B1" }.count))")

// 2. Extract Vocabulary from Pages 9 to 61 (0-indexed: 8..60)
print("Extracting German vocabulary from pages 9 to 61...")
var extractedItems: [GermanVocabItem] = []
var activeTopicId = 1
var activeTopicNameVi = tocMap[1]?.nameVi ?? "Gia Đình"
var activeTopicNameDe = tocMap[1]?.nameDe ?? "Die Familie"
var itemCounter = 0

for pageIdx in 8...60 {
    guard let page = doc.page(at: pageIdx) else { continue }
    let pageNum = pageIdx + 1
    let rawBoxes = ocrPageBoxes(page: page)

    // Filter watermarks & noise
    let boxes = rawBoxes.filter { b in
        let t = b.text
        if t.contains("lOMoARcPSD") || t.contains("Studeersnel") || t.contains("Downloaded by") { return false }
        if t.contains("Scan to open") || t.contains("studeersne") { return false }
        if b.y < 0.02 || b.y > 0.96 { return false }
        return true
    }

    // Cluster boxes into rows by y coordinate
    var rows: [[(text: String, x: CGFloat, y: CGFloat, w: CGFloat, h: CGFloat)]] = []
    let sortedBoxes = boxes.sorted { $0.y > $1.y }

    for box in sortedBoxes {
        if let idx = rows.firstIndex(where: { abs($0[0].y - box.y) < 0.013 }) {
            rows[idx].append(box)
        } else {
            rows.append([box])
        }
    }

    // Process each row from top to bottom
    for r in rows {
        let sortedRow = r.sorted { $0.x < $1.x }
        let rowCombined = sortedRow.map { $0.text }.joined(separator: " ")

        // Check if this row is a Topic Header
        if let parsedTopic = parseTopicString(rowCombined) {
            activeTopicId = parsedTopic.id
            if let toc = tocMap[parsedTopic.id] {
                activeTopicNameVi = !toc.nameVi.isEmpty ? toc.nameVi : (!parsedTopic.vi.isEmpty ? parsedTopic.vi : "Chủ đề \(parsedTopic.id)")
                activeTopicNameDe = !toc.nameDe.isEmpty ? toc.nameDe : parsedTopic.de
            } else {
                activeTopicNameVi = !parsedTopic.vi.isEmpty ? parsedTopic.vi : "Chủ đề \(parsedTopic.id)"
                activeTopicNameDe = parsedTopic.de
            }
            continue
        }

        // Filter table column headers
        if rowCombined.contains("Tiếng Đức") && rowCombined.contains("Dịch Nghĩa") { continue }
        if rowCombined.starts(with: "Bảng Từ Vựng") { continue }

        var deWord = ""
        var article: String? = nil
        var viMeaning = ""

        if sortedRow.count >= 3 {
            deWord = sortedRow[0].text.trimmingCharacters(in: .whitespacesAndNewlines)
            let artCandidate = sortedRow[1].text.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
            if artCandidate == "der" || artCandidate == "die" || artCandidate == "das" {
                article = artCandidate
            }
            viMeaning = sortedRow[2...].map { $0.text }.joined(separator: " ").trimmingCharacters(in: .whitespacesAndNewlines)
        } else if sortedRow.count == 2 {
            let first = sortedRow[0].text.trimmingCharacters(in: .whitespacesAndNewlines)
            let second = sortedRow[1].text.trimmingCharacters(in: .whitespacesAndNewlines)
            let firstLower = first.lowercased()

            if firstLower.starts(with: "der ") {
                article = "der"
                deWord = first
                viMeaning = second
            } else if firstLower.starts(with: "die ") {
                article = "die"
                deWord = first
                viMeaning = second
            } else if firstLower.starts(with: "das ") {
                article = "das"
                deWord = first
                viMeaning = second
            } else {
                deWord = first
                viMeaning = second
            }
        } else {
            continue
        }

        deWord = deWord.replacingOccurrences(of: "^[•\\-*~]\\s*", with: "", options: .regularExpression)
        viMeaning = viMeaning.replacingOccurrences(of: "^[•\\-*~]\\s*", with: "", options: .regularExpression)

        guard !deWord.isEmpty && !viMeaning.isEmpty else { continue }
        if deWord == "Tiếng Đức" || viMeaning == "Dịch Nghĩa" { continue }

        var lemma = deWord
        let lower = deWord.lowercased()
        if lower.starts(with: "der ") {
            lemma = String(deWord.dropFirst(4)).trimmingCharacters(in: .whitespaces)
            if article == nil { article = "der" }
        } else if lower.starts(with: "die ") {
            lemma = String(deWord.dropFirst(4)).trimmingCharacters(in: .whitespaces)
            if article == nil { article = "die" }
        } else if lower.starts(with: "das ") {
            lemma = String(deWord.dropFirst(4)).trimmingCharacters(in: .whitespaces)
            if article == nil { article = "das" }
        }

        var pos = "noun"
        if article == nil {
            if lemma.hasSuffix("en") || lemma.hasSuffix("eln") || lemma.hasSuffix("ern") {
                pos = "verb"
            } else {
                pos = "adjective"
            }
        }

        itemCounter += 1
        let item = GermanVocabItem(
            id: String(format: "de_a1_%04d", itemCounter),
            topicId: activeTopicId,
            topicNameVi: activeTopicNameVi,
            topicNameDe: activeTopicNameDe,
            word: deWord,
            lemma: lemma,
            article: article,
            translationVi: viMeaning,
            partOfSpeech: pos,
            sourcePage: pageNum,
            sourceDocument: "TU' LUYÊN 5555+ TỪ VỰNG TIẾNG ĐỨC THÔNG DỤNG - CẤP A1-B1.pdf",
            levelCode: "A1",
            frameworkId: "cefr"
        )
        extractedItems.append(item)
    }

    if (pageIdx - 8 + 1) % 10 == 0 || pageIdx == 60 {
        print("  Scanned page \(pageNum)/61 (Topic \(activeTopicId): \(activeTopicNameVi)) -> \(extractedItems.count) total words extracted")
    }
}

// Post-processing & Statistics
var articleCounts: [String: Int] = ["der": 0, "die": 0, "das": 0, "none": 0]
var lemmaSet = Set<String>()

for it in extractedItems {
    lemmaSet.insert(it.lemma.lowercased())
    if let a = it.article {
        articleCounts[a, default: 0] += 1
    } else {
        articleCounts["none", default: 0] += 1
    }
}

let uniqueTopicsFound = Set(extractedItems.map { $0.topicId }).sorted()
print("\n=== GERMAN A1 EXTRACTION SUMMARY ===")
print("Total words extracted: \(extractedItems.count)")
print("Unique lemmas: \(lemmaSet.count)")
print("Total topics covered: \(uniqueTopicsFound.count) (Topic \(uniqueTopicsFound.first ?? 0) to \(uniqueTopicsFound.last ?? 0))")
print("Article distribution: der=\(articleCounts["der"] ?? 0), die=\(articleCounts["die"] ?? 0), das=\(articleCounts["das"] ?? 0), none=\(articleCounts["none"] ?? 0)")

let resultObj = ExtractionResult(
    sourceFile: "[studocu.com] - TU' LUYÊN 5555+ TỪ VỰNG TIẾNG ĐỨC THÔNG DỤNG - CẤP A1-B1.pdf",
    totalPages: doc.pageCount,
    vocabularyPagesScanned: 53,
    totalTopicsFound: uniqueTopicsFound.count,
    totalItemsExtracted: extractedItems.count,
    uniqueLemmasCount: lemmaSet.count,
    articleBreakdown: articleCounts,
    topics: allTopics,
    items: extractedItems
)

let encoder = JSONEncoder()
encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
if let data = try? encoder.encode(resultObj) {
    try? data.write(to: URL(fileURLWithPath: outJsonPath))
    print("Saved JSON to \(outJsonPath)")
}

var csvString = "id,topic_id,topic_name_vi,topic_name_de,word,lemma,article,part_of_speech,translation_vi,source_page,level_code,framework_id\n"
for it in extractedItems {
    let cleanWord = it.word.replacingOccurrences(of: "\"", with: "\"\"")
    let cleanLemma = it.lemma.replacingOccurrences(of: "\"", with: "\"\"")
    let cleanVi = it.translationVi.replacingOccurrences(of: "\"", with: "\"\"")
    let cleanTopicVi = it.topicNameVi.replacingOccurrences(of: "\"", with: "\"\"")
    let cleanTopicDe = it.topicNameDe.replacingOccurrences(of: "\"", with: "\"\"")
    let art = it.article ?? ""
    csvString += "\"\(it.id)\",\(it.topicId),\"\(cleanTopicVi)\",\"\(cleanTopicDe)\",\"\(cleanWord)\",\"\(cleanLemma)\",\"\(art)\",\"\(it.partOfSpeech)\",\"\(cleanVi)\",\(it.sourcePage),\"\(it.levelCode)\",\"\(it.frameworkId)\"\n"
}
try? csvString.write(toFile: outCsvPath, atomically: true, encoding: .utf8)
print("Saved CSV to \(outCsvPath)")
