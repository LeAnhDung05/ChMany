import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = path.resolve(process.cwd(), '.audit-screenshots');
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 375, height: 667 },
];

const ROUTES = [
  // Public
  { path: '/', auth: false },
  { path: '/about', auth: false },
  { path: '/features', auth: false },
  { path: '/pricing', auth: false },
  { path: '/contact', auth: false },
  { path: '/terms', auth: false },
  { path: '/privacy', auth: false },
  { path: '/login', auth: false },
  { path: '/register', auth: false },
  { path: '/forgot-password', auth: false },
  { path: '/reset-password', auth: false },

  // Student & Learning
  { path: '/dashboard', auth: true, role: 'student' },
  { path: '/onboarding', auth: true, role: 'student' },
  { path: '/learn', auth: true, role: 'student' },
  { path: '/learn/german', auth: true, role: 'student' },
  { path: '/learn/chinese', auth: true, role: 'student' },
  { path: '/courses', auth: true, role: 'student' },
  { path: '/courses/course-de-a1', auth: true, role: 'student' },
  { path: '/lessons/les-de-a1-1', auth: true, role: 'student' },
  { path: '/vocabulary', auth: true, role: 'student' },
  { path: '/grammar', auth: true, role: 'student' },
  { path: '/listening', auth: true, role: 'student' },
  { path: '/reading', auth: true, role: 'student' },
  { path: '/writing', auth: true, role: 'student' },
  { path: '/speaking', auth: true, role: 'student' },
  { path: '/exams', auth: true, role: 'student' },
  { path: '/exams/exam-goethe-a1-01', auth: true, role: 'student' },
  { path: '/exam-history', auth: true, role: 'student' },
  { path: '/analytics', auth: true, role: 'student' },
  { path: '/progress', auth: true, role: 'student' },
  { path: '/profile', auth: true, role: 'student' },

  // Admin
  { path: '/admin/dashboard', auth: true, role: 'admin' },
  { path: '/admin/courses', auth: true, role: 'admin' },
  { path: '/admin/vocabulary', auth: true, role: 'admin' },
  { path: '/admin/grammar', auth: true, role: 'admin' },
  { path: '/admin/exercises', auth: true, role: 'admin' },
  { path: '/admin/exams', auth: true, role: 'admin' },
  { path: '/admin/users', auth: true, role: 'admin' },
  { path: '/admin/media', auth: true, role: 'admin' },
  { path: '/admin/audit-logs', auth: true, role: 'admin' },
];

