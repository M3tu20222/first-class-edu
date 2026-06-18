import { MongoClient } from 'mongodb'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const uri = process.env.DATABASE_URL!

const teachers = [
  {
    firstName: "Fatma",
    lastName: "Yılmaz",
    branch: "Matematik",
    experience: "8 yıl",
    classes: ["1-A", "1-B", "2-A"],
    studentCount: 84,
    email: "fatma.yilmaz@okul.com",
    phone: "0555 111 2233",
    room: "Öğretmenler Odası A",
    education: "ODTÜ Matematik",
    status: "Aktif",
    createdAt: new Date()
  },
  {
    firstName: "Mehmet",
    lastName: "Demir",
    branch: "Türkçe",
    experience: "12 yıl",
    classes: ["1-A", "2-B", "3-A"],
    studentCount: 87,
    email: "mehmet.demir@okul.com",
    phone: "0555 222 3344",
    room: "Öğretmenler Odası B",
    education: "Ankara Üniversitesi Edebiyat",
    status: "Aktif",
    createdAt: new Date()
  },
  {
    firstName: "Ayşe",
    lastName: "Kaya",
    branch: "Fen Bilgisi",
    experience: "6 yıl",
    classes: ["1-B", "2-A", "3-B"],
    studentCount: 82,
    email: "ayse.kaya@okul.com",
    phone: "0555 333 4455",
    room: "Laboratuvar Yanı",
    education: "Hacettepe Fen Fakültesi",
    status: "Aktif",
    createdAt: new Date()
  },
  {
    firstName: "Ali",
    lastName: "Çetin",
    branch: "Sosyal Bilgiler",
    experience: "10 yıl",
    classes: ["2-A", "2-B", "3-A"],
    studentCount: 86,
    email: "ali.cetin@okul.com",
    phone: "0555 444 5566",
    room: "Öğretmenler Odası A",
    education: "Gazi Üniversitesi",
    status: "Aktif",
    createdAt: new Date()
  },
  {
    firstName: "Zeynep",
    lastName: "Arslan",
    branch: "İngilizce",
    experience: "5 yıl",
    classes: ["1-A", "1-B", "2-A", "2-B", "3-A", "3-B"],
    studentCount: 165,
    email: "zeynep.arslan@okul.com",
    phone: "0555 555 6677",
    room: "Dil Laboratuvarı",
    education: "Boğaziçi İngilizce Öğretmenliği",
    status: "Aktif",
    createdAt: new Date()
  },
  {
    firstName: "Can",
    lastName: "Yıldız",
    branch: "Beden Eğitimi",
    experience: "15 yıl",
    classes: ["1-A", "1-B", "2-A", "2-B", "3-A", "3-B"],
    studentCount: 165,
    email: "can.yildiz@okul.com",
    phone: "0555 666 7788",
    room: "Spor Salonu",
    education: "Gazi Beden Eğitimi",
    status: "Aktif",
    createdAt: new Date()
  },
  {
    firstName: "Elif",
    lastName: "Şahin",
    branch: "Müzik",
    experience: "7 yıl",
    classes: ["1-A", "1-B", "2-A", "2-B"],
    studentCount: 111,
    email: "elif.sahin@okul.com",
    phone: "0555 777 8899",
    room: "Müzik Odası",
    education: "Hacettepe Konservatuvarı",
    status: "Aktif",
    createdAt: new Date()
  },
  {
    firstName: "Emre",
    lastName: "Özdemir",
    branch: "Bilgisayar",
    experience: "4 yıl",
    classes: ["3-A", "3-B"],
    studentCount: 54,
    email: "emre.ozdemir@okul.com",
    phone: "0555 888 9900",
    room: "Bilgisayar Laboratuvarı",
    education: "Middle East Technical University",
    status: "Aktif",
    createdAt: new Date()
  }
]

