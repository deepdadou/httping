/**
 * 彩色输出格式化工具
 */
const chalk = require('chalk');

/**
 * 格式化 HTTP 状态码为彩色文字
 */
function formatStatus(statusCode) {
  if (statusCode >= 200 && statusCode < 300) {
    return chalk.green(`[${statusCode} OK]`);
  } else if (statusCode >= 300 && statusCode < 400) {
    return chalk.cyan(`[${statusCode} Redirect]`);
  } else if (statusCode >= 400 && statusCode < 500) {
    return chalk.yellow(`[${statusCode} Client Error]`);
  } else if (statusCode >= 500) {
    return chalk.red(`[${statusCode} Server Error]`);
  }
  return `[${statusCode}]`;
}

/**
 * 格式化响应头为彩色输出
 */
function formatHeaders(headers) {
  const lines = [];
  for (const [key, value] of Object.entries(headers)) {
    lines.push(chalk.blue(`${key}: `) + chalk.white(value));
  }
  return lines.join('\n');
}

/**
 * 格式化响应时间
 */
function formatTime(ms) {
  if (ms < 1000) {
    return chalk.green(`${ms}ms`);
  } else if (ms < 5000) {
    return chalk.yellow(`${ms}ms`);
  } else {
    return chalk.red(`${ms}ms`);
  }
}

/**
 * 智能格式化响应体
 */
function formatBody(body, contentType = '') {
  if (!body) return chalk.gray('(空响应)');

  const text = typeof body === 'string' ? body : JSON.stringify(body, null, 2);

  if (contentType.includes('application/json')) {
    return formatJSON(text);
  } else if (contentType.includes('text/html')) {
    return formatHTML(text);
  } else if (contentType.includes('text/xml') || contentType.includes('application/xml')) {
    return formatXML(text);
  } else {
    // 纯文本或未知类型，尝试 JSON 解析
    try {
      const parsed = JSON.parse(text);
      return formatJSON(JSON.stringify(parsed, null, 2));
    } catch {
      return chalk.white(text);
    }
  }
}

/**
 * 格式化 JSON（彩色）
 */
function formatJSON(json) {
  try {
    const obj = typeof json === 'string' ? JSON.parse(json) : json;
    const str = JSON.stringify(obj, null, 2);
    return str
      .replace(/"([^"]+)":/g, (match, key) => chalk.blue(`"${key}":`))
      .replace(/: "([^"]*)"/g, (match, value) => `: ${chalk.green(`"${value}"`)}`)
      .replace(/: (true|false)/g, (match, value) => `: ${chalk.cyan(value)}`)
      .replace(/: (\d+)/g, (match, value) => `: ${chalk.yellow(value)}`)
      .replace(/: (null)/g, (match, value) => `: ${chalk.gray(value)}`);
  } catch {
    return chalk.white(json);
  }
}

/**
 * 格式化 HTML
 */
function formatHTML(html) {
  if (html.length > 3000) {
    html = html.substring(0, 3000) + chalk.gray('\n... (truncated)');
  }
  return html
    .replace(/</g, chalk.gray('<'))
    .replace(/>/g, chalk.gray('>'))
    .replace(/<\/?(\w+)/g, (m, tag) => m.replace(tag, chalk.cyan(tag)))
    .replace(/<\/?(\w+)([^>]*)>/g, (m, tag, attrs) => {
      const coloredAttrs = attrs.replace(/(\w+)=/g, (_, attr) => chalk.yellow(attr) + '=');
      return chalk.gray('<') + chalk.cyan(tag) + coloredAttrs + chalk.gray('>');
    });
}

/**
 * 格式化 XML
 */
function formatXML(xml) {
  if (xml.length > 3000) {
    xml = xml.substring(0, 3000) + chalk.gray('\n... (truncated)');
  }
  return xml
    .replace(/</g, chalk.gray('<'))
    .replace(/>/g, chalk.gray('>'))
    .replace(/<\?xml([^>]*)\?>/g, (m) => chalk.magenta(m))
    .replace(/<\/?(\w+)/g, (m, tag) => m.replace(tag, chalk.cyan(tag)));
}

/**
 * 打印分隔线
 */
function printDivider() {
  console.log(chalk.gray('─'.repeat(60)));
}

/**
 * 打印标题
 */
function printTitle(text) {
  console.log(chalk.bold.underline(text));
}

module.exports = {
  formatStatus,
  formatHeaders,
  formatTime,
  formatBody,
  formatJSON,
  formatHTML,
  formatXML,
  printDivider,
  printTitle,
};
