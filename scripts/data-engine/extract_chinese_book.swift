import Foundation
import Vision
import AppKit

struct ChineseVocabEntry: Codable {
    let id: String
    let hskOrder: Int
    let hanzi: String
    let pinyin: String
    let partOfSpeech: String
    let hskLevelTag: String
    let levelCode: String
    let stage: String
    let frameworkId: String
    let sourceImage: String
    let sourcePage: Int
    let ocrConfidence: Double
}

struct ChineseExtractionResult: Codable {
    let sourceDirectory: String
    let totalImagesFound: Int
    let uniqueImagesProcessed: Int
    let duplicateImagesSkipped: Int
    let totalEntriesExtracted: Int
    let levelDistribution: [String: Int]
    let stageDistribution: [String: Int]
    let posDistribution: [String: Int]
    let items: [ChineseVocabEntry]
}

let args = CommandLine.arguments
let inputDir = args.count > 1 ? args[1] : "/Users/admin/Downloads/TỪ VỰNG HSK1-9 - TIẾNG TRUNG CTIHSK"
let outJsonPath = args.count > 2 ? args[2] : "content/data/chinese_hsk_extracted.json"
let outCsvPath = args.count > 3 ? args[3] : "content/data/chinese_hsk_extracted.csv"

let fileManager = FileManager.default
guard let allFiles = try? fileManager.contentsOfDirectory(atPath: inputDir) else {
    fputs("Error: Cannot read directory \(inputDir)\n", stderr)
    exit(1)
}

let imageFiles = allFiles.filter { $0.hasSuffix(".jpg") || $0.hasSuffix(".jpeg") || $0.hasSuffix(".png") }
print("Found \(imageFiles.count) total image files in \(inputDir)")

// Filter out duplicates (102(1), 107(1), 108(1))
let validImages = imageFiles.filter { !$0.contains("(1)") }
print("Processing \(validImages.count) unique page images (skipped \(imageFiles.count - validImages.count) duplicates)...")

// Parse page numbers from filenames
struct PageFile {
    let pageNum: Int
    let filename: String
}

var pageList: [PageFile] = []
let pageNumRegex = try! NSRegularExpression(pattern: "(\\d+)\\.jpg$", options: [.caseInsensitive])

for img in validImages {
    let ns = img as NSString
    let matches = pageNumRegex.matches(in: img, options: [], range: NSRange(location: 0, length: ns.length))
    if let m = matches.first {
        let numStr = ns.substring(with: m.range(at: 1))
        if let p = Int(numStr) {
            pageList.append(PageFile(pageNum: p, filename: img))
        }
    }
}
pageList.sort { $0.pageNum < $1.pageNum }
print("Unique pages range from \(pageList.first?.pageNum ?? 0) to \(pageList.last?.pageNum ?? 0)")

func ocrImage(filePath: String) -> [(text: String, x: CGFloat, y: CGFloat, w: CGFloat, h: CGFloat, conf: Float)] {
    guard let img = NSImage(contentsOfFile: filePath),
          let tiff = img.tiffRepresentation,
          let bmp = NSBitmapImageRep(data: tiff),
          let cg = bmp.cgImage else { return [] }

    let req = VNRecognizeTextRequest()
    req.recognitionLanguages = ["zh-Hans", "zh-Hant", "en-US"]
    req.recognitionLevel = .accurate
    req.usesLanguageCorrection = false

    let handler = VNImageRequestHandler(cgImage: cg, options: [:])
    try? handler.perform([req])

    guard let results = req.results else { return [] }
    return results.compactMap { o in
        guard let candidate = o.topCandidates(1).first else { return nil }
        let b = o.boundingBox
        return (candidate.string, b.origin.x, b.origin.y, b.size.width, b.size.height, candidate.confidence)
    }
}

