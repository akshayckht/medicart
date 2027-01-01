import { configureStore } from '@reduxjs/toolkit'
import { api } from './api'

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
  // Redux DevTools keeps a history of every action, and the sign-up and login
  // actions contain the password. Keep this off.
  devTools: false,
})
