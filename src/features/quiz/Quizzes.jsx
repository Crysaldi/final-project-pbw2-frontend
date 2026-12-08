import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardList, Clock3, HelpCircle, Sparkles, Users, Zap } from 'lucide-react'
import useApi from '../../hooks/useApi'
import Loading from '../../components/Loading'
import ErrorAlert from '../../components/ErrorAlert'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../context/useAuth'
import { container } from '../../utils/ui'

export default function Quizzes() {
  const { user } = useAuth()
  const { data: quizzes, loading, error } = useApi('/quizzes')

  return (
    <div className={`${container} pt-4 pb-8 sm:pt-5`}>
      <section className="mb-7 border-b border-slate-200 pb-7 sm:mb-8 sm:pb-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">SDG 7 · Energi Bersih dan Terjangkau</span>
            <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl">Belajar energi bersih, satu pertanyaan setiap langkah.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">Kenali energi terbarukan dan dampaknya bagi kehidupan. Pilih kuis, jawab dengan santai, lalu lihat hasil belajarmu.</p>
            <div className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-emerald-800">
              <Sparkles size={16} /> Belajar sedikit demi sedikit membawa perubahan besar
            </div>
          </div>
          {user && (
            <Link to="/my-attempts" className="inline-flex min-h-10 shrink-0 items-center gap-2 self-start rounded-full border border-emerald-200 bg-white px-4 text-sm font-semibold text-emerald-800 shadow-sm transition hover:border-emerald-400 hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
              <ClipboardList size={17} /> Riwayat Kuis
            </Link>
          )}
        </div>
      </section>

      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Pilih kuis untuk dimulai</h2>
          <p className="mt-1 text-sm text-slate-500">Kamu bisa mengulang kuis kapan saja.</p>
        </div>
        {quizzes?.length > 0 && <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">{quizzes.length} kuis tersedia</span>}
      </div>

      <ErrorAlert message={error} />

      {loading ? (
        <Loading />
      ) : !quizzes || quizzes.length === 0 ? (
        !error && <EmptyState icon={ClipboardList} title="Belum ada kuis tersedia" />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((q, index) => (
            <article key={q.id} className="group flex min-h-64 flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg">
              <div className="flex items-center justify-between bg-gradient-to-r from-emerald-50 to-lime-50 px-5 py-4">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm"><Zap size={21} /></span>
                <span className="rounded-full border border-emerald-100 bg-white/80 px-3 py-1 text-xs font-semibold text-emerald-700">SDG 7</span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">Kuis {String(index + 1).padStart(2, '0')}</p>
                <h3 className="text-lg font-bold leading-snug text-slate-800">{q.title}</h3>
                {q.description && <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{q.description}</p>}
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5"><HelpCircle size={14} className="text-emerald-600" />{q._count?.questions ?? 0} pertanyaan</span>
                  <span className="inline-flex items-center gap-1.5"><Users size={14} className="text-emerald-600" />{q._count?.attempts ?? 0} percobaan</span>
                  <span className="inline-flex items-center gap-1.5"><Clock3 size={14} className="text-emerald-600" />Santai, tanpa batas waktu</span>
                </div>
                <Link to={`/quizzes/${q.id}`} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-200">
                  Mulai Kuis <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