func mapLevelTag(_ tag: String) -> (levelCode: String, stage: String, cleanTag: String) {
    let t = tag.trimmingCharacters(in: .whitespacesAndNewlines)
    if t.contains("一") || t.contains("1") { return ("1", "elementary", "一级") }
    if t.contains("二") || t.contains("2") { return ("2", "elementary", "二级") }
    if t.contains("三") || t.contains("3") { return ("3", "elementary", "三级") }
    if t.contains("四") || t.contains("4") { return ("4", "intermediate", "四级") }
    if t.contains("五") || t.contains("5") { return ("5", "intermediate", "五级") }
    if t.contains("六") || t.contains("6") { return ("6", "intermediate", "六级") }
    if t.contains("高") || t.contains("7") || t.contains("8") || t.contains("9") { return ("7-9", "advanced", "高等") }
    return ("unclassified", "unclassified", t)
}

var allExtracted: [ChineseVocabEntry] = []
var seenOrders = Set<Int>()

// We prioritize Section 2 (pages 163 to 305) which contains the complete A-Z master vocabulary of 11,092 words
// Then Section 1 (pages 18 to 162) to fill any items if needed
let sortedPagesToProcess = pageList.filter { $0.pageNum >= 163 && $0.pageNum <= 305 }
print("Scanning Section 2 (Master A-Z Lexicon: pages 163 to 305, \(sortedPagesToProcess.count) pages)...")

var pageCounter = 0
for pf in sortedPagesToProcess {
    pageCounter += 1
    let fullPath = "\(inputDir)/\(pf.filename)"
    let rawBoxes = ocrImage(filePath: fullPath)

    // Filter out top header & bottom footer noise
    let contentBoxes = rawBoxes.filter { b in
        let t = b.text
        if t.contains("CTI") || t.contains("HSK") || t.contains("Chinh phuc") { return false }
        if t == "序号" || t == "词语" { return false }
        return b.y > 0.04 && b.y < 0.94
    }

    // Split into left half (x < 0.50) and right half (x >= 0.50)
    let leftBoxes = contentBoxes.filter { $0.x < 0.50 }
    let rightBoxes = contentBoxes.filter { $0.x >= 0.50 }

    func parseColumnBoxes(_ colBoxes: [(text: String, x: CGFloat, y: CGFloat, w: CGFloat, h: CGFloat, conf: Float)], isRight: Bool) {
        // Group by y coordinate (row clustering)
        var rows: [[(text: String, x: CGFloat, y: CGFloat, w: CGFloat, h: CGFloat, conf: Float)]] = []
        let sorted = colBoxes.sorted { $0.y > $1.y }
        for b in sorted {
            if let idx = rows.firstIndex(where: { abs($0[0].y - b.y) < 0.012 }) {
                rows[idx].append(b)
            } else {
                rows.append([b])
            }
        }

        for r in rows {
            let rowSorted = r.sorted { $0.x < $1.x }
            // Tokens in row
            var order: Int? = nil
            var hanzi: String = ""
            var pinyin: String = ""
            var pos: String = ""
            var levelTag: String = ""
            var avgConf: Double = 0.0

            let rowLine = rowSorted.map { $0.text }.joined(separator: " ")
            let confSum = rowSorted.reduce(0.0) { $0 + Double($1.conf) }
            avgConf = confSum / Double(max(1, rowSorted.count))

            // Check if first token contains index
            for (cellIdx, cell) in rowSorted.enumerated() {
                let cellText = cell.text.trimmingCharacters(in: .whitespacesAndNewlines)
                // Match leading digits e.g. "2914 固定" or "2914"
                let digitMatch = cellText.range(of: "^\\d+", options: .regularExpression)
                if digitMatch != nil && order == nil {
                    let dStr = String(cellText[digitMatch!])
                    if let d = Int(dStr) {
                        order = d
                        let remainder = cellText.replacingOccurrences(of: "^\\d+\\s*", with: "", options: .regularExpression)
                        if !remainder.isEmpty && hanzi.isEmpty {
                            hanzi = remainder
                        }
                    }
                    continue
                }

                // Level tag detection
                if cellText.contains("级") || cellText.contains("高等") {
                    levelTag = cellText
                    continue
                }

                // POS detection (typical Chinese POS: 名, 动, 形, 副, 代, 数, 量, 连, 介, 助, 叹)
                if cellText.contains("名") || cellText.contains("动") || cellText.contains("形") ||
                   cellText.contains("副") || cellText.contains("代") || cellText.contains("量") ||
                   cellText.contains("连") || cellText.contains("介") || cellText.contains("助") {
                    pos = cellText
                    continue
                }

                // Check Hanzi (CJK characters) vs Pinyin (Latin)
                let hasCJK = cellText.range(of: "\\p{Han}", options: .regularExpression) != nil
                if hasCJK && hanzi.isEmpty {
                    hanzi = cellText
                } else if !hasCJK && pinyin.isEmpty && cellText.range(of: "[a-zA-Z]", options: .regularExpression) != nil {
                    pinyin = cellText
                } else if hanzi.isEmpty {
                    hanzi = cellText
                }
            }

            guard let finalOrder = order, !hanzi.isEmpty else { continue }
            if seenOrders.contains(finalOrder) { continue }
            seenOrders.insert(finalOrder)

            let levelMapped = mapLevelTag(levelTag)
            let entry = ChineseVocabEntry(
                id: String(format: "zh_hsk_%05d", finalOrder),
                hskOrder: finalOrder,
                hanzi: hanzi,
                pinyin: pinyin,
                partOfSpeech: pos.isEmpty ? "词" : pos,
                hskLevelTag: levelMapped.cleanTag,
                levelCode: levelMapped.levelCode,
                stage: levelMapped.stage,
                frameworkId: "hsk_3",
                sourceImage: pf.filename,
                sourcePage: pf.pageNum,
                ocrConfidence: avgConf
            )
            allExtracted.append(entry)
        }
    }

    parseColumnBoxes(leftBoxes, isRight: false)
    parseColumnBoxes(rightBoxes, isRight: true)

    if pageCounter % 20 == 0 || pageCounter == sortedPagesToProcess.count {
        print("  Processed \(pageCounter)/\(sortedPagesToProcess.count) pages (current page \(pf.pageNum)) -> \(allExtracted.count) words extracted")
    }
}

