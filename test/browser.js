// finds a Chrome and opens it with a software GPU, so every test also runs on a machine without a graphics card.
// CHROME=/path/to/chrome picks one by hand
const { chromium } = require('playwright-core');
const args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'];
exports.launch = async (extra = []) => {
  const o = { args: [...args, ...extra] }, tries = process.env.CHROME ? [{ executablePath: process.env.CHROME }] : [{ channel: 'chrome' }, {}, { channel: 'msedge' }];
  let err;
  for (const t of tries) try { return await chromium.launch({ ...o, ...t }); } catch (e) { err = e; }
  throw new Error('没有找到 Chrome。装一个，或者 npx playwright-core install chromium，或者用 CHROME=/路径 指定\n' + err.message);
};
