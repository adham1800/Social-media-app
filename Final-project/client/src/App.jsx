import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from './context/ThemeContext'
import AppNavbar from './containers/AppNavbar'
import AppBody from './containers/AppBody'
import AppFooter from './containers/AppFooter'
import { Register } from './pages/Register'
import { API } from './api/api'
import { login } from './store/slices/userSlice'
import { errorHandler } from './utils/error-handler'


export default function App() {
  const dispatch = useDispatch();
  const { isLoggedIn } = useSelector((store) => store.user);
  const [loading, setLoading] = useState(false);
useEffect(() => {
  async function verifyToken() {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        setLoading(true);
        const url = '/api/v1/auth/verify-email';
        const response = await API.post(url);
        dispatch(login(response.data?.data?.user));
      } catch (error) {
        console.error("Token verification failed:", error);
        localStorage.removeItem("token");
      }
      finally {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }
  verifyToken();
}, [dispatch])

  if (loading) {
    return <h1>Loading...</h1>
  }

  return (
    <ThemeProvider>
      <div>
        <Toaster position="top-right" />
        <AppNavbar />
        <AppBody />
        <AppFooter />
      </div>
    </ThemeProvider>
  )
}
