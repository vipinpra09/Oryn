import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { signAuthToken, verifyAuthToken } from '../middleware/auth.js';
import { cleanEducationalText, validatePdfFile } from '../services/pdf/pdfExtractor.js';
import { createApp } from '../app.js';

describe('ORYN API Security & Validation', () => {
  it('hashes passwords securely and verifies them', async () => {
    const hash = await bcrypt.hash('OrynSecure2026!', 10);
    assert.notEqual(hash, 'OrynSecure2026!');
    assert.equal(await bcrypt.compare('OrynSecure2026!', hash), true);
    assert.equal(await bcrypt.compare('wrong', hash), false);
  });

  it('signs and verifies JWT auth tokens', () => {
    const token = signAuthToken({
      userId: 'user_123',
      email: 'student@oryn.edu',
      isGuest: false,
    });
    const decoded = verifyAuthToken(token);
    assert.equal(decoded.userId, 'user_123');
    assert.equal(decoded.email, 'student@oryn.edu');
    assert.equal(decoded.isGuest, false);
  });

  it('rejects non-PDF files and invalid PDF magic bytes', () => {
    const fakeFile = {
      mimetype: 'text/plain',
      size: 100,
      buffer: Buffer.from('not a pdf'),
    } as Express.Multer.File;

    assert.throws(() => validatePdfFile(fakeFile), /Only PDF files/);

    const badMagic = {
      mimetype: 'application/pdf',
      size: 100,
      buffer: Buffer.from('NOTPDF-1.4'),
    } as Express.Multer.File;

    assert.throws(() => validatePdfFile(badMagic), /Invalid PDF file signature/);

    const validMagic = {
      mimetype: 'application/pdf',
      size: 100,
      buffer: Buffer.from('%PDF-1.7 valid'),
    } as Express.Multer.File;

    assert.doesNotThrow(() => validatePdfFile(validMagic));
  });

  it('cleans and normalizes educational text', () => {
    const cleaned = cleanEducationalText('Hello\r\n\r\n\r\n\r\nWorld   \u0000 test');
    assert.equal(cleaned, 'Hello\n\nWorld test');
  });

  it('protects workspace routes against unauthenticated requests', async () => {
    const app = createApp();
    const server = app.listen(0);
    const addr = server.address();
    if (!addr || typeof addr === 'string') {
      server.close();
      throw new Error('Failed to bind ephemeral port');
    }

    try {
      const healthRes = await fetch(`http://127.0.0.1:${addr.port}/api/v1/health`);
      assert.equal(healthRes.status, 200);
      const healthJson = (await healthRes.json()) as { success: boolean };
      assert.equal(healthJson.success, true);

      const wsRes = await fetch(`http://127.0.0.1:${addr.port}/api/v1/workspaces`);
      assert.equal(wsRes.status, 401);
    } finally {
      server.close();
    }
  });
});
