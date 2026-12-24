// ===== DATA KONTEN — edit di sini untuk mengubah isi materi & soal =====
const VIDEO_ID = "MrS3vh6-8eE";

const SLIDES = [
`<h3>1️⃣ Pengertian, Tujuan, dan Ciri-Ciri Teks Prosedur</h3>
<p>Pernahkah kamu membaca panduan resep, petunjuk penggunaan barang, atau menonton tutorial di internet? Nah, itulah <b>Teks Prosedur</b>!</p>
<div class="box"><b>📘 Pengertian:</b> Teks yang berisi cara atau petunjuk untuk membuat, menggunakan, atau melakukan sesuatu melalui tahapan-tahapan yang berurutan.</div>
<div class="box"><b>🎯 Tujuan:</b> Memberi petunjuk atau arahan agar seseorang bisa melakukan suatu pekerjaan/kegiatan secara detail, tepat, dan berhasil.</div>
<b>🔎 Ciri-Ciri:</b>
<ol><li><b>Mengandung Urutan Kegiatan:</b> tahapan terstruktur dari awal hingga akhir.</li>
<li><b>Kalimat Perintah (Imperatif):</b> ajakan, permintaan, atau larangan (masukkan, tuangkan, jangan, hindari).</li>
<li><b>Kata Keterangan:</b> rincian waktu, tempat, atau ukuran secara akurat (selama 5 menit, 200 gram, hingga merata).</li>
<li><b>Bersifat Universal:</b> langkah jelas sehingga mudah diikuti siapa saja.</li></ol>`,

`<h3>2️⃣ Kaidah Kebahasaan Teks Prosedur</h3>
<p>Teks prosedur memiliki gaya bahasa yang khas:</p>
<ol><li><b>Kalimat Imperatif (Perintah):</b> kata kerja yang meminta/melarang seseorang melakukan sesuatu. <i>Contoh: Aduk adonan, Matikan HP.</i></li>
<li><b>Kata Penghubung Urutan (Konjungsi Temporal):</b> menghubungkan langkah satu dengan berikutnya. <i>Contoh: pertama, lalu, kemudian, setelah itu, terakhir.</i></li>
<li><b>Kata Kerja Aktif (Verba Material):</b> kata kerja yang mengacu pada tindakan fisik. <i>Contoh: memotong, menggoreng, menekan.</i></li>
<li><b>Kata Keterangan (Adverbia):</b> rincian cara, alat, atau waktu. <i>Contoh: dengan pelan, menggunakan kain halus, selama 10 menit.</i></li></ol>`,

`<h3>3️⃣ Jenis Teks Prosedur</h3>
<div class="box"><b>🟢 Prosedur Sederhana:</b> Hanya 2–4 langkah. Urutannya sangat singkat dan tidak bisa dibolak-balik. <i>(Cara menghidupkan laptop, cara menggunakan flashdisk)</i></div>
<div class="box"><b>🟡 Prosedur Protokol:</b> Langkah-langkahnya fleksibel/bisa diubah urutannya, tetapi tujuan akhir tetap tercapai. <i>(Cara memasak mi instan)</i></div>
<div class="box"><b>🔴 Prosedur Kompleks:</b> Banyak langkah terperinci, alat/bahan rumit, bahkan ada sub-tahapan. <i>(Cara pembuatan paspor, resep kue berlapis)</i></div>`,

`<h3>4️⃣ Struktur Teks Prosedur</h3>
<p>Teks prosedur yang utuh dibangun oleh 4 struktur utama:</p>
<ol><li><b>Tujuan:</b> bagian pembuka berisi penjelasan singkat tentang apa yang akan dibuat atau dilakukan.</li>
<li><b>Material (Alat &amp; Bahan):</b> rincian perlengkapan, alat, atau bahan beserta ukurannya.</li>
<li><b>Langkah-Langkah:</b> tahapan berurutan dari awal sampai selesai (tidak boleh acak!).</li>
<li><b>Penegasan Ulang / Penutup:</b> bagian akhir berupa kesimpulan atau penegasan dari tujuan akhir.</li></ol>`,

`<h3>5️⃣ Contoh Teks Prosedur</h3>
<p class="font-display text-lg text-amber-700 mb-2">🍧 RESEP SOP BUAH ANTI GAGAL</p>
<div class="box">
  <p><b>Tujuan</b></p>
  <p class="mt-1">Sop buah adalah hidangan segar yang cocok dinikmati saat cuaca panas, berbuka puasa, atau dijadikan sajian bagi tamu yang berkunjung ke rumah. Namun, salah satu tantangan saat membuat sop buah adalah menjaga buahnya tetap segar dan kuahnya tidak hambar. Nah, bagaimana cara membuat sop buah anti gagal yang menyegarkan? Ikuti resepnya ya!</p>
</div>
<div class="box">
  <p><b>Material (Alat dan Bahan)</b></p>
  <p class="mt-2 font-bold">Bahan Buah:</p>
  <ul class="list-disc pl-5 mt-1 space-y-0.5">
    <li>300 gram melon</li>
    <li>300 gram semangka</li>
    <li>200 gram pepaya</li>
    <li>1 buah naga</li>
    <li>2 buah apel</li>
    <li>150 gram anggur</li>
  </ul>
  <p class="mt-3 font-bold">Bahan Kuah dan Pelengkap:</p>
  <ul class="list-disc pl-5 mt-1 space-y-0.5">
    <li>200 gram nata de coco, tiriskan</li>
    <li>100 gram gula pasir</li>
    <li>200 ml air untuk merebus gula</li>
    <li>500 ml susu cair dingin</li>
    <li>4 sdm sirop cocopandan</li>
    <li>3 sdm susu kental manis</li>
    <li>1 sdm biji selasih</li>
    <li>100 ml air hangat untuk merendam selasih</li>
    <li>¼ sdt garam</li>
    <li>500 ml air matang untuk merendam apel</li>
    <li>Es batu secukupnya</li>
  </ul>
</div>
<div class="box">
  <p><b>Langkah-Langkah</b></p>
  <p class="mt-2 font-bold">Cara Membuat Sop Buah:</p>
  <ol class="list-decimal pl-5 mt-1 space-y-1">
    <li>Pertama, rebus gula pasir dengan 200 ml air sambil diaduk hingga larut. Dinginkan.</li>
    <li>Rendam biji selasih dalam air hangat hingga mengembang, lalu tiriskan.</li>
    <li>Cuci bersih semua buah. Kupas melon, pepaya, dan buah naga, serta buang kulit semangka. Buang juga bijinya.</li>
    <li>Potong buah berbentuk dadu dengan ukuran yang seragam. Belah anggur menjadi dua dan buang bijinya.</li>
    <li>Rendam potongan apel dalam air garam selama 5 menit agar tidak cepat kecokelatan. Bilas, lalu tiriskan.</li>
    <li>Campurkan air gula, susu cair, sirop, dan susu kental manis dalam wadah besar. Aduk rata dan cicipi.</li>
    <li>Masukkan potongan buah, nata de coco, dan selasih. Aduk perlahan agar buah tidak hancur.</li>
    <li>Dinginkan di dalam kulkas selama 30 menit. Tambahkan es batu sesaat sebelum disajikan agar kuahnya tidak cepat hambar.</li>
  </ol>
</div>
<div class="box">
  <p><b>Penegasan Ulang atau Penutup</b></p>
  <p class="mt-1">Sop buah paling nikmat disantap pada hari yang sama. Jika ingin menyiapkannya lebih awal, simpan buah dan kuah secara terpisah di dalam kulkas, lalu campurkan saat akan disajikan. Mudah bukan cara membuatnya? Jika kamu mengikuti langkah-langkah di atas dengan teliti, sop buah buatanmu pasti segar dan lezat. Selamat mencoba!</p>
</div>`,

`<h3>6️⃣ Trik Bedakan TERSURAT vs TERSIRAT</h3>
<div class="box ok"><b>✅ TERSURAT = "Tersedia &amp; Terlihat Real"</b><br>
<b>Pengertian:</b> informasi yang ditulis atau digambar secara langsung dan jelas.<br>
<b>Trik Detektif:</b> baca gambarnya dengan teliti, jawabannya pasti tertulis di sana!<br>
<b>Contoh (visual):</b> "Matikan Wi-Fi saat mengisi daya HP." → tersuratnya: kita harus mematikan jaringan Wi-Fi saat ponsel diisi daya.</div>
<div class="box hid"><b>🕵️ TERSIRAT = "Tersembunyi &amp; Perlu Menganalisis"</b><br>
<b>Pengertian:</b> informasi/alasan teknis yang tidak diucapkan atau ditulis langsung, tetapi bisa dipahami lewat akal sehat dan amatan visual.<br>
<b>Trik Detektif:</b> amati gerakan video dan tanyakan: <i>"Mengapa orang di video melakukan hal tersebut?"</i><br>
<b>Contoh (audiovisual):</b> Koki memotong wortel dan kentang sama besar sebelum dimasukkan ke panci tanpa menjelaskan alasannya. Tersirat: agar semua potongan matang merata pada waktu yang bersamaan.</div>`
];

const STRUKTUR = [
 {key:"Tujuan", text:"Botol plastik bekas sering kali dibuang begitu saja dan menjadi sampah. Padahal, kita bisa memanfaatkannya kembali menjadi barang yang berguna. Teks prosedur ini dibuat untuk memandu kalian membuat tempat pensil yang unik dan ramah lingkungan dari botol plastik bekas untuk merapikan meja belajar."},
 {key:"Material (Alat & Bahan)", text:"Alat dan Bahan:\n1. 1 buah botol plastik bekas minuman (ukuran 600 ml)\n2. 1 buah gunting atau cutter\n3. Kain flanel warna pink muda 2, warna merah 1\n4. Hiasan Mata\n5. Lem tembak\n6. Spidol\n7. Penggaris"},
 {key:"Langkah-Langkah", text:"1. Cuci bersih botol plastik bekas, lalu keringkan sampai tidak ada sisa air di dalamnya.\n2. Gunakan penggaris dan spidol untuk membuat garis melingkar di bagian tengah botol (sekitar 10–12 cm dari dasar botol).\n3. Potong botol plastik mengikuti garis tanda menggunakan gunting atau cutter dengan hati-hati. Gunakan bagian bawah botol.\n4. Lapisi bagian luar botol dengan satu setengah kain flanel menggunakan lem agar permukaannya tertutup rapi.\n5. Hias dengan pola lucu mata dan bunga menggunakan sisa kain flanel yang ada di bagian luar dengan lem.\n6. Diamkan beberapa menit hingga lem benar-benar kering."},
 {key:"Penegasan Ulang", text:"Sekarang, tempat pensil dari botol plastik bekas siap digunakan! Kalian bisa meletakkannya di atas meja belajar untuk menyimpan alat tulis agar terlihat lebih rapi. Selain menghemat biaya, kegiatan ini juga membantu mengurangi sampah plastik di sekitar kita. Selamat mencoba!"}
];
const ZONES = ["Tujuan","Material (Alat & Bahan)","Langkah-Langkah","Penegasan Ulang"];

