/**
 * 请求历史管理
 * 使用 conf 库实现跨平台持久化存储
 */
const { default: Conf } = require('conf');

// 初始化配置存储
const store = new Conf({
  projectName: 'httping',
  projectSuffix: '',
  defaults: {
    history: [],
  },
});

// 历史记录最大条数
const MAX_HISTORY = 100;

/**
 * 添加历史记录
 */
function addRecord(method, url, options = {}) {
  const history = store.get('history', []);
  const record = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    method: method.toUpperCase(),
    url,
    headers: options.headers || {},
    data: options.data || null,
  };

  history.unshift(record); // 新记录在前

  // 限制条数
  if (history.length > MAX_HISTORY) {
    history.splice(MAX_HISTORY);
  }

  store.set('history', history);
  return record;
}

/**
 * 获取所有历史记录
 */
function getHistory() {
  return store.get('history', []);
}

/**
 * 根据 ID 获取单条记录
 */
function getRecord(id) {
  const history = store.get('history', []);
  return history.find((r) => r.id === parseInt(id));
}

/**
 * 清空历史记录
 */
function clearHistory() {
  store.set('history', []);
}

/**
 * 删除指定记录
 */
function deleteRecord(id) {
  const history = store.get('history', []);
  const filtered = history.filter((r) => r.id !== parseInt(id));
  store.set('history', filtered);
}

module.exports = {
  addRecord,
  getHistory,
  getRecord,
  clearHistory,
  deleteRecord,
};
