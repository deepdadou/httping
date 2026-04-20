#!/usr/bin/env node
/**
 * httping - HTTP 调试 CLI 入口
 */

const { Command } = require('commander');
const chalk = require('chalk');

const pkg = require('../package.json');

const program = new Command();

program
  .name('httping')
  .description('比 curl 更友好的 HTTP 调试 CLI，支持彩色输出和历史记录')
  .version(pkg.version);

// 延迟加载子命令
program
  .command('get <url>')
  .description('发送 GET 请求')
  .option('-H, --header <header>', '自定义请求头，格式: Key:Value', collect, [])
  .option('-f, --follow', '跟随重定向', false)
  .option('-s, --save', '保存到历史记录', false)
  .action(async (url, opts) => {
    const { get } = await import('../src/commands/get.js');
    await get(url, { ...opts, method: 'GET' });
  });

program
  .command('post <url>')
  .description('发送 POST 请求')
  .option('-d, --data <json>', 'POST 请求体 (JSON 字符串)', '')
  .option('-H, --header <header>', '自定义请求头', collect, [])
  .option('-f, --follow', '跟随重定向', false)
  .option('-s, --save', '保存到历史记录', false)
  .action(async (url, opts) => {
    const { post } = await import('../src/commands/post.js');
    await post(url, opts);
  });

program
  .command('headers <url>')
  .description('只查看响应头')
  .option('-H, --header <header>', '自定义请求头', collect, [])
  .action(async (url, opts) => {
    const { headers } = await import('../src/commands/headers.js');
    await headers(url, opts);
  });

program
  .command('time <url>')
  .description('测量响应时间（不显示 body）')
  .option('-H, --header <header>', '自定义请求头', collect, [])
  .option('-c, --count <n>', '请求次数', parseInt, 1)
  .action(async (url, opts) => {
    const { time } = await import('../src/commands/time.js');
    await time(url, opts);
  });

program
  .command('history')
  .description('查看请求历史')
  .option('--clear', '清空历史记录')
  .action(async (opts) => {
    const { history } = await import('../src/commands/history.js');
    await history(opts);
  });

program
  .command('replay <id>')
  .description('重放历史请求')
  .action(async (id, opts) => {
    const { replay } = await import('../src/commands/replay.js');
    await replay(id, opts);
  });

function collect(value, previous) {
  return previous.concat([value]);
}

program.parse(process.argv);
