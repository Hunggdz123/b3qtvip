
const fs = require('fs');
const path = require('path');

const BASE = 'https://x8usa.top/';
const OUTPUT = path.join(__dirname, 'x8usa');

async function download(url) {
    try {
        const response = await fetch(url);

        if (!response.ok) {
            console.log('Lỗi HTTP:', response.status, url);
            return;
        }

        const pathname = decodeURIComponent(new URL(url).pathname);
        const filename = path.join(
            OUTPUT,
            pathname.replace(/^\/+/, '') || 'index.html'
        );

        fs.mkdirSync(path.dirname(filename), { recursive: true });

        const buffer = Buffer.from(await response.arrayBuffer());
        fs.writeFileSync(filename, buffer);

        console.log('Đã tải:', pathname);
    } catch (error) {
        console.log('Không tải được:', url, error.message);
    }
}

async function main() {
    fs.mkdirSync(OUTPUT, { recursive: true });

    const browser = require('playwright');
    const instance = await browser.chromium.launch();
    const page = await instance.newPage();

    await page.goto(BASE, { waitUntil: 'networkidle' });

    const html = await page.content();
    fs.writeFileSync(path.join(OUTPUT, 'index.html'), html);

    const assets = await page.evaluate(() => {
        const urls = [];

        document.querySelectorAll('script[src], img[src], link[href]')
            .forEach(el => {
                const url = el.src || el.href;
                if (url) urls.push(url);
            });

        return [...new Set(urls)];
    });

    await instance.close();

    for (const url of assets) {
        const parsed = new URL(url);

        if (parsed.hostname === 'x8usa.top') {
            await download(url);
        }
    }

    console.log('\nHOÀN TẤT! Source nằm tại:', OUTPUT);
}

main();
