/**
 * GET 请求命令
 */
const chalk = require('chalk');
const { request } = require('../utils/http.js');
const { addRecord } = require('../utils/history.js');
const { formatStatus, formatHeaders, formatTime, formatBody, printDivider } = require('../utils/colors.js');

async function get(url, options = {}) {
  const startTime = Date.now();
  const headers = parseHeaders(options.header || []);

  try {
    console.log(chalk.dim(`→ GET ${url}`));
    if (headers['Authorization']) {
      console.log(chalk.dim(`→ Authorization: ${headers['Authorization'].substring(0, 20)}...`));
    }

    const res = await request(url, {
      method: 'GET',
      headers,
      followRedirect: options.follow,
    });

    const elapsed = Date.now() - startTime;

    printDivider();
    console.log(formatStatus(res.statusCode) + ' ' + chalk.dim(`${elapsed}ms`));
    console.log();

    // 响应头
    console.log(chalk.bold('📋 Response Headers:'));
    console.log(formatHeaders(res.headers));
    console.log();

    // 响应体
    console.log(chalk.bold('📄 Response Body:'));
    printDivider();
    console.log(formatBody(res.body, res.contentType));

    // 保存历史
    if (options.save) {
      const record = addRecord('GET', url, { headers });
      console.log(chalk.dim(`\n✓ 已保存到历史记录 #${record.id}`));
    }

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

module.exports = { get };
