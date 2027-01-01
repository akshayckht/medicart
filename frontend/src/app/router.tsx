import { createBrowserRouter } from 'react-router'
import { MainLayout } from './layouts/MainLayout'
import { HomePage } from '../features/catalog/HomePage'
import { LoginPage } from '../features/auth/LoginPage'

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/login', element: <LoginPage /> },
    ],
  },
])
