import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Calendar, ExternalLink, FileText, User, Zap } from 'lucide-react'
import useApi from '../../hooks/useApi'
import Loading from '../../components/Loading'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { formatDate, getYoutubeEmbedUrl } from '../../utils/format'

const mediaLabel = { IMAGE: 'Gambar', VIDEO: 'Video', INFOGRAPHIC: 'Infografis' }

function MediaItem({ media }) {
  const [imageFailed, setImageFailed] = useState(false)
  const embed = media.type === 'VIDEO' ? getYoutubeEmbedUrl(media.url) : null

  return (
    <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      {media.type === 'VIDEO' ? (
        embed ? (
          <iframe src={embed} title={media.title} className="aspect-video w-full" allowFullScreen />
        ) : (
          <video src={media.url} controls className="aspect-video w-full bg-black" />
        )
      ) : (
        <div className="relative grid aspect-[4/3] w-full place-items-center overflow-hidden bg-gradient-to-br from-slate-50 to-emerald-50 p-3 sm:p-5">
          {imageFailed ? (
            <div className="flex flex-col items-center gap-2 text-center text-sm text-slate-500">
              <FileText size={30} strokeWidth={1.5} />
              <span>Gambar tidak tersedia</span>
            </div>
          ) : (
            <img
              src={media.url}
              alt={media.title}
              className="h-full w-full object-contain"
              loading="lazy"
              onError={() => setImageFailed(true)}
            />
          )}
        </div>
      )}
      <figcaption className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
        <span className="min-w-0 truncate text-slate-700" title={media.title}>
          <span className="mr-2 text-xs text-slate-500">{mediaLabel[media.type] || media.type}</span>
          {media.title}
        </span>
        <a href={media.url} target="_blank" rel="noreferrer" className="flex shrink-0 items-center gap-1 font-medium text-emerald-700 hover:underline">
          Buka <ExternalLink size={13} />
        </a>
      </figcaption>
    </figure>
  )
}

export default function ArticleDetail() {
  const { slug } = useParams()
  const { data: article, loading, error } = useApi(`/articles/${slug}`)

  if (loading) return <Loading />

  if (error || !article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <PageHeader title="Artikel tidak ditemukan" backTo="/articles" backLabel="Semua artikel" />
        <ErrorAlert message={error || 'Artikel tidak tersedia.'} />
        <Link to="/articles" className="font-medium text-emerald-700 hover:underline">Kembali ke daftar artikel</Link>
      </div>
    )
  }

  return (
    <article className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
      <Link to="/articles" className="mb-5 inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-800">
        <ArrowLeft size={16} /> Semua artikel
      </Link>

      <header className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">
        {article.coverImage ? (
          <div className="relative aspect-[16/10] max-h-[30rem] overflow-hidden bg-emerald-50 sm:aspect-[16/7]">
            <img src={article.coverImage} alt={article.title} className="h-full w-full object-cover object-center" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-sm"><Zap size={14} /> SDG 7 · Energi bersih</span>
          </div>
        ) : (
          <div className="flex items-center gap-3 bg-gradient-to-r from-emerald-900 to-teal-600 px-6 py-5 text-white">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/15"><FileText size={22} /></span>
            <span className="text-sm font-semibold tracking-wide">SDG 7 · Energi Bersih dan Terjangkau</span>
          </div>
        )}
        <div className="px-6 py-6 sm:px-9 sm:py-8">
          {article.coverImage && <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800"><Zap size={13} /> SDG 7 · Energi bersih</span>}
          <h1 className="max-w-4xl text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">{article.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5"><User size={15} className="text-emerald-700" />{article.author?.name || 'Admin'}</span>
            <span className="inline-flex items-center gap-1.5"><Calendar size={15} className="text-emerald-700" />{formatDate(article.createdAt)}</span>
          </div>
          {article.excerpt && <p className="mt-6 border-l-4 border-emerald-500 pl-4 text-lg leading-8 text-slate-600">{article.excerpt}</p>}
        </div>
      </header>

      <div className="mx-auto mt-7 max-w-4xl rounded-3xl border border-slate-100 bg-white px-6 py-7 shadow-sm sm:px-10 sm:py-10">
        <div className="whitespace-pre-wrap break-words text-base leading-8 text-slate-700">{article.content}</div>
      </div>

      {article.media?.length > 0 && (
        <section className="mt-10">
          <div className="mb-5">
            <span className="text-xs font-bold uppercase tracking-[.16em] text-emerald-700">Pelajari lebih lanjut</span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">Media pendukung</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">{article.media.map((media) => <MediaItem key={media.id} media={media} />)}</div>
        </section>
      )}
    </article>
  )
}
