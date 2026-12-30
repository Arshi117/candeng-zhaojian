// Joins src/ into one self-contained page: node tools/build.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), src = path.join(root, 'src'), rd = f => fs.readFileSync(path.join(src, f), 'utf8');
const js = fs.readdirSync(src).filter(f => /^\d\d_.*\.js$/.test(f)).sort().map(rd).join('\n');
new Function(js); // fail early on syntax errors
if (js.includes('</script')) throw new Error('script would be cut short');
const html = rd('index.html').replace('/*CSS*/', () => rd('style.css')).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(root, 'emberdeep.html'), html); console.log('emberdeep.html', (html.length / 1024).toFixed(0) + ' KB');
