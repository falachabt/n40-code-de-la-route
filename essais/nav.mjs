import c from '@sparticuz/chromium'; import { chromium } from 'playwright-core';
export const ouvrir = async () => chromium.launch({ executablePath: await c.executablePath(), headless: true, args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--no-proxy-server','--autoplay-policy=no-user-gesture-required'] });
