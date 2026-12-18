import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import api from '../api/axios'
import useAuthStore from '../store/authStore'

function Register() {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const mutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/users', {
        user: { username, email, password }
      })
      return response.data.user
    },
    onSuccess: (user) => {
      login(user)
      navigate('/profile')
    },
    onError: (err) => {
      const errors = err.response?.data?.errors
      setError(errors ? JSON.stringify(errors) : 'Не удалось зарегистрироваться')
    }
  })

  function submit(e) {
    e.preventDefault()
    setError('')

    if (!username.trim() || !email.trim() || !password) {
      setError('Заполни все поля')
      return
    }

    if (password.length < 6) {
      setError('Пароль должен быть не короче 6 символов')
      return
    }

    mutation.mutate()
  }

  return (
    <div className="container">
      <h1>Регистрация</h1>
      <form onSubmit={submit}>
        <input
          placeholder="Имя пользователя"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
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
          {mutation.isPending ? 'Регистрация...' : 'Зарегистрироваться'}
        </button>
      </form>
      <p>Уже есть аккаунт? <Link to="/login">Войти</Link></p>
    </div>
  )
}

export default Register