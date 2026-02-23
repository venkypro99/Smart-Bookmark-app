'use client'
import { useState, useEffect, useCallback } from 'react'
import { signOut } from 'next-auth/react'

interface Bookmark {
  _id: string
  url: string
  title: string
  createdAt: string
}

export default function BookmarkApp({ user }: { user: any }) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  const fetchBookmarks = useCallback(async () => {
    const res = await fetch('/api/bookmarks')
    if (res.ok) {
      const data = await res.json()
      setBookmarks(data)
    }
    setFetching(false)
  }, [])

  useEffect(() => {
    fetchBookmarks()
    // Real-time polling every 3 seconds
    const interval = setInterval(fetchBookmarks, 3000)
    return () => clearInterval(interval)
  }, [fetchBookmarks])

  async function addBookmark(e: React.FormEvent) {
    e.preventDefault()
    if (!url.trim() || !title.trim()) return
    setLoading(true)

    // Auto-add https if missing
    const finalUrl = url.startsWith('http') ? url : `https://${url}`

    const res = await fetch('/api/bookmarks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: finalUrl, title }),
    })

    if (res.ok) {
      const newBookmark = await res.json()
      setBookmarks((prev) => [newBookmark, ...prev])
      setUrl('')
      setTitle('')
    }
    setLoading(false)
  }

  async function deleteBookmark(id: string) {
    setBookmarks((prev) => prev.filter((b) => b._id !== id))
    await fetch(`/api/bookmarks/${id}`, { method: 'DELETE' })
  }

  function getDomain(url: string) {
    try { return new URL(url).hostname.replace('www.', '') }
    catch { return url }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '0 0 80px' }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid var(--border)',
        padding: '18px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'sticky', top: 0, zIndex: 10,
        background: 'rgba(13,13,13,0.95)',
        backdropFilter: 'blur(12px)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>🔖</span>
          <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 18 }}>Smart Bookmark</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {user?.image && (
            <img src={user.image} alt="avatar"
              style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid var(--border)' }} />
          )}
          <span style={{ color: 'var(--muted)', fontSize: 13 }}>{user?.name}</span>
          <button onClick={() => signOut()} style={{
            background: 'var(--surface)', color: 'var(--muted)',
            border: '1px solid var(--border)', borderRadius: 8,
            padding: '6px 14px', fontSize: 13, cursor: 'pointer'
          }}>
            Sign out
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 640, margin: '0 auto', padding: '40px 24px' }}>
        {/* Add Bookmark Form */}
        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 16, padding: 24, marginBottom: 36
        }}>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 20, marginBottom: 20 }}>
            Add Bookmark
          </h2>
          <form onSubmit={addBookmark} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              style={{
                background: 'var(--bg)', border: '1px solid var(--border)',
                borderRadius: 10, padding: '12px 16px', color: 'var(--text)',
                fontSize: 15, outline: 'none',
                transition: 'border-color 0.2s'
              }}
              onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
              onBlur={e => (e.target.style.borderColor = 'var(--border)')}
            />
            <input
              type="text"
              placeholder="URL (e.g. github.com)"
              value={url}
              onChange={e => setUrl(e.target.value)}
              required
              style={{
                background: 'var(--bg)', border: '1px solid var(--border)',
                borderRadius: 10, padding: '12px 16px', color: 'var(--text)',
                fontSize: 15, outline: 'none',
                transition: 'border-color 0.2s'
              }}
              onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
              onBlur={e => (e.target.style.borderColor = 'var(--border)')}
            />
            <button
              type="submit"
              disabled={loading}
              style={{
                background: loading ? '#a0c030' : 'var(--accent)',
                color: '#111', border: 'none', borderRadius: 10,
                padding: '13px', fontSize: 15, fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: 'Syne', transition: 'opacity 0.2s'
              }}
            >
              {loading ? 'Saving...' : '+ Save Bookmark'}
            </button>
          </form>
        </div>

        {/* Bookmark List */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 20 }}>
              Your Bookmarks
              <span style={{
                marginLeft: 10, background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 20, padding: '2px 10px',
                fontSize: 13, fontWeight: 400, color: 'var(--muted)'
              }}>
                {bookmarks.length}
              </span>
            </h2>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>
              ● Live
            </span>
          </div>

          {fetching ? (
            <div style={{ color: 'var(--muted)', textAlign: 'center', padding: 40 }}>Loading...</div>
          ) : bookmarks.length === 0 ? (
            <div style={{
              border: '1px dashed var(--border)', borderRadius: 16,
              padding: 48, textAlign: 'center', color: 'var(--muted)'
            }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>🔖</div>
              <p>No bookmarks yet. Add your first one above!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {bookmarks.map(bookmark => (
                <div key={bookmark._id} style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 14, padding: '16px 20px',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  gap: 16,
                  transition: 'border-color 0.2s',
                }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.borderColor = '#3a3a3a')}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor = 'var(--border)')}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <a
                      href={bookmark.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: 'var(--text)', textDecoration: 'none',
                        fontWeight: 500, fontSize: 15,
                        display: 'block', marginBottom: 4,
                      }}
                      onMouseEnter={e => ((e.target as HTMLElement).style.color = 'var(--accent)')}
                      onMouseLeave={e => ((e.target as HTMLElement).style.color = 'var(--text)')}
                    >
                      {bookmark.title}
                    </a>
                    <span style={{
                      color: 'var(--muted)', fontSize: 12,
                      display: 'flex', alignItems: 'center', gap: 6
                    }}>
                      <img
                        src={`https://www.google.com/s2/favicons?domain=${getDomain(bookmark.url)}&sz=16`}
                        alt="" width={14} height={14}
                        style={{ borderRadius: 2 }}
                        onError={e => ((e.target as HTMLElement).style.display = 'none')}
                      />
                      {getDomain(bookmark.url)}
                    </span>
                  </div>

                  <button
                    onClick={() => deleteBookmark(bookmark._id)}
                    style={{
                      background: 'transparent', border: '1px solid transparent',
                      borderRadius: 8, padding: '6px 10px',
                      color: 'var(--muted)', cursor: 'pointer', fontSize: 16,
                      flexShrink: 0, transition: 'all 0.15s'
                    }}
                    onMouseEnter={e => {
                      const el = e.currentTarget as HTMLElement
                      el.style.color = '#ff4444'
                      el.style.borderColor = '#ff4444'
                      el.style.background = 'rgba(255,68,68,0.08)'
                    }}
                    onMouseLeave={e => {
                      const el = e.currentTarget as HTMLElement
                      el.style.color = 'var(--muted)'
                      el.style.borderColor = 'transparent'
                      el.style.background = 'transparent'
                    }}
                    title="Delete bookmark"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
