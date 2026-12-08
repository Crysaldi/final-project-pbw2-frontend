import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, BookOpen, Calendar, FileText, Search } from 'lucide-react'
import useApi from '../../hooks/useApi'
import Loading from '../../components/Loading'
import ErrorAlert from '../../components/ErrorAlert'
import EmptyState from '../../components/EmptyState'
import Pagination from '../../components/Pagination'
import { formatDate } from '../../utils/format'
import { btnPrimary, container, inputClass } from '../../utils/ui'

const LIMIT = 9

export default function Articles() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const search = searchParams.get('search') || ''
  const [keyword, setKeyword] = useState(search)
  const { data, loading, error } = useApi('/articles', {
    page,
    limit: LIMIT,
    search: search || undefined,
  })

  function handleSearch(event) {
    event.preventDefault()
    const next = {}
    if (keyword.trim()) next.search = keyword.trim()
    setSearchParams(next)
  }

  function goToPage(nextPage) {
    const next = {}
    if (search) next.search = search
    if (nextPage > 1) next.page = String(nextPage)
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const items = data?.items ?? []
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1

  return (
    <div className={`${container} pt-4 pb-8 sm:pt-5`}>
      <section className="mb-8 border-b border-slate-200 pb-7 sm:mb-9 sm:pb-8">
        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">SDG 7 · Energi Bersih dan Terjangkau</span>
          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">Wawasan energi untuk masa depan yang lebih baik.</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">Temukan bacaan ringkas tentang energi terbarukan, akses energi, dan langkah sederhana menuju kehidupan yang lebih berkelanjutan.</p>
          <form onSubmit={handleSearch} className="mt-5 flex max-w-xl flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="search" value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Cari topik atau judul artikel..." aria-label="Cari artikel" className={`${inputClass} mt-0 pl-10`} />
            </div>
            <button type="submit" className={`${btnPrimary} justify-center sm:min-w-28`}><Search size={16} /> Cari</button>
          </form>
        </div>
      </section>

      <ErrorAlert message={error} />
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800">{search ? `Hasil pencarian: “${search}”` : 'Jelajahi artikel'}</h2>
          <p className="mt-1 text-sm text-slate-500">Bacaan pilihan untuk memahami SDG 7 dengan lebih dekat.</p>
        </div>
        {data && <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">{data.total} artikel</span>}
      </div>

      {loading && !data ? (
        <Loading />
      ) : items.length === 0 && !error ? (
        <EmptyState icon={FileText} title={search ? 'Artikel tidak ditemukan' : 'Belum ada artikel'} description={search ? `Tidak ada hasil untuk “${search}”.` : undefined} />
      ) : (
        <>
          <div className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${loading ? 'opacity-60' : ''}`}>
            {items.map((article) => (
              <Link key={article.id} to={`/articles/${article.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-emerald-100">
                <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-emerald-100 via-lime-50 to-teal-100">
                  {article.coverImage ? (
                    <img src={article.coverImage} alt={article.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
                  ) : (
                    <div className="grid h-full place-items-center text-emerald-700"><BookOpen size={42} strokeWidth={1.4} /></div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-emerald-800 shadow-sm backdrop-blur">SDG 7</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="mb-2 flex items-center gap-1.5 text-xs text-slate-500"><Calendar size={13} className="text-emerald-700" />{formatDate(article.createdAt)}</p>
                  <h3 className="text-lg font-bold leading-snug text-slate-800 transition-colors group-hover:text-emerald-800 line-clamp-2">{article.title}</h3>
                  {article.excerpt && <p className="mt-2 text-sm leading-6 text-slate-600 line-clamp-3">{article.excerpt}</p>}
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">Baca artikel <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span>
                </div>
              </Link>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
        </>
      )}
    </div>
  )
}
