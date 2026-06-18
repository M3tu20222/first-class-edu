import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1">
      {/* Hero Section */}
      <section className="relative px-6 py-20 text-center">
        <div className="mx-auto max-w-4xl space-y-8">
          {/* Fun animated title */}
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-bold text-primary animate-bounce-soft">
              İkinci Sınıf
            </h1>
            <p className="text-2xl md:text-3xl text-muted-foreground font-medium">
              Eğitim Platformu 🎒
            </p>
          </div>

          <p className="text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
            Öğrenmenin eğlenceli olduğu yer! Derslerini çalış, rozetleri topla,
            arkadaşlarınla etkileşime geç.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link
              href="/auth/register"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 text-lg font-semibold rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl transition-all hover:scale-105 animate-float"
            >
              🚀 Başla
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 text-lg font-semibold rounded-full bg-secondary text-secondary-foreground shadow-md hover:shadow-lg transition-all hover:scale-105"
            >
              📖 Hakkında
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-16 bg-muted/30">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Platformun Özellikleri ✨
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature Cards */}
            {features.map((feature, index) => (
              <div
                key={index}
                className="card-hover p-6 rounded-3xl bg-card shadow-md border-2 border-border/50"
              >
                <div className="text-5xl mb-4">{feature.emoji}</div>
                <h3 className="text-xl font-bold mb-2 text-primary">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* User Types Section */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Kimler İçin? 👥
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {userTypes.map((user, index) => (
              <div
                key={index}
                className="card-hover p-8 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 text-center"
              >
                <div className="text-6xl mb-4">{user.emoji}</div>
                <h3 className="text-2xl font-bold mb-3">{user.title}</h3>
                <p className="text-muted-foreground mb-4">{user.description}</p>
                <Link
                  href={user.link}
                  className="inline-block px-6 py-2 rounded-full bg-primary text-primary-foreground font-semibold hover:scale-105 transition-transform"
                >
                  {user.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 bg-muted/30 text-center">
        <p className="text-muted-foreground">
          Made with ❤️ for 2nd graders and their families
        </p>
      </footer>
    </div>
  );
}

const features = [
  {
    emoji: "📚",
    title: "Dersler",
    description: "Türkçe, Matematik, Hayat Bilgisi ve daha fazlası oyunlaştırılmış derslerle.",
  },
  {
    emoji: "🏆",
    title: "Rozetler & XP",
    description: "Öğrendikçe rozet topla, seviye atla ve liderlik tablosunda yerini al.",
  },
  {
    emoji: "🤖",
    title: "AI Konu Anlatımı",
    description: "Yapay zeka ile her konuyu anlaşılır şekilde öğren.",
  },
  {
    emoji: "👨‍👩‍👧‍👦",
    title: "Veli Etkileşimi",
    description: "Diğer velilerle iletişim kur, deneyim paylaş.",
  },
  {
    emoji: "📊",
    title: "İlerleme Takibi",
    description: "Çocuğunuzun gelişimini adım adım takip edin.",
  },
  {
    emoji: "🎨",
    title: "Çocuk Dostu Tasarım",
    description: "Pastel renkler ve animasyonlar ile öğrenmenin keyfini çıkarın.",
  },
];

const userTypes = [
  {
    emoji: "👧",
    title: "Öğrenciler",
    description: "Derslerini çalış, rozetleri topla, öğrenirken eğlen!",
    link: "/student",
    cta: "Öğrenmeye Başla",
  },
  {
    emoji: "👩",
    title: "Veliler",
    description: "Çocuğunuzun ilerlemesini takip edin, diğer velilerle bağlantı kurun.",
    link: "/parent",
    cta: "Takip Et",
  },
  {
    emoji: "👨‍🏫",
    title: "Öğretmenler",
    description: "Sınıfınızı yönetin, içerik hazırlayın, öğrencilerinizi takip edin.",
    link: "/teacher",
    cta: "Sınıf Yönetimi",
  },
];
