# İkinci Sınıf Eğitim Platformu - Akış Şeması

## 🔄 Genel Sistem Akışı

```
┌─────────────────────────────────────────────────────────────────────┐
│                        ANA SAYFA (/)                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────────────┐       │
│  │   Giriş     │  │   Kayıt     │  │   Platform Hakkında   │       │
│  │  (/auth/    │  │ (/auth/     │  │      (/about)          │       │
│  │   login)    │  │  register)  │  │                       │       │
│  └─────────────┘  └─────────────┘  └──────────────────────┘       │
└─────────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        KAYIT AKIŞI                                   │
│                                                                     │
│  1. Rol Seçimi: 👧 Öğrenci | 👩 Veli | 👨‍🏫 Öğretmen              │
│     │                                                           │     │
│     ├─► ÖĞRENCİ ──► Cinsiyet Seç (Pembe/Mavi tema)               │
│     │                                                           │     │
│     ├─► VELİ ──► Doğrudan kayıt                                 │
│     │                                                           │     │
│     └─► ÖĞRETMEN ──► Doğrudan kayıt                             │
│                                                                   │
│  2. Form: Ad, Email, Şifre                                       │
│  3. MongoDB'ye kayıt                                             │
│  4. Giriş sayfasına yönlendir                                     │
└─────────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        GİRİŞ AKIŞI                                   │
│                                                                     │
│  Email + Şifre ──► NextAuth JWT ──► Session Oluştur              │
│                          │                                          │
│                          └──► Role Bazlı Yönlendirme:              │
│                               │                                    │
│                               ├─► STUDENT  ──► /student           │
│                               ├─► PARENT   ──► /parent            │
│                               └─► TEACHER  ──► /teacher           │
└─────────────────────────────────────────────────────────────────────┘
```

## 👩 VELİ PANELİ AKIŞI

```
┌─────────────────────────────────────────────────────────────────────┐
│                         /parent (Veli Dashboard)                     │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  HEADER: Kullanıcı info, XP, Çıkış                           │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐             │
│  │  İstatistikler│ │  Hızlı Menü   │ │  Çocuğum      │             │
│  │  • Dersler   │ │  • Profil     │ │  • Ekle       │             │
│  │  • Rozetler  │ │  • Program    │ │  • İlerleme   │             │
│  │  • Streak    │ │  • Sosyal     │ │                │             │
│  └───────────────┘ └───────────────┘ └───────────────┘             │
└─────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────┐
│  /parent/children ──► Çocuk Yönetimi                                │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Çocuk Ekle: Ad, Cinsiyet, Doğum Tarihi, Sınıf               │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                 │                                                   │
│                 ▼                                                   │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Çocuk Listesi ──► Her çocuk için:                           │   │
│  │  • İlerleme özeti                                           │   │
│  │  • Son aktivite                                             │   │
│  │  • Rozetler                                                │   │
│  │  • Detaylı rapor                                            │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────┐
│  /parent/lessons ──► Ders Programı                                   │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Haftalık Program:                                           │   │
│  │  • Türkçe, Matematik, Hayat Bilgisi, vb.                     │   │
│  │  • Her ders için konular                                      │   │
│  │  • Çocuğun tamamladığı konular ✅                            │   │
│  │  • Yaklaşan konular                                          │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

## 👧 ÖĞRENCİ PANELİ AKIŞI

```
┌─────────────────────────────────────────────────────────────────────┐
│                         /student (Öğrenci Dashboard)                   │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  HERO: Seviye, XP bar, Avatar, Tema değiştir                │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐             │
│  │  Bugünkü     │ │  Dersler      │ │  Oyunlar      │             │
│  │  Görevler    │ │               │ │               │             │
│  └───────────────┘ └───────────────┘ └───────────────┘             │
└─────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────┐
│  /student/lessons ──► Ders Listesi                                   │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Ders Kartları (ikon + renk):                                 │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐           │   │
│  │  │ 📚      │ │ 🔢      │ │ 🌍      │ │ 🎨      │           │   │
│  │  │Türkçe   │ │Matematik│ │Hayat    │ │Sanatlar │           │   │
│  │  │ 70%     │ │ 45%     │ │ 60%     │ │ 80%     │           │   │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘           │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────┐
│  /student/lessons/[subject] ──► Konu Listesi                         │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Hafta 1:                                                    │   │
│  │  • Konu 1 ✅ (tamamlandı)                                     │   │
│  │  • Konu 2 ✅                                                 │   │
│  │  • Konu 3 🔄 (devam ediyor)                                  │   │
│  │                                                              │   │
│  │  Hafta 2:                                                    │   │
│  │  • Konu 4 🔒 (kilitli)                                        │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────┐
│  /student/lessons/[subject]/[topic] ──► Konu Detayı                  │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  🎓 KONU ANLATIMI (AI tarafından oluşturulmuş)              │   │
│  │                                                              │   │
│  │  [Çocuklara uygun, animasyonlu içerik]                      │   │
│  │  • Emoji kullanımı                                          │   │
│  │  • Basit dil                                                │   │
│  │  • Görseller                                                │   │
│  │                                                              │   │
│  │  ┌──────────────────────────────────────────────────────┐ │   │
│  │  │  🎮 QUIZ - Konu Testi                                  │ │   │
│  │  │                                                        │ │   │
│  │  │  Soru 1: [resim] A + B = ?                            │ │   │
│  │  │  ○ A) 5  ● B) 3  ○ C) 7  ○ D) 9                    │ │   │
│  │  │                                                        │ │   │
│  │  │  [5 soru]                                              │ │   │
│  │  │                                                        │ │   │
│  │  │  ┌──────────────┐                                     │ │   │
│  │  │  │  Bitir ✅    │ ──► +10 XP, Rozet kazan!           │ │   │
│  │  │  └──────────────┘                                     │ │   │
│  │  └──────────────────────────────────────────────────────┘ │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