// a = index jawaban benar (0=A, 1=B, ...)
const Q_TERSURAT = [
 {q:"Meskipun saat ini banyak produk pembersih berbahan etanol 70%, bahan pembersih apa yang disarankan oleh peneliti dari MIT menurut teks di atas?", o:["Etanol 70% dan alkohol","Sabun, air, dan kain microfiber","Tisu basah dan pembersih kaca","Cairan disinfektan dan kapas biasa"], a:1},
 {q:"Pada langkah ke-4, bagian ponsel mana yang dilarang keras terkena kain mikrofiber saat menggosok?", o:["Layar depan ponsel","Casing belakang","Port pengisi daya","Tombol volume samping"], a:2},
 {q:"Apa hal pertama yang wajib dilakukan sebelum mulai membersihkan permukaan ponsel berdasarkan langkah ke-1?", o:["Melepas casing ponsel","Mematikan sepenuhnya ponsel","Membasahi kain dengan air sabun","Mengusap ponsel dengan kain mikrofiber kering"], a:1}
];

const Q_TERSIRAT = [
 {q:"Pada video, buah yang telah dipotong dan ditusuk wajib dimasukkan ke dalam freezer selama 1 malam hingga benar-benar beku sebelum dicelupkan ke cokelat cair. Mengapa buah harus dibekukan terlebih dahulu?",
  o:["Supaya warna buah melon dan mangga menjadi lebih cerah","Agar cairan cokelat lelehan yang hangat bisa langsung mengeras seketika saat menempel pada permukaan buah beku","Supaya tusuk sate tidak gampang patah saat dipegang","Agar rasa buah berubah menjadi lebih manis"], a:1,
  e:"Meskipun di video pembuatnya hanya memberi petunjuk \"masukkan semua potongan buah ke dalam freezer selama 1 malam\", alasan di balik langkah tersebut adalah buah yang sangat dingin/beku akan membekukan cairan cokelat leleh dalam hitungan detik saat dicelupkan, sehingga terbentuk lapisan cokelat padat yang menempel sempurna."},
 {q:"Pada teks tersebut, pembuat video menambahkan 6 sendok makan minyak goreng ke dalam lelehan cokelat batang. Mengapa minyak goreng dicampurkan ke dalam lelehan cokelat tersebut?",
  o:["Supaya cokelat terasa gurih dan asin saat dimakan","Agar cokelat tidak gampang basi jika disimpan lama","Supaya tekstur lelehan cokelat menjadi lebih encer, mengkilap, dan membentuk lapisan renyah saat terkena es beku","Supaya jumlah lelehan cokelat menjadi dua kali lebih banyak"], a:2,
  e:"Pembuat video tidak menjelaskan fungsi minyak goreng secara lisan. Namun secara teknis kuliner, penambahan minyak nabati pada cokelat tim berfungsi menurunkan kekentalan agar cokelat mudah diratakan, memberikan kilau, serta menciptakan tekstur renyah (garing) begitu mengenai buah beku."},
 {q:"Cokelat cair yang sudah dilelehkan dituangkan terlebih dahulu ke dalam gelas sebelum digunakan untuk mencelup buah. Mengapa dipilih wadah gelas ketimbang membiarkan cokelat di dalam mangkuk/panci datar?",
  o:["Supaya cokelat di dalam gelas cepat dingin","Agar seluruh permukaan sate buah dapat tercelup sempurna secara merata hingga bagian atas hanya dalam satu kali celupan","Supaya gelas tidak mudah pecah saat terkena es beku","Agar es kul-kul tidak menetes ke lantai"], a:1,
  e:"Penggunaan wadah yang dalam dan tinggi (seperti gelas) memberikan kedalaman cairan cokelat yang cukup untuk merendam seluruh panjang tusukan sate buah secara tegak lurus. Jika menggunakan mangkuk datar, cairan cokelat akan melebar dan buah tidak bisa tercelup sempurna dalam sekali celupan."}
];

