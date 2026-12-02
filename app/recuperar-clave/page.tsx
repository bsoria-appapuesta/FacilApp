'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Eye, EyeOff } from 'lucide-react'

function RecuperarClaveForm() {
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [codigo, setCodigo] = useState('')
  const [password, setPassword] = useState('')
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [mensaje, setMensaje] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const emailParam = searchParams.get('email')
    if (emailParam) {
      setEmail(emailParam)
    }
  }, [searchParams])

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMensaje(null)

    // 1. Validar el código numérico recibido por correo
    const { error: otpError } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: codigo.trim(),
      type: 'recovery',
    })

    if (otpError) {
      setError('El código ingresado es incorrecto o ya expiró.')
      setLoading(false)
      return
    }

    // 2. Establecer la nueva contraseña
    const { error: updateError } = await supabase.auth.updateUser({
      password: password,
    })

    if (updateError) {
      setError(updateError.message)
      setLoading(false)
    } else {
      setMensaje('Contraseña actualizada con éxito. Redirigiendo al login...')
      setTimeout(() => {
        router.push('/login')
      }, 2000)
    }
  }

  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-gray-800 rounded-xl shadow-lg border border-gray-700">
  <h2 className="text-2xl font-bold text-center">Restablecer contraseña</h2>
  <p className="text-sm text-center text-gray-400 leading-relaxed">
    Si tu correo está registrado con contraseña, te enviamos un código de 6 dígitos (revisá también Spam). Si creaste tu cuenta con Google, volvé al inicio e ingresá con <strong className="text-gray-200">&quot;Continuar con Google&quot;</strong>.
  </p>

      {error && (
        <div className="p-3 text-sm text-red-400 bg-red-950/50 rounded-lg border border-red-800">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="p-3 text-sm text-green-400 bg-green-950/50 rounded-lg border border-green-800">
          {mensaje}
        </div>
      )}

      <form onSubmit={handleUpdatePassword} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300">
            Correo electrónico
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="tu@email.com"
            className="w-full mt-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300">
            Código de recuperación
          </label>
          <input
            type="text"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            required
            maxLength={10}
            placeholder="Pegá el código acá"
            className="w-full mt-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-center tracking-widest text-lg font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300">
            Nueva contraseña
          </label>
          <div className="relative mt-1">
            <input
              type={mostrarPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Mínimo 6 caracteres"
              className="w-full pl-3 pr-10 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setMostrarPassword(!mostrarPassword)}
              aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white transition"
            >
              {mostrarPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 text-white font-medium bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
        >
          {loading ? 'Validando...' : 'Cambiar contraseña y entrar'}
        </button>
      </form>
    </div>
  )
}

export default function RecuperarClavePage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-gray-900 text-white">
      <Suspense fallback={<div className="text-gray-400">Cargando...</div>}>
        <RecuperarClaveForm />
      </Suspense>
    </div>
  )
}