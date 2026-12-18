import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import api from '../api/axios'
import useAuthStore from '../store/authStore'

function Login() {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const mutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/users/login', {
        user: { email, password }
      })
      return response.data.user
    },
    onSuccess: (user) => {
      login(user)
      navigate('/profile')
    },
    onError: (err) => {
      const errors = err.response?.data?.errors
      setError(errors ? JSON.stringify(errors) : 'Неправильный email или пароль')
    }
  })

  function submit(e) {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Заполни все поля')
      return
    }

    mutation.mutate()
  }

  return (
    <div className="container">
      <h1>Вход</h1>
      <form onSubmit={submit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="error">{error}</p>}
        <button disabled={mutation.isPending}>
          {mutation.isPending ? 'Входим...' : 'Войти'}
        </button>
      </form>
      <p>Нет аккаунта? <Link to="/register">Зарегистрироваться</Link></p>
    </div>
  )
}

export default Login