const Q_KUIS = [
{"q": "Perhatikan acakan teks prosedur di bawah ini!\n1. Aduk hingga tepung beras dan air menyatu tanpa ada gumpalan.\n2. Cara Membuat Bubur Sumsum Lembut dan Gurih.\n3. 50 gram tepung beras, 500 ml santan, 1/2 sdt garam, dan 1 lembar daun pandan.\n4. Bubur sumsum siap disajikan bersama kuah gula merah.\nUrutan struktur teks prosedur yang tepat dari nomor (1) sampai (4) adalah...", "o": ["1 - 2 - 3 - 4", "2 - 3 - 1 - 4", "3 - 2 - 4 - 1", "2 - 1 - 3 - 4"], "a": 1, "e": "Nomor (2) adalah Tujuan, (3) adalah Material (Alat dan Bahan), (1) adalah Langkah-langkah, dan (4) adalah Penegasan Ulang/Penutup."},
{"q": "Di bawah ini yang merupakan kalimat perintah (imperatif) yang tepat dalam teks prosedur adalah...", "o": ["Apakah kamu tahu bahwa blender harus dibersihkan setelah digunakan?", "Blender adalah alat elektronik yang berfungsi melumatkan buah dan sayur.", "Cabut steker dari stopkontak sebelum membersihkan pisau blender!", "Ibu sedang membersihkan tabung blender di dapur."], "a": 2, "e": "Kalimat imperatif berisi perintah/larangan yang ditandai kata kerja perintah dan akhiran tanda seru (!)."},
{"q": "Cermati kalimat berikut:\n\"Pertama, potong buah mangga menjadi dadu kecil. [...], campurkan dengan yogurt dan aduk hingga rata.\"\nKata penghubung (konjungsi temporal) yang paling tepat untuk melengkapi bagian rumpang di atas adalah...", "o": ["Karena itu", "Seandainya", "Meskipun demikian", "Selanjutnya"], "a": 3, "e": "Konjungsi temporal “Selanjutnya” berfungsi menghubungkan tahapan langkah pertama ke langkah berikutnya secara urut."},
{"q": "Perhatikan pernyataan berikut!\n\"Langkah-langkah pembuatan teh manis hangat boleh diawali dengan memasukkan gula terlebih dahulu ke cangkir, atau merebus airnya terlebih dahulu. Tujuan akhirnya akan tetap sama, yaitu menghasilkan teh manis hangat.\"\nPernyataan di atas menggambarkan karakteristik dari...", "o": ["Teks Prosedur Sederhana", "Teks Prosedur Kompleks", "Teks Prosedur Protokol", "Teks Prosedur Acak"], "a": 2, "e": "Teks prosedur protokol memiliki langkah-langkah yang fleksibel (urutannya bisa diubah) tetapi tujuan akhir tetap tercapai."},
{"q": "Perhatikan kalimat prosedur berikut:\n\"Kukus adonan kue dalam kukusan yang sudah dipanaskan selama 25 menit dengan api sedang!\"\nFrasa \"selama 25 menit dengan api sedang\" dalam kalimat di atas tergolong sebagai kaidah kebahasaan...", "o": ["Adverbia", "Konjungsi Temporal", "Verba Material", "Kalimat Deklaratif"], "a": 0, "e": "Frasa tersebut masuk ke dalam adverbial (kata keterangan) yang memberikan rincian waktu (selama 25 menit) dan rincian cara/kondisi (dengan api sedang)."},
{"q": "Berdasarkan teks petunjuk keselamatan di atas, apa yang harus dilakukan pengolah sebelum menghubungkan steker setrika ke stopkontak?", "s": "📌 PETUNJUK KESELAMATAN: PENGGUNAAN SETRIKA LISTRIK\n1. Pastikan kabel setrika tidak mengelupas sebelum dihubungkan ke stopkontak.\n2. Putar pengatur suhu sesuai dengan jenis kain (sutra, katun, atau wol).\n3. Gosokkan setrika searah pada pakaian di atas papan alas yang rata.\n4. Letakkan setrika dalam posisi berdiri tegak saat ditinggal sementara.\n5. Cabut kabel setrika dan biarkan dingin total sebelum disimpan di lemari.", "o": ["Memutar tombol pengatur suhu ke tingkat maksimal", "Memastikan kabel setrika dalam kondisi utuh dan tidak mengelupas", "Meletakkan setrika dalam posisi berdiri tegak", "Menggosokkan setrika di atas pakaian secara melingkar"], "a": 1, "e": "Tertera secara tersurat pada Langkah 1: \"Pastikan kabel setrika tidak mengelupas sebelum dihubungkan ke stopkontak.\""},
{"q": "Bagaimanakah posisi setrika yang benar ketika pengguna ingin meninggalkannya untuk sementara waktu berdasarkan teks?", "s": "📌 PETUNJUK KESELAMATAN: PENGGUNAAN SETRIKA LISTRIK\n1. Pastikan kabel setrika tidak mengelupas sebelum dihubungkan ke stopkontak.\n2. Putar pengatur suhu sesuai dengan jenis kain (sutra, katun, atau wol).\n3. Gosokkan setrika searah pada pakaian di atas papan alas yang rata.\n4. Letakkan setrika dalam posisi berdiri tegak saat ditinggal sementara.\n5. Cabut kabel setrika dan biarkan dingin total sebelum disimpan di lemari.", "o": ["Diletakkan telungkup di atas kain pakaian", "Diletakkan dalam posisi berdiri tegak", "Langsung dimasukkan ke dalam lemari", "Digantung pada gantungan baju"], "a": 1, "e": "Tertera secara tersurat pada Langkah 4: \"Letakkan setrika dalam posisi berdiri tegak saat ditinggal sementara.\""},
{"q": "Kapan setrika listrik aman untuk disimpan di dalam lemari menurut teks di atas?", "s": "📌 PETUNJUK KESELAMATAN: PENGGUNAAN SETRIKA LISTRIK\n1. Pastikan kabel setrika tidak mengelupas sebelum dihubungkan ke stopkontak.\n2. Putar pengatur suhu sesuai dengan jenis kain (sutra, katun, atau wol).\n3. Gosokkan setrika searah pada pakaian di atas papan alas yang rata.\n4. Letakkan setrika dalam posisi berdiri tegak saat ditinggal sementara.\n5. Cabut kabel setrika dan biarkan dingin total sebelum disimpan di lemari.", "o": ["Begitu tombol suhu diputar ke angka nol", "Saat kabel setrika sudah dicabut dan kondisinya dingin total", "Saat setrika masih dalam keadaan hangat", "Setelah digunakan menggosok 5 lembar pakaian"], "a": 1, "e": "Tertera secara tersurat pada Langkah 5: \"Cabut kabel setrika dan biarkan dingin total sebelum disimpan di lemari.\""},
{"q": "Perhatikan kata-kata berikut:\nMembasahi, menggosok, memotong, dan mencelupkan.\nDalam teks prosedur, kata-kata tersebut dikategorikan sebagai...", "o": ["Verba Material", "Konjungsi Temporal", "Adverbia", "Kalimat Interogatif"], "a": 0, "e": "Verba material adalah kata kerja yang mengacu pada tindakan fisik secara nyata yang dilakukan oleh pelaku."},
{"q": "Mengapa bagian Material (Alat dan Bahan) pada teks prosedur pembuatan makanan wajib menyertakan ukuran atau takaran yang spesifik (misalnya 250 gram tepung atau 2 sdm gula)?", "o": ["Supaya teks prosedur terlihat lebih panjang dan rumit", "Agar hasil pengerjaan tepat, konsisten, dan tidak gagal rasa", "Agar pembaca merasa ragu-ragu saat mencoba", "Supaya alat yang digunakan bisa dijual kembali"], "a": 1, "e": "Takaran yang akurat memastikan hasil akhir sesuai dengan standar kualitas yang diharapkan tanpa risiko kegagalan."},
{"q": "Mengapa pada prosedur pembuatan puding susu, cairan perasa buah sebaiknya dimasukkan setelah adonan mendidih dan uap panasnya agak berkurang?", "o": ["Agar adonan berubah warna menjadi gelap", "Agar jumlah adonan bertambah dua kali lipat", "Supaya adonan puding langsung membeku seketika", "Supaya zat asam buah tidak merusak kandungan protein susu dan tekstur cetakan"], "a": 3, "e": "Suhu mendidih yang terlalu tinggi dapat merusak senyawa rasa buah serta menggumpalkan protein susu."},
{"q": "Sebelum menyimpan alat masak berbahan besi agar tidak mudah berkarat, langkah yang tepat dilakukan setelah dicuci adalah...", "o": ["Mengeringkannya hingga tuntas dengan kain bersih", "Membiarkannya basah dan langsung menumpuknya", "Merendamnya di dalam air garam", "Membungkusnya rapat-rapat saat masih basah"], "a": 0, "e": "Air yang tersisa pada permukaan besi akan memicu reaksi oksidasi yang menyebabkan timbulnya karat."},
{"q": "Perhatikan dua kalimat instruksi berikut!\n1. Kukus adonan kue selama 30 menit dengan api sedang!\n2. Tuangkan santan sedikit demi sedikit sambil terus diaduk!\nPenggunaan frasa \"selama 30 menit\" dan \"sedikit demi sedikit\" pada kedua kalimat di atas berfungsi untuk...", "o": ["Menyatakan hubungan sebab akibat dalam kegiatan", "Memberikan rincian ukuran waktu dan cara pelaksanaan langkah secara jelas", "Menunjukkan tempat terjadinya kegiatan prosedur", "Mengubah kalimat perintah menjadi kalimat tanya"], "a": 1, "e": "Kedua frasa tersebut merupakan kata keterangan (adverbia) yang memberikan batas ukuran waktu dan cara pengerjaan agar hasil sesuai harapan."},
{"q": "Seorang siswa mencoba mengisi ulang tinta spidol. Namun, ia lupa tidak menekan bagian poros spidol sampai berbunyi 'klik'. Akibatnya, tinta spidol bocor. Hal penting apa yang dapat dipelajari dari kasus tersebut?", "o": ["Langkah-langkah teks prosedur boleh dilakukan secara acak", "Teks prosedur selalu membutuhkan alat-alat yang mahal", "Setiap detail langkah dalam teks prosedur saling berkaitan dan menentukan keberhasilan proses", "Urutan langkah teks prosedur hanya bersifat saran opsional"], "a": 2, "e": "Mengabaikan satu detail instruksi dapat menyebabkan kegagalan proses atau kendala teknis."},
{"q": "Manakah di bawah ini yang paling tepat menggambarkan perbedaan fungsi antara bagian Material (Alat & Bahan) dan bagian Langkah-Langkah dalam sebuah teks prosedur?", "o": ["Material berisi tujuan pembuatan, sedangkan langkah-langkah berisi penutup teks.", "Material berisi daftar perlengkapan dan takaran yang dibutuhkan, sedangkan langkah-langkah berisi urutan tindakan kerja yang harus dilakukan", "Material berisi kalimat perintah, sedangkan langkah-langkah berisi kalimat tanya.", "Material berada di akhir teks, sedangkan langkah-langkah berada di awal teks."], "a": 1, "e": "Bagian Material menyediakan daftar perlengkapan/bahan beserta ukurannya, sedangkan Langkah-Langkah menuntun tindakan operasinya secara runtut."},
{"q": "Jenis teks prosedur yang memiliki langkah-langkah sangat panjang, terperinci, serta dilengkapi dengan banyak sub-tahapan atau persyaratan khusus adalah...", "o": ["Teks Prosedur Sederhana", "Teks Prosedur Protokol", "Teks Prosedur Kompleks", "Teks Prosedur Otomatis"], "a": 2, "e": "Teks prosedur kompleks berisi banyak langkah terperinci dan sub-tahapan yang tidak boleh dilompati (contoh: pembuatan paspor atau pendaftaran sekolah)."},
{"q": "Cermati kalimat berikut!\n\"Setelah minyak goreng panas, kecilkan api kompor [...], masukkan adonan pisang goreng secara perlahan satu per satu.\"\nKata penghubung (konjungsi) yang paling tepat untuk melengkapi kalimat prosedur di atas adalah...", "o": ["Lalu", "Karena", "Sebaliknya", "Walau"], "a": 0, "e": "Kata lalu berfungsi sebagai konjungsi temporal yang menghubungkan dua tindakan berurutan dalam satu kalimat."},
{"q": "Mengapa pada petunjuk penggunaan alat pemotong kayu atau blender, penutup atau pelindung pisau wajib dipasang rapat sebelum mesin dinyalakan?", "o": ["Mencegah terjadinya kecelakaan kerja atau cipratan bahan keluar dari wadah", "Supaya mesin berbunyi lebih nyaring", "Agar alat pemotong bisa hemat listrik", "Supaya bentuk mesin terlihat lebih indah"], "a": 0, "e": "Memasang penutup/pelindung adalah aspek K3 (Keselamatan dan Kesehatan Kerja) dasar dalam prosedur penggunaan alat pemotong/pemutar."},
{"q": "Di bawah ini yang merupakan ciri khas bahasa yang digunakan dalam bagian Penegasan Ulang / Penutup pada teks prosedur adalah...", "o": ["Menggunakan kata-kata kerja perintah dan larangan keras", "Berisi kalimat apresiasi, penegasan hasil akhir, atau ucapan selamat mencoba", "Berisi rincian berat tata cara dan ukuran gramasi", "Berisi pertanyaan-pertanyaan yang membingungkan"], "a": 1, "e": "Bagian penegasan ulang / penutup biasanya memuat ucapan selamat, harapan hasil, atau penegasan singkat mengenai manfaat setelah melakukan prosedur."},
{"q": "Perhatikan dua contoh judul teks prosedur berikut:\n1. Cara Mengaktifkan Fitur Bluetooth pada Ponsel\n2. Prosedur Lengkap Pengurusan Surat Izin Mengemudi (SIM) di Satpas\nPerbedaan jenis teks prosedur berdasarkan kedua judul di atas yang tepat adalah...", "o": ["Judul (1) adalah teks prosedur kompleks, sedangkan judul (2) adalah teks prosedur sederhana", "Judul (1) adalah teks prosedur sederhana, sedangkan judul (2) adalah teks prosedur kompleks", "Kedua judul merupakan contoh teks prosedur protokol", "Judul (1) bukan teks prosedur, sedangkan judul (2) teks prosedur"], "a": 1, "e": "Menghidupkan Bluetooth hanya butuh 2–3 langkah singkat (Sederhana), sedangkan mengurus SIM butuh banyak tahapan, syarat berkas, dan tes (Kompleks)."}
];

