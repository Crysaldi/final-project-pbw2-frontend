import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { LogIn, MailCheck } from 'lucide-react'
import axiosInstance from '../../api/axiosInstance'
import { useAuth } from '../../context/useAuth'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [resendMessage, setResendMessage] = useState('')
  const [resending, setResending] = useState(false)
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()
  const { login } = useAuth()

    async function handleResendVerification() {
    setError('')
    setResendMessage('')
    if (!email.trim()) {
      setError('Masukkan email akun terlebih dahulu.')
      return
    }
    setResending(true)
    try {
      const response = await axiosInstance.post('/auth/resend-verification', { email })
      setResendMessage(response.data.data.message)
    } catch (err) {
      setError(err.response?.data?.message || 'Email aktivasi gagal dikirim. Coba lagi.')
    } finally {
      setResending(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await axiosInstance.post('/auth/login', { email, password })
      const { user, token } = res.data.data
      login(token, user)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

    return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white p-8 rounded-lg shadow"
      >
        <h1 className="text-2xl font-bold mb-6 text-center text-emerald-600">
          Login SDG7Learn
        </h1>

        {error && (
          <p className="mb-4 p-3 bg-red-100 text-red-700 rounded text-sm">
            {error}
          </p>
        )}

        <label className="block mb-4">
          <span className="text-sm text-gray-700">Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="admin@sdg7learn.local"
          />
        </label>

        <label className="block mb-6">
          <span className="text-sm text-gray-700">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="••••••••"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-2 rounded hover:bg-emerald-700 disabled:opacity-50"
        >
          <LogIn size={18} />
          {loading ? 'Memproses...' : 'Login'}
        </button>

        <button
          type="button"
          onClick={handleResendVerification}
          disabled={resending}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded border border-emerald-200 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
        >
          <MailCheck size={17} /> {resending ? 'Mengirim...' : 'Kirim ulang email aktivasi'}
        </button>
        {resendMessage && <p className="mt-3 rounded bg-emerald-50 p-3 text-sm text-emerald-800">{resendMessage}</p>}

        <p className="mt-4 text-sm text-center text-gray-600">
          Belum punya akun?{' '}
          <Link to="/register" className="text-emerald-600 hover:underline">
            Daftar
          </Link>
        </p>
      </form>
    </div>
  )
}