const students = [
  {
    firstName: "Ahmet",
    lastName: "Yılmaz",
    class: "1-A",
    number: 101,
    age: 7,
    parentName: "Ali Yılmaz",
    parentPhone: "0555 111 2233",
    address: "Ankara Çankaya",
    enrolledDate: "2024-09-01",
    attendance: "95%",
    averageGrade: 88,
    status: "Aktif",
    createdAt: new Date()
  },
  {
    firstName: "Ayşe",
    lastName: "Demir",
    class: "1-A",
    number: 102,
    age: 7,
    parentName: "Mehmet Demir",
    parentPhone: "0555 222 3344",
    address: "Ankara Keçiören",
    enrolledDate: "2024-09-01",
    attendance: "98%",
    averageGrade: 92,
    status: "Aktif",
    createdAt: new Date()
  },
  {
    firstName: "Mehmet",
    lastName: "Kaya",
    class: "1-B",
    number: 103,
    age: 8,
    parentName: "Hasan Kaya",
    parentPhone: "0555 333 4455",
    address: "Ankara Yenimahalle",
    enrolledDate: "2024-09-01",
    attendance: "92%",
    averageGrade: 85,
    status: "Aktif",
    createdAt: new Date()
  },
  {
    firstName: "Fatma",
    lastName: "Çetin",
    class: "1-B",
    number: 104,
    age: 7,
    parentName: "İbrahim Çetin",
    parentPhone: "0555 444 5566",
    address: "Ankara Mamak",
    enrolledDate: "2024-09-01",
    attendance: "100%",
    averageGrade: 95,
    status: "Aktif",
    createdAt: new Date()
  },
  {
    firstName: "Ali",
    lastName: "Arslan",
    class: "2-A",
    number: 105,
    age: 8,
    parentName: "Ahmet Arslan",
    parentPhone: "0555 555 6677",
    address: "Ankara Altındağ",
    enrolledDate: "2023-09-01",
    attendance: "89%",
    averageGrade: 78,
    status: "Aktif",
    createdAt: new Date()
  },
  {
    firstName: "Zeynep",
    lastName: "Yıldız",
    class: "2-A",
    number: 106,
    age: 8,
    parentName: "Mustafa Yıldız",
    parentPhone: "0555 666 7788",
    address: "Ankara Çankaya",
    enrolledDate: "2023-09-01",
    attendance: "96%",
    averageGrade: 90,
    status: "Aktif",
    createdAt: new Date()
  },
  {
    firstName: "Mustafa",
    lastName: "Şahin",
    class: "2-B",
    number: 107,
    age: 9,
    parentName: "Osman Şahin",
    parentPhone: "0555 777 8899",
    address: "Ankara Sincan",
    enrolledDate: "2023-09-01",
    attendance: "94%",
    averageGrade: 87,
    status: "Aktif",
    createdAt: new Date()
  },
  {
    firstName: "Elif",
    lastName: "Özdemir",
    class: "3-A",
    number: 108,
    age: 9,
    parentName: "Yusuf Özdemir",
    parentPhone: "0555 888 9900",
    address: "Ankara Etimesgut",
    enrolledDate: "2022-09-01",
    attendance: "97%",
    averageGrade: 93,
    status: "Aktif",
    createdAt: new Date()
  }
]

const courses = [
  {
    name: "Matematik",
    code: "MAT101",
    teacher: "Fatma Yılmaz",
    classes: ["1-A", "1-B", "2-A"],
    weeklyHours: 6,
    room: "Matematik Sınıfı",
    schedule: ["Pazartesi 09:00", "Salı 10:00", "Çarşamba 09:00", "Perşembe 11:00", "Cuma 09:00", "Cuma 14:00"],
    description: "Temel matematik becerileri, sayılar, işlemler",
    color: "blue",
    createdAt: new Date()
  },
  {
    name: "Türkçe",
    code: "TRK101",
    teacher: "Mehmet Demir",
    classes: ["1-A", "2-B", "3-A"],
    weeklyHours: 5,
    room: "Türkçe Sınıfı",
    schedule: ["Pazartesi 10:00", "Salı 09:00", "Çarşamba 14:00", "Perşembe 10:00", "Cuma 11:00"],
    description: "Okuma, yazma, dilbilgisi ve edebiyat",
    color: "green",
    createdAt: new Date()
  },
  {
    name: "Fen Bilgisi",
    code: "FEN101",
    teacher: "Ayşe Kaya",
    classes: ["1-B", "2-A", "3-B"],
    weeklyHours: 4,
    room: "Fen Laboratuvarı",
    schedule: ["Pazartesi 11:00", "Salı 14:00", "Çarşamba 10:00", "Perşembe 09:00"],
    description: "Doğa bilimleri, deneyler ve gözlemler",
    color: "purple",
    createdAt: new Date()
  },
  {
    name: "İngilizce",
    code: "ING101",
    teacher: "Zeynep Arslan",
    classes: ["1-A", "1-B", "2-A", "2-B", "3-A", "3-B"],
    weeklyHours: 3,
    room: "Dil Laboratuvarı",
    schedule: ["Pazartesi 09:00", "Salı 09:00", "Çarşamba 09:00"],
    description: "İngilizce dil becerileri (konuşma, dinleme, okuma, yazma)",
    color: "pink",
    createdAt: new Date()
  },
  {
    name: "Beden Eğitimi",
    code: "BED101",
    teacher: "Can Yıldız",
    classes: ["1-A", "1-B", "2-A", "2-B", "3-A", "3-B"],
    weeklyHours: 2,
    room: "Spor Salonu",
    schedule: ["Çarşamba 14:00", "Perşembe 15:00"],
    description: "Spor, fiziksel aktivite ve sağlıklı yaşam",
    color: "red",
    createdAt: new Date()
  }
]

