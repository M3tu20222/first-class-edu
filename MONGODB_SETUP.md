# MongoDB Atlas Setup Guide

## 🔗 MongoDB Cluster Oluşturma Adımları

### 1. MongoDB Atlas'a Giriş
1. [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) adresine git
2. "Try Free" ile ücretsiz hesap oluştur
3. Email ile doğrulama yap

### 2. Cluster Oluşturma
1. "Build a Database" butonuna tıkla
2. **M0** (Free Forever) seçeneğini seç - 512MB storage, ücretsiz!
3. Cloud Provider: AWS
4. Region: İstanbul (eğer varsa) veya en yakın bölge (Frankfurt, etc.)
5. Cluster Name: `ikinci-sinif-cluster`
6. "Create" butonuna tıkla

### 3. Database User Oluşturma
1. "Security" > "Database Access" sayfasına git
2. "Add New Database User" butonuna tıkla
3. **Auth Method**: Password
4. **Username**: `ikinci-sinif-user` (veya istediğin bir isim)
5. **Password**: Güçlü bir şifre oluştur ve not et! (Örn: `Xk9#mP2$qL5`)
6. **Built-in Role**: Read and write to any database
7. "Add User" butonuna tıkla

### 4. Network Access (IP Whitelist)
1. "Security" > "Network Access" sayfasına git
2. "Add IP Address" butonuna tıkla
3. **Geliştirme için**: `0.0.0.0/0` (tüm IP'lere izin) - Daha sonra kısıtla!
4. Veya sadece kendi IP'ini ekle
5. "Confirm" butonuna tıkla

### 5. Connection String Alma
1. "Database" sayfasına git
2. "Connect" butonuna tıkla
3. "Drivers" seçeneğini seç
4. Node.js version 3.6+ seç
5. Connection string'i kopyala:

```
mongodb+srv://ikinci-sinif-user:PASSWORD@ikinci-sinif-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

### 6. .env.local Dosyasını Güncelle

Connection string'ini `.env.local` dosyasına ekle:

```env
DATABASE_URL="mongodb+srv://ikinci-sinif-user:YOUR_PASSWORD@ikinci-sinif-cluster.xxxxx.mongodb.net/ikinci-sinif?retryWrites=true&w=majority"
```

### 7. Database İsmi Belirle

Connection string'de son kısmı database adın yap:
- `/ikinci-sinif` - Database adı

### 8. Test Etme

MongoDB Shell ile bağlantı test:

```bash
mongosh "mongodb+srv://ikinci-sinif-user:PASSWORD@ikinci-sinif-cluster.xxxxx.mongodb.net/ikinci-sinif"
```

---

## 🔐 Güvenlik İpuçları

### Production için:
- [ ] IP whitelist'i sadece production server IP'leri ile kısıtla
- [ ] Peertime monitoring'i aktif et
- [ ] Encryption at rest aktif
- [ ] .env dosyasını asla commit etme!
- [ ] Database user password'unu güçlü tut

---

## 📝 Connection String Format

```
mongodb+srv://[USERNAME]:[PASSWORD]@[CLUSTER].mongodb.net/[DATABASE]?retryWrites=true&w=majority
```

| Parametre | Açıklama |
|-----------|----------|
| USERNAME | Database kullanıcısı adı |
| PASSWORD | Kullanıcı şifresi (URL encode edilmeli) |
| CLUSTER | Cluster ismi (xxx shard00) |
| DATABASE | Database adı (ikinci-sinif) |

---

## ⚡ Hızlı Test

Cluster hazır olduğunda çalıştır:

```bash
cd E:\MeTuProjects\ikinci-sinif-web
node -e "const { MongoClient } = require('mongodb'); MongoClient.connect(process.env.DATABASE_URL).then(() => console.log('✅ MongoDB Bağlantısı Başarılı!'))"
```
