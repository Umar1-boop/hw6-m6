import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import useAuthStore from '../store/authStore'

function Profile() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const logout = useAuthStore((state) => state.logout)
  const savedUser = useAuthStore((state) => state.user)
  const updateUser = useAuthStore((state) => state.updateUser)

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [bio, setBio] = useState('')
  const [image, setImage] = useState('')
  const [message, setMessage] = useState('')

  const { data: user, isLoading, isError, error } = useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      const response = await api.get('/user')
      return response.data.user
    },
    initialData: savedUser
  })

  useEffect(() => {
    if (user) {
      setUsername(user.username || '')
      setEmail(user.email || '')
      setBio(user.bio || '')
      setImage(user.image || '')
    }
  }, [user])

  const mutation = useMutation({
    mutationFn: async () => {
      const response = await api.put('/user', {
        user: { username, email, bio, image }
      })
      return response.data.user
    },
    onSuccess: (updatedUser) => {
      updateUser(updatedUser)
      queryClient.setQueryData(['user'], updatedUser)
      setMessage('Профиль сохранён')
    },
    onError: () => setMessage('Не удалось сохранить профиль')
  })

  function handleLogout() {
    logout()
    queryClient.clear()
    navigate('/login')
  }

  if (isLoading) return <div className="container">Загрузка...</div>

  if (isError && !user) {
    return (
      <div className="container">
        <p className="error">Не удалось загрузить профиль. {error?.message}</p>
        <button onClick={handleLogout}>Выйти</button>
      </div>
    )
  }

  return (
    <div className="container">
      <h1>Личный кабинет</h1>
      {image && <img className="avatar" src={image} alt="Аватар" />}
      <p>Привет, {user?.username}!</p>

      <form onSubmit={(e) => {
        e.preventDefault()
        setMessage('')
        mutation.mutate()
      }}>
        <label>Имя пользователя</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} required />

        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <label>О себе</label>
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} />

        <label>Ссылка на аватар</label>
        <input value={image} onChange={(e) => setImage(e.target.value)} />

        {message && <p className={message.includes('не удалось') ? 'error' : 'message'}>{message}</p>}

        <button disabled={mutation.isPending}>
          {mutation.isPending ? 'Сохраняем...' : 'Сохранить'}
        </button>
      </form>

      <button className="logout" onClick={handleLogout}>Выйти из аккаунта</button>
    </div>
  )
}

export default Profile