const mockStudentAuth = {
  state: {
    user: {
      id: 'demo-student-01',
      email: 'student@lingualab.edu.vn',
      fullName: 'Nguyễn Văn An',
      roles: ['student'],
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    enrollments: [
      {
        id: 'enr-de-01',
        userId: 'demo-student-01',
        languageCode: 'de',
        currentLevel: 'A1',
        targetLevel: 'B2',
        framework: 'cefr',
        xp: 320,
        streakDays: 7,
      },
      {
        id: 'enr-zh-01',
        userId: 'demo-student-01',
        languageCode: 'zh',
        currentLevel: 'HSK 1',
        targetLevel: 'HSK 4',
        framework: 'hsk',
        xp: 150,
        streakDays: 4,
      },
    ],
    activeLanguage: 'de',
  },
  version: 0,
};

const mockAdminAuth = {
  state: {
    user: {
      id: 'demo-admin-01',
      email: 'admin@lingualab.edu.vn',
      fullName: 'Trần Quản Trị (Admin)',
      roles: ['admin', 'teacher', 'student'],
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    enrollments: [],
    activeLanguage: 'de',
  },
  version: 0,
};

async function runAudit() {
  console.log(`Starting comprehensive UI/UX audit for ${ROUTES.length} routes...`);

  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
  });

  const issues = [];
  const report = [];

  for (const vp of VIEWPORTS) {
    console.log(`\n==================================================`);
    console.log(`  AUDITING VIEWPORT: ${vp.name.toUpperCase()} (${vp.width}x${vp.height})`);
    console.log(`==================================================`);

    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      userAgent:
        vp.name === 'mobile'
          ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1'
          : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
    });

    for (const route of ROUTES) {
      const page = await context.newPage();
      const pageErrors = [];
      const failedRequests = [];

      page.on('pageerror', (err) => {
        pageErrors.push(err.message);
      });

      page.on('requestfailed', (req) => {
        // Ignore aborted or favicon
        if (req.url().includes('favicon.ico')) return;
        failedRequests.push(`${req.url()} (${req.failure()?.errorText || 'failed'})`);
      });

      // Inject auth state before loading page if required
      if (route.auth) {
        await page.addInitScript((authData) => {
          window.localStorage.setItem('auth-storage', JSON.stringify(authData));
        }, route.role === 'admin' ? mockAdminAuth : mockStudentAuth);
      } else {
        await page.addInitScript(() => {
          window.localStorage.removeItem('auth-storage');
        });
      }

      const url = `http://localhost:3000${route.path}`;
      let status = 0;
      let loadTimeMs = 0;
      const start = Date.now();

      try {
        let res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
        status = res ? res.status() : 0;
        // If 404 on first compile in dev mode, retry once
        if (status === 404) {
          await page.waitForTimeout(500);
          res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
          status = res ? res.status() : 0;
        }
        loadTimeMs = Date.now() - start;
        await page.waitForTimeout(600); // Allow hydrate and animations
      } catch (err) {
        pageErrors.push(`Navigation error: ${err.message}`);
      }

      // Check Layout & Visual Health
      let layoutCheck = { hasOverflow: false, scrollWidth: 0, clientWidth: 0, bodyLength: 0 };
      try {
        layoutCheck = await page.evaluate(() => {
          const docEl = document.documentElement;
          const body = document.body;
          const hasOverflow = docEl.scrollWidth > window.innerWidth + 1; // 1px threshold for subpixels
          const bodyText = (body?.innerText || '').trim();

          // Check broken buttons or links
          const brokenButtons = Array.from(document.querySelectorAll('button:disabled:not([data-valid-disabled])')).length;
          const placeholderLinks = Array.from(document.querySelectorAll('a[href="#"], a[href=""]')).map(a => a.innerText.trim());

          return {
            hasOverflow,
            scrollWidth: docEl.scrollWidth,
            clientWidth: window.innerWidth,
            bodyLength: bodyText.length,
            placeholderLinks,
          };
        });
      } catch (err) {
        // Evaluator error
      }

      // Detect issues
      const routeIssues = [];
      if (status !== 200) {
        routeIssues.push(`HTTP Status ${status}`);
      }
      if (pageErrors.length > 0) {
        routeIssues.push(`JS Errors: ${pageErrors.join('; ')}`);
      }
      if (layoutCheck.hasOverflow) {
        routeIssues.push(`Horizontal Overflow (scrollWidth ${layoutCheck.scrollWidth}px > clientWidth ${layoutCheck.clientWidth}px)`);
      }
      if (layoutCheck.bodyLength < 80) {
        routeIssues.push(`Potentially Blank Page (text length: ${layoutCheck.bodyLength})`);
      }
      if (layoutCheck.placeholderLinks?.length > 0) {
        routeIssues.push(`Placeholder links found: ${layoutCheck.placeholderLinks.slice(0, 3).join(', ')}`);
      }

      const cleanPath = route.path.replace(/[/:]/g, '_').replace(/^_/, '') || 'home';
      const screenshotFilename = `${vp.name}_${cleanPath}.png`;
      const screenshotPath = path.join(SCREENSHOT_DIR, screenshotFilename);

      // Save screenshot for key routes
      if (['/', '/dashboard', '/login', '/register', '/exams', '/learn/german', '/vocabulary', '/courses', '/admin/dashboard'].includes(route.path)) {
        await page.screenshot({ path: screenshotPath, fullPage: false });
      }

      const logMsg = `[${vp.name.padEnd(7)}] ${route.path.padEnd(28)} -> Status: ${status} (${loadTimeMs}ms) ${routeIssues.length ? '❌ ' + routeIssues.join(' | ') : '✅ OK'}`;
      console.log(logMsg);

      if (routeIssues.length > 0) {
        issues.push({
          viewport: vp.name,
          route: route.path,
          issues: routeIssues,
        });
      }

      report.push({
        viewport: vp.name,
        route: route.path,
        status,
        loadTimeMs,
        issues: routeIssues,
      });

      await page.close();
    }

    await context.close();
  }

  await browser.close();

  console.log(`\n==================================================`);
  console.log(`AUDIT COMPLETE! Total Issues Found: ${issues.length}`);
  console.log(`==================================================`);

  fs.writeFileSync(
    path.join(SCREENSHOT_DIR, 'audit-report.json'),
    JSON.stringify({ issues, report }, null, 2)
  );

  return issues;
}

runAudit().catch(console.error);

