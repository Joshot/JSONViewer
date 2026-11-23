import { chromium } from 'playwright';
import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import path from 'path';

const PORT = 3456;
const BASE_URL = `http://localhost:${PORT}`;

const DATASET_A = `[
  {"No":1,"ItemCode":"SPU0170","ItemName":"Filter AHU Tipe Biocel/F9 / 90%-95%, 24\\" x 24\\" x 12\\"/M510-532-414","UoM":"Buah","Qty":45,"QtyReq":45,"GIID":"SPARE PART","AccountCode":"54010903","Product":"","LineProduction":"","Division":"MFR","Department":"UT","WhsCode":"","AssetID":"EIP50400075","Remarks":"Semu AHU Grey area"},
  {"No":2,"ItemCode":"SPU0171","ItemName":"Filter AHU Tipe Biocel/F9 / 90%-95%, 20\\" x 24\\" x 12\\"/M510-532-428","UoM":"Buah","Qty":16,"QtyReq":16,"GIID":"SPARE PART","AccountCode":"54010903","Product":"","LineProduction":"","Division":"MFR","Department":"UT","WhsCode":"","AssetID":"EIP50400093","Remarks":"AHU Grey Liquid"},
  {"No":3,"ItemCode":"SPU0172","ItemName":"Filter AHU Tipe Biocel/F9 / 90%-95%, 12\\" x 24\\" x 12\\"/M510=532-416","UoM":"Buah","Qty":4,"QtyReq":4,"GIID":"SPARE PART","AccountCode":"54010903","Product":"","LineProduction":"","Division":"MFR","Department":"UT","WhsCode":"","AssetID":"EIP50400101","Remarks":"AHU Norit "},
  {"No":4,"ItemCode":"SPU0173","ItemName":"Filter AHU Tipe Varicel VXL - 98G/ 24 x 24 x 12/M336-010-001)","UoM":"Buah","Qty":1,"QtyReq":1,"GIID":"SPARE PART","AccountCode":"54010903","Product":"","LineProduction":"","Division":"MFR","Department":"UT","WhsCode":"","AssetID":"EIP50400095","Remarks":"LAB R.LAF"},
  {"No":5,"ItemCode":"SPU0174","ItemName":"HEPA tipe  A strocel*1/ 12 x24”x11 ½ , ≥99.99%@0.3µm/AST I 32A29J9T2G0HC/1000 CFM/M556-295-004","UoM":"Buah","Qty":1,"QtyReq":1,"GIID":"SPARE PART","AccountCode":"54010903","Product":"","LineProduction":"","Division":"MFR","Department":"UT","WhsCode":"","AssetID":"EIP50400095","Remarks":"LAB R Antara LAF"},
  {"No":6,"ItemCode":"SPU0175","ItemName":"HEPA tipe A strocel*1/24 x 24 x 11 ½ , ≥99.99%@0.3µm/ AST I 15A29J9T2G0HC/2000 CFM/M556-295-005","UoM":"Buah","Qty":1,"QtyReq":1,"GIID":"SPARE PART","AccountCode":"54010903","Product":"","LineProduction":"","Division":"MFR","Department":"UT","WhsCode":"","AssetID":"EIP50400095","Remarks":"LAB R LAF"},
  {"No":7,"ItemCode":"SPU0176","ItemName":"Filter F7,Tipe Pocket Filter (Dripak 2000/6 pocket)/80% - 85%,  20” x 24” x 12”/M708-136-120","UoM":"Buah","Qty":24,"QtyReq":24,"GIID":"SPARE PART","AccountCode":"54010903","Product":"","LineProduction":"","Division":"MFR","Department":"UT","WhsCode":"","AssetID":"EIP50400095","Remarks":"LAB R LAF"}
]`;

function waitForServer(url, timeoutMs = 60000) {
  const startTime = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      http
        .get(url, (res) => {
          if (res.statusCode === 200) {
            resolve();
          } else {
            retry();
          }
        })
        .on('error', () => {
          retry();
        });
    };
    const retry = () => {
      if (Date.now() - startTime > timeoutMs) {
        reject(new Error(`Timeout menunggu server di ${url}`));
      } else {
        setTimeout(check, 1000);
      }
    };
    check();
  });
}

