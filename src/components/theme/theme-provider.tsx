"use client"

import { createContext, useContext, useEffect, useState } from 'react'

type Theme = 'pink' | 'blue' | 'auto'
type Gender = 'male' | 'female' | null

interface ThemeContextType {
  theme: Theme
  gender: Gender
  setTheme: (theme: Theme) => void
  setGender: (gender: Gender) => void
  resolvedTheme: 'pink' | 'blue'
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({
  children,
  defaultTheme = 'auto',
  storageKey = 'ikinci-sinif-theme',
}: {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}) {
  const [theme, setThemeState] = useState<Theme>(defaultTheme)
  const [gender, setGender] = useState<Gender>(null)

  useEffect(() => {
    // Load from localStorage
    const storedTheme = localStorage.getItem(storageKey) as Theme | null
    if (storedTheme) {
      setThemeState(storedTheme)
    }

    // Load gender preference
    const storedGender = localStorage.getItem('user-gender') as Gender | null
    if (storedGender) {
      setGender(storedGender)
    }
  }, [storageKey])

  const setTheme = (newTheme: Theme) => {
    localStorage.setItem(storageKey, newTheme)
    setThemeState(newTheme)
  }

  const setGenderHandler = (newGender: Gender) => {
    localStorage.setItem('user-gender', newGender || '')
    setGender(newGender)
  }

  // Resolve theme based on gender or theme setting
  const resolvedTheme: 'pink' | 'blue' =
    theme === 'auto'
      ? gender === 'female' ? 'pink' : 'blue'
      : theme

  useEffect(() => {
    // Apply theme to document
    const root = document.documentElement
    root.classList.remove('theme-pink', 'theme-blue')
    root.classList.add(`theme-${resolvedTheme}`)
  }, [resolvedTheme])

  return (
    <ThemeContext.Provider
      value={{ theme, gender, setTheme, setGender: setGenderHandler, resolvedTheme }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