const classRooms = [
  {
    name: "1-A",
    teacher: "Ayşe Kaya",
    assistant: "",
    room: "Zemin Kat - Oda 101",
    capacity: 25,
    currentStudents: 22,
    maleStudents: 12,
    femaleStudents: 10,
    averageGrade: 87,
    attendance: 94,
    topStudent: "Ayşe Demir",
    topGrade: 96,
    subjects: ["Matematik", "Türkçe", "Fen Bilgisi", "Sosyal Bilgiler", "İngilizce", "Beden Eğitimi", "Müzik", "Görsel Sanatlar"],
    schedule: {
      Pazartesi: ["Matematik", "Türkçe", "Fen Bilgisi", "İngilizce", "Rehberlik"],
      Salı: ["Türkçe", "Matematik", "Müzik", "Sosyal Bilgiler", "İngilizce"],
      Çarşamba: ["Matematik", "Fen Bilgisi", "Görsel Sanatlar", "Türkçe", "Beden Eğitimi"],
      Perşembe: ["Türkçe", "Matematik", "İngilizce", "Sosyal Bilgiler", "Görsel Sanatlar"],
      Cuma: ["Matematik", "Fen Bilgisi", "Müzik", "İngilizce", "Sosyal Bilgiler"]
    },
    color: "blue",
    createdAt: new Date()
  },
  {
    name: "1-B",
    teacher: "Fatma Yılmaz",
    assistant: "",
    room: "Zemin Kat - Oda 102",
    capacity: 25,
    currentStudents: 23,
    maleStudents: 11,
    femaleStudents: 12,
    averageGrade: 85,
    attendance: 92,
    topStudent: "Fatma Çetin",
    topGrade: 95,
    subjects: ["Matematik", "Türkçe", "Fen Bilgisi", "Sosyal Bilgiler", "İngilizce", "Beden Eğitimi", "Müzik", "Görsel Sanatlar"],
    schedule: {
      Pazartesi: ["Türkçe", "Matematik", "İngilizce", "Sosyal Bilgiler", "Görsel Sanatlar"],
      Salı: ["Matematik", "Fen Bilgisi", "Türkçe", "İngilizce", "Müzik"],
      Çarşamba: ["Türkçe", "Matematik", "Sosyal Bilgiler", "Fen Bilgisi", "Görsel Sanatlar"],
      Perşembe: ["Matematik", "Türkçe", "İngilizce", "Fen Bilgisi", "Beden Eğitimi"],
      Cuma: ["Türkçe", "Matematik", "Müzik", "İngilizce", "Rehberlik"]
    },
    color: "green",
    createdAt: new Date()
  },
  {
    name: "2-A",
    teacher: "Mehmet Demir",
    assistant: "",
    room: "1. Kat - Oda 201",
    capacity: 25,
    currentStudents: 24,
    maleStudents: 13,
    femaleStudents: 11,
    averageGrade: 88,
    attendance: 95,
    topStudent: "Zeynep Yıldız",
    topGrade: 97,
    subjects: ["Matematik", "Türkçe", "Fen Bilgisi", "Sosyal Bilgiler", "İngilizce", "Beden Eğitimi", "Müzik"],
    schedule: {
      Pazartesi: ["Matematik", "Türkçe", "Sosyal Bilgiler", "İngilizce", "Beden Eğitimi"],
      Salı: ["Türkçe", "Matematik", "Fen Bilgisi", "Müzik", "İngilizce"],
      Çarşamba: ["Matematik", "Türkçe", "Sosyal Bilgiler", "Fen Bilgisi", "Beden Eğitimi"],
      Perşembe: ["Türkçe", "Matematik", "İngilizce", "Fen Bilgisi", "Müzik"],
      Cuma: ["Matematik", "Türkçe", "Sosyal Bilgiler", "İngilizce", "Rehberlik"]
    },
    color: "purple",
    createdAt: new Date()
  }
]

async function seed() {
  const client = new MongoClient(uri)

  try {
    await client.connect()
    console.log('✅ MongoDB\'ye bağlanıldı')

    const db = client.db()

    // Clear existing data
    await db.collection('teachers').deleteMany({})
    await db.collection('students').deleteMany({})
    await db.collection('courses').deleteMany({})
    await db.collection('classRooms').deleteMany({})

    console.log('🗑️ Eski veriler temizlendi')

    // Insert new data
    await db.collection('teachers').insertMany(teachers)
    await db.collection('students').insertMany(students)
    await db.collection('courses').insertMany(courses)
    await db.collection('classRooms').insertMany(classRooms)

    console.log('✅ Veriler eklendi:')
    console.log(`   - ${teachers.length} öğretmen`)
    console.log(`   - ${students.length} öğrenci`)
    console.log(`   - ${courses.length} ders`)
    console.log(`   - ${classRooms.length} sınıf`)

  } catch (error) {
    console.error('❌ Hata:', error)
  } finally {
    await client.close()
  }
}

seed()