// ===== Konfigurasi bersama (siswa & penguji) =====
const CFG_VER="2",BANK_VER="2"; // naikkan versi bila nilai awal berubah, supaya pengaturan lama di browser tidak menimpa
const DEF_CFG={ver:CFG_VER,bobot:5,pin:"penguji123",kriteria:[
 {min:100,gelar:"🥇 DETEKTIF PROSEDUR HANDAL",status:"LULUS",warna:"#10b981",pesan:"Luar biasa! Kamu berhasil membongkar seluruh informasi tersurat dan tersirat dengan sempurna!"},
 {min:70,gelar:"🥈 DETEKTIF JUNIOR CEKATAN",status:"LULUS",warna:"#10b981",pesan:"Bagus sekali! Analisismu sudah sangat tajam dan berhasil melampaui KKM (70). Tingkatkan terus!"},
 {min:50,gelar:"🥉 DETEKTIF MUDA",status:"REMIDIAL",warna:"#f59e0b",pesan:"Cukup baik! Kamu sudah memahami konsep dasar, tetapi belum mencapai KKM (70). Coba tingkatkan lagi ketelitianmu!"},
 {min:0,gelar:"🕵️ DETEKTIF MAGANG",status:"REMIDIAL",warna:"#ef4444",pesan:"Jangan berkecil hati! Buka kembali Menu Materi dan coba kuis sekali lagi ya!"}]};
