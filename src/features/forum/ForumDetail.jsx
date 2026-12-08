import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MessageSquare, Send, Trash2, MessagesSquare, Zap, Sparkles } from 'lucide-react'
import axiosInstance from '../../api/axiosInstance'
import useApi from '../../hooks/useApi'
import { useAuth } from '../../context/useAuth'
import Avatar from '../../components/Avatar'
import Loading from '../../components/Loading'
import ErrorAlert from '../../components/ErrorAlert'
import EmptyState from '../../components/EmptyState'
import { formatDateTime, getErrorMessage } from '../../utils/format'
import { btnDanger, btnPrimary, inputClass } from '../../utils/ui'

export default function ForumDetail() {
  const { slug } = useParams()
  const { user } = useAuth()
  const { data: forum, loading, error, setData } = useApi(`/forums/${slug}`)
  const [content, setContent] = useState('')
  const [posting, setPosting] = useState(false)
  const [postError, setPostError] = useState('')

  if (loading && !forum) return <Loading />
  if (error || !forum) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Link to="/forums" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-950"><ArrowLeft size={16} /> Semua forum</Link>
        <div className="mt-5"><ErrorAlert message={error || 'Forum tidak tersedia.'} /></div>
      </div>
    )
  }

  const isAdmin = user?.role === 'ADMIN'
  const posts = forum.posts ?? []

  async function handleCreatePost(e) {
    e.preventDefault()
    if (!content.trim()) return
    setPostError('')
    setPosting(true)
    try {
      const res = await axiosInstance.post(`/forums/${forum.id}/posts`, { content: content.trim() })
      const created = { ...res.data.data, _count: { replies: 0 } }
      setData((prev) => ({ ...prev, posts: [created, ...(prev.posts ?? [])] }))
      setContent('')
    } catch (err) {
      setPostError(getErrorMessage(err, 'Gagal mengirim topik.'))
    } finally {
      setPosting(false)
    }
  }

  async function handleDeletePost(postId) {
    if (!window.confirm('Hapus topik ini beserta seluruh balasannya?')) return
    try {
      await axiosInstance.delete(`/forums/posts/${postId}`)
      setData((prev) => ({ ...prev, posts: prev.posts.filter((p) => p.id !== postId) }))
    } catch (err) {
      window.alert(getErrorMessage(err, 'Gagal menghapus topik.'))
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <Link to="/forums" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"><ArrowLeft size={16} /> Semua forum</Link>

      <header className="relative mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 to-teal-800 px-6 py-7 text-white sm:px-9 sm:py-9">
        <div className="absolute -right-8 -top-12 h-48 w-48 rounded-full border border-white/10" />
        <div className="absolute -right-1 top-0 h-32 w-32 rounded-full border border-white/10" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-50"><Zap size={14} className="text-lime-300" /> Forum SDG 7</span>
          <h1 className="mt-4 max-w-2xl text-2xl font-bold leading-tight sm:text-4xl">{forum.title}</h1>
          {forum.description && <p className="mt-3 max-w-2xl text-sm leading-6 text-emerald-50/85 sm:text-base">{forum.description}</p>}
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs text-white/90"><MessagesSquare size={14} className="text-lime-300" /> {posts.length} topik dalam ruang ini</div>
        </div>
      </header>

      <section className="mt-6 rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
        {user ? (
          <form onSubmit={handleCreatePost}>
            <div className="mb-4 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-lime-100 text-emerald-800"><Sparkles size={19} /></div>
              <div><h2 className="font-bold text-slate-900">Mulai percakapan</h2><p className="mt-1 text-sm text-slate-600">Punya pertanyaan atau ide tentang energi bersih? Bagikan di sini.</p></div>
            </div>
            <label className="block">
              <span className="sr-only">Tulis topik baru</span>
              <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={3} maxLength={5000} className={`${inputClass} min-h-28 resize-y rounded-2xl border-slate-200 bg-slate-50/70 focus:border-emerald-500 focus:ring-emerald-500`} placeholder="Ceritakan gagasan atau pertanyaanmu..." />
            </label>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">{content.length}/5000 karakter</span>
              <button type="submit" disabled={posting || !content.trim()} className={`${btnPrimary} rounded-full px-5 disabled:cursor-not-allowed disabled:opacity-50`}><Send size={16} />{posting ? 'Mengirim...' : 'Bagikan topik'}</button>
            </div>
            <ErrorAlert message={postError} className="mt-3" />
          </form>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div><h2 className="font-bold text-slate-900">Ikut bergabung dalam percakapan</h2><p className="mt-1 text-sm text-slate-600">Masuk untuk membuat topik atau membalas diskusi.</p></div>
            <Link to="/login" className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-emerald-700 px-5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">Login untuk berdiskusi</Link>
          </div>
        )}
      </section>

      <section className="mt-9">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Komunitas</p><h2 className="mt-1 text-xl font-bold text-slate-900">Percakapan terbaru</h2></div>
          <span className="text-sm text-slate-500">{posts.length} topik</span>
        </div>
        {posts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-emerald-200 bg-emerald-50/40 py-8"><EmptyState icon={MessagesSquare} title="Belum ada diskusi" description="Jadilah yang pertama memulai topik di ruang ini." /></div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => <PostItem key={post.id} post={post} user={user} isAdmin={isAdmin} onDelete={() => handleDeletePost(post.id)} />)}
          </div>
        )}
      </section>
    </div>
  )
}

