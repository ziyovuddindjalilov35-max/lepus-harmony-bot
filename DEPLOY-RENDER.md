# 🚀 Lepus Harmony Bot - Render.com ga Yuklash Qo'llanmasi

Sizning botingizni **Render.com** platformasiga joylashtirish uchun bot kodini tayyorladim. Bot Render Web Service'da xato bermasligi uchun, kodga maxsus port eshituvchi (Express) mini-server qo'shildi. 

Sizning kompyuteringizda hozirda `git` dasturi o'rnatilmaganligi sababli, loyihani bayonotlarda to'g'ridan-to'g'ri terminal orqali yuborib bo'lmaydi. Shuning uchun, men uni eng oson va qulay usulda tayyorladim.

---

## ⚠️ MUHIM OGOHLANTIRISH (BAZA HAQIDA)
Hozirda kodingizda **NeDB** (lokal faylga saqlaydigan NoSQL) bazasi ishlatilmoqda. 
**Render.com ning bepul (Free Web Service) tarifida server har safar qayta ishga tushganda (yoki uxlaganda) barcha ma'lumotlar o'chib ketadi!** 
Bu shuni anglatadiki, foydalanuvchilar va arizalar Render botni uxlatganida **yo'qoladi**.

**Natija:** Endi loyihangiz to'liq **MongoDB Atlas** bulutli bazasiga ulangan xolatda ishlaydi. Ma'lumotlaringiz hech qachon o'chib ketmaydi.

---

## 🛠 To'liq Yuklash Bosqichlari:

Men ish stolidagi bot papkasida **`lepus-harmony-bot.zip`** degan arxiv (zip) fayl yaratdim. O'sha orqali davom ezing:

### 1-bosqich: GitHub'ga kodni yuklash
1. [GitHub.com](https://github.com/) saytiga kiring va o'z akkauntingizga kiring.
2. Yuqori o'ng burchakdagi katta **"+"** tugmasini bosib, **"New repository"** tanlang.
3. Repozitoriy nomiga `quyon-telegram-bot` (yoki ixtiyoriy) deb kiriting va pastdagi yashil "Create repository" tugmasini bosing.
4. Ochilgan sahifada moviy "uploading an existing file" (mavjud fayllarni yuklash) yozuviga bosing.
5. Ish stolidagi qot papkasida men yaratgan **`lepus-harmony-bot.zip`** faylini arxivdan (ichidagi papkalari bilan birga) oling, `.env` faylidan O'ZBEKISTON serverlaridan, o'shani ichidagi barcha fayllarni (masalan `src`, `package.json` va hk) Github'ga sudrab tashlang. (Ziplikcha emas, ichidagilarni oling!).
6. Fayllar yuklangach, yashil "Commit changes" ni bosing.

### 2-bosqich: Render.com ga ulanish
1. [Render.com](https://render.com) saytiga kiring va GitHub akkauntingiz orqali ro'yxatdan o'ting/tizimga kiring.
2. Dashboard'da o'ng yuqoridagi **"New +" -> "Web Service"** ni tanlang.
3. **"Build and deploy from a Git repository"** bo'limida sizning GitHub'dagi `quyon-telegram-bot` repozitoriyingizni tanlang va "Connect" ni bosing. (Birinchi marta ekan, Renderga GitHubni o'qishga ruxsat berishingiz kerak bo'ladi).
4. **Name:** Bot nomini yozing (masalan, `quyon-bot-uz`).
5. **Region:** Eng yaqinroq bo'lganini (masalan, Frankfurt) tanlang.
6. **Branch:** `main` deb atalgan bo'lishigacha ishonch qiling.
7. **Runtime:** `Node` .
8. **Build Command:** `npm install`
9. **Start Command:** `npm start`
10. **Instance Type:** Bepul foydalanish uchun `Free` ni tanlang.

### 2.5-bosqich: MongoDB Bazasini (Havolasini) Olish
1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) saytidan bepul ro'yxatdan o'ting.
2. "Create a cluster" tugmasini bosib, "M0 Free" (Bepul) tarifini tanlang.
3. Klaster yaratilgach, **"Connect"** tugmasini bosing va "Drivers" degan bo'limni tanlang.
4. U yerda sizga shunga o'xshash manzil (URL) beriladi: `mongodb+srv://<username>:<password>@cluster0...`
5. Shu yozuvni to'liq nusxalab oling (parol va login o'rniga siz yaratgan baza foydalanuvchisi va parolini qo'yishni unutmang!).

### 3-bosqich: Atrof-muhit o'zgaruvchilarini (Env Variables) sozlash
Eng oxirida saqlashdan oldin pastroqda joylashgan **"Environment Variables"** degan bo'limini bosib, tugmani kengaytiring:

- "Add Environment Variable" ni bosing
- **Key:** `BOT_TOKEN` | **Value:** Sizning telegram bot tokeningiz (BotFather'dan olingan).
- Yana bitta "Add Environment Variable" qiling!
- **Key:** `MONGODB_URI` | **Value:** Siz boya tekinga yaratgan MongoDB havolangiz (`mongodb+srv://...`).

_"Create Web Service"_ tugmasini (eng pastda) bosing! 🚀

### 4-bosqich: Tayyor!
Endi Render kodni tortadi va yuklaydi (Deploy loglarni ko'rasiz). Konsolda yashil rangli **"Live"** yoki `Render uchun Web qism ishga tushdi` deb chiqsa, botingiz to'liq internetga ulangan bo'ladi va 24 soat ishlashga tayyor!

**Eslatma:** Render botingizni "uxlatib qo'ymasligi" uchun UptimeRobot.com saytidan shu Render bergan Web Service havolasiga (masalan, `https://quyon-bot-uz.onrender.com`) har 5 - 10 daqiqada "ping" jo'natadigan qilib sozlashingiz mumkin. Shunda bot hech qachon uxlamaydi.

---
_Savollaringiz bo'lsa yoki biron yerda xatolik yuzaga kelsa murojaat qilishingiz mumkin._