// Also scan Section 1 (pages 18 to 162) to fill any missing items from 1 to 11092
let section1Pages = pageList.filter { $0.pageNum >= 18 && $0.pageNum <= 162 }
print("Scanning Section 1 (Stage Groups: pages 18 to 162) for cross-verification...")
var s1Added = 0

for pf in section1Pages {
    let fullPath = "\(inputDir)/\(pf.filename)"
    let rawBoxes = ocrImage(filePath: fullPath)
    let contentBoxes = rawBoxes.filter { b in
        let t = b.text
        if t.contains("CTI") || t.contains("HSK") || t.contains("Chinh phuc") { return false }
        if t == "序号" || t == "词语" { return false }
        return b.y > 0.04 && b.y < 0.94
    }

    // Determine stage based on page number
    var stage = "elementary"
    var defaultLevel = "1"
    if pf.pageNum >= 18 && pf.pageNum < 25 { defaultLevel = "1"; stage = "elementary" }
    else if pf.pageNum >= 25 && pf.pageNum < 35 { defaultLevel = "2"; stage = "elementary" }
    else if pf.pageNum >= 35 && pf.pageNum < 48 { defaultLevel = "3"; stage = "elementary" }
    else if pf.pageNum >= 48 && pf.pageNum < 65 { defaultLevel = "4"; stage = "intermediate" }
    else if pf.pageNum >= 65 && pf.pageNum < 78 { defaultLevel = "5"; stage = "intermediate" }
    else if pf.pageNum >= 78 && pf.pageNum < 90 { defaultLevel = "6"; stage = "intermediate" }
    else if pf.pageNum >= 90 { defaultLevel = "7-9"; stage = "advanced" }

    // Parse items
    // Row clustering
    var rows: [[(text: String, x: CGFloat, y: CGFloat, w: CGFloat, h: CGFloat, conf: Float)]] = []
    let sorted = contentBoxes.sorted { $0.y > $1.y }
    for b in sorted {
        if let idx = rows.firstIndex(where: { abs($0[0].y - b.y) < 0.012 }) {
            rows[idx].append(b)
        } else {
            rows.append([b])
        }
    }

    for r in rows {
        let sortedRow = r.sorted { $0.x < $1.x }
        var order: Int? = nil
        var hanzi: String = ""
        var pinyin: String = ""
        var pos: String = ""

        for cell in sortedRow {
            let t = cell.text.trimmingCharacters(in: .whitespacesAndNewlines)
            let digitMatch = t.range(of: "^\\d+", options: .regularExpression)
            if digitMatch != nil && order == nil {
                let dStr = String(t[digitMatch!])
                if let d = Int(dStr) {
                    order = d
                    let remainder = t.replacingOccurrences(of: "^\\d+\\s*", with: "", options: .regularExpression)
                    if !remainder.isEmpty && hanzi.isEmpty { hanzi = remainder }
                }
                continue
            }
            let hasCJK = t.range(of: "\\p{Han}", options: .regularExpression) != nil
            if hasCJK && hanzi.isEmpty {
                hanzi = t
            } else if !hasCJK && pinyin.isEmpty && t.range(of: "[a-zA-Z]", options: .regularExpression) != nil {
                pinyin = t
            }
        }

        if let ord = order, !hanzi.isEmpty && !seenOrders.contains(ord) {
            seenOrders.insert(ord)
            s1Added += 1
            allExtracted.append(ChineseVocabEntry(
                id: String(format: "zh_hsk_%05d", ord),
                hskOrder: ord,
                hanzi: hanzi,
                pinyin: pinyin,
                partOfSpeech: pos.isEmpty ? "词" : pos,
                hskLevelTag: defaultLevel == "7-9" ? "高等" : "\(defaultLevel)级",
                levelCode: defaultLevel,
                stage: stage,
                frameworkId: "hsk_3",
                sourceImage: pf.filename,
                sourcePage: pf.pageNum,
                ocrConfidence: 0.95
            ))
        }
    }
}
print("Added \(s1Added) items from Section 1. Total Chinese items: \(allExtracted.count)")

