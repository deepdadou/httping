/**
 * HTTP 客户端封装
 */
const http = require('http');
const https = require('https');
const { URL } = require('url');

/**
 * 发送 HTTP 请求
 */
async function request(url, options = {}) {
  const {
    method = 'GET',
    headers = {},
    data = null,
    timeout = 30000,
    followRedirect = false,
  } = options;

  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const isHttps = parsedUrl.protocol === 'https:';
    const client = isHttps ? https : http;

    const requestOptions = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (isHttps ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search,
      method: method,
      headers: {
        'User-Agent': 'httping/1.0',
        'Accept': '*/*',
        ...headers,
      },
      timeout,
    };

    const req = client.request(requestOptions, (res) => {
      const chunks = [];

      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf8');
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body,
          contentType: res.headers['content-type'] || '',
        });
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`请求超时 (${timeout}ms)`));
    });

    // 发送 body
    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
        req.write(data);
    }

    req.end();
  });
}

/**
 * 测量请求时间（不关心响应内容）
 */
async function measureTime(url, options = {}) {
  const start = Date.now();

  try {
    await request(url, { ...options, timeout: options.timeout || 10000 });
    return Date.now() - start;
  } catch (error) {
    return -1; // 请求失败
  }
}

module.exports = {
  request,
  measureTime,
};
