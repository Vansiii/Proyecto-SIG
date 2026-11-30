import { render, screen } from '@testing-library/react'
import App from './App.jsx'

test('muestra el título de la aplicación', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: /órganos especiales/i })).toBeInTheDocument()
})
