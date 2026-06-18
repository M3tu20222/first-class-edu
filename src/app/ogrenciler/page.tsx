"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Filter, User, Mail, Phone, BookOpen, Calendar, Loader2 } from "lucide-react"

interface Student {
  _id: string
  firstName: string
  lastName: string
  class: string
  number: number
  age: number
  parentName: string
  parentPhone: string
  address: string
  enrolledDate: string
  attendance: string
  averageGrade: number
  status: string
}

export default function OgrencilerPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchStudents() {
      try {
        const response = await fetch('/api/students')
        if (!response.ok) throw new Error('Veriler yüklenirken hata')
        const data = await response.json()
        setStudents(data)
      } catch (err) {
        setError('Öğrenciler yüklenirken hata oluştu')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchStudents()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-lg text-gray-600">Öğrenciler yükleniyor...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  const avgAttendance = students.length > 0
    ? students.reduce((sum, s) => sum + parseInt(s.attendance), 0) / students.length
    : 0
  const avgGrade = students.length > 0
    ? students.reduce((sum, s) => sum + s.averageGrade, 0) / students.length
    : 0
  const classes = [...new Set(students.map(s => s.class))]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">👨‍🎓 Öğrenciler</h1>
            <p className="text-lg text-gray-600 mt-2">MongoDB'den yüklenen öğrenci listesi</p>
          </div>
          <Badge variant="outline" className="text-lg px-4 py-2">
            Toplam {students.length} Öğrenci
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
                  placeholder="Öğrenci ara (isim, sınıf, numara...)"
                  className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              <CardTitle className="text-sm font-medium">Toplam Öğrenci</CardTitle>
              <User className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{students.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Kayıtlı Öğrenci</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Sınıf Sayısı</CardTitle>
              <BookOpen className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{classes.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Farklı Sınıf</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Ort. Devamsızlık</CardTitle>
              <Calendar className="h-5 w-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">{avgAttendance.toFixed(0)}%</div>
              <p className="text-xs text-muted-foreground mt-1">Devam Oranı</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Ort. Not</CardTitle>
              <BookOpen className="h-5 w-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">{avgGrade.toFixed(1)}</div>
              <p className="text-xs text-muted-foreground mt-1"> Genel Puan</p>
            </CardContent>
          </Card>
        </div>

        {/* Students Table */}
        <Card>
          <CardHeader>
            <CardTitle>Öğrenci Listesi</CardTitle>
            <CardDescription>MongoDB'den gelen tüm öğrenciler</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="text-left p-3 font-medium">No</th>
                    <th className="text-left p-3 font-medium">Ad Soyad</th>
                    <th className="text-left p-3 font-medium">Sınıf</th>
                    <th className="text-left p-3 font-medium">Yaş</th>
                    <th className="text-left p-3 font-medium">Veli</th>
                    <th className="text-left p-3 font-medium">Telefon</th>
                    <th className="text-left p-3 font-medium">Devam</th>
                    <th className="text-left p-3 font-medium">Ort.</th>
                    <th className="text-left p-3 font-medium">Durum</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student._id} className="border-b hover:bg-blue-50 transition-colors">
                      <td className="p-3 font-medium">{student.number}</td>
                      <td className="p-3">
                        <div className="font-medium">
                          {student.firstName} {student.lastName}
                        </div>
                        <div className="text-xs text-gray-500">{student.address}</div>
                      </td>
                      <td className="p-3">
                        <Badge variant="outline">{student.class}</Badge>
                      </td>
                      <td className="p-3">{student.age}</td>
                      <td className="p-3 text-sm">{student.parentName}</td>
                      <td className="p-3 text-sm">{student.parentPhone}</td>
                      <td className="p-3">
                        <span className={`font-medium ${
                          parseInt(student.attendance) >= 95 ? "text-green-600" :
                          parseInt(student.attendance) >= 90 ? "text-yellow-600" :
                          "text-red-600"
                        }`}>
                          {student.attendance}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-blue-600">{student.averageGrade}</td>
                      <td className="p-3">
                        <Badge className="bg-green-100 text-green-800">{student.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Student Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {students.slice(0, 6).map((student) => (
            <Card key={student._id} className="hover:shadow-xl transition-all hover:-translate-y-1">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl">
                      {student.firstName} {student.lastName}
                    </CardTitle>
                    <CardDescription className="font-medium text-base mt-1">
                      {student.class} - No: {student.number}
                    </CardDescription>
                  </div>
                  <Badge variant="outline">{student.age} yaş</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <User className="h-4 w-4" />
                  <span>Veli: {student.parentName}</span>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-gray-600">
                    <Phone className="h-4 w-4 mr-2" />
                    <span>{student.parentPhone}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Mail className="h-4 w-4 mr-2" />
                    <span className="text-xs">{student.address}</span>
                  </div>
                </div>

                <div className="pt-2 border-t space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Devamsızlık:</span>
                    <span className={`font-semibold ${
                      parseInt(student.attendance) >= 95 ? "text-green-600" :
                      parseInt(student.attendance) >= 90 ? "text-yellow-600" :
                      "text-red-600"
                    }`}>
                      {student.attendance}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Ortalama:</span>
                    <span className="font-semibold text-blue-600">{student.averageGrade}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Kayıt Tarihi:</span>
                    <span className="text-xs">{student.enrolledDate}</span>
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
