import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, RotateCcw, Send, Trophy, Zap } from 'lucide-react'
import axiosInstance from '../../api/axiosInstance'
import useApi from '../../hooks/useApi'
import { useAuth } from '../../context/useAuth'
import Loading from '../../components/Loading'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { getErrorMessage } from '../../utils/format'
import { btnOutline, btnPrimary } from '../../utils/ui'

export default function QuizDetail() {
  const { id } = useParams()
  return <QuizRunner key={id} id={id} />
}

function resultMessage(percentage) {
  if (percentage >= 80) return 'Luar biasa! Pemahamanmu sudah sangat baik.'
  if (percentage >= 60) return 'Bagus! Sedikit lagi untuk hasil yang maksimal.'
  return 'Terus belajar, coba baca artikel terkait lalu ulangi kuis ini.'
}

function QuizRunner({ id }) {
  const { user } = useAuth()
  const { data: quiz, loading, error } = useApi(`/quizzes/${id}`)
  const [answers, setAnswers] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [result, setResult] = useState(null)

  if (loading) return <Loading />

  if (error || !quiz) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <PageHeader title="Kuis tidak ditemukan" backTo="/quizzes" backLabel="Semua kuis" />
        <ErrorAlert message={error || 'Kuis tidak tersedia.'} />
      </div>
    )
  }

  const questions = quiz.questions ?? []
  const answeredCount = questions.filter((q) => answers[q.id]).length
  const allAnswered = questions.length > 0 && answeredCount === questions.length
  const progress = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0

  async function handleSubmit(event) {
    event.preventDefault()
    if (!allAnswered) return
    setSubmitError('')
    setSubmitting(true)
    try {
      const payload = { answers: questions.map((q) => ({ questionId: q.id, answerOptionId: answers[q.id] })) }
      const response = await axiosInstance.post(`/quizzes/${id}/attempts`, payload)
      setResult(response.data.data)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (submitErr) {
      setSubmitError(getErrorMessage(submitErr, 'Gagal mengirim jawaban. Coba lagi.'))
    } finally {
      setSubmitting(false)
    }
  }

  function handleRetry() {
    setAnswers({})
    setResult(null)
    setSubmitError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (result) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white text-center shadow-lg">
          <div className="bg-gradient-to-br from-emerald-800 to-teal-600 px-6 py-8 text-white">
            <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-white/15"><Trophy size={32} /></div>
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-emerald-100">SDG 7 · Hasil Belajar</p>
            <h1 className="mt-2 text-2xl font-bold">Kuis Selesai!</h1>
            <p className="mt-1 text-sm text-emerald-50/90">{quiz.title}</p>
          </div>
          <div className="p-7 sm:p-8">
            <p className="text-6xl font-extrabold tracking-tight text-emerald-700">{result.percentage}%</p>
            <p className="mt-2 font-medium text-slate-700">Skor {result.score} dari {result.totalPoints} poin</p>
            <p className="mt-4 text-sm leading-6 text-slate-600">{resultMessage(result.percentage)}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={handleRetry} className={btnPrimary}><RotateCcw size={18} /> Coba Lagi</button>
              <Link to="/my-attempts" className={btnOutline}>Riwayat Kuis</Link>
              <Link to="/quizzes" className={btnOutline}>Kuis Lainnya</Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-10">
      <div className="mb-5">
        <Link to="/quizzes" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-800">
          <ArrowLeft size={16} /> Semua kuis
        </Link>
      </div>
      <div className="mb-7 overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-800 to-teal-600 p-6 text-white shadow-lg sm:p-8">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15"><Zap size={24} /></span>
          <div>
            <span className="text-xs font-semibold uppercase tracking-[.16em] text-emerald-100">SDG 7 · Energi bersih dan terjangkau</span>
            <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">{quiz.title}</h1>
            {quiz.description && <p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-50/90">{quiz.description}</p>}
          </div>
        </div>
      </div>

      {!user && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Kamu perlu <Link to="/login" className="font-semibold underline underline-offset-2">login</Link> untuk mengirim jawaban dan menyimpan skor.
        </div>
      )}

      {questions.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500">Kuis ini belum memiliki pertanyaan.</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="sticky top-0 z-10 mb-5 rounded-2xl border border-emerald-100 bg-white/95 p-4 shadow-sm backdrop-blur">
            <div className="mb-2 flex items-center justify-between gap-3 text-sm">
              <span className="font-semibold text-slate-700">Progres pengerjaan</span>
              <span className="font-bold text-emerald-700">{answeredCount} dari {questions.length} terjawab</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-emerald-100" role="progressbar" aria-label="Progres kuis" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answeredCount}>
              <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="space-y-4">
            {questions.map((question, index) => (
              <fieldset key={question.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md sm:p-6">
                <legend className="sr-only">Pertanyaan {index + 1}</legend>
                <div className="mb-4 flex items-start gap-3">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-bold ${answers[question.id] ? 'bg-emerald-700 text-white' : 'bg-emerald-50 text-emerald-700'}`}>{String(index + 1).padStart(2, '0')}</span>
                  <div className="pt-1">
                    <p className="font-semibold leading-6 text-slate-800">{question.questionText}</p>
                    {question.points > 1 && <span className="mt-1 inline-block text-xs text-slate-500">{question.points} poin</span>}
                  </div>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {question.options.map((option, optionIndex) => {
                    const selected = answers[question.id] === option.id
                    return (
                      <label key={option.id} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${selected ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-100' : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/50'}`}>
                        <input type="radio" name={`question-${question.id}`} value={option.id} checked={selected} onChange={() => setAnswers((previous) => ({ ...previous, [question.id]: option.id }))} className="sr-only" />
                        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-bold ${selected ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'}`}>{String.fromCharCode(65 + optionIndex)}</span>
                        <span className={`text-sm leading-5 ${selected ? 'font-semibold text-emerald-900' : 'text-slate-700'}`}>{option.optionText}</span>
                        {selected && <CheckCircle2 size={18} className="ml-auto shrink-0 text-emerald-700" />}
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 sm:p-5">
            <ErrorAlert message={submitError} />
            {user ? (
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <p className="text-sm text-emerald-900">{allAnswered ? 'Semua jawaban siap dikirim.' : `Pilih jawaban untuk ${questions.length - answeredCount} pertanyaan lagi.`}</p>
                <button type="submit" disabled={!allAnswered || submitting} className={`${btnPrimary} justify-center disabled:cursor-not-allowed disabled:opacity-50`}>
                  {allAnswered ? <Send size={18} /> : <CheckCircle2 size={18} />}
                  {submitting ? 'Mengirim...' : allAnswered ? 'Kirim Jawaban' : 'Jawab Semua Pertanyaan'}
                </button>
              </div>
            ) : (
              <Link to="/login" className={btnPrimary}>Login untuk Mengirim</Link>
            )}
          </div>
        </form>
      )}
    </div>
  )
}