## 🎮 GAMIFICATION AKIŞI

```
┌─────────────────────────────────────────────────────────────────────┐
│                        XP VE SEVİYE SİSTEMİ                           │
│                                                                      │
│  Konu Tamamla ──► +10 XP ──► Progress bar artar                     │
│       │                                                              │
│       ▼                                                              │
│  Seviye Atlama! 🎉 (100 XP → 300 XP → 600 XP...)                    │
│       │                                                              │
│       ▼                                                              │
│  Yeni rozet açılır! 🏅                                              │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                        ROZET SİSTEMİ                                  │
│                                                                      │
│  Kategori          Rozetler                           Gereksinim    │
│  ───────────────────────────────────────────────────────────────    │
│  📚 Okuma         • İlk Harf                         • 1 konu       │
│                   • Kelime Avcısı                   • 10 kelime    │
│                   • Hikaye Sever                    • 5 hikaye     │
│                                                                      │
│  🔢 Matematik     • İlk Sayı                        • 1 konu       │
│                   • Problem Çözücü                  • 10 soru      │
│                   • Matematik Dehası               • 50 soru      │
│                                                                      │
│  🤝 Sosyal        • İlk Arkadaş                     • 1 paylaşım   │
│                   • Yardımsever                     • 5 yorum      │
│                   • Toplantı Lideri                 • 10 etkileşim │
│                                                                      │
│  🔥 Streak        • İlk Gün                        • 1 gün         │
│                   • Haftalık Seri                   • 7 gün        │
│                   • Aylık Şampiyon                 • 30 gün        │
└─────────────────────────────────────────────────────────────────────┘
```

## 👨‍🏫 ÖĞRETMEN PANELİ AKIŞI

