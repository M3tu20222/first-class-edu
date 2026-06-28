import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // LAN'daki diğer cihazlardan (tablet/telefon) geliştirme sunucusuna erişim.
  // Next.js varsayılan olarak localhost dışı origin'lerden gelen dev isteklerini
  // (HMR + _next dev varlıkları) engeller; bu yüzden tablette JS hidrasyonu
  // çalışmaz ve login formu tepki vermez. PC'nin LAN IP'sini buraya ekle.
  // IP değişirse (DHCP) burayı güncelle — veya router'dan sabit IP ata.
  allowedDevOrigins: ["192.168.1.108"],
};

export default nextConfig;