let _runtimeCfg=null;
function setRuntimeConfig(c){_runtimeCfg=(c&&typeof c==="object"&&Object.keys(c).length)?{...DEF_CFG,...c,ver:CFG_VER}:null}
function getConfig(){if(_runtimeCfg)return _runtimeCfg;try{const c=JSON.parse(localStorage.getItem("dp_config"));if(!c)return DEF_CFG;if(c.ver!==CFG_VER)return {...DEF_CFG,pin:c.pin||DEF_CFG.pin};return {...DEF_CFG,...c}}catch{return DEF_CFG}}
function hasilFor(skor,max=100){const p=skor/max*100,k=[...getConfig().kriteria].sort((a,b)=>b.min-a.min);return k.find(x=>p>=x.min)||k[k.length-1]}
function printEl(el,opts={}){
  if(!el)return;
  const escH=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  let wrap=document.getElementById("reportPrint");
  if(!wrap){wrap=document.createElement("div");wrap.id="reportPrint";document.body.appendChild(wrap)}
  const printedAt=new Date().toLocaleString("id-ID",{dateStyle:"long",timeStyle:"short"});
  const title=opts.title||"Laporan – Detektif Prosedur";
  const subtitle=opts.subtitle||"";
  const clone=el.cloneNode(true);
  clone.removeAttribute("id");
  wrap.innerHTML=`<div class="rp-doc"><div class="rp-head"><div class="rp-brand">Detektif Prosedur 🔍</div><h2 class="rp-title">${escH(title)}</h2><div class="rp-meta">${subtitle?escH(subtitle)+" · ":""}Dicetak: ${escH(printedAt)}</div></div><div class="rp-body"></div><div class="rp-foot">© 2026 Detektif Prosedur · Media Ajar Interaktif Bahasa Indonesia Kelas VII<br>Dikembangkan oleh Safia Askha · 34102400008</div></div>`;
  wrap.querySelector(".rp-body").appendChild(clone);
  const st=document.createElement("style");
  st.textContent="@page{size:A4 landscape;margin:10mm}";
  document.head.appendChild(st);
  document.documentElement.classList.add("print-report");
  document.body.classList.add("print-report");
  let cleaned=false;
  const clean=()=>{if(cleaned)return;cleaned=true;document.documentElement.classList.remove("print-report");document.body.classList.remove("print-report");st.remove();window.removeEventListener("afterprint",clean)};
  window.addEventListener("afterprint",clean);
  setTimeout(()=>window.print(),150);
}

