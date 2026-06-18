"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Filter, User, Mail, Phone, BookOpen, GraduationCap, Loader2 } from "lucide-react"

interface Teacher {
  _id: string
  firstName: string
  lastName: string
  branch: string
  experience: string
  classes: string[]
  studentCount: number
  email: string
  phone: string
  room: string
  education: string
  status: string
}

export default function OgretmenlerPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchTeachers() {
      try {
        const response = await fetch('/api/teachers')
        if (!response.ok) throw new Error('Veriler yüklenirken hata')
        const data = await response.json()
        setTeachers(data)
      } catch (err) {
        setError('Öğretmenler yüklenirken hata oluştu')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchTeachers()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-green-600 mx-auto mb-4" />
          <p className="text-lg text-gray-600">Öğretmenler yükleniyor...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  const totalStudents = teachers.reduce((sum, t) => sum + t.studentCount, 0)
  const avgExperience = teachers.length > 0
    ? teachers.reduce((sum, t) => sum + parseInt(t.experience), 0) / teachers.length
    : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">👨‍🏫 Öğretmenler</h1>
            <p className="text-lg text-gray-600 mt-2">MongoDB'den yüklenen öğretmen listesi</p>
          </div>
          <Badge variant="outline" className="text-lg px-4 py-2">
            Toplam {teachers.length} Öğretmen
          </Badge>
        </div>

        {/* Search Bar */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Öğretmen ara (isim, branş, sınıf...)"
                  className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <button className="px-6 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-2 transition-colors">
                <Filter className="h-5 w-5" />
                Filtrele
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Toplam Öğretmen</CardTitle>
              <User className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{teachers.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Aktif Öğretmen</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Ort. Deneyim</CardTitle>
              <GraduationCap className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{avgExperience.toFixed(1)}</div>
              <p className="text-xs text-muted-foreground mt-1">Yıl Deneyim</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Toplam Öğrenci</CardTitle>
              <BookOpen className="h-5 w-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">{totalStudents}</div>
              <p className="text-xs text-muted-foreground mt-1">Ders Alan Öğrenci</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Branş Sayısı</CardTitle>
              <User className="h-5 w-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">
                {new Set(teachers.map(t => t.branch)).size}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Farklı Branş</p>
            </CardContent>
          </Card>
        </div>

        {/* Teachers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teachers.map((teacher) => (
            <Card key={teacher._id} className="hover:shadow-xl transition-all hover:-translate-y-1">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl">
                      {teacher.firstName} {teacher.lastName}
                    </CardTitle>
                    <CardDescription className="font-medium text-base mt-1">
                      {teacher.branch}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="ml-2">
                    {teacher.experience}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <GraduationCap className="h-4 w-4" />
                  <span className="text-xs">{teacher.education}</span>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-gray-600">
                    <Mail className="h-4 w-4 mr-2" />
                    <span className="text-xs">{teacher.email}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Phone className="h-4 w-4 mr-2" />
                    <span>{teacher.phone}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <User className="h-4 w-4 mr-2" />
                    <span className="text-xs">{teacher.room}</span>
                  </div>
                </div>

                <div className="pt-2 border-t space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Sınıflar:</span>
                    <div className="flex gap-1 flex-wrap justify-end">
                      {teacher.classes.map((cls, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {cls}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Öğrenci Sayısı:</span>
                    <span className="font-semibold text-blue-600">{teacher.studentCount}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