```
┌─────────────────────────────────────────────────────────────────────┐
│                        /teacher (Öğretmen Dashboard)                 │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  Sınıf Yönetimi                                              │   │
│  │  • Öğrenci listesi                                           │   │
│  │  • Sınıf istatistikleri                                     │   │
│  │  • Duyuru oluştur                                            │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  İçerik Yönetimi                                             │   │
│  │  • Ders programı görüntüle                                  │   │
│  │  • AI ile içerik üret                                        │   │
│  │  • Quiz oluştur                                              │   │
│  └──────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

## 🤖 AI İÇERİK ÜRETİM AKIŞI

```
┌─────────────────────────────────────────────────────────────────────┐
│                   AI KONU ANLATIMI ÜRETİMİ                           │
│                                                                      │
│  Ders Programu (Markdown) ──► Parse Et                              │
│         │                                                           │
│         ▼                                                           │
│  LM Studio API (localhost:1234)                                    │
│         │                                                           │
│         ▼                                                           │
│  Prompt: "2. sınıf öğrencisi için {konu} hakkında                   │
│           eğlenceli ve anlaşılır bir konu anlatımı hazırla.         │
│           Emoji kullan, basit dil, örneklerle anlat."                │
│         │                                                           │
│         ▼                                                           │
│  AI Response ──► MongoDB'ye kaydet                                 │
│         │                                                           │
│         ▼                                                           │
│  Quiz Üretimi: "Bu konu için 5 soruluk test hazırla"               │
│         │                                                           │
│         ▼                                                           │
│  Öğrenciye göster! 🎓                                              │
└─────────────────────────────────────────────────────────────────────┘
```

## 💬 SOSYAL ÖZELLİKLER AKIŞI

```
┌─────────────────────────────────────────────────────────────────────┐
│                         /social (Sosyal Feed)                        │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Paylaşım Oluştur:                                           │   │
│  │  • Metin yaz                                                 │   │
│  │  • Fotoğraf ekle                                             │   │
│  │  • Başlık türü: Paylaşım | Başarı | Soru                    │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                 │                                                   │
│                 ▼                                                   │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Feed (Zaman Tüneli):                                        │   │
│  │  ┌─────────────────────────────────────────────────────┐   │   │
│  │  │ 👩 Ayşe Yılmaz                                        │   │   │
│  │  │ "Kızım bu hafta 5 konu bitirdi! Çok gururluyum 🏆"  │   │   │
│  │  │ ❤️ 12  💬 3   [2 saat önce]                           │   │   │
│  │  └─────────────────────────────────────────────────────┘   │   │
│  │                                                              │   │
│  │  ┌─────────────────────────────────────────────────────┐   │   │
│  │  │ 👧‍🎨 Elif, "Matematik" rozetini kazandı! 🏅          │   │   │
│  │  │ [Otomatik başarı paylaşımı]                          │   │   │
│  │  └─────────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

## 📅 YAZILIM GELİŞTİRME AKIŞI

```
FAZ 1: ✅ TAMAMLANDI
├─ Next.js Kurulumu
├─ MongoDB Bağlantısı
├─ Auth Sistemi (NextAuth)
├─ Tema Sistemi (Pink/Blue)
└─ Veli Dashboard

FAZ 2: 🔄 ŞU AN
├─ Ders Programı Sistemi
│  ├─ Markdown'dan parse
│  ├─ MongoDB'ye import
│  └─ API endpoint'leri
│
├─ AI İçerik Üretimi
│  ├─ LM Studio entegrasyonu
│  ├─ Konu anlatımı üretimi
│  └─ Quiz oluşturma
│
└─ Öğrenci Paneli
   ├─ Dashboard
   ├─ Ders listesi
   └─ Konu görüntüleme

FAZ 3: 📋 PLANLANAN
├─ Gamification Sistemi
│  ├─ XP hesaplama
│  ├─ Seviye sistemi
│  └─ Rozet kazandırma
│
├─ Sosyal Özellikler
│  ├─ Post paylaşımı
│  ├─ Yorum sistemi
│  └─ Beğeni sistemi
│
└─ Öğretmen Paneli
   ├─ Sınıf yönetimi
   ├─ Öğrenci takibi
   └─ Duyuru sistemi

FAZ 4: 🚀 İLERİ
├─ Veli-Çocuk ilişkilendirme
├─ İlerleme raporları
├─ Email bildirimleri
└─ Vercel deploy
```

## 🎯 ÖNCELİK SIRASI

```
1. ✅ Auth & Tema
2. ✅ Veli Dashboard
3. 🔲 Ders Programı Import (DOCX → MongoDB)
4. 🔲 AI Konu Anlatımı Üretimi
5. 🔲 Öğrenci Paneli & Konu Görüntüleme
6. 🔲 Quiz Sistemi
7. 🔲 Gamification (XP, Rozet)
8. 🔲 Sosyal Feed
9. 🔲 Öğretmen Paneli
10. 🔲 Veli-Çocuk Bağlantısı
11. 🔲 Deploy (Vercel)
```

Bu akış şemasına göre hangi adıma geçelim?
