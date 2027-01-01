import { createBrowserRouter } from 'react-router'
import { AuthLayout } from './layouts/AuthLayout'
import { MainLayout } from './layouts/MainLayout'
import { LoginPage } from '../features/auth/LoginPage'
import { SignupPage } from '../features/auth/SignupPage'
import { SignupProvider } from '../features/auth/SignupProvider'
import { VerifyOtpPage } from '../features/auth/VerifyOtpPage'
import { HomePage } from '../features/catalog/HomePage'

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [{ path: '/', element: <HomePage /> }],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      {
        element: <SignupProvider />,
        children: [
          { path: '/signup', element: <SignupPage /> },
          { path: '/signup/verify', element: <VerifyOtpPage /> },
        ],
      },
    ],
  },
])