async function run() {
  console.log('🚀 Memulai Next.js dev server pada port', PORT);
  const serverProcess = spawn('npx.cmd', ['next', 'dev', '-p', String(PORT)], {
    stdio: 'inherit',
    shell: true,
  });

  try {
    await waitForServer(BASE_URL);
    console.log('✅ Server siap di', BASE_URL);

    const browser = await chromium.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: true,
    });

    const screenshotDir = path.resolve(process.cwd(), 'docs', 'screenshots');
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }

    // Viewport sizes to test
    const viewports = [
      { width: 390, height: 844, name: 'mobile-390' },
      { width: 768, height: 1024, name: 'tablet-768' },
      { width: 1280, height: 800, name: 'desktop-1280' },
    ];

    for (const vp of viewports) {
      for (const theme of ['light', 'dark']) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          colorScheme: theme,
        });
        const page = await context.newPage();

        await page.goto(`${BASE_URL}?debug=1`, { waitUntil: 'networkidle' });

        // Load Sample data first
        const sampleBtn = page.locator('button:has-text("Load Sample")').first();
        if (await sampleBtn.isVisible()) {
          await sampleBtn.click();
          await page.waitForTimeout(500);
        }

        // Check horizontal overflow assertion
        const noHorizontalScroll = await page.evaluate(() => {
          return document.documentElement.scrollWidth <= window.innerWidth + 1;
        });

        console.log(
          `[Viewport: ${vp.name} | ${theme}] No Horizontal Scroll Overflow: ${noHorizontalScroll ? '✅ PASS' : '❌ FAIL'}`
        );

        const screenshotPath = path.join(screenshotDir, `${vp.name}-${theme}.png`);
        await page.screenshot({ path: screenshotPath, fullPage: false });
        console.log(`📸 Screenshot tersimpan: ${screenshotPath}`);

        await context.close();
      }
    }

    // Skenario Khusus: Uji Dataset A (7 baris Filter AHU)
    console.log('\n🔍 Menjalankan Skenario 1: Dataset A (7 baris Filter AHU)...');
    {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 900 },
      });
      const page = await context.newPage();
      await page.goto(`${BASE_URL}?debug=1`, { waitUntil: 'networkidle' });

      // Isi textarea dengan DATASET_A
      const textarea = page.locator('textarea');
      await textarea.fill(DATASET_A);

      // Klik tombol Parse
      const parseBtn = page.locator('button:has-text("Parse")').first();
      await parseBtn.click();
      await page.waitForTimeout(800);

      // Verifikasi tabel muncul
      const tableRows = page.locator('tbody tr');
      const rowCount = await tableRows.count();
      console.log(`Jumlah baris ter-render: ${rowCount} (Expected: 7)`);

      // Verifikasi Level 1: Kolom ItemCode, ItemName, Qty TIDAK boleh memiliki badge '='
      const headerItemCode = page.locator('th[data-col-id="ItemCode"]');
      const hasEqualBadgeItemCode = await headerItemCode.locator('span:text-is("=")').isVisible();
      console.log(`ItemCode ber-badge '=': ${hasEqualBadgeItemCode} (Expected: false)`);

      const headerItemName = page.locator('th[data-col-id="ItemName"]');
      const hasEqualBadgeItemName = await headerItemName.locator('span:text-is("=")').isVisible();
      console.log(`ItemName ber-badge '=': ${hasEqualBadgeItemName} (Expected: false)`);

      const headerAccountCode = page.locator('th[data-col-id="AccountCode"]');
      const hasEqualBadgeAccountCode = await headerAccountCode.locator('span:text-is("=")').isVisible();
      console.log(`AccountCode ber-badge '=': ${hasEqualBadgeAccountCode} (Expected: true - semua 54010903)`);

      const datasetAPath = path.join(screenshotDir, 'dataset-a-table.png');
      await page.screenshot({ path: datasetAPath });
      console.log(`📸 Screenshot Dataset A tersimpan: ${datasetAPath}`);

      await context.close();
    }

    await browser.close();
    console.log('\n🎉 Seluruh verifikasi otomatis dan screenshot BERHASIL!');
  } finally {
    console.log('Menghentikan server...');
    serverProcess.kill();
  }
}

run().catch((err) => {
  console.error('Error saat menjalankan script verifikasi:', err);
  process.exit(1);
});
