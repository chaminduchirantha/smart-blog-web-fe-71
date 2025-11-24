import { useState, type FormEvent } from "react"
import { getMyDetails, login } from "../services/auth"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/authContext"

export default function Login() {
  const navigate = useNavigate()

  const { setUser } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()

    if (!email || !password) {
      alert("ALl fields are re...")
      return
    }

    try {
      const res = await login(email, password)
      console.log(res.data.accessToken)

      if (!res.data.accessToken) {
        alert("Login fail")
        return
      }

      

      await localStorage.setItem("accessToken", res.data.accessToken)
      await localStorage.setItem("refreshToken", res.data.refreshToken) 
      // import { getMyDetails, login } from "../services/auth"
      const detail = await getMyDetails()

      // save userdata redux
      // auth contex
      setUser(detail.data)
      localStorage.setItem("user", JSON.stringify(detail.data))

      navigate('/home')
      // Redirect based on role
      if (detail.data?.roles == 'ADMIN') {
        navigate('/admin')
      } else {
        navigate('/home')
      }

    } catch (err) {
      console.error(err)
    }
    // api call
    // redirect to /home
  }

  return (
<div className="flex min-h-screen items-center justify-center bg-gray-100">
  
  <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-lg">
    
    <h1 className="mb-6 text-center text-3xl font-bold text-gray-800">
      Login
    </h1>

    <form className="space-y-5">
      
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">
          Email
        </label>
        <input
          id="email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">
          Password
        </label>
        <input
          id="password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Login Button */}
      <button onClick={handleLogin}
        type="submit" 
        className="w-full rounded-md bg-blue-600 px-4 py-2 text-lg font-semibold text-white shadow-sm transition duration-150 ease-in-out hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        Login
      </button>
    </form>
  </div>
</div>
  )
}