const KELAS=["VII A","VII B","VII C","VII D","VII E","VII F"];
const DEF_BANK=JSON.parse(JSON.stringify({tersurat:Q_TERSURAT,tersirat:Q_TERSIRAT,kuis:Q_KUIS}));
function resetBankToDefault(){Q_TERSURAT.splice(0,1e4,...JSON.parse(JSON.stringify(DEF_BANK.tersurat)));Q_TERSIRAT.splice(0,1e4,...JSON.parse(JSON.stringify(DEF_BANK.tersirat)));Q_KUIS.splice(0,1e4,...JSON.parse(JSON.stringify(DEF_BANK.kuis)))}
function applyBankData(b){resetBankToDefault();const d=b&&b.d?b.d:b;if(d&&Array.isArray(d.tersurat)&&Array.isArray(d.tersirat)&&Array.isArray(d.kuis)){Q_TERSURAT.splice(0,1e4,...JSON.parse(JSON.stringify(d.tersurat)));Q_TERSIRAT.splice(0,1e4,...JSON.parse(JSON.stringify(d.tersirat)));Q_KUIS.splice(0,1e4,...JSON.parse(JSON.stringify(d.kuis)))}}
(function(){try{const b=JSON.parse(localStorage.getItem("dp_bank"));if(b&&b.ver===BANK_VER&&b.d)applyBankData(b)}catch{}})();

function askConfirm(o){return new Promise(res=>{const m=document.createElement("div");m.className="modal";
  m.innerHTML=`<div class="card"><div class="case-badge">KONFIRMASI DETEKTIF</div><div class="text-6xl float my-2">${o.icon}</div><h3 class="font-display text-2xl text-indigo-900 mt-1">${o.title}</h3><p class="mt-2 text-slate-700 text-sm leading-relaxed">${o.text}</p><div class="mt-5 flex gap-2 justify-center flex-wrap"><button class="btn btn-soft" data-r="0">${o.no}</button><button class="btn btn-primary" data-r="1">${o.yes}</button></div></div>`;
  m.onclick=e=>{const b=e.target.closest("[data-r]");if(b||e.target===m){m.remove();res(!!b&&b.dataset.r==="1")}};document.body.appendChild(m)})}
