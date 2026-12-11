import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

describe('ORYN Frontend Build & Assets', () => {
  const root = path.resolve(import.meta.dirname, '../..');

  it('includes original SVG favicon and index.html', () => {
    const favicon = fs.readFileSync(path.join(root, 'public/favicon.svg'), 'utf8');
    assert.ok(favicon.includes('<svg'));
    assert.ok(favicon.includes('#142C52'));

    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    assert.ok(html.includes('ORYN — Make Every Insight Count'));
  });

  it('contains all core application pages', () => {
    const pagesDir = path.join(root, 'src/pages');
    const expectedPages = [
      'LandingPage.tsx',
      'AuthPage.tsx',
      'DashboardPage.tsx',
      'WorkspacePage.tsx',
      'ConceptGraphPage.tsx',
      'AssessmentPage.tsx',
      'GapReportPage.tsx',
      'LearningPathPage.tsx',
      'LessonPage.tsx',
      'ProgressPage.tsx',
      'AccessibilityPage.tsx',
    ];
    for (const page of expectedPages) {
      assert.equal(fs.existsSync(path.join(pagesDir, page)), true, `Missing ${page}`);
    }
  });
});
