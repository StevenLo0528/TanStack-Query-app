import PostsTable from './components/PostsTable.jsx'

export default function App() {
  return (
    <div style={{ padding: 16, maxWidth: 1000, margin: '0 auto', fontFamily: 'system-ui, Arial' }}>
      <h1 style={{ marginBottom: 12 }}>Facebook Posts</h1>
      
      <PostsTable />
    </div>
  )
}