// src/components/PostsTable.jsx
import React, { useState } from "react";
// 引入 React Query 的必要 Hook
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// 引入 Axios 進行 API 請求
import axios from "axios";

// 設定 API 基礎 URL，方便日後修改
const API_BASE_URL = "http://localhost:3000/api/posts";

/**
 * 從後端 API 取得所有文章列表
 */
const fetchPosts = async () => {
  const res = await axios.get(API_BASE_URL);
  return res.data;
};

/**
 * 向後端 API 新增一篇文章
 * @param {object} newPost - 包含作者和內容的新文章資料
 */
const addPost = async (newPost) => {
  // 模擬延遲，讓使用者看到「新增中...」的狀態
  await new Promise(resolve => setTimeout(resolve, 500));
  const res = await axios.post(API_BASE_URL, newPost);
  return res.data;
};

export default function PostsTable() {
  const [selectedPost, setSelectedPost] = useState(null);
  const [newPost, setNewPost] = useState({ author: "", content: "" });
  const queryClient = useQueryClient();

  // 使用 useQuery 獲取文章列表
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["posts"],
    queryFn: fetchPosts,
    staleTime: 1000 * 60 * 5, // 5 分鐘內資料保持新鮮
  });

  // 使用 useMutation 處理新增文章的邏輯
  const mutation = useMutation({
    mutationFn: addPost,
    onSuccess: () => {
      // 新增成功後，讓 'posts' 這個 query 失效，並重新獲取資料
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      // 清空表單欄位
      setNewPost({ author: "", content: "" });
      alert("文章新增成功！");
    },
    onError: (err) => {
        alert("新增文章失敗: " + err.message);
    }
  });

  // 處理表單欄位變更
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewPost({ ...newPost, [name]: value });
  };

  // 處理表單提交
  const handleSubmit = (e) => {
    e.preventDefault();
    // 檢查欄位是否為空
    if (!newPost.author.trim() || !newPost.content.trim()) {
        alert("作者和內容都不能為空。");
        return;
    }
    // 呼叫 mutation 的 mutate 函式來執行新增操作
    mutation.mutate(newPost);
  };

  // 根據狀態顯示不同內容
  if (isLoading) return <p>載入中...</p>;
  if (isError) return <p>載入文章時發生錯誤: {error.message}</p>;
  
  return (
    <div>
      <h1>Facebook Posts</h1>
      {/* 新增文章表單 */}
      <div style={{ marginBottom: "30px", padding: "20px", border: "1px solid #ccc", borderRadius: "8px" }}>
        <h2>新增文章</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "10px" }}>
            <input
              type="text"
              name="author"
              placeholder="作者"
              value={newPost.author}
              onChange={handleInputChange}
              style={{ width: "200px", padding: "8px", border: "1px solid #ddd" }}
              disabled={mutation.isPending}
            />
          </div>
          <div style={{ marginBottom: "10px" }}>
            <textarea
              name="content"
              placeholder="內容"
              value={newPost.content}
              onChange={handleInputChange}
              rows="4"
              style={{ width: "100%", padding: "8px", border: "1px solid #ddd" }}
              disabled={mutation.isPending}
            ></textarea>
          </div>
          <button
            type="submit"
            disabled={mutation.isPending}
            style={{ padding: "8px 15px", backgroundColor: "#007bff", color: "white", border: "none", borderRadius: "5px", cursor: "pointer" }}
          >
            {mutation.isPending ? "新增中..." : "送出文章"}
          </button>
        </form>
      </div>

      {/* 文章列表表格 */}
      <table
        border="1"
        cellPadding="8"
        style={{
          borderCollapse: "collapse",
          width: "100%",
          tableLayout: "fixed",
        }}
      >
        <thead>
          <tr>
            <th style={{ width: "50px" }}>ID</th>
            <th style={{ width: "120px" }}>作者</th>
            <th style={{ width: "120px" }}>日期</th>
            <th>內容</th>
            <th style={{ width: "80px" }}>操作</th>
          </tr>
        </thead>
        <tbody>
          {data && data.length > 0 ? (
            data.map((post) => (
              <tr key={post.id} style={{ height: "60px" }}>
                <td>{post.id}</td>
                <td>{post.author}</td>
                <td>{post.date}</td>
                <td
                  style={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {post.content}
                </td>
                <td>
                  {/* 當內容長度大於 10 或有需要時顯示按鈕 */}
                  {post.content.length > 10 && (
                    <button onClick={() => setSelectedPost(post)} style={{ padding: "5px 10px", cursor: "pointer" }}>
                      展開
                    </button>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" style={{ textAlign: "center", padding: "20px" }}>目前沒有文章。</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Modal 彈出式視窗 */}
      {selectedPost && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 999,
          }}
          onClick={() => setSelectedPost(null)}
        >
          <div
            style={{
              backgroundColor: "white",
              padding: "20px",
              maxWidth: "600px",
              borderRadius: "8px",
              maxHeight: "80vh",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>完整內容</h2>
            <p style={{ color: "black", whiteSpace: "pre-wrap" }}>{selectedPost.content}</p>
            <button onClick={() => setSelectedPost(null)} style={{ marginTop: "20px", padding: "8px 15px", cursor: "pointer" }}>
              關閉
            </button>
          </div>
        </div>
      )}
    </div>
  );
}