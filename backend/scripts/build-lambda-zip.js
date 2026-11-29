#!/usr/bin/env node

/**
 * Lambda Deployment Package Builder for Flight Detective Backend using esbuild
 *
 * Produces an ultra-lightweight, production-ready deployment ZIP containing
 * a single bundled lambda.js file with zero node_modules dependencies.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const esbuild = require('esbuild');

const BACKEND_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(BACKEND_DIR, 'dist');
const STAGING_DIR = path.join(BACKEND_DIR, '.lambda-package-staging');
const OUTPUT_ZIP = path.join(BACKEND_DIR, 'flight-detective-lambda.zip');

function cleanDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

async function main() {
  console.log('=== Building Flight Detective AWS Lambda Deployment Package (esbuild) ===\n');

  if (fs.existsSync(OUTPUT_ZIP)) {
    fs.unlinkSync(OUTPUT_ZIP);
  }

  // 1. Bundle TypeScript to a single self-contained lambda.js file
  console.log('Step 1: Bundling with esbuild...');
  cleanDir(DIST_DIR);
  fs.mkdirSync(DIST_DIR, { recursive: true });

  const outfile = path.join(DIST_DIR, 'lambda.js');

  await esbuild.build({
    entryPoints: [path.join(BACKEND_DIR, 'src', 'lambda.ts')],
    bundle: true,
    platform: 'node',
    target: 'node22',
    format: 'cjs',
    outfile: outfile,
    minify: true,
    sourcemap: false,
  });

  // 2. Prepare staging directory for clean zipping
  cleanDir(STAGING_DIR);
  fs.mkdirSync(STAGING_DIR, { recursive: true });

  // Copy bundled file as lambda.js so handler is lambda.handler
  fs.copyFileSync(outfile, path.join(STAGING_DIR, 'lambda.js'));

  // 3. Create real ZIP archive (never use tar, which produces tarballs that AWS CLI rejects)
  console.log('Step 2: Creating deployment ZIP package...');
  let archived = false;

  // Attempt 1: python -m zipfile (always available on Ubuntu CI runners and Windows dev environments)
  try {
    const pyCmd = process.platform === 'win32' ? 'python' : 'python3';
    execSync(`${pyCmd} -m zipfile -c "${OUTPUT_ZIP}" lambda.js`, {
      cwd: STAGING_DIR,
      stdio: 'pipe',
    });
    if (fs.existsSync(OUTPUT_ZIP) && fs.statSync(OUTPUT_ZIP).size > 0) {
      archived = true;
    }
  } catch (_pyErr) {}

  // Attempt 2: native zip command (Linux / macOS)
  if (!archived && process.platform !== 'win32') {
    try {
      execSync(`zip -q -r "${OUTPUT_ZIP}" lambda.js`, {
        cwd: STAGING_DIR,
        stdio: 'pipe',
      });
      if (fs.existsSync(OUTPUT_ZIP) && fs.statSync(OUTPUT_ZIP).size > 0) {
        archived = true;
      }
    } catch (_zipErr) {}
  }

  // Attempt 3: PowerShell Compress-Archive (Windows fallback)
  if (!archived && process.platform === 'win32') {
    try {
      execSync(
        `powershell -NoProfile -Command "Compress-Archive -Path '${STAGING_DIR}\\lambda.js' -DestinationPath '${OUTPUT_ZIP}' -Force"`,
        { stdio: 'pipe' }
      );
      if (fs.existsSync(OUTPUT_ZIP) && fs.statSync(OUTPUT_ZIP).size > 0) {
        archived = true;
      }
    } catch (_psErr) {}
  }

  // Clean staging directory
  cleanDir(STAGING_DIR);

  if (!fs.existsSync(OUTPUT_ZIP)) {
    throw new Error(`ZIP package was not found at ${OUTPUT_ZIP}`);
  }

  const stats = fs.statSync(OUTPUT_ZIP);
  const sizeKb = (stats.size / 1024).toFixed(1);

  console.log('\n=== Lambda Deployment Package Created Successfully ===');
  console.log(`Path: ${OUTPUT_ZIP}`);
  console.log(`Size: ${sizeKb} KB (${stats.size} bytes)`);
  console.log('Runtime: Node.js 22.x');
  console.log('Handler: lambda.handler\n');
}

main().catch((err) => {
  console.error('\nBuild failed:', err);
  cleanDir(STAGING_DIR);
  process.exit(1);
});
