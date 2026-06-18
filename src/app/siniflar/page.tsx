"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Filter, Users, User, BookOpen, Award, TrendingUp, Loader2 } from "lucide-react"

interface ClassRoom {
  _id: string
  name: string
  teacher: string
  assistant?: string
  room: string
  capacity: number
  currentStudents: number
  maleStudents: number
  femaleStudents: number
  averageGrade: number
  attendance: number
  topStudent: string
  topGrade: number
  subjects: string[]
  schedule: {
    [key: string]: string[]
  }
  color: string
}

const colorClasses = {
  blue: "bg-blue-500 hover:bg-blue-600",
  green: "bg-green-500 hover:bg-green-600",
  purple: "bg-purple-500 hover:bg-purple-600",
  orange: "bg-orange-500 hover:bg-orange-600",
  pink: "bg-pink-500 hover:bg-pink-600",
  indigo: "bg-indigo-500 hover:bg-indigo-600",
}

const lightColorClasses = {
  blue: "bg-blue-50 border-blue-200",
  green: "bg-green-50 border-green-200",
  purple: "bg-purple-50 border-purple-200",
  orange: "bg-orange-50 border-orange-200",
  pink: "bg-pink-50 border-pink-200",
  indigo: "bg-indigo-50 border-indigo-200",
}

