import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, MessageSquare, MessagesSquare, UsersRound, Zap } from 'lucide-react'
import useApi from '../../hooks/useApi'
import Loading from '../../components/Loading'
import ErrorAlert from '../../components/ErrorAlert'
import EmptyState from '../../components/EmptyState'
import { container } from '../../utils/ui'

export default function Forums() {
  const { data: forums, loading, error } = useApi('/forums')
  const [showAllForums, setShowAllForums] = useState(false)
  const totalTopics = forums?.reduce((total, forum) => total + (forum._count?.posts ?? 0), 0) ?? 0
  const popularForums = [...(forums ?? [])].sort((a, b) => (b._count?.posts ?? 0) - (a._count?.posts ?? 0))
  const visibleForums = showAllForums ? popularForums : popularForums.slice(0, 3)

  return (
    <div className={`${container} pt-4 pb-10 sm:pt-5 sm:pb-14`}>
      <section className="border-b border-slate-200 pb-8 pt-3 sm:pb-10 sm:pt-5">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">
            <Zap size={14} className="text-lime-600" /> SDG 7 <span className="text-slate-300">/</span> Energi Bersih dan Terjangkau
          </div>
          <h1 className="mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Ide energi bersih tumbuh dari percakapan.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
            Berbagi pengalaman, bertanya, dan temukan inspirasi untuk menghadirkan energi yang lebih baik bagi semua.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="button" onClick={() => {
              setShowAllForums((current) => !current)
              document.getElementById('ruang-diskusi')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-emerald-800 px-4 text-sm font-semibold text-white transition hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
              {showAllForums ? 'Tampilkan 3 forum populer' : 'Jelajahi diskusi'} <ArrowRight size={16} className={showAllForums ? 'rotate-180' : ''} />
            </button>
            <span className="inline-flex items-center gap-2 text-sm text-slate-600"><MessagesSquare size={16} className="text-emerald-700" /><strong className="text-slate-900">{loading ? '—' : forums?.length ?? 0}</strong> ruang diskusi</span>
            <span className="inline-flex items-center gap-2 text-sm text-slate-600"><UsersRound size={16} className="text-emerald-700" /><strong className="text-slate-900">{loading ? '—' : totalTopics}</strong> topik dibagikan</span>
          </div>
        </div>
      </section>

      <section id="ruang-diskusi" className="scroll-mt-24 pt-8 sm:pt-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">{showAllForums ? 'Jelajahi semua' : 'Paling ramai'}</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{showAllForums ? 'Semua ruang diskusi' : 'Forum populer'}</h2>
            <p className="mt-2 text-sm text-slate-600">{showAllForums ? 'Pilih ruang untuk bergabung dalam percakapan.' : 'Tiga ruang dengan diskusi terbanyak dari komunitas.'}</p>
          </div>
          <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 sm:flex">
            <MessageSquare size={14} /> Saling berbagi, saling menguatkan
          </div>
        </div>

        <ErrorAlert message={error} />
        {loading ? (
          <Loading />
        ) : !forums || forums.length === 0 ? (
          !error && <EmptyState icon={MessagesSquare} title="Belum ada forum" description="Ruang diskusi akan muncul di sini." />
        ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visibleForums.map((forum, index) => (
              <Link
                key={forum.id}
                to={`/forums/${forum.slug}`}
                className="group flex min-h-52 flex-col rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-950/5 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${index % 2 === 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-lime-100 text-lime-800'}`}>
                    <MessageSquare size={22} />
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {forum._count?.posts ?? 0} topik
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-emerald-800">{forum.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                  {forum.description || 'Bagikan pertanyaan dan gagasan seputar energi bersih di ruang ini.'}
                </p>
                <div className="mt-auto flex items-center justify-between pt-5 text-sm font-semibold text-emerald-800">
                  <span>Buka diskusi</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 transition group-hover:bg-emerald-700 group-hover:text-white"><ArrowRight size={16} /></span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
