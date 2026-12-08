import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, CircleAlert, LoaderCircle } from 'lucide-react'
import axiosInstance from '../../api/axiosInstance'

export default function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const attempted = useRef(false)
  const [status, setStatus] = useState(token ? 'loading' : 'invalid')
  const [message, setMessage] = useState(token ? '' : 'Tautan verifikasi tidak valid.')

  useEffect(() => {
    if (!token || attempted.current) return
    attempted.current = true
    axiosInstance.post('/auth/verify-email', { token })
      .then((response) => {
        setStatus('success')
        setMessage(response.data.data.message)
      })
      .catch((error) => {
        setStatus('invalid')
        setMessage(error.response?.data?.message || 'Tautan verifikasi tidak valid atau sudah kedaluwarsa.')
      })
  }, [token])

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <section className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow">
        {status === 'loading' && <LoaderCircle size={42} className="mx-auto animate-spin text-emerald-700" />}
        {status === 'success' && <CheckCircle2 size={46} className="mx-auto text-emerald-600" />}
        {status === 'invalid' && <CircleAlert size={46} className="mx-auto text-amber-600" />}
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          {status === 'loading' ? 'Memverifikasi email...' : status === 'success' ? 'Email terverifikasi' : 'Verifikasi belum berhasil'}
        </h1>
        {message && <p className="mt-3 text-sm leading-6 text-slate-600">{message}</p>}
        {status !== 'loading' && <Link to="/login" className="mt-6 inline-flex min-h-10 items-center justify-center rounded-lg bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800">Ke halaman login</Link>}
      </section>
    </div>
  )
}
