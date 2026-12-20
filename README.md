# CryptoTerminal

Static web utility siap deploy ke Vercel. Tidak membutuhkan backend, database, API key, atau environment variable.

## Modul
1. AES-256-GCM — enkripsi terautentikasi dengan kunci turunan PBKDF2-SHA-256 (310.000 iterasi), salt 16-byte dan IV 12-byte acak.
2. Base64 — encode/decode teks UTF-8.
3. Hex — encode/decode teks UTF-8.
4. URL — encode/decode komponen URL.
5. ROT13 — transformasi huruf reversibel.

## Deploy ke Vercel
1. Ekstrak ZIP ini.
2. Upload folder proyek ke repository GitHub.
3. Di Vercel pilih **Add New → Project**, import repository tersebut.
4. Framework Preset: **Other**. Build Command dan Output Directory dikosongkan (root proyek).
5. Klik **Deploy**.

Bisa juga deploy dengan Vercel CLI dari folder proyek: `vercel`.

## Catatan keamanan
- Semua operasi dilakukan di browser menggunakan Web Crypto API; tidak ada request yang mengirim isi input ke server.
- AES-GCM menyediakan kerahasiaan sekaligus autentikasi integritas. Jika passphrase salah atau payload berubah, dekripsi akan gagal.
- Simpan passphrase dan payload terenkripsi secara terpisah. Kehilangan passphrase berarti data tidak dapat dipulihkan.
- Gunakan HTTPS (otomatis disediakan Vercel) untuk clipboard API dan konteks browser yang aman.
- Jangan gunakan passphrase yang sama dengan akun penting.
