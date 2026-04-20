/**
 * Headers 命令 - 只显示响应头
 */
const chalk = require('chalk');
const { request } = require('../utils/http.js');
const { formatStatus, formatHeaders, formatTime, printDivider } = require('../utils/colors.js');

async function headers(url, options = {}) {
  const startTime = Date.now();
  const headers = parseHeaders(options.header || []);

  try {
    console.log(chalk.dim(`→ HEAD ${url}`));

    const res = await request(url, { method: 'GET', headers });

    const elapsed = Date.now() - startTime;

    printDivider();
    console.log(formatStatus(res.statusCode) + ' ' + chalk.dim(`${elapsed}ms`));
    console.log();
    console.log(formatHeaders(res.headers));

  } catch (error) {
    console.error(chalk.red(`\n✗ 请求失败: ${error.message}`));
    process.exit(1);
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

module.exports = { headers };