function PostItem({ post, user, isAdmin, onDelete }) {
  const [open, setOpen] = useState(false)
  const [replies, setReplies] = useState(null)
  const [loadingReplies, setLoadingReplies] = useState(false)
  const [repliesError, setRepliesError] = useState('')
  const [replyText, setReplyText] = useState('')
  const [sending, setSending] = useState(false)
  const [replyError, setReplyError] = useState('')
  const replyCount = replies ? replies.length : (post._count?.replies ?? 0)

  async function toggleReplies() {
    const next = !open
    setOpen(next)
    if (next && replies === null) {
      setLoadingReplies(true)
      setRepliesError('')
      try {
        const res = await axiosInstance.get(`/forums/posts/${post.id}`)
        setReplies(res.data.data.replies ?? [])
      } catch (err) {
        setRepliesError(getErrorMessage(err, 'Gagal memuat balasan.'))
      } finally {
        setLoadingReplies(false)
      }
    }
  }

  async function handleReply(e) {
    e.preventDefault()
    if (!replyText.trim()) return
    setReplyError('')
    setSending(true)
    try {
      const res = await axiosInstance.post(`/forums/posts/${post.id}/replies`, { content: replyText.trim() })
      setReplies((prev) => [...(prev ?? []), res.data.data])
      setReplyText('')
    } catch (err) {
      setReplyError(getErrorMessage(err, 'Gagal mengirim balasan.'))
    } finally {
      setSending(false)
    }
  }

  async function handleDeleteReply(replyId) {
    if (!window.confirm('Hapus balasan ini?')) return
    try {
      await axiosInstance.delete(`/forums/replies/${replyId}`)
      setReplies((prev) => prev.filter((reply) => reply.id !== replyId))
    } catch (err) {
      window.alert(getErrorMessage(err, 'Gagal menghapus balasan.'))
    }
  }

  return (
    <article className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-emerald-100 hover:shadow-md sm:p-6">
      <div className="flex items-start gap-3 sm:gap-4">
        <Avatar name={post.author?.name} size={42} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold text-slate-900">{post.author?.name || 'Pengguna'}</span>
            <span className="text-xs text-slate-500">{formatDateTime(post.createdAt)}</span>
          </div>
          <p className="mt-3 whitespace-pre-wrap wrap-break-word text-sm leading-7 text-slate-700 sm:text-base">{post.content}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <button type="button" onClick={toggleReplies} aria-expanded={open} className="inline-flex min-h-9 items-center gap-2 rounded-full bg-emerald-50 px-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-500">
              <MessageSquare size={15} /> {open ? 'Tutup balasan' : `${replyCount} balasan`}
            </button>
            {(isAdmin || (user?.id && post.author?.id === user.id)) && <button type="button" onClick={onDelete} className={`${btnDanger} rounded-full`}><Trash2 size={14} /> Hapus topik</button>}
          </div>
        </div>
      </div>

      {open && (
        <div className="mt-5 space-y-4 border-l-2 border-emerald-100 pl-4 sm:ml-14 sm:pl-5">
          {loadingReplies && <p className="text-sm text-slate-500">Memuat balasan...</p>}
          <ErrorAlert message={repliesError} />
          {replies?.map((reply) => (
            <div key={reply.id} className="flex items-start gap-3">
              <Avatar name={reply.author?.name} size={30} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  <span className="font-semibold text-slate-800">{reply.author?.name || 'Pengguna'}</span>
                  <span className="text-xs text-slate-500">{formatDateTime(reply.createdAt)}</span>
                  {(isAdmin || (user?.id && reply.author?.id === user.id)) && <button type="button" onClick={() => handleDeleteReply(reply.id)} className="ml-auto rounded p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600" aria-label="Hapus balasan"><Trash2 size={14} /></button>}
                </div>
                <p className="mt-1 whitespace-pre-wrap wrap-break-word text-sm leading-6 text-slate-700">{reply.content}</p>
              </div>
            </div>
          ))}
          {replies && replies.length === 0 && <p className="text-sm text-slate-500">Belum ada balasan. Kamu bisa memulai percakapan.</p>}
          {user ? (
            <form onSubmit={handleReply} className="rounded-2xl bg-slate-50 p-3 sm:p-4">
              <label className="block"><span className="sr-only">Tulis balasan</span><textarea value={replyText} onChange={(e) => setReplyText(e.target.value)} rows={2} maxLength={5000} className={`${inputClass} mt-0 resize-y rounded-xl border-slate-200 bg-white text-sm focus:border-emerald-500 focus:ring-emerald-500`} placeholder="Tulis balasan yang membantu..." /></label>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-500">{replyText.length}/5000 karakter</span>
                <button type="submit" disabled={sending || !replyText.trim()} className={`${btnPrimary} rounded-full text-sm disabled:opacity-50`}><Send size={14} />{sending ? 'Mengirim...' : 'Kirim balasan'}</button>
              </div>
              <ErrorAlert message={replyError} className="mt-2" />
            </form>
          ) : (
            <p className="text-sm text-slate-600"><Link to="/login" className="font-semibold text-emerald-700 hover:underline">Login</Link> untuk ikut membalas diskusi.</p>
          )}
        </div>
      )}
    </article>
  )
}
