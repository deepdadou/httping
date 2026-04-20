/**
 * History 命令 - 查看/管理历史记录
 */
const chalk = require('chalk');
const { getHistory, clearHistory } = require('../utils/history.js');
const { printDivider } = require('../utils/colors.js');

async function history(options = {}) {
  if (options.clear) {
    clearHistory();
    console.log(chalk.green('✓ 历史记录已清空'));
    return;
  }

  const records = getHistory();

  if (records.length === 0) {
    console.log(chalk.yellow('暂无历史记录'));
    console.log(chalk.dim('使用 httping get <url> --save 保存请求'));
    return;
  }

  console.log(chalk.bold(`📜 请求历史 (${records.length} 条)\n`));
  printDivider();

  for (const record of records) {
    const time = new Date(record.timestamp).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const methodColor = {
      GET: chalk.green,
      POST: chalk.cyan,
      PUT: chalk.yellow,
      DELETE: chalk.red,
      PATCH: chalk.magenta,
    }[record.method] || chalk.white;

    console.log(
      chalk.dim(`#${record.id} `) +
      chalk.dim(`[${time}] `) +
      methodColor(record.method.padEnd(6)) +
      chalk.white(record.url.substring(0, 60))
    );

    if (record.data) {
      console.log(chalk.dim('  └─ data: ') + chalk.gray(
        JSON.stringify(record.data).substring(0, 50) + '...'
      ));
    }
  }

  console.log();
  printDivider();
  console.log(chalk.dim('重放请求: httping replay <id>'));
}

module.exports = { history };
