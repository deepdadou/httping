/**
 * Replay 命令 - 重放历史请求
 */
const chalk = require('chalk');
const { getRecord } = require('../utils/history.js');
const { request } = require('../utils/http.js');
const { formatStatus, formatHeaders, formatBody, printDivider } = require('../utils/colors.js');

async function replay(id, options = {}) {
  const record = getRecord(id);

  if (!record) {
    console.error(chalk.red(`✗ 未找到历史记录 #${id}`));
    console.log(chalk.dim('使用 httping history 查看历史记录'));
    process.exit(1);
  }

  const startTime = Date.now();

  try {
    console.log(chalk.dim(`→ Replay #${id}: ${record.method} ${record.url}`));

    const res = await request(record.url, {
      method: record.method,
      headers: record.headers,
      data: record.data,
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

  } catch (error) {
    console.error(chalk.red(`\n✗ 请求失败: ${error.message}`));
    process.exit(1);
  }
}

module.exports = { replay };
