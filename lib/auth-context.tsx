"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

export type User = {
  id: string
  email: string
  name: string
  role: "admin" | "operator" | "viewer"
  company?: string
}

type AuthContextType = {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Cargar sesión del localStorage al iniciar
  useEffect(() => {
    const savedUser = localStorage.getItem("smartfloors_user")
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    // Credenciales válidas
    const validCredentials = {
      email: "rick6683rick@gmail.com",
      password: "Rick0066",
      id: "admin-001",
      name: "Ricardo Admin",
      role: "admin" as const,
      company: "SmartFloorsJR",
    }

    if (email === validCredentials.email && password === validCredentials.password) {
      const userData: User = {
        id: validCredentials.id,
        email: validCredentials.email,
        name: validCredentials.name,
        role: validCredentials.role,
        company: validCredentials.company,
      }
      setUser(userData)
      localStorage.setItem("smartfloors_user", JSON.stringify(userData))
    } else {
      throw new Error("Credenciales inválidas. Email o contraseña incorrectos.")
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("smartfloors_user")
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider")
  }
  return context
}
