# İkinci Sınıf Eğitim Platformu - Architecture

## 📋 Proje Özeti

2. sınıf öğrencileri, velileri ve öğretmenleri için sosyal, eğitici ve gamification tabanlı bir LMS (Learning Management System) platformu.

### Temel Özellikler
- ✅ Vercel'de yayımlanacak (Serverless)
- ✅ Next.js App Router
- ✅ Prisma + MongoDB
- ✅ Veliler arası sosyal etkileşim
- ✅ Tema sistemi: Kızlar (pastel pembe), Erkekler (pastel mavi)
- ✅ Animasyonlu, çocuk dostu arayüz
- ✅ Gamification (rozetler, puanlar, seviyeler)
- ✅ Yerel AI ile konu anlatımı (LM Studio)
- ✅ Ölçeklenebilir (okul bazına çıkarılabilir)

---

## 🏗️ Teknik Mimari

```
┌─────────────────────────────────────────────────────────────────┐
│                         Vercel Edge                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │               Next.js 14+ App Router                       │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌──────────────────┐  │  │
│  │  │    Pages    │  │   API Routes │  │    Server Actions│  │  │
│  │  └─────────────┘  └─────────────┘  └──────────────────┘  │  │
│  │  ┌──────────────────────────────────────────────────────┐ │  │
│  │  │              React Server Components                  │ │  │
│  │  │  (Suspense, Streaming, Error Boundaries)             │ │  │
│  │  └──────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                         MongoDB Atlas                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │    Users     │  │   Classes    │  │   Content    │           │
│  │  (Students,  │  │  (Classroom  │  │  (Lessons,   │           │
│  │   Parents,   │  │   Groups)    │  │   Topics)     │           │
│  │   Teachers)  │  │              │  │              │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │  Progress    │  │  Gamification│  │  Social      │           │
│  │  Tracking    │  │  (Badges, XP)│  │  (Posts, Msgs)│           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                    LM Studio (Local AI)                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              AI Content Generation API                    │  │
│  │  (Konu anlatımı, Quiz, Örnek sorular oluşturma)          │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📁 Proje Yapısı

```
ikinci-sinif/
├── 📂 src/
│   ├── 📂 app/                          # App Router Pages
│   │   ├── (auth)/                     # Auth Group
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (main)/                     # Main App Group
│   │   │   ├── dashboard/              # Ana Dashboard
│   │   │   ├── ogrencim/               # Veli için öğrenci sayfası
│   │   │   ├── dersler/                # Ders listesi
│   │   │   ├── konular/                # Konu detayları
│   │   │   ├── sosyal/                 # Sosyal feed
│   │   │   ├── oyunlar/                # Eğitici oyunlar
│   │   │   ├── rozetler/               # Gamification
│   │   │   └── ayarlar/                # Ayarlar
│   │   ├── (teacher)/                  # Öğretmen Paneli
│   │   │   └── sinif/
│   │   ├── api/                        # API Routes
│   │   │   ├── auth/
│   │   │   ├── content/
│   │   │   ├── social/
│   │   │   ├── gamification/
│   │   │   └── ai/                      # AI integration
│   │   ├── layout.tsx                  # Root Layout
│   │   └── page.tsx                     # Home Page
│   │
│   ├── 📂 components/
│   │   ├── ui/                         # Shadcn/ui components
│   │   ├── theme/                      # Theme provider (pink/blue)
│   │   ├── gamification/               # XP, Badge, Level components
│   │   ├── social/                     # Post, Comment, Chat
│   │   ├── lessons/                    # LessonCard, TopicView
│   │   └── animations/                 # Framer Motion animations
│   │
│   ├── 📂 lib/
│   │   ├── prisma.ts                   # Prisma client
│   │   ├── auth.ts                     # NextAuth configuration
│   │   ├── utils.ts                    # Utilities
│   │   └── ai/                         # AI integration helpers
│   │
│   ├── 📂 styles/
│   │   ├── themes/
│   │   │   ├── pink-theme.ts           # Kızlar teması
│   │   │   └── blue-theme.ts           # Erkekler teması
│   │   └── globals.css
│   │
│   └── 📂 types/
│       └── index.ts                    # TypeScript types
│
├── 📂 prisma/
│   ├── schema.prisma                   # Database schema
│   └── seed.ts                         # Seed data
│
├── 📂 public/
│   ├── animations/                     # Lottie animations
│   ├── icons/                          # Custom icons
│   └── sounds/                         # Game sounds
│
└── 📂 curriculum-md/                   # Ders planları (Markdown)
    ├── 1-turkce-yillik-plan.md
    ├── 2-matematik-yillik-plan.md
    └── ...