export default function SiniflarPage() {
  const [classRooms, setClassRooms] = useState<ClassRoom[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchClassRooms() {
      try {
        const response = await fetch('/api/classrooms')
        if (!response.ok) throw new Error('Veriler yüklenirken hata')
        const data = await response.json()
        setClassRooms(data)
      } catch (err) {
        setError('Sınıflar yüklenirken hata oluştu')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchClassRooms()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-orange-600 mx-auto mb-4" />
          <p className="text-lg text-gray-600">Sınıflar yükleniyor...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  const totalStudents = classRooms.reduce((sum, c) => sum + c.currentStudents, 0)
  const avgAttendance = classRooms.length > 0
    ? classRooms.reduce((sum, c) => sum + c.attendance, 0) / classRooms.length
    : 0
  const avgGrade = classRooms.length > 0
    ? classRooms.reduce((sum, c) => sum + c.averageGrade, 0) / classRooms.length
    : 0
  const totalMale = classRooms.reduce((sum, c) => sum + c.maleStudents, 0)
  const totalFemale = classRooms.reduce((sum, c) => sum + c.femaleStudents, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">🏫 Sınıflar</h1>
            <p className="text-lg text-gray-600 mt-2">MongoDB'den yüklenen sınıf listesi</p>
          </div>
          <Badge variant="outline" className="text-lg px-4 py-2">
            Toplam {classRooms.length} Sınıf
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
                  placeholder="Sınıf ara (isim, öğretmen, öğrenci sayısı...)"
                  className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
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
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Toplam Sınıf</CardTitle>
              <Users className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{classRooms.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Aktif Sınıf</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Toplam Öğrenci</CardTitle>
              <User className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{totalStudents}</div>
              <p className="text-xs text-muted-foreground mt-1">Kayıtlı Öğrenci</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Kız/Erkek</CardTitle>
              <User className="h-5 w-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">
                {totalFemale}/{totalMale}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Öğrenci Dağılımı</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Ort. Devam</CardTitle>
              <TrendingUp className="h-5 w-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">{avgAttendance.toFixed(0)}%</div>
              <p className="text-xs text-muted-foreground mt-1">Devam Oranı</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Ort. Puan</CardTitle>
              <Award className="h-5 w-5 text-pink-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-pink-600">{avgGrade.toFixed(1)}</div>
              <p className="text-xs text-muted-foreground mt-1">Sınıf Ortalaması</p>
            </CardContent>
          </Card>
        </div>

        {/* Classes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classRooms.map((cls) => (
            <Card key={cls._id} className="hover:shadow-xl transition-all hover:-translate-y-1 overflow-hidden">
              {/* Color Header */}
              <div className={`h-2 ${colorClasses[cls.color as keyof typeof colorClasses]}`}></div>

              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-2xl">{cls.name}</CardTitle>
                    <CardDescription className="font-medium text-sm mt-1">
                      📍 {cls.room}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {cls.currentStudents}/{cls.capacity}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Teacher */}
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-gray-500" />
                  <div>
                    <span className="font-medium">Sınıf Öğretmeni: </span>
                    <span className="text-gray-700">{cls.teacher}</span>
                  </div>
                </div>

                {cls.assistant && (
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-gray-500" />
                    <div>
                      <span className="font-medium">Yardımcı: </span>
                      <span className="text-gray-700">{cls.assistant}</span>
                    </div>
                  </div>
                )}

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="text-center p-2 bg-blue-50 rounded-lg">
                    <div className="text-xs text-gray-600">Erkek</div>
                    <div className="text-lg font-bold text-blue-600">{cls.maleStudents}</div>
                  </div>
                  <div className="text-center p-2 bg-pink-50 rounded-lg">
                    <div className="text-xs text-gray-600">Kız</div>
                    <div className="text-lg font-bold text-pink-600">{cls.femaleStudents}</div>
                  </div>
                  <div className="text-center p-2 bg-green-50 rounded-lg">
                    <div className="text-xs text-gray-600">Devam</div>
                    <div className="text-lg font-bold text-green-600">{cls.attendance}%</div>
                  </div>
                  <div className="text-center p-2 bg-orange-50 rounded-lg">
                    <div className="text-xs text-gray-600">Ort.</div>
                    <div className="text-lg font-bold text-orange-600">{cls.averageGrade}</div>
                  </div>
                </div>

                {/* Top Student */}
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div>
                    <div className="text-xs text-yellow-700">Birinci Öğrenci</div>
                    <div className="font-semibold text-sm">{cls.topStudent}</div>
                  </div>
                  <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                    {cls.topGrade}
                  </Badge>
                </div>

                {/* Subjects */}
                <div>
                  <div className="text-xs text-muted-foreground mb-2">Dersler:</div>
                  <div className="flex gap-1 flex-wrap">
                    {cls.subjects.map((subject, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {subject}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Weekly Schedule Preview */}
                <div className={`p-3 rounded-lg border ${lightColorClasses[cls.color as keyof typeof lightColorClasses]}`}>
                  <div className="text-xs font-medium text-gray-700 mb-2">📅 Haftalık Program:</div>
                  <div className="space-y-1">
                    {Object.entries(cls.schedule).slice(0, 3).map(([day, subjects]) => (
                      <div key={day} className="text-xs">
                        <span className="font-medium">{day}:</span> {subjects.slice(0, 3).join(", ")}
                        {subjects.length > 3 && "..."}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Class Comparison Table */}
        <Card>
          <CardHeader>
            <CardTitle>Sınıf Karşılaştırma Tablosu</CardTitle>
            <CardDescription>MongoDB'den gelen tüm sınıfların detaylı karşılaştırması</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="text-left p-3 font-medium">Sınıf</th>
                    <th className="text-left p-3 font-medium">Öğretmen</th>
                    <th className="text-left p-3 font-medium">Öğrenci</th>
                    <th className="text-left p-3 font-medium">K/E</th>
                    <th className="text-left p-3 font-medium">Devam</th>
                    <th className="text-left p-3 font-medium">Ort.</th>
                    <th className="text-left p-3 font-medium">Birinci</th>
                    <th className="text-left p-3 font-medium">Ders Sayısı</th>
                  </tr>
                </thead>
                <tbody>
                  {classRooms.map((cls) => (
                    <tr key={cls._id} className="border-b hover:bg-orange-50 transition-colors">
                      <td className="p-3 font-bold">{cls.name}</td>
                      <td className="p-3 text-sm">{cls.teacher}</td>
                      <td className="p-3">
                        <Badge variant="outline">{cls.currentStudents}/{cls.capacity}</Badge>
                      </td>
                      <td className="p-3 text-sm">{cls.maleStudents}/{cls.femaleStudents}</td>
                      <td className="p-3 font-semibold text-green-600">{cls.attendance}%</td>
                      <td className="p-3 font-semibold text-orange-600">{cls.averageGrade}</td>
                      <td className="p-3 text-sm">{cls.topStudent}</td>
                      <td className="p-3 text-sm">{cls.subjects.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
