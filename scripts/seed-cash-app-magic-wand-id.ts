import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

const content = `<p>Kebanyakan aplikasi fintech terlihat dan terasa sama. Palet biru, kartu saldo, beberapa trust badge, dan onboarding flow panjang yang meminta semuanya di awal. Kategorinya serius karena uang itu serius, jadi tim desain cenderung main aman.</p>

<p>Cash App mengambil jalan sebaliknya. Saat ini mereka melayani sekitar <strong>60 juta monthly active user</strong> di Amerika Serikat, dan peluncuran mereka yang paling ramai dibicarakan adalah tongkat ajaib sungguhan yang bisa dipakai untuk membayar. <strong>3 juta orang masuk waitlist</strong> untuk mendapatkannya. Sebagian bahkan download Cash App hanya demi tongkat itu.</p>

<p>Dalam percakapan terbaru bersama Mobbin, Cameron Worboys, Head of Product Design di Cash App, membuka proses di baliknya: prototype, internal tools, eksperimen, dan bagaimana tim desain berisi sekitar 20 orang bisa shipping dengan kecepatan yang biasanya butuh tim sepuluh kali lebih besar.</p>

<h2>Lelucon yang Menjadi Produk</h2>

<p>Tongkat ini awalnya cuma lelucon di internet. Lalu viral. Ketika Cash App benar-benar meluncurkannya sebagai bagian dari lini "Tags" (objek fisik yang bisa di-tap untuk membayar), media dan kreator langsung mengangkatnya.</p>

<p>Insight-nya sederhana: <strong>objeknya memasarkan dirinya sendiri.</strong> Seseorang mengeluarkan tongkat untuk membayar, orang di sekitarnya bertanya itu apa, dan loop-nya berulang. Tidak ada ad budget yang bisa membeli reaksi seperti itu.</p>

<p>Tapi Cash App tidak berhenti di objek fisik. Mereka memakai <strong>aplikasi itu sendiri sebagai distribution channel</strong>, menaruh pattern animasi kecil di pojok interface yang mendorong user lama untuk masuk waitlist. Cameron menyebut ini salah satu peluang yang paling kurang dimanfaatkan di fintech. Kamu sudah punya jutaan orang yang membuka aplikasimu setiap hari. Kenapa surface itu tidak dipakai untuk membangun hype?</p>

<p>Mereka juga membuat <strong>World of Wand</strong>, website yang sengaja dibuat "unhinged, nyaris tanpa tujuan" di mana kamu scroll dan men-zap benda sehari-hari (kaus kaki, sepatu boot, berbagai "doodad") menjadi transformasi yang liar. Ini bukan halaman konversi. Ini kendaraan untuk menemukan art direction dan menjaga energi sebelum launch. Bahkan model di dalam visualnya dibuat berdasarkan anggota tim sendiri, bagian dari prinsip yang tim tulis tentang cara memakai AI dalam image-making tanpa meminjam wajah orang lain.</p>

<h2>Prototyping Sebelum Produknya Ada</h2>

<p>Tim desain mem-prototype pengalaman tongkat ini ketika hardware dan produknya masih dirumuskan. Prototype awal masih pixelated dan setengah jadi, dan memang itu tujuannya. <strong>Prototyping adalah mekanisme utama untuk menemukan jawaban</strong>, bukan untuk memolesnya.</p>

<p>Mereka membangun internal tool berbasis objek 3D untuk menguji setiap state: locked, inactive, unlocked. Seberapa banyak tongkat harus melayang dan berputar saat pertama kali diaktifkan? Seberapa banyak animasi yang terlalu banyak? Tool itu berupa kode sungguhan yang langsung diserahkan ke engineer.</p>

<p>Masalah tersulitnya adalah aktivasi. Kasih tongkat ajaib ke remaja dan mereka tidak akan membaca instruksi. Jadi tim membuat animasi yang menunjukkan persis di mana tag harus ditempelkan, dan <strong>activation rate naik.</strong> Jangan dijelaskan. Tunjukkan.</p>

<h2>Onboarding yang Bertanya Lebih Sedikit</h2>

<p>Cash App awalnya cuma cara sederhana untuk kirim uang ke teman. Lalu produk bertambah, dan onboarding ikut membengkak. Setiap product owner ingin punya step sendiri di flow, karena step itu mendongkrak metrik mereka.</p>

<p>Cameron mengatakannya terus terang: <strong>menambahkan sesuatu ke produk itu sangat mudah, menghapusnya luar biasa sulit.</strong> Pada akhirnya kamu melihat flow-nya dan sadar itu terlalu panjang.</p>

<p>Solusinya adalah membalik pertanyaannya. Bagaimana kalau Cash App bertanya jauh lebih sedikit sebelum membuktikan value? Onboarding sekarang dimulai dari <strong>alasan kamu datang sejak awal.</strong></p>

<ul>
  <li>Lihat Tags di Instagram? Beberapa tap setelah download, kamu sudah masuk ke tag ordering flow.</li>
  <li>Download untuk mengakses reward lokal di toko? Kamu langsung masuk ke flow Neighborhoods dan, beberapa tap kemudian, sudah berada di peta dan mengumpulkan reward.</li>
</ul>

<p>Welcome screen-nya terhubung langsung dengan intent user. <strong>Tanyakan informasi yang tepat di momen yang tepat</strong>, tidak lebih. Untuk sampai ke sana butuh <strong>70 eksperimen.</strong></p>

<h2>Data sebagai Diagnostik, Bukan Penentu</h2>

<p>Tujuh puluh eksperimen mungkin terdengar seperti tim yang membiarkan angka mengambil semua keputusan. Justru sebaliknya.</p>

<p>Cash App memakai <strong>data sebagai diagnostik</strong>, cara untuk mengecek apakah mereka berada di jalur yang benar. Yang tidak pernah mereka lakukan adalah melempar empat varian karena tidak ada yang bisa memutuskan, lalu shipping mana pun yang menang. Setiap test butuh <strong>hipotesis yang jelas</strong>: kami yakin versi ini lebih baik karena X atau Y.</p>

<p>Itu membuat pekerjaan jadi lebih strategis. Data membangun kepercayaan pada sebuah arah, bukan menggantikan arah itu. Cameron juga jujur bahwa banyak ide yang ia yakini justru tidak klik dengan customer. Bedanya sekarang, mereka tahu jauh lebih cepat, karena bisa membangun dengan sangat cepat.</p>

<p>Seperti katanya: kalau desain itu buruk untuk bisnis, tidak ada dari kita yang dibayar untuk melakukannya.</p>

<h2>Product Education Terbaik adalah Produknya Sendiri</h2>

<p>Pola yang sering terjadi di tim produk: sebuah fitur tidak dipakai, lalu seseorang menyimpulkan itu masalah edukasi. Tambah tooltip. Tambah tutorial. Tambah carousel.</p>

<p>Pandangan Cameron: <strong>kalau produkmu didesain dengan baik, edukasi terbaik adalah produknya sendiri.</strong> Modul "finish setup" yang jelas sudah memberi tahu apa yang harus dilakukan tanpa walkthrough. Onboarding memang bukan pekerjaan yang paling seksi, tapi sangat, sangat penting.</p>

<h2>Dari Satu Aplikasi Menjadi 60 Juta Aplikasi</h2>

<p>Visi jangka panjangnya berani: bergeser dari <strong>satu Cash App untuk 60 juta customer menjadi 60 juta Cash App.</strong> Setiap orang memakai produk ini secara berbeda, jadi interface dan alurnya harus dipersonalisasi untuk masing-masing orang.</p>

<p>Semuanya dimulai dari hal kecil. Kalau kamu membeli kartu pink, kamu bisa membuat keypad jadi pink. Sekarang theming-nya lebih jauh: pilih Tag pink dan seluruh tema aplikasimu berubah pink. Identitas yang dipilih customer mengalir ke dalam pengalaman, dan itu menciptakan <strong>rasa kepemilikan</strong> yang nyata. Customer juga mendesain kartu mereka sendiri, menggambar di atasnya, dan menghasilkan karya yang menurut tim termasuk yang paling menginspirasi.</p>

<h2>Bagaimana 20 Desainer Shipping Seperti 200</h2>

<p>Semua ini datang dari tim berisi sekitar 20 desainer. Proyek besar skala seluruh aplikasi yang dulu memakan <strong>9 sampai 18 bulan sekarang hanya sekitar 3 bulan.</strong> Mereka tidak pernah shipping sebanyak ini, dengan tim yang lebih kecil dari sebelumnya.</p>

<p>Menurut Cameron, menjadi tim kecil adalah superpower. Tidak ada tim design system khusus. Sebagai gantinya, mereka membagi pekerjaan desain menjadi dua jenis:</p>

<p><strong>Pekerjaan deterministik.</strong> Ambil komponen standar dan selesaikan masalah user atau bisnis. Cash App membangun <strong>design system yang agent-friendly</strong> sehingga AI agent di dalam "Builder Lab" internal mereka bisa menghasilkan UI ini dari sebuah prompt menggunakan primitives Cash App. Manusia pindah ke posisi reviewer. Beberapa solusi bisa berjalan dari prompt ke production dalam sehari.</p>

<p><strong>Pekerjaan breakthrough.</strong> Di sinilah orang-orang yang sangat kreatif memecahkan masalah tanpa memikirkan sistem. Pertanyaannya bukan "komponen mana yang cocok?" tapi "interface terbaik untuk masalah ini seperti apa?" Cameron, yang berlatar belakang arsitek, melihat di sinilah nilai sejati desain berada.</p>

<p>Dua internal tool membuat ini mungkin. <strong>Buzz</strong> adalah tempat orang dan AI agent mereka bekerja berdampingan, mengubah pengetahuan perusahaan menjadi sesuatu yang mudah diakses. <strong>Protofest</strong> memungkinkan siapa pun di perusahaan mem-prompt prototype yang berfungsi dan menyerupai produk aslinya, lengkap dengan data sungguhan. Ingin mengeksplorasi apa yang terjadi ketika credit score user turun atau naik? Kamu bisa membangunnya dan merasakannya, bukan sekadar mendeskripsikannya di dokumen.</p>

<p>Di minggu-minggu terakhir proyek, desainer langsung shipping PR ke production. Salah satu kontributor PR terbanyak di tim adalah seorang desainer. Setiap Kamis ada thread di mana orang-orang screen-record apa yang sedang mereka bangun, menggantikan ritual "kirim update tertulis" yang biasa.</p>

<p>Filosofi di baliknya: di Block, <strong>desain adalah aset strategis, bukan layanan.</strong> Bukan PM menulis spec lalu desainer tinggal mewarnai sesuai nomor. Prosesnya nonlinear, dan desainer memahami batasan engineering karena mereka membangun bersama engineer. Dari situlah lahir detail seperti pembayaran peer-to-peer jarak dekat lewat Bluetooth, "menuang" uang dari satu ponsel ke ponsel lain, atau input Moneybot yang bisa di-swipe dari mana saja.</p>

<h2>Memilih Apa yang Dibangun</h2>

<p>Kalau semua orang bisa membangun apa saja, harus ada yang memutuskan apa yang di-ship. Cameron melihat ini sebagai peran yang makin penting bagi desainer: <strong>kamu benar-benar bisa membangun apa saja, jadi seninya sekarang adalah memilih apa yang dibangun.</strong> Banyak prototype yang tidak pernah sampai ke production.</p>

<p>Tongkat itu sendiri buktinya. Tags pertama kali diusulkan oleh tim hardware empat atau lima tahun sebelumnya dan ditolak. Timing-nya belum tepat. Lalu teknologi menyusul, sebuah deck lama muncul kembali, dan leadership bilang itu hal paling keren yang pernah ada. Ratusan prototype menyusul, termasuk tongkat berbentuk cincin.</p>

<p>Pelajarannya: <strong>"tidak" bukan berarti tidak selamanya. Kadang artinya belum sekarang.</strong> Kalau kamu percaya pada sebuah ide, perlakukan seperti startup dan terus perjuangkan.</p>

<p>Saat memperjuangkannya, storytelling itu penting. Cameron menyebutnya salah satu skill desainer yang paling diremehkan. Kamu perlu menceritakan hal yang sama dalam bahasa yang berbeda: untuk engineer, untuk business builder, untuk sesama desainer. Tapi pitching bukan satu-satunya jalan lagi. Dengan AI tools, desainer bisa langsung <strong>membangun barangnya.</strong> Seperti katanya, desainer tidak butuh izin dari siapa pun untuk membangun hal-hal luar biasa.</p>

<h2>Apa Artinya Ini bagi Desain Produk</h2>

<ul>
  <li><strong>Gunakan produkmu sebagai marketing channel.</strong> User yang sudah ada melihat interface-mu setiap hari. Surface itu bisa membangun hype, bukan hanya menampilkan fitur.</li>
  <li><strong>Kaitkan onboarding dengan intent.</strong> Mulai dari alasan user datang, dan tunda yang lain sampai kamu sudah membuktikan value.</li>
  <li><strong>Test dengan hipotesis, bukan lempar koin.</strong> Data seharusnya mengonfirmasi atau menantang sebuah arah, bukan menggantikannya.</li>
  <li><strong>Tunjukkan, jangan jelaskan.</strong> Kalau sebuah fitur butuh edukasi berat, kemungkinan desainnya yang perlu dibenahi dulu.</li>
  <li><strong>Pisahkan pekerjaan deterministik dari pekerjaan breakthrough.</strong> Biarkan sistem dan agent menangani yang bisa diprediksi, dan curahkan kreativitas manusia di tempat yang benar-benar penting.</li>
</ul>

<h2>Kesimpulan Jujur</h2>

<p>Tidak semua tim punya brand seperti Cash App, audiens muda mereka, atau selera Block terhadap ide-ide aneh. Audiens itu memberi mereka creative license yang tidak dimiliki kebanyakan brand fintech. Tapi prinsip intinya bisa dibawa ke mana saja: bertanya lebih sedikit di onboarding, test dengan tujuan yang jelas, prototype dengan data sungguhan, dan berhenti memperlakukan desain sebagai meja layanan.</p>

<p>Di tengah kecemasan soal AI dan pekerjaan desain, Cameron bilang timnya sedang bersenang-senang lebih dari kapan pun dalam kariernya. Bagian yang membosankan mulai hilang, dan yang tersisa adalah pekerjaan yang membuat para desainer jatuh cinta pada profesi ini.</p>

<p>Jadi, ini pertanyaan yang ia tinggalkan untuk kita: <strong>kalau kamu tidak butuh izin, apa yang akan kamu bangun?</strong></p>

<hr />

<p><em>Artikel ini terinspirasi dari video Mobbin "Designing The World's Coolest Fintech App," yang menampilkan Cameron Worboys, Head of Product Design di Cash App. Tonton episode lengkapnya di <a href="https://www.youtube.com/watch?v=-X4L9vnpl3Q" target="_blank" rel="noopener noreferrer">YouTube</a>.</em></p>`

async function main() {
  const blog = await prisma.blog.create({
    data: {
      title: 'Playbook Tongkat Ajaib: Bagaimana Tim Desain Cash App yang Hanya 20 Orang Bisa Shipping Secepat Startup',
      slug: 'id---cash-app-magic-wand-playbook',
      excerpt: 'Lelucon viral yang jadi produk sungguhan dengan 3 juta pendaftar waitlist, onboarding flow yang dibangun ulang lewat 70 eksperimen, dan tim desain yang shipping kode, bukan spec. Ini yang dilakukan Cash App secara berbeda.',
      content,
      tags: ['ux', 'desain', 'produk', 'fintech', 'onboarding', 'ai'],
      isPublished: false,
      index: 0,
    }
  })

  console.log('✅ Draft artikel berhasil dibuat!')
  console.log('ID   :', blog.id)
  console.log('Slug :', blog.slug)
  console.log('URL  : /articles/' + blog.slug)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
