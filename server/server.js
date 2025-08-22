/* const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const port = 3000;

// 啟用 CORS，讓前端（例如在不同的網域）可以存取這個 API
app.use(cors());

// 新增一個針對根路徑 '/' 的路由
app.get('/', (req, res) => {
  res.send('Welcome to the server!');
});

// 定義 JSON 檔案的路徑
const postsFilePath = path.join(__dirname, 'facebook_posts.json');

// 建立一個 API 端點來提供 JSON 資料
app.get('/api/posts', (req, res) => {
  fs.readFile(postsFilePath, 'utf8', (err, data) => {
    if (err) {
      console.error('讀取檔案時發生錯誤:', err);
      return res.status(500).json({ error: '伺服器內部錯誤' });
    }
    try {
      const posts = JSON.parse(data);
      res.json(posts);
    } catch (parseError) {
      console.error('解析 JSON 時發生錯誤:', parseError);
      res.status(500).json({ error: '伺服器內部錯誤' });
    }
  });
});

// 啟動伺服器
app.listen(port, () => {
  console.log(`伺服器正在運行於 http://localhost:${port}`);
}); */
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const port = 3000;

// 啟用 CORS，讓前端可以存取這個 API
app.use(cors());

// 新增這行，讓伺服器能夠解析 JSON 格式的請求主體
app.use(express.json());

// 根路徑路由
app.get('/', (req, res) => {
  res.send('Welcome to the server!');
});

// 定義 JSON 檔案的路徑
const postsFilePath = path.join(__dirname, 'facebook_posts.json');

// GET 路由：取得所有文章
app.get('/api/posts', (req, res) => {
  fs.readFile(postsFilePath, 'utf8', (err, data) => {
    if (err) {
      console.error('讀取檔案時發生錯誤:', err);
      // 如果檔案不存在，回傳空陣列
      if (err.code === 'ENOENT') {
        return res.status(200).json([]);
      }
      return res.status(500).json({ error: '伺服器內部錯誤' });
    }
    try {
      const posts = JSON.parse(data);
      // 確保回傳的資料格式為陣列
      res.json(Array.isArray(posts) ? posts : []);
    } catch (parseError) {
      console.error('解析 JSON 時發生錯誤:', parseError);
      res.status(500).json({ error: '伺服器內部錯誤' });
    }
  });
});

// 新增 POST 路由：處理新增文章請求
app.post('/api/posts', (req, res) => {
  const { author, content } = req.body;

  // 簡單的資料驗證
  if (!author || !content) {
    return res.status(400).json({ error: '作者和內容都不能為空。' });
  }

  // 讀取現有文章
  fs.readFile(postsFilePath, 'utf8', (err, data) => {
    let posts = [];
    if (err && err.code !== 'ENOENT') {
      console.error('讀取檔案時發生錯誤:', err);
      return res.status(500).json({ error: '伺服器內部錯誤' });
    }
    try {
      // 嘗試解析現有資料，如果檔案為空或不存在，posts 會是空陣列
      posts = data ? JSON.parse(data) : [];
      if (!Array.isArray(posts)) {
        posts = [];
      }
    } catch (parseError) {
      console.error('解析 JSON 時發生錯誤:', parseError);
      return res.status(500).json({ error: '伺服器內部錯誤' });
    }

    // 建立新文章物件，包含 id 和日期
    const newPost = {
      id: posts.length > 0 ? Math.max(...posts.map(p => p.id)) + 1 : 1, // 簡單地產生不重複的 ID
      author: author,
      date: new Date().toISOString().slice(0, 10), // 格式化日期為 YYYY-MM-DD
      content: content,
    };

    // 將新文章加入陣列
    posts.push(newPost);

    // 將更新後的文章陣列寫回檔案
    fs.writeFile(postsFilePath, JSON.stringify(posts, null, 2), 'utf8', (writeErr) => {
      if (writeErr) {
        console.error('寫入檔案時發生錯誤:', writeErr);
        return res.status(500).json({ error: '伺服器內部錯誤' });
      }
      // 成功後回傳新文章物件和 201 Created 狀態碼
      res.status(201).json(newPost);
    });
  });
});

// 啟動伺服器
app.listen(port, () => {
  console.log(`伺服器正在運行於 http://localhost:${port}`);
});