```

---

## 🗄️ Database Schema (Prisma)

```prisma
// Kullanıcı Rollerini
enum UserRole {
  STUDENT    // Öğrenci
  PARENT     # Veli
  TEACHER    // Öğretmen
  ADMIN      # Yönetici
}

// Cinsiyet (Tema belirleme için)
enum Gender {
  FEMALE     // Kız -> Pembe tema
  MALE       // Erkek -> Mavi tema
}

model User {
  id            String    @id @default(auto()) @map("_id") @db.ObjectId
  email         String    @unique
  name          String
  role          UserRole  @default(STUDENT)
  gender        Gender?
  avatar        String?
  theme         String?   @default("auto") // "auto", "pink", "blue"

  // Gamification
  xp            Int       @default(0)
  level         Int       @default(1)
  badges       Badge[]

  // İlişkiler
  children      User[]    @relation("ParentChild")
  parent        User?     @relation("ParentChild", fields: ["parentId"], references: ["id"])
  parentId      String?   @db.ObjectId

  classId       String?   @db.ObjectId
  class         Class?    @relation(fields: ["classId"], references: ["id"])

  posts         Post[]
  comments      Comment[]
  progress      Progress[]

  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  @@index([email])
  @@index([role])
}

model Class {
  id          String    @id @default(auto()) @map("_id") @db.ObjectId
  name        String    // "2-A Sınıfı"
  school      String?   // Okul adı (gelecekte)
  grade       Int       @default(2)

  teacher     User?     @relation
  students    User[]

  content     ClassContent[]
  posts       Post[]

  createdAt   DateTime  @default(now())
}

model Subject {
  id          String    @id @default(auto()) @map("_id") @db.ObjectId
  name        String    // "Türkçe", "Matematik"
  order       Int
  color       String    // Tema rengi

  topics      Topic[]

  createdAt   DateTime  @default(now())
}

model Topic {
  id          String    @id @default(auto()) @map("_id") @db.ObjectId
  subjectId   String    @db.ObjectId
  subject     Subject   @relation(fields: ["subjectId"], references: ["id"])

  week        Int       // Kaçıncı hafta
  title       String
  content     String    // Markdown content
  aiSummary   String?   // AI tarafından oluşturulmuş özet

  lessons     Lesson[]

  createdAt   DateTime  @default(now())
}

model Lesson {
  id          String    @id @default(auto()) @map("_id") @db.ObjectId
  topicId     String    @db.ObjectId
  topic       Topic     @relation(fields: ["topicId"], references: ["id"])

  title       String
  content     String    // AI tarafından oluşturulmuş konu anlatımı
  exercises   Json      // Quiz, egzersizler

  progress    Progress[]

  createdAt   DateTime  @default(now())
}

model Badge {
  id          String    @id @default(auto()) @map("_id") @db.ObjectId
  name        String
  description String
  icon        String
  category    String    // "reading", "math", "social", "streak"
  xpReward    Int       @default(10)

  users       User[]

  createdAt   DateTime  @default(now())
}

model Progress {
  id          String    @id @default(auto()) @map("_id") @db.ObjectId
  userId      String    @db.ObjectId
  user        User      @relation(fields: ["userId"], references: ["id"])

  lessonId    String    @db.ObjectId
  lesson      Lesson    @relation(fields: ["lessonId"], references: ["id"])

  completed   Boolean   @default(false)
  score       Int?
  xpEarned    Int       @default(0)

  completedAt DateTime?

  @@unique([userId, lessonId])
}

model Post {
  id          String    @id @default(auto()) @map("_id") @db.ObjectId
  authorId    String    @db.ObjectId
  author      User      @relation(fields: ["authorId"], references: ["id"])

  classId     String?   @db.ObjectId
  class       Class?    @relation(fields: ["classId"], references: ["id"])

  content     String
  images      String[]  // Image URLs
  type        String    @default("post") // "post", "achievement", "question"

  likes       Int       @default(0)
  comments    Comment[]

  createdAt   DateTime  @default(now())
}

