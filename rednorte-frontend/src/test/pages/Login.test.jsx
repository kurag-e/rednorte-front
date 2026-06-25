import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Login from '../../pages/Login'

const mockLogin = vi.fn()
vi.mock('../../auth/AuthContext', () => ({
  useAuth: () => ({ login: mockLogin }),
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

vi.mock('../../api/adminRedService', () => ({
  adminRedService: {},
}))

const renderLogin = () => render(<MemoryRouter><Login /></MemoryRouter>)

const submitForm = () => {
  fireEvent.submit(document.querySelector('form'))
}

describe('Login', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('renderiza el formulario con campo RUT', () => {
    renderLogin()
    expect(screen.getByPlaceholderText('12345678K')).toBeTruthy()
    expect(screen.getByText(/Ingresar al sistema/)).toBeTruthy()
  })

  it('muestra error con credenciales incorrectas', async () => {
    mockLogin.mockRejectedValueOnce(new Error('Unauthorized'))
    renderLogin()
    fireEvent.change(screen.getByPlaceholderText('12345678K'), { target: { value: '12345678-9' } })
    submitForm()
    await waitFor(() => {
      expect(screen.getByText(/incorrectos/)).toBeTruthy()
    })
  })

  it('navega a /admin si el usuario es admin', async () => {
    mockLogin.mockResolvedValueOnce({ roles: ['admin'] })
    renderLogin()
    fireEvent.change(screen.getByPlaceholderText('12345678K'), { target: { value: '12345678-9' } })
    submitForm()
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/admin'))
  })

  it('navega a /doctor si el usuario es doctor', async () => {
    mockLogin.mockResolvedValueOnce({ roles: ['doctor'] })
    renderLogin()
    fireEvent.change(screen.getByPlaceholderText('12345678K'), { target: { value: '12345678-9' } })
    submitForm()
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/doctor'))
  })

  it('navega a /paciente si el usuario no es admin ni doctor', async () => {
    mockLogin.mockResolvedValueOnce({ roles: [] })
    renderLogin()
    fireEvent.change(screen.getByPlaceholderText('12345678K'), { target: { value: '12345678-9' } })
    submitForm()
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/paciente'))
  })

  it('navega a /registro al hacer click en registro', () => {
    renderLogin()
    fireEvent.click(screen.getByRole('button', { name: /Reg/ }))
    expect(mockNavigate).toHaveBeenCalledWith('/registro')
  })
})