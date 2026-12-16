import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, Eye, Save, FileText, Image as ImageIcon } from 'lucide-react'
import axiosInstance from '../../api/axiosInstance'
import useApi from '../../hooks/useApi'
import Modal from '../../components/Modal'
import Loading from '../../components/Loading'
import ErrorAlert from '../../components/ErrorAlert'
import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'
import { formatDate, getErrorMessage } from '../../utils/format'
import { btnDanger, btnPrimary, btnSmall, container, inputClass } from '../../utils/ui'

export default function ManageArticles() {
  const { data: articles, loading, error, reload } = useApi('/articles/admin/all')
  const [modal, setModal] = useState(null) // { mode: 'create' } | { mode: 'edit', row, detail, ready }
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)

  async function openEdit(row) {
    setModal({ mode: 'edit', row, detail: null, ready: false })
    try {
      const res = await axiosInstance.get(`/articles/admin/${row.id}`)
      setModal({ mode: 'edit', row, detail: res.data.data, ready: true })
    } catch {
      setModal({ mode: 'edit', row, detail: null, ready: true })
    }
  }

  async function togglePublish(row) {
    setActionError('')
    setBusyId(row.id)
    try {
      await axiosInstance.patch(`/articles/${row.id}`, { published: !row.published })
      reload()
    } catch (err) {
      setActionError(getErrorMessage(err, 'Gagal mengubah status artikel.'))
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(row) {
    if (!window.confirm(`Hapus artikel "${row.title}"?`)) return
    setActionError('')
    setBusyId(row.id)
    try {
      await axiosInstance.delete(`/articles/${row.id}`)
      reload()
    } catch (err) {
      setActionError(getErrorMessage(err, 'Gagal menghapus artikel.'))
    } finally {
      setBusyId(null)
    }
  }

  function handleSaved() {
    setModal(null)
    reload()
  }

  const list = articles ?? []

  return (
    <div className={container}>
      <PageHeader
        title="Kelola Artikel"
        subtitle="Tulis dan atur artikel yang tampil di halaman publik."
        backTo="/admin"
        backLabel="Dashboard"
        action={
          <button type="button" onClick={() => setModal({ mode: 'create' })} className={btnPrimary}>
            <Plus size={18} />
            Tambah Artikel
          </button>
        }
      />

      <ErrorAlert message={error || actionError} />

      {loading && !articles ? (
        <Loading />
      ) : list.length === 0 ? (
        !error && <EmptyState icon={FileText} title="Belum ada artikel" />
      ) : (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="px-4 py-3 font-medium">Judul</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Dibuat</th>
                <th className="px-4 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {list.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3 font-medium text-gray-800">{a.title}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                        a.published
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {a.published ? 'Terpublikasi' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {formatDate(a.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      {a.published && (
                        <Link to={`/articles/${a.slug}`} className={btnSmall} target="_blank">
                          <Eye size={14} />
                          Lihat
                        </Link>
                      )}
                      <button
                        type="button"
                        className={btnSmall}
                        disabled={busyId === a.id}
                        onClick={() => togglePublish(a)}
                      >
                        {a.published ? 'Jadikan Draft' : 'Publikasikan'}
                      </button>
                      <button type="button" className={btnSmall} onClick={() => openEdit(a)}>
                        <Pencil size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        className={`${btnDanger} text-sm`}
                        disabled={busyId === a.id}
                        onClick={() => handleDelete(a)}
                      >
                        <Trash2 size={14} />
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal?.mode === 'create' && (
        <Modal title="Tambah Artikel" onClose={() => setModal(null)} wide>
          <ArticleForm onSaved={handleSaved} onCancel={() => setModal(null)} />
        </Modal>
      )}

      {modal?.mode === 'edit' && (
        <Modal title="Edit Artikel" onClose={() => setModal(null)} wide>
          {!modal.ready ? (
            <Loading />
          ) : (
            <>
              <ArticleForm
                article={modal.row}
                detail={modal.detail}
                onSaved={handleSaved}
                onCancel={() => setModal(null)}
              />
              <MediaPanel articleId={modal.row.id} />
            </>
          )}
        </Modal>
      )}
    </div>
  )
}

function ArticleForm({ article, detail, onSaved, onCancel }) {
  const isEdit = Boolean(article)
  const [title, setTitle] = useState(detail?.title ?? article?.title ?? '')
  const [excerpt, setExcerpt] = useState(detail?.excerpt ?? '')
  const [coverImage, setCoverImage] = useState(detail?.coverImage ?? '')
  const [content, setContent] = useState(detail?.content ?? '')
  const [published, setPublished] = useState(article?.published ?? false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)

  async function uploadCover(file) {
    if (!file) return
    setError(''); setUploading(true)
    try { const form = new FormData(); form.append('file', file); form.append('folder', 'articles'); const res = await axiosInstance.post('/media/upload', form); setCoverImage(res.data.data.url) }
    catch (err) { setError(getErrorMessage(err, 'Gagal mengunggah gambar sampul.')) }
    finally { setUploading(false) }
  }

  const detailMissing = isEdit && !detail

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const payload = { title: title.trim(), published }
    if (content.trim()) payload.content = content.trim()
    payload.coverImage = coverImage.trim() || null
    // excerpt boleh dikosongkan jika datanya berhasil dimuat
    if (excerpt.trim() || (isEdit && detail)) payload.excerpt = excerpt.trim()

    if (!isEdit && !payload.content) {
      setError('Isi artikel wajib diisi.')
      return
    }

    setSaving(true)
    try {
      if (isEdit) {
        await axiosInstance.patch(`/articles/${article.id}`, payload)
      } else {
        await axiosInstance.post('/articles', payload)
      }
      onSaved()
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal menyimpan artikel.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <ErrorAlert message={error} />
      {detailMissing && (
        <p className="mb-4 p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded text-sm">
          Konten artikel draft tidak bisa dimuat dari server. Kolom yang dibiarkan kosong tidak akan
          diubah; isi kolom konten hanya jika ingin menggantinya.
        </p>
      )}

      <label className="block mb-4">
        <span className="text-sm text-gray-700">Judul</span>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={200}
          className={inputClass}
        />
      </label>

      <label className="block mb-4">
        <span className="text-sm text-gray-700">Ringkasan (maks. 500 karakter)</span>
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          rows={2}
          maxLength={500}
          className={inputClass}
        />
      </label>

      <div className="block mb-4">
        <span className="text-sm text-gray-700">Gambar Sampul</span>
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploading} onChange={(e) => uploadCover(e.target.files?.[0])} className={`${inputClass} mt-1`} />
        {uploading && <p className="text-xs text-gray-500 mt-1">Mengunggah gambar...</p>}
        {coverImage && <div className="mt-2 flex items-center gap-3"><img src={coverImage} alt="Pratinjau sampul" className="h-20 w-32 object-cover rounded" /><button type="button" className={btnSmall} onClick={() => setCoverImage('')}>Hapus gambar</button></div>}
      </div>

      <label className="block mb-4">
        <span className="text-sm text-gray-700">Isi Artikel</span>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={10}
          required={!isEdit}
          className={inputClass}
        />
      </label>

      <label className="flex items-center gap-2 mb-6 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={published}
          onChange={(e) => setPublished(e.target.checked)}
          className="accent-emerald-600"
        />
        Publikasikan artikel
      </label>

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={btnSmall}>
          Batal
        </button>
        <button type="submit" disabled={saving} className={btnPrimary}>
          <Save size={18} />
          {saving ? 'Menyimpan...' : 'Simpan'}
        </button>
      </div>
    </form>
  )
}

function MediaPanel({ articleId }) {
  const { data: media, loading, error, reload } = useApi(`/media/article/${articleId}`)
  const [type, setType] = useState('IMAGE')
  const [title, setTitle] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [file, setFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editVideoUrl, setEditVideoUrl] = useState('')
  const [editFile, setEditFile] = useState(null)

  async function uploadMediaImage(imageFile) {
    const form = new FormData()
    form.append('file', imageFile)
    form.append('folder', 'media')
    const response = await axiosInstance.post('/media/upload', form)
    return response.data.data.url
  }

  async function handleAdd(e) {
    e.preventDefault()
    const formElement = e.currentTarget
    setActionError('')
    if (type !== 'VIDEO' && !file) {
      setActionError('Pilih file gambar untuk diunggah.')
      return
    }
    setSaving(true)
    try {
      const mediaUrl = type === 'VIDEO' ? videoUrl.trim() : await uploadMediaImage(file)
      await axiosInstance.post('/media', { type, title: title.trim(), url: mediaUrl, articleId })
      setTitle('')
      setVideoUrl('')
      setFile(null)
      formElement.reset()
      reload()
    } catch (err) {
      setActionError(getErrorMessage(err, 'Gagal menambahkan media.'))
    } finally {
      setSaving(false)
    }
  }

  function startEdit(item) {
    setEditingId(item.id)
    setEditTitle(item.title)
    setEditVideoUrl(item.type === 'VIDEO' ? item.url : '')
    setEditFile(null)
    setActionError('')
  }

  async function saveEdit(e, item) {
    e.preventDefault()
    setActionError('')
    if (item.type !== 'VIDEO' && !editFile) {
      setActionError('Pilih file gambar pengganti untuk memperbarui media.')
      return
    }
    setSaving(true)
    try {
      const mediaUrl = item.type === 'VIDEO' ? editVideoUrl.trim() : await uploadMediaImage(editFile)
      await axiosInstance.patch(`/media/${item.id}`, { title: editTitle.trim(), url: mediaUrl })
      setEditingId(null)
      reload()
    } catch (err) {
      setActionError(getErrorMessage(err, 'Gagal memperbarui media.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Hapus media ini?')) return
    setActionError('')
    try {
      await axiosInstance.delete(`/media/${id}`)
      reload()
    } catch (err) {
      setActionError(getErrorMessage(err, 'Gagal menghapus media.'))
    }
  }

  const list = media ?? []

  return (
    <section className="mt-8 pt-6 border-t border-gray-200">
      <h3 className="flex items-center gap-2 font-bold text-gray-800 mb-3">
        <ImageIcon size={18} />
        Media Artikel
      </h3>

      <ErrorAlert message={error || actionError} />

      {loading && !media ? (
        <p className="text-sm text-gray-500">Memuat...</p>
      ) : list.length === 0 ? (
        <p className="text-sm text-gray-500 mb-4">Belum ada media.</p>
      ) : (
        <ul className="divide-y divide-gray-100 mb-4">
          {list.map((item) => (
            <li key={item.id} className="py-3 text-sm">
              {editingId === item.id ? (
                <form onSubmit={(e) => saveEdit(e, item)} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
                  <label className="block">
                    <span className="text-xs text-gray-600">Judul</span>
                    <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required maxLength={200} className={inputClass} />
                  </label>
                  {item.type === 'VIDEO' ? (
                    <label className="block">
                      <span className="text-xs text-gray-600">URL Video</span>
                      <input type="url" value={editVideoUrl} onChange={(e) => setEditVideoUrl(e.target.value)} required className={inputClass} />
                    </label>
                  ) : (
                    <label className="block">
                      <span className="text-xs text-gray-600">Ganti file gambar</span>
                      <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" required onChange={(e) => setEditFile(e.target.files?.[0] || null)} className={inputClass} />
                    </label>
                  )}
                  <button type="submit" disabled={saving} className={btnPrimary}>{saving ? 'Menyimpan...' : 'Simpan'}</button>
                  <button type="button" onClick={() => setEditingId(null)} className={btnSmall}>Batal</button>
                </form>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {item.type !== 'VIDEO' && <img src={item.url} alt="" className="h-12 w-16 shrink-0 rounded object-cover bg-slate-100" />}
                    <div className="min-w-0">
                      <span className="text-xs px-1.5 py-0.5 mr-2 bg-gray-100 text-gray-600 rounded">{item.type}</span>
                      <a href={item.url} target="_blank" rel="noreferrer" className="text-gray-800 hover:text-emerald-600">{item.title}</a>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <button type="button" onClick={() => startEdit(item)} className="text-gray-400 hover:text-emerald-600" aria-label="Edit media"><Pencil size={16} /></button>
                    <button type="button" onClick={() => handleDelete(item.id)} className="text-gray-400 hover:text-red-600" aria-label="Hapus media"><Trash2 size={16} /></button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleAdd} className="grid gap-2 sm:grid-cols-[9rem_1fr_1fr_auto] sm:items-end">
        <label className="block">
          <span className="text-xs text-gray-600">Tipe</span>
          <select value={type} onChange={(e) => { setType(e.target.value); setFile(null); setVideoUrl('') }} className={inputClass}>
            <option value="IMAGE">Gambar</option>
            <option value="VIDEO">Video</option>
            <option value="INFOGRAPHIC">Infografis</option>
          </select>
        </label>
        <label className="block">
          <span className="text-xs text-gray-600">Judul</span>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} className={inputClass} />
        </label>
        {type === 'VIDEO' ? (
          <label className="block">
            <span className="text-xs text-gray-600">URL Video</span>
            <input type="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} required className={inputClass} placeholder="https://..." />
          </label>
        ) : (
          <label className="block">
            <span className="text-xs text-gray-600">File gambar (wajib)</span>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" required onChange={(e) => setFile(e.target.files?.[0] || null)} className={inputClass} />
          </label>
        )}
        <button type="submit" disabled={saving} className={btnPrimary}>
          <Plus size={16} />
          {saving ? 'Mengunggah...' : 'Tambah'}
        </button>
      </form>
    </section>
  )
}