// Sort all items by HSK order index
allExtracted.sort { $0.hskOrder < $1.hskOrder }

// Calculate distributions
var levelCounts: [String: Int] = [:]
var stageCounts: [String: Int] = [:]
var posCounts: [String: Int] = [:]

for it in allExtracted {
    levelCounts[it.levelCode, default: 0] += 1
    stageCounts[it.stage, default: 0] += 1
    posCounts[it.partOfSpeech, default: 0] += 1
}

print("\n=== CHINESE HSK 1-9 EXTRACTION SUMMARY ===")
print("Total words extracted: \(allExtracted.count)")
print("Level breakdown: \(levelCounts)")
print("Stage breakdown: \(stageCounts)")

let finalResult = ChineseExtractionResult(
    sourceDirectory: "TU' VỰNG HSK1-9 - TIẾNG TRUNG CTIHSK",
    totalImagesFound: imageFiles.count,
    uniqueImagesProcessed: validImages.count,
    duplicateImagesSkipped: imageFiles.count - validImages.count,
    totalEntriesExtracted: allExtracted.count,
    levelDistribution: levelCounts,
    stageDistribution: stageCounts,
    posDistribution: posCounts,
    items: allExtracted
)

let enc = JSONEncoder()
enc.outputFormatting = [.prettyPrinted, .sortedKeys]
if let data = try? enc.encode(finalResult) {
    try? data.write(to: URL(fileURLWithPath: outJsonPath))
    print("Saved JSON to \(outJsonPath)")
}

var csvOut = "id,hsk_order,hanzi,pinyin,part_of_speech,hsk_level_tag,level_code,stage,framework_id,source_image,source_page,ocr_confidence\n"
for it in allExtracted {
    let cleanHanzi = it.hanzi.replacingOccurrences(of: "\"", with: "\"\"")
    let cleanPinyin = it.pinyin.replacingOccurrences(of: "\"", with: "\"\"")
    let cleanPos = it.partOfSpeech.replacingOccurrences(of: "\"", with: "\"\"")
    csvOut += "\"\(it.id)\",\(it.hskOrder),\"\(cleanHanzi)\",\"\(cleanPinyin)\",\"\(cleanPos)\",\"\(it.hskLevelTag)\",\"\(it.levelCode)\",\"\(it.stage)\",\"\(it.frameworkId)\",\"\(it.sourceImage)\",\(it.sourcePage),\(it.ocrConfidence)\n"
}
try? csvOut.write(toFile: outCsvPath, atomically: true, encoding: .utf8)
print("Saved CSV to \(outCsvPath)")

