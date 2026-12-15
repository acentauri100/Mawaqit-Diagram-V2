# Mawaqit Diagram Studio V6 — Rakitan digital AM + PM

Alidade penuh dua lengan offset berwarna kontras (AM mengikuti Aksen, PM mengikuti Teks dalam desain Alidade; angka otomatis terang/gelap). Pratinjau digital memakai bentuk fisik penuh, dengan baris tambahan PM di tepi AM aktif agar enam waktu pada tanggal yang sama terbaca serentak. Lengan PM yang berlawanan secara geometris menunjuk tanggal lain; kartu dan penanda selalu mengikuti ujung AM aktif. Kedua lengan bisa diseret; ketuk tanggal, slider dan navigasi harian tetap berfungsi. Ekspor fisik mempertahankan satu skala per lengan, sekarang dengan warna kontras, dan ukuran yang sama. Algoritma dan format JSON tidak berubah.

# Mawaqit Diagram Studio

Generator instrumen analog waktu salat tahunan dengan satu dial gabungan AM/PM — SamawatLab, Muhammad Thoyfur. Prototipe penelitian yang dikembangkan dari Qibla Diagram Studio. Tidak memerlukan server, API key, maupun library eksternal.

## Publikasi GitHub Pages

Upload semua file dalam folder ini ke root repository baru, misalnya `Mawaqit-Diagram`. Pada Settings > Pages pilih Deploy from a branch > main > /(root). `.nojekyll` opsional. Untuk penggunaan offline, gunakan `Mawaqit_Diagram_Studio_V6.html` (disediakan terpisah). GPS memerlukan izin browser dan secure context (HTTPS/localhost; dukungan file:// bervariasi).

## Modul

- `index.html`, `style.css`: antarmuka responsif.
- `astronomy.js`: perhitungan waktu salat, posisi Matahari, zona IANA/DST, kalender kabisat, estimasi lintang tinggi.
- `cities.js`: negara/wilayah dan kota/titik representatif zona waktu; dapat diperluas dengan impor GeoNames.
- `vector.js`: generator SVG milimeter, komponen AM/PM, alidade buram dua lengan, alas, kartu legenda dan kalibrasi cetak.
- `app.js`: kontrol, tabel, konfigurasi JSON, ekspor CSV, SVG, ZIP, cetak.

## Basis rumus (sumber: workbook pengguna)

`SamawatLab-Falak-Vol5-Bab28-40.xlsx`, sheet `jadwal_enam`: C15 (JD0), C17:C25 (kriteria), C27:C55 (4 iterasi transit), C58:C201 (3 iterasi setiap waktu), C209:C214 (ihtiyat/pembulatan). USNO pendekatan rendah: D = JD − 2451545; g = 357.529 + 0.98560028D; q = 280.459 + 0.98564736D; L = q + 1.915 sin g + 0.020 sin 2g; epsilon = 23.439 − 0.00000036D; delta = asin(sin epsilon sin L); RA = atan2(cos epsilon sin L, cos L); E = 4 × wrap(q−RA) menit. Peristiwa memakai transit tetap seperti workbook dan iterasi deklinasi.

Zuhur = 12 − E/60 + (15×UTCoffset − bujur)/15. Sudut jam cos H = (sin h − sin phi sin delta)/(cos phi cos delta). Subuh/terbit = transit − H/15, Asar/Magrib/Isya = transit + H/15. Asar: h = atan(1/(k + tan|phi−delta|)). Batas ufuk h0 = −(SD + refraksi + 1.76 sqrt(elevasi))/60. Subuh/Isya = negatif sudut depresi yang dipilih. Elevasi adalah tinggi mata terhadap horizon terbuka, bukan otomatis elevasi kota jika horizon tertutup.

`pembulatan_ihtiyat`: pilihan pembulatan. `lintang_tinggi`: setengah malam, sepertujuh malam, proporsi sudut. Implementasi menggunakan malam aktual dari terbenam hari sebelumnya sampai terbit hari ini (Subuh), atau terbenam hari ini sampai terbit esok (Isya), hanya jika peristiwa sudut tidak ada. Tidak menebak waktu jika kedua batas malam tidak ada. Transit matematis dapat tetap ada saat malam kutub; jadwal untuk kondisi kutub perlu keputusan otoritas lokal.

Perbedaan yang disengaja: Terbit tidak diberi ihtiyat (sesuai permintaan pengguna), dibulatkan turun, bukan C210 workbook yang menambahkan ihtiyat. Jika |cos H| > 1 pada iterasi akhir, peristiwa ditandai tidak ada; tidak menggambar jam palsu. IANA memakai zona browser termasuk DST per kejadian. Waktu dipetakan ke tanggal transit; jika lewat tengah malam ditandai +1 hari / −1 hari. Untuk zona ekstrem, periksa tanggal sipil dan pengaturan. Penggunaan lintang tepat kutub tidak didukung. Preset Kemenag hanya sudut 20°/18°, bukan reproduksi seluruh kebijakan jadwal resmi. Model USNO pendekatan sesuai workbook, bukan ephemeris presisi tinggi independen.

Validasi default: 2 Desember 2026, −6.9666°, 110.4203°, WIB, SD 16′, refraksi 34′, elevasi 0, k=1. Hasil mentah jam desimal cocok dengan cached Excel C55, C82, C111, C140, C169, C198 hingga galat numerik <1e−8 jam. Jadwal: 03:51, 05:12 (override terbit), 11:30, 14:56, 17:45, 19:01. 

## Skala fisik V3

Satu muka dial dengan kalender 365/366 hari. AM (00:00–sebelum 12:00) dan PM (12:00–sebelum 24:00) berbagi radius yang sama. Warna menandai salat, AM memakai titik bulat dan kurva utuh, PM memakai wajik kosong dan kurva putus-putus. Pilihan garis + titik, titik saja, atau kurva dengan penanda setiap 5 hari. Ketebalan dan diameter simbol dapat diatur. Kurva terputus saat data kosong, berubah periode, offset DST atau status estimasi/hari. Lingkaran luar: estimasi, kotak: beda hari. Titik yang berhimpit tetap mungkin; panel spesifikasi menghitung indikasi kedekatan radial pada tanggal yang sama, bukan seluruh kemungkinan tabrakan cetak.

Alidade buram dua lengan offset dipertahankan. Ujung AM dan PM menghadap tanggal yang sama secara bergantian, tanpa membalik dial. Baca simbol sesuai periode; jika sulit dibedakan, gunakan tabel digital. Tidak ada diagram ketinggian Matahari. Ekspor hanya satu dial gabungan, alas, alidade dan legenda, masing-masing beserta lembar cetak.

Radius = r0 + (R−r0) × (t modulo 12)/12. Jarak satu menit = (R−r0)/720. Dengan r0=10 mm dan target 0,5 mm/menit, diameter dalam minimum 740 mm; dial minimum 807,27 mm pada rasio 33:36. Preset 810 mm memenuhi target jarak geometris. Pada 360 mm: 0,2153 mm/menit. Busur tanggal = 2πr/N. Tidak menjamin akurasi baca satu menit, karena ketebalan garis, kesalahan tanggal, paralaks, dan kualitas cetak masih berpengaruh. Gunakan jadwal digital bila perlu.

SVG dalam mm, margin 1 mm. Lembar cetak memuat garis kalibrasi 100 mm horizontal dan vertikal. Impor ke CorelDRAW, periksa ukuran, Save As CDR. Cetak 100% tanpa Fit to Page. Rakitan hanya pratinjau, bukan file potong. Ekspor CSV memuat periode dan radius titik.

## Data lokasi

Basis awal: 436 kota/titik referensi (247 negara/wilayah dengan titik; daftar pilihan ISO 249 kode). Dibentuk dari IANA Time Zone Database `zone.tab` dan `iso3166.tab` yang berstatus public domain, serta 25 kota tambahan referensi dengan koordinat perkiraan (duplikasi disaring). Nama titik IANA adalah perwakilan zona, bukan daftar semua kota. Sumber: https://www.iana.org/time-zones . Zona IANA diproses oleh Intl browser. GPS menggunakan zona waktu perangkat; konfirmasi jika berbeda dari lokasi. Koordinat kota tidak menggantikan koordinat masjid.

Untuk memperluas basis kota, unduh https://download.geonames.org/export/dump/cities15000.zip atau cities5000.zip, ekstrak TXT, impor di bagian Lokasi. Format: GeoNames 19 kolom tab-separated, dipilih nama, negara, lintang, bujur, timezone. Data tambahan disimpan sementara di tab browser (tidak persisten). GeoNames: https://www.geonames.org/ — CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ . Data lengkap tidak dibundel karena pengunduhan dari lingkungan pembuatan gagal. Tidak mengklaim semua kota tercakup.

## Pengujian dan batasan

Perhitungan mentah default dibandingkan Excel; uji kalender 366 hari, London saat senja tidak mencapai sudut, estimasi malam, preset 810 mm, dan ekspor ZIP/SVG dilakukan pada pengembangan sebelumnya. Tidak diuji langsung di CorelDRAW, GitHub Pages, printer, GPS nyata, atau lapangan. Hasil tidak menggantikan pedoman otoritas keagamaan setempat.

Kredit penelitian: Muhammad Thoyfur · SamawatLab. Hak cipta workbook/desain tetap pada pemiliknya. Lisensi kode aplikasi belum ditentukan oleh pemilik; jangan menganggap kode sebagai open source hanya karena repository publik. Data IANA dan GeoNames memiliki ketentuan masing-masing.

### Perluas basis kota secara permanen

Paket juga menyertakan `tools/update_cities.py` dan workflow manual `.github/workflows/update-cities.yml`. Jalankan `python tools/update_cities.py` (perlu internet) atau `python tools/update_cities.py /path/cities15000.zip` untuk membangun `cities.js` dari GeoNames. Di GitHub, setelah semua folder diunggah, buka Actions > Update world city dataset > Run workflow. Workflow ini opsional, tidak berjalan otomatis, dan memerlukan izin write pada repository. Jika berhasil, dataset kota akan diperbarui sebagai commit. GeoNames dapat membatasi akses atau unduhan; bila gagal, basis awal tetap utuh. Script/workflow belum diuji dengan unduhan nyata; dataset yang disertakan saat ini tetap basis awal, bukan dataset GeoNames lengkap. HTML offline mandiri perlu dibangun ulang dari JS baru jika ingin membawa hasil pembaruan tersebut ke file offline.

## V7 — Koreksi waktu sipil dan lintang tinggi

- Default dial: UTC acuan otomatis (offset minimum yang ditemukan sekitar tengah hari sepanjang tahun). Bukan klaim definisi legal waktu standar. Tabel tetap jam sipil sesuai IANA. Untuk zona tetap, dial sama dengan zona tersebut. Pilihan lain: jam sipil atau UTC acuan manual.
- Jam sipil = jam dial + koreksi per kejadian; perhatikan penanda beda hari. Pada hari transisi DST, offset tiap peristiwa dapat berbeda. Tidak semua perubahan offset bernilai 60 menit. CSV berisi waktu astronomis lokal asli, jadwal sipil, jam dial, koreksi, status, offset, radius.
- Kurva sengaja dipisah ketika data kosong, AM/PM berganti, beda hari berubah, metode berubah, atau offset dial berubah. Titik valid tetap ditampilkan; tidak ada interpolasi palsu. Lingkaran luar menandai estimasi; kotak menandai beda hari dial.
- Pilihan Subuh/Isya: tanpa estimasi, setengah malam, sepertujuh malam, proporsi sudut/60, proporsi malam lintang acuan. Metode hanya dipakai ketika sudut astronomis tidak tercapai dan pasangan terbenam/terbit yang diperlukan tersedia.
- Opsi polar terpisah: tanpa estimasi atau seluruh jadwal lintang acuan ketika terbit/terbenam lokal tidak lengkap; di |lintang| >= 66° juga menjadi cadangan bagi peristiwa yang belum tersedia di hari peralihan. Lintang acuan default 45° (hemisfer sama), tanggal, bujur, zona dan kriteria sama. Jika acuan tidak menghasilkan peristiwa, tetap kosong. Semua substitusi ditandai estimasi, termasuk terbit (bukan terbit Matahari lokal). Pilihan metode bersifat ijtihad; ikuti otoritas setempat. Tidak otomatis menyesuaikan jadwal yang berimpit; periksa peringatan urutan.
- Estimasi nonaktif secara default agar tidak menggantikan fenomena lokal tanpa pilihan pengguna. Ihtiyat diterapkan pada waktu fisik sebelum konversi jam sipil; terbit tetap tanpa ihtiyat.
- Referensi prinsip lintang tinggi: https://www.e-cfr.org/blog/2017/11/04/twelfth-ordinary-session-european-council-fatwa-research/ ; implementasi parametrik ini bukan reproduksi resmi keputusan tersebut.
