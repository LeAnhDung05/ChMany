import dns from "node:dns/promises";
import net from "node:net";

export interface FetchedPageResult {
  url: string;
  canonicalUrl?: string;
  title: string;
  description: string;
  author?: string;
  institution?: string;
  publicationDate?: string;
  headings: string[];
  content: string;
  statusCode: number;
  contentType: string;
}

const MAX_RESPONSE_BYTES = 512 * 1024; // 512 KB hard cap

export function isPrivateOrReservedIp(ip: string): boolean {
  const cleaned = ip.trim().toLowerCase().replace(/^\[|\]$/g, "");
  const ipv4Mapped = cleaned.startsWith("::ffff:") ? cleaned.slice(7) : null;
  const target = ipv4Mapped && net.isIPv4(ipv4Mapped) ? ipv4Mapped : cleaned;

  if (net.isIPv4(target)) {
    const parts = target.split(".").map((n) => Number.parseInt(n, 10));
    if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a >= 224) return true; // Multicast / reserved
    return false;
  }

  if (net.isIPv6(target)) {
    if (target === "::" || target === "::1") return true;
    if (target.startsWith("fc") || target.startsWith("fd")) return true; // fc00::/7 ULA
    if (/^fe[89ab]/.test(target)) return true; // fe80::/10 link-local
    if (target.startsWith("ff")) return true; // multicast
    if (target.startsWith("::ffff:")) return true; // mapped IPv4
    return false;
  }

  return true;
}

export class ContentFetcher {
  /**
   * Synchronous URL structural & hostname SSRF pre-check.
   */
  public isSafeUrl(rawUrl: string): boolean {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return false;
      }
      if (parsed.username || parsed.password) {
        return false;
      }
      const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
      if (
        !hostname ||
        hostname === "localhost" ||
        hostname.endsWith(".localhost") ||
        hostname.endsWith(".internal") ||
        hostname.endsWith(".local") ||
        hostname.endsWith(".home.arpa") ||
        hostname === "metadata.google.internal"
      ) {
        return false;
      }
      if (net.isIP(hostname)) {
        return !isPrivateOrReservedIp(hostname);
      }
      // Reject integer / hex / octal IP representations (e.g. http://2130706433 or 0x7f000001)
      if (/^(?:0x[0-9a-f]+|\d+)$/i.test(hostname)) {
        return false;
      }
      return hostname.includes(".");
    } catch {
      return false;
    }
  }

  /**
   * DNS-verified SSRF check: resolves A/AAAA records and rejects any private/reserved IP.
   */
  public async verifyResolvedHostSafety(rawUrl: string): Promise<void> {
    if (!this.isSafeUrl(rawUrl)) {
      throw new Error("Địa chỉ URL không hợp lệ hoặc nằm trong danh sách mạng nội bộ bị chặn.");
    }
    const parsed = new URL(rawUrl);
    const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (net.isIP(hostname)) {
      if (isPrivateOrReservedIp(hostname)) {
        throw new Error("Địa chỉ IP nội bộ hoặc siêu dữ liệu đám mây bị chặn.");
      }
      return;
    }

    const records = await dns.lookup(hostname, { all: true, verbatim: true });
    if (!records.length) {
      throw new Error("Không thể phân giải tên miền nguồn.");
    }
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) {
        throw new Error("Tên miền phân giải về địa chỉ IP nội bộ không được phép truy cập.");
      }
    }
  }

  async fetchPublicPage(url: string): Promise<FetchedPageResult> {
    await this.verifyResolvedHostSafety(url);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch(url, {
        method: "GET",
        redirect: "error", // Prevent HTTP redirect chains to internal/metadata endpoints
        headers: {
          "User-Agent": "ChMany-Educational-Research-Agent/1.0 (+https://chmany.edu.vn/bot)",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "vi,de,zh,en;q=0.9",
        },
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`Nguồn trả về mã HTTP ${res.status}.`);
      }

      const contentLengthHeader = res.headers.get("content-length");
      if (contentLengthHeader && Number.parseInt(contentLengthHeader, 10) > MAX_RESPONSE_BYTES) {
        throw new Error("Kích thước trang vượt quá giới hạn an toàn (512 KB).");
      }

      const html = await this.readTextWithByteLimit(res, MAX_RESPONSE_BYTES);
      const parsed = this.extractHtmlMetadata(html, url);

      return {
        url,
        canonicalUrl: parsed.canonicalUrl || url,
        title: parsed.title || url,
        description: parsed.description,
        author: parsed.author,
        institution: parsed.institution,
        publicationDate: parsed.publicationDate,
        headings: parsed.headings,
        content: parsed.sanitizedText,
        statusCode: res.status,
        contentType: res.headers.get("content-type") || "text/html",
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  private async readTextWithByteLimit(res: Response, maxBytes: number): Promise<string> {
    if (!res.body) {
      const text = await res.text();
      if (Buffer.byteLength(text, "utf8") > maxBytes) {
        throw new Error("Kích thước nội dung vượt quá giới hạn an toàn (512 KB).");
      }
      return text;
    }

    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => null);
          throw new Error("Kích thước nội dung vượt quá giới hạn an toàn (512 KB).");
        }
        chunks.push(value);
      }
    }

    return Buffer.concat(chunks.map((c) => Buffer.from(c))).toString("utf8");
  }

  private extractHtmlMetadata(html: string, originalUrl: string) {
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : "";

    const descMatch =
      html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i);
    const description = descMatch ? descMatch[1].trim() : "";

    const authorMatch =
      html.match(/<meta[^>]*name=["']author["'][^>]*content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]*property=["']article:author["'][^>]*content=["']([^"']+)["']/i);
    const author = authorMatch ? authorMatch[1].trim() : undefined;

    const canonicalMatch = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
    const canonicalUrl = canonicalMatch ? canonicalMatch[1].trim() : originalUrl;

    const domain = new URL(originalUrl).hostname.toLowerCase();
    const matchesHost = (d: string) => domain === d || domain.endsWith(`.${d}`);
    let institution = domain.replace(/^www\./, "");
    if (matchesHost("goethe.de")) institution = "Goethe-Institut";
    else if (matchesHost("dw.com")) institution = "Deutsche Welle";
    else if (matchesHost("chinesetest.cn")) institution = "CTI / Hanban";
    else if (matchesHost("tocfl.edu.tw")) institution = "SC-TOP";
    else if (matchesHost("lmit.edu.tw")) institution = "Ministry of Education Taiwan";

    const headings: string[] = [];
    const headingMatches = html.matchAll(/<h[1-3][^>]*>([^<]+)<\/h[1-3]>/gi);
    for (const m of headingMatches) {
      const hText = m[1].trim();
      if (hText.length > 3 && hText.length < 100) {
        headings.push(hText);
      }
    }

    const cleanText = html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    return {
      title,
      description,
      author,
      institution,
      publicationDate: new Date().toISOString(),
      headings,
      canonicalUrl,
      sanitizedText: cleanText.substring(0, 10000),
    };
  }
}

export const contentFetcher = new ContentFetcher();
