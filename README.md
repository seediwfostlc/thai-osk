# Thai Keyboard (Decky plugin)

Adds a Thai Kedmanee layout to the Steam on-screen keyboard at runtime, using Steam's
reserved layout id 21 and its built-in `#KeyboardLayout_Thai` name. No Steam files are
modified, so it keeps working across Steam updates as long as Steam's keyboard module keeps
the same shape (the plugin panel shows an error if it can't find it).

![Thai keyboard on Steam Deck](assets/screenshot.jpg)

## ติดตั้ง / Install

ต้องมี [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) ติดตั้งอยู่แล้ว
(Requires Decky Loader.)

**วิธีที่ 1 – ติดตั้งจาก URL (แนะนำ)**

1. Quick Access (ปุ่ม `…`) → Decky → ไอคอนเฟือง (Settings) → General → เปิด **Developer Mode**
2. ไปที่แท็บ **Developer** → **Install Plugin from URL** แล้วใส่:
   ```
   https://github.com/seediwfostlc/thai-osk/releases/latest/download/thai-osk.zip
   ```
3. กด Install

**วิธีที่ 2 – ติดตั้งจากไฟล์ zip**

1. ดาวน์โหลด `thai-osk.zip` จากหน้า [Releases](https://github.com/seediwfostlc/thai-osk/releases/latest)
2. Decky → Settings → Developer → **Install Plugin from ZIP File** แล้วเลือกไฟล์ที่ดาวน์โหลดมา

## เปิดใช้งาน / Enable

Quick Access → Decky → แป้นพิมพ์ไทย → "เพิ่มแป้นไทยในคีย์บอร์ดที่ใช้งาน",
or Settings → Keyboard → Active Keyboards → Thai.

## สร้าง release ใหม่ (สำหรับผู้พัฒนา)

แก้ `version` ใน `package.json` แล้ว push tag ที่ขึ้นต้นด้วย `v` —
GitHub Actions จะสร้าง `thai-osk.zip` และ release ให้อัตโนมัติ:

```
git tag v0.1.0
git push origin v0.1.0
```
