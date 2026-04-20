/**
 * POST 请求命令
 */
const chalk = require('chalk');
const { request } = require('../utils/http.js');
const { addRecord } = require('../utils/history.js');
const { formatStatus, formatHeaders, formatTime, formatBody, printDivider } = require('../utils/colors.js');

async function post(url, options = {}) {
  const startTime = Date.now();
  const headers = parseHeaders(options.header || []);

  // 解析 body
  let body = null;
  if (options.data) {
    try {
      // 尝试解析 JSON
      body = JSON.parse(options.data);
      body = JSON.stringify(body);
      headers['Content-Type'] = headers['Content-Type'] || 'application/json';
    } catch {
      // 非 JSON，直接作为纯文本
      body = options.data;
      headers['Content-Type'] = headers['Content-Type'] || 'text/plain';
    }
  }

  try {
    console.log(chalk.dim(`→ POST ${url}`));
    if (body) {
      console.log(chalk.dim(`→ Body: ${body.substring(0, 100)}${body.length > 100 ? '...' : ''}`));
    }

    const res = await request(url, {
      method: 'POST',
      headers,
      data: body,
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
      const record = addRecord('POST', url, { headers, data: body });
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

module.exports = { post };
