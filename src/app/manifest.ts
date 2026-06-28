import type { MetadataRoute } from "next"

/**
 * Web App Manifest (Faz 6 PWA).
 * Tarayıcıya "bu site kurulabilir bir uygulama" bilgisini verir.
 * Ana ekrana ekle → tam ekran, uygulama ikonuyla açılır.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "İkinci Sınıf — Eğitim Oyunları",
    short_name: "2. Sınıf",
    description:
      "2. sınıf öğrencileri için oynarken öğreten, velilerin gönül rahatlığıyla tablete verdiği oyunlaştırılmış eğitim platformu.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#160a2e",
    theme_color: "#ff3d9a",
    lang: "tr",
    categories: ["education", "kids"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}
