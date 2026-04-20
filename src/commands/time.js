/**
 * Time 命令 - 测量响应时间
 */
const chalk = require('chalk');
const { measureTime } = require('../utils/http.js');
const { formatTime, printDivider } = require('../utils/colors.js');

async function time(url, options = {}) {
  const count = options.count || 1;
  const headers = parseHeaders(options.header || []);

  console.log(chalk.dim(`→ Timing ${url} (${count} request${count > 1 ? 's' : ''})`));
  printDivider();

  const times = [];

  for (let i = 1; i <= count; i++) {
    process.stdout.write(chalk.dim(`  #${i}... `));

    const elapsed = await measureTime(url, { headers });

    if (elapsed < 0) {
      console.log(chalk.red('✗ Failed'));
    } else {
      console.log(formatTime(elapsed));
      times.push(elapsed);
    }
  }

  // 统计
  if (times.length > 0) {
    console.log();
    printDivider();

    const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
    const min = Math.min(...times);
    const max = Math.max(...times);

    console.log(chalk.bold('📊 Stats:'));
    console.log(`  平均: ${formatTime(avg)}`);
    console.log(`  最小: ${formatTime(min)}`);
    console.log(`  最大: ${formatTime(max)}`);
  }
}

function parseHeaders(headerArray) {
  const headers = {};
  for (const h of headerArray) {
    const colonIndex = h.indexOf(':');
    if (colonIndex > 0) {
      const key = h.substring(0, colonIndex).trim();
      const value = h.substring(colonIndex + 1).trim();
      headers[key] = value;
    }
  }
  return headers;
}

module.exports = { time };
