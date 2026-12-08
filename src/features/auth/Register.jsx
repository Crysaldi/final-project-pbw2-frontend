import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, UserPlus } from 'lucide-react'
import axiosInstance from '../../api/axiosInstance'
import { getErrorMessage } from '../../utils/format'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState('')
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (password.length < 8) return setError('Password minimal 8 karakter.')
    if (password !== confirm) return setError('Konfirmasi password tidak sama.')

    setLoading(true)
    try {
      const response = await axiosInstance.post('/auth/register', { name, email, password })
      setRegisteredEmail(response.data.data.email || email)
    } catch (err) {
      if (err.response?.status === 502) setRegisteredEmail(email)
      setError(getErrorMessage(err, 'Registrasi gagal. Coba lagi.'))
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    setResending(true)
    setResendMessage('')
    try {
      const response = await axiosInstance.post('/auth/resend-verification', { email: registeredEmail })
      setResendMessage(response.data.data.message)
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Email verifikasi gagal dikirim. Coba lagi.'))
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <section className="w-full max-w-md rounded-xl bg-white p-8 shadow">
        {registeredEmail ? (
          <div className="text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Mail size={26} /></span>
            <h1 className="mt-4 text-2xl font-bold text-slate-900">Periksa email kamu</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">Kami mengirim tautan aktivasi ke <strong className="break-all text-slate-800">{registeredEmail}</strong>. Klik tautan tersebut untuk mengaktifkan akun sebelum login.</p>
            {error && <p className="mt-4 rounded bg-red-100 p-3 text-left text-sm text-red-700">{error}</p>}
            {resendMessage && <p className="mt-4 rounded bg-emerald-50 p-3 text-sm text-emerald-800">{resendMessage}</p>}
            <button type="button" onClick={handleResend} disabled={resending} className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-emerald-200 px-4 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-50">
              <Mail size={16} /> {resending ? 'Mengirim...' : 'Kirim ulang email aktivasi'}
            </button>
            <p className="mt-5 text-sm text-slate-600">Sudah aktivasi? <Link to="/login" className="font-semibold text-emerald-700 hover:underline">Login</Link></p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <h1 className="mb-6 text-center text-2xl font-bold text-emerald-700">Daftar SDG7Learn</h1>
            {error && <p className="mb-4 rounded bg-red-100 p-3 text-sm text-red-700">{error}</p>}
            <label className="mb-4 block">
              <span className="text-sm text-gray-700">Nama</span>
              <input type="text" value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Nama lengkap" />
            </label>
            <label className="mb-4 block">
              <span className="text-sm text-gray-700">Email</span>
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="nama@email.com" />
            </label>
            <label className="mb-4 block">
              <span className="text-sm text-gray-700">Password</span>
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Minimal 8 karakter" />
            </label>
            <label className="mb-6 block">
              <span className="text-sm text-gray-700">Konfirmasi Password</span>
              <input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} required className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Ulangi password" />
            </label>
            <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded bg-emerald-600 py-2 text-white hover:bg-emerald-700 disabled:opacity-50">
              <UserPlus size={18} /> {loading ? 'Memproses...' : 'Daftar'}
            </button>
            <p className="mt-4 text-center text-sm text-gray-600">Sudah punya akun? <Link to="/login" className="text-emerald-600 hover:underline">Login</Link></p>
          </form>
        )}
      </section>
    </div>
  )
}
