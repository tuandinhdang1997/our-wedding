// Đưa trang lên GitHub Pages: build với đường dẫn gốc /<tên-repo>/, rồi đẩy thư mục dist/
// lên nhánh gh-pages của repo `origin`. Chạy: npm run deploy
import { execSync } from 'node:child_process';
import { cpSync, existsSync, writeFileSync } from 'node:fs';

const run = (cmd, opts = {}) => execSync(cmd, { stdio: 'inherit', ...opts });
const out = (cmd) => execSync(cmd, { encoding: 'utf8' }).trim();

const remote = out('git remote get-url origin');
const repo = remote.replace(/\.git$/, '').split('/').pop();
console.log(`Build cho GitHub Pages: /${repo}/`);

run('npm run build', { env: { ...process.env, BASE_PATH: `/${repo}/` } });
// Hai mẫu cũ ở /vow/ và /nau/ giữ nguyên dạng đã build (chỉ chạy đúng với đường dẫn /our-wedding/). Xoá thư mục ban-cu để bỏ.
if (existsSync('ban-cu')) cpSync('ban-cu', 'dist', { recursive: true, force: false });
writeFileSync('dist/.nojekyll', ''); // để GitHub Pages không xử lý file bằng Jekyll

const git = (args) => run(`git ${args}`, { cwd: 'dist' });
git('init -q -b gh-pages');
git('add -A');
git(`commit -q -m "Deploy ${new Date().toISOString()}"`);
git(`push -f "${remote}" gh-pages`);
console.log('Đã đẩy lên nhánh gh-pages. GitHub Pages cập nhật sau khoảng 1 phút.');