model Comment {
  id          String    @id @default(auto()) @map("_id") @db.ObjectId
  postId      String    @db.ObjectId
  post        Post      @relation(fields: ["postId"], references: ["id"])

  authorId    String    @db.ObjectId
  author      User      @relation(fields: ["authorId"], references: ["id"])

  content     String

  createdAt   DateTime  @default(now())
}
```

---

## 🎨 Tema Sistemi

### Pink Theme (Kızlar)
```typescript
const pinkTheme = {
  colors: {
    primary: '#FFB6C1',      // Light pink
    secondary: '#FFC0CB',    // Pink
    accent: '#FF69B4',       // Hot pink
    background: '#FFF5F7',   // Very light pink
    surface: '#FFFFFF',
    text: '#5C3A4E',
  },
  animations: 'bouncy',      // Framer motion presets
  particles: 'hearts',       // Background particles
}
```

### Blue Theme (Erkekler)
```typescript
const blueTheme = {
  colors: {
    primary: '#87CEEB',      // Sky blue
    secondary: '#B0E0E6',    // Powder blue
    accent: '#4169E1',       // Royal blue
    background: '#F0F8FF',   // Alice blue
    surface: '#FFFFFF',
    text: '#2C3E5C',
  },
  animations: 'smooth',
  particles: 'stars',
}
```

---

## 🎮 Gamification Sistemi

### XP ve Seviyeler
| Seviye | XP Aralığı | Rozet |
|--------|-----------|-------|
| 1 | 0-100 | 🌱 Yeni Başlayan |
| 2 | 101-300 | 📿 Çember |
| 3 | 301-600 | 🎯 Hedef Vuran |
| 4 | 601-1000 | ⭐ Yıldız |
| 5 | 1001+ | 🏆 Şampiyon |

### Rozet Kategorileri
- 📚 **Okuma**: Kitap okuma, kelime öğrenme
- 🔢 **Matematik**: Problem çözme, quiz tamamlama
- 🤝 **Sosyal**: Paylaşım, yorum yapma
- 🔥 **Streak**: Ardışık günler
- 🎨 **Yaratıcılık**: Görsel sanatlar, müzik

---

## 🤖 AI Entegrasyonu (LM Studio)

```typescript
// LM Studio API (Local: localhost:1234)
interface AIContentRequest {
  type: 'lesson' | 'quiz' | 'summary'
  subject: string
  topic: string
  grade: 2
  tone: 'friendly' | 'encouraging' | 'fun'
}

interface AIContentResponse {
  content: string      // Konu anlatımı
  exercises: Exercise[]
  summary: string
}
```

### AI Kullanım Alanları
1. **Konu Anlatımı**: Ders programından konu al, çocuklara uygun anlatım oluştur
2. **Quiz Oluşturma**: Konuya uygun 5 soruluk quiz
3. **Özet**: Haftalık özet oluştur
4. **Soru Cevap**: Öğrencilerin sorularını yanıtla

---

## 🔐 Auth

```typescript
// NextAuth.js konfigürasyonu
- Provider: Credentials + Google (opsiyonel)
- Veli-Öğrenci ilişkisi: parentId ile
- Öğretmen doğrulama: classId ile
```

---

## 📱 Ana Sayfalar ve Özellikler

### Veli Paneli
- [ ] Çocuğumun ilerlemesi
- [ ] Bu haftanın konuları
- [ ] Sınıf duyuruları
- [ ] Sosyal feed (diğer velilerle)
- [ ] Rozetler ve başarılar

### Öğrenci (Çocuk) Modu
- [ ] Dersler (oyunlaştırılmış)
- [ ] Konu anlatımı (animasyonlu)
- [ ] Quizler ve oyunlar
- [ ] Rozet koleksiyonu
- [ ] Liderlik tablosu (sınıf içi)

### Öğretmen Paneli
- [ ] Sınıf listesi
- [ ] Öğrenci ilerlemeleri
- [ ] Duyuru oluşturma
- [ ] içerik yönetimi
- [ ] AI ile içerik üretimi

---

## 🚀 Vercel Deploy

```env
# .env.local
MONGODB_URI=mongodb+srv://...
NEXTAUTH_SECRET=...
NEXTAUTH_URL=https://your-project.vercel.app
AI_API_URL=http://localhost:1234/v1  # Local LM Studio
```

---

## 📊 Eklenebilecek Özellikler (Gelecek)

1. **Okul Bazlı**: Çoklu okul desteği
2. **Canlı Ders**: Jitsi/Zoom entegrasyonu
3. **Sesli Anlatım**: TTS ile konu anlatımı
4. **Özel Kurslar**: Ek ders materyalleri
5. **Velilere Rehber**: Eğitim ipuçları
6. **AI Asistan**: 7/24 soru cevap

---

## 🛠️ Tech Stack

| Kategori | Teknoloji |
|----------|-----------|
| Framework | Next.js 14+ |
| Styling | Tailwind CSS |
| Components | Shadcn/ui |
| Database | MongoDB Atlas |
| ORM | Prisma |
| Auth | NextAuth.js |
| Animations | Framer Motion |
| Icons | Lucide React |
| Forms | React Hook Form |
| Validation | Zod |
| AI | LM Studio (Local) |
| Deploy | Vercel |
