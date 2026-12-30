export interface WordleCatalogItem {
  word: string;
  clue: string;
  passageReference: string;
  passageText: string;
  devotionalSnippet: string;
}

export interface TriviaCatalogItem {
  category: 'TOKOH' | 'MUKJIZAT' | 'KISAH_RASUL' | 'AMSAL';
  question: string;
  options: string[];
  correctAnswer: string;
  passageReference: string;
  explanation: string;
  points: number;
}

// 40 Kata Alkitab untuk Daily Wordle (5-6 huruf)
export const BIBLE_WORDLE_CATALOG: WordleCatalogItem[] = [
  {
    word: 'KASIH',
    clue: 'Buah Roh dan hukum yang terutama diajarkan oleh Yesus Kristus.',
    passageReference: '1 Korintus 13:13',
    passageText: 'Demikianlah tinggal ketiga hal ini, yaitu iman, pengharapan dan kasih, dan yang paling besar di antaranya ialah kasih.',
    devotionalSnippet: 'Kasih sejati tidak menuntut dan tidak mementingkan diri sendiri. Kristus memanggil kita untuk saling mengasihi sebagaimana Ia telah mengasihi kita.'
  },
  {
    word: 'SALIB',
    clue: 'Lambang pengorbanan agung dan penebusan dosa umat manusia.',
    passageReference: '1 Korintus 1:18',
    passageText: 'Sebab pemberitaan tentang salib memang adalah kebodohan bagi mereka yang akan binasa, tetapi bagi kita yang diselamatkan pemberitaan itu adalah kekuatan Allah.',
    devotionalSnippet: 'Salib bukan simbol kekalahan, melainkan bukti kasih terbesar Allah yang menebus dan memulihkan hubungan kita dengan Bapa di surga.'
  },
  {
    word: 'KUDUS',
    clue: 'Sifat hakiki Allah yang dipanggil untuk tercermin dalam hidup orang percaya.',
    passageReference: '1 Petrus 1:16',
    passageText: 'Sebab ada tertulis: Kuduslah kamu, sebab Aku kudus.',
    devotionalSnippet: 'Kekudusan adalah panggilan hidup sehari-hari. Hidup kudus berarti mengkhususkan hati dan tindakan bagi kemuliaan Tuhan.'
  },
  {
    word: 'BERKAT',
    clue: 'Limpahan anugerah, pemeliharaan, dan kebaikan Tuhan atas hidup kita.',
    passageReference: 'Bilangan 6:24-26',
    passageText: 'TUHAN memberkati engkau dan melindungi engkau; TUHAN menyinari engkau dengan wajah-Nya dan memberi engkau kasih karunia.',
    devotionalSnippet: 'Berkat terbesar bukanlah kelimpahan materi, melainkan penyertaan dan damai sejahtera Tuhan yang melampaui segala akal.'
  },
  {
    word: 'HARUN',
    clue: 'Imam besar pertama bangsa Israel dan saudara sekaligus juru bicara Musa.',
    passageReference: 'Keluaran 4:14',
    passageText: 'Bukankah Harun, orang Lewi itu, saudaramu? Aku tahu, bahwa ia pandai bicara.',
    devotionalSnippet: 'Tuhan memperlengkapi kita dengan karunia yang saling melengkapi untuk saling mendukung dalam pelayanan.'
  },
  {
    word: 'MANNA',
    clue: 'Makanan ajaib dari surga yang memelihara bangsa Israel di padang gurun.',
    passageReference: 'Keluaran 16:31',
    passageText: 'Umat Israel menamai roti itu: manna; warnanya putih seperti ketumbar dan rasanya seperti rasa kue madu.',
    devotionalSnippet: 'Tuhan mencukupkan kebutuhan kita setiap hari. Manna mengingatkan kita untuk selalu bersandar pada pemeliharaan Allah.'
  },
  {
    word: 'DAMAI',
    clue: 'Ketenangan batin yang dianugerahkan oleh Roh Kudus di tengah badai kehidupan.',
    passageReference: 'Filipi 4:7',
    passageText: 'Damai sejahtera Allah, yang melampaui segala akal, akan memelihara hati dan pikiranmu dalam Kristus Yesus.',
    devotionalSnippet: 'Hanya di dalam Yesus kita beroleh ketenangan jiwa yang teguh menghadapi segala tantangan.'
  },
  {
    word: 'YUSUF',
    clue: 'Anak Yakub yang dijual ke Mesir namun dipakai Allah menyelamatkan bangsanya.',
    passageReference: 'Kejadian 50:20',
    passageText: 'Memang kamu telah mereka-rekakan yang jahat terhadap aku, tetapi Allah telah mereka-rekakannya untuk kebaikan.',
    devotionalSnippet: 'Tetaplah setia dalam proses Tuhan, karena rancangan-Nya selalu membawa kebaikan pada waktunya.'
  },
  {
    word: 'PETRUS',
    clue: 'Murid Yesus yang dikenal sebagai nelayan dan pemberani, batu karang gereja mula-mula.',
    passageReference: 'Matius 16:18',
    passageText: 'Dan Aku pun berkata kepadamu: Engkau adalah Petrus dan di atas batu karang ini Aku akan mendirikan jemaat-Ku.',
    devotionalSnippet: 'Kasih karunia Kristus memulihkan kita dari kegagalan masa lalu dan memakai kita menjadi saksi-Nya.'
  },
  {
    word: 'SINAI',
    clue: 'Gunung kudus tempat Musa menerima dua loh batu Sepuluh Perintah Allah.',
    passageReference: 'Keluaran 19:20',
    passageText: 'Lalu turunlah TUHAN ke atas gunung Sinai, ke puncak gunung itu; TUHAN memanggil Musa ke puncak gunung itu.',
    devotionalSnippet: 'Taurat Tuhan sempurna, menyegarkan jiwa dan memberikan hikmat bagi langkah hidup kita.'
  },
  {
    word: 'FIRMAN',
    clue: 'Pelita bagi kaki dan terang bagi jalan setiap orang percaya.',
    passageReference: 'Mazmur 119:105',
    passageText: 'Firman-Mu itu pelita bagi kakiku dan terang bagi jalanku.',
    devotionalSnippet: 'Membaca dan merenungkan firman Tuhan setiap hari menuntun keputusan kita ke arah yang benar.'
  },
  {
    word: 'SYUKUR',
    clue: 'Sikap hati berterima kasih kepada Tuhan dalam segala keadaan.',
    passageReference: '1 Tesalonika 5:18',
    passageText: 'Mengucap syukurlah dalam segala hal, sebab itulah yang dikehendaki Allah di dalam Kristus Yesus bagi kamu.',
    devotionalSnippet: 'Hati yang bersyukur mengubah hal kecil menjadi cukup dan membuka mata terhadap kebaikan Tuhan.'
  },
  {
    word: 'HIKMAT',
    clue: 'Karunia yang diminta Salomo kepada Allah melebihi kekayaan dan umur panjang.',
    passageReference: 'Yakobus 1:5',
    passageText: 'Tetapi apabila di antara kamu ada yang kekurangan hikmat, hendaklah ia memintakannya kepada Allah.',
    devotionalSnippet: 'Hikmat sejati bukan sekadar kepintaran, melainkan kemampuan hidup takut akan Tuhan.'
  },
  {
    word: 'SABAR',
    clue: 'Salah satu buah Roh yang menolong kita menanggung kelemahan sesama.',
    passageReference: 'Galatia 5:22',
    passageText: 'Tetapi buah Roh ialah: kasih, sukacita, damai sejahtera, kesabaran, kemurahan, kebaikan, kesetiaan.',
    devotionalSnippet: 'Kesabaran adalah cerminan kasih Allah yang panjang sabar terhadap kita.'
  },
  {
    word: 'SETIA',
    clue: 'Sifat hamba yang baik yang dipercaya dalam perkara kecil maupun besar.',
    passageReference: 'Matius 25:21',
    passageText: 'Baik sekali perbuatanmu itu, hai hambaku yang baik dan setia; engkau telah setia dalam perkara kecil.',
    devotionalSnippet: 'Kesetiaan dalam hal-hal sederhana setiap hari sangat berharga di mata Tuhan.'
  },
  {
    word: 'YAKUB',
    clue: 'Bapa dari kedua belas suku Israel yang namanya diubah menjadi Israel.',
    passageReference: 'Kejadian 32:28',
    passageText: 'Namamu tidak akan disebutkan lagi Yakub, tetapi Israel, sebab engkau telah bergumul melawan Allah dan manusia.',
    devotionalSnippet: 'Pergumulan bersama Tuhan tidak menghancurkan kita, melainkan membentuk karakter baru.'
  },
  {
    word: 'ESTER',
    clue: 'Ratu Yahudi pemberani yang berpuasa demi keselamatan bangsanya.',
    passageReference: 'Ester 4:14',
    passageText: 'Siapa tahu, mungkin justru untuk saat yang seperti ini engkau beroleh kedudukan sebagai ratu.',
    devotionalSnippet: 'Tuhan menempatkan kita di posisi saat ini dengan tujuan mulia untuk menjadi berkat.'
  },
  {
    word: 'DANIEL',
    clue: 'Nabi yang tetap berdoa tiga kali sehari meski diancam gua singa.',
    passageReference: 'Daniel 6:22',
    passageText: 'Allahku telah mengutus malaikat-Nya untuk mengatupkan mulut singa-singa itu.',
    devotionalSnippet: 'Integritas dan ketekunan doa mendatangkan pembelaan Tuhan yang ajaib.'
  },
  {
    word: 'YOSUA',
    clue: 'Pemimpin penerus Musa yang membawa Israel masuk ke tanah Kanaan.',
    passageReference: 'Yosua 1:9',
    passageText: 'Kuatkan dan teguhkanlah hatimu! Janganlah kecut dan tawar hati, sebab TUHAN, Allahmu, menyertai engkau.',
    devotionalSnippet: 'Keberanian sejati lahir dari keyakinan bahwa Tuhan berjalan bersama kita.'
  },
  {
    word: 'SAMUEL',
    clue: 'Nabi kecil yang menjawab panggilan Tuhan: Berbicaralah, sebab hamba-Mu ini mendengar.',
    passageReference: '1 Samuel 3:10',
    passageText: 'Berbicaralah, sebab hamba-Mu ini mendengar.',
    devotionalSnippet: 'Hati yang peka dan mau mendengar adalah awal dari hidup yang dipakai Tuhan.'
  },
  {
    word: 'PAULUS',
    clue: 'Rasul bagi bangsa-bangsa bukan Yahudi yang menulis banyak surat Perjanjian Baru.',
    passageReference: 'Filipi 4:13',
    passageText: 'Segala perkara dapat kutanggung di dalam Dia yang memberi kekuatan kepadaku.',
    devotionalSnippet: 'Di dalam kelemahan kita, kuasa Kristus justru menjadi sempurna.'
  },
  {
    word: 'TERANG',
    clue: 'Panggilan bagi setiap murid Kristus di tengah dunia yang gelap.',
    passageReference: 'Matius 5:14',
    passageText: 'Kamu adalah terang dunia. Kota yang terletak di atas gunung tidak mungkin tersembunyi.',
    devotionalSnippet: 'Biarlah perbuatan baik dan kasih kita memancarkan terang Kristus bagi orang sekitar.'
  },
  {
    word: 'GARAM',
    clue: 'Perumpamaan Yesus tentang pengaruh positif orang percaya di dunia.',
    passageReference: 'Matius 5:13',
    passageText: 'Kamu adalah garam dunia. Jika garam itu menjadi tawar, dengan apakah ia diasinkan?',
    devotionalSnippet: 'Kehadiran orang percaya seharusnya membawa rasa damai, kejujuran, dan kebaikan.'
  },
  {
    word: 'DOMBA',
    clue: 'Gambaran umat Tuhan yang mengenal suara Gembala Yang Baik.',
    passageReference: 'Yohanes 10:27',
    passageText: 'Domba-domba-Ku mendengarkan suara-Ku dan Aku mengenal mereka dan mereka mengikut Aku.',
    devotionalSnippet: 'Dekat dengan Gembala membuat kita aman dan tidak tersesat.'
  },
  {
    word: 'PUJIAN',
    clue: 'Persembahan bibir yang memuliakan nama Tuhan setiap saat.',
    passageReference: 'Mazmur 34:2',
    passageText: 'Aku hendak memuji TUHAN pada segala waktu; puji-pujian kepada-Nya tetap di dalam mulutku.',
    devotionalSnippet: 'Pujian mengarahkan pandangan kita dari besarnya masalah kepada besarnya Tuhan.'
  },
  {
    word: 'TAUBAT',
    clue: 'Berbalik dari jalan yang salah dan kembali kepada Allah dengan sepenuh hati.',
    passageReference: 'Kisah Para Rasul 3:19',
    passageText: 'Karena itu sadarlah dan bertobatlah, supaya dosamu dihapuskan.',
    devotionalSnippet: 'Anugerah pengampunan Tuhan selalu terbuka bagi hati yang mau berbalik kepada-Nya.'
  },
  {
    word: 'INJIL',
    clue: 'Kabar baik tentang keselamatan di dalam Yesus Kristus.',
    passageReference: 'Roma 1:16',
    passageText: 'Sebab aku mempunyai keyakinan yang kokoh dalam Injil, karena Injil adalah kekuatan Allah yang menyelamatkan.',
    devotionalSnippet: 'Injil adalah kabar sukacita terbesar yang layak dibagikan melalui perkataan dan teladan hidup.'
  },
  {
    word: 'SURGA',
    clue: 'Rumah Bapa yang kekal yang disediakan Kristus bagi orang percaya.',
    passageReference: 'Yohanes 14:2',
    passageText: 'Di rumah Bapa-Ku banyak tempat tinggal. Aku pergi ke situ untuk menyediakan tempat bagimu.',
    devotionalSnippet: 'Pengharapan kekal di surga memberi kita kekuatan untuk tetap setia di bumi.'
  },
  {
    word: 'BAHTRA',
    clue: 'Perahu besar yang dibangun Nuh atas perintah Allah menghadapi air bah.',
    passageReference: 'Kejadian 6:14',
    passageText: 'Buatlah bagimu sebuah bahtera dari kayu gofir.',
    devotionalSnippet: 'Ketaatan Nuh meski belum melihat hujan mengajarkan arti iman yang sejati.'
  },
  {
    word: 'KANAAN',
    clue: 'Tanah perjanjian yang berlimpah susu dan madu bagi umat Israel.',
    passageReference: 'Keluaran 3:8',
    passageText: 'Untuk menuntun mereka keluar dari negeri itu ke suatu negeri yang baik dan luas, yang berlimpah-limpah susu dan madunya.',
    devotionalSnippet: 'Janji Tuhan tidak pernah gagal bagi umat yang percaya dan melangkah bersama-Nya.'
  },
  {
    word: 'YORDAN',
    clue: 'Sungai tempat Yesus dibaptis oleh Yohanes Pembaptis.',
    passageReference: 'Matius 3:13',
    passageText: 'Maka datanglah Yesus dari Galilea ke Yordan kepada Yohanes untuk dibaptis olehnya.',
    devotionalSnippet: 'Baptisan melambangkan ketaatan dan permulaan hidup baru bersama Kristus.'
  },
  {
    word: 'BETEL',
    clue: 'Tempat Yakub bermimpi melihat tangga ke surga, berarti Rumah Allah.',
    passageReference: 'Kejadian 28:19',
    passageText: 'Ia menamai tempat itu Betel; dahulu nama kota itu Lus.',
    devotionalSnippet: 'Di mana pun kita berada, hadirat Tuhan dapat menyapa dan menguatkan kita.'
  },
  {
    word: 'MAZMUR',
    clue: 'Kitab nyanyian, doa, dan pujian yang banyak ditulis oleh Raja Daud.',
    passageReference: 'Mazmur 23:1',
    passageText: 'TUHAN adalah gembalaku, takkan kekurangan aku.',
    devotionalSnippet: 'Kitab Mazmur mengajarkan kita jujur membawa suka maupun duka ke hadapan Tuhan.'
  },
  {
    word: 'AMSAL',
    clue: 'Kitab kumpulan pepatah hikmat untuk menuntun hidup yang bijaksana.',
    passageReference: 'Amsal 3:5',
    passageText: 'Percayalah kepada TUHAN dengan segenap hatimu, dan janganlah bersandar kepada pengertianmu sendiri.',
    devotionalSnippet: 'Hikmat praktis firman Tuhan menjaga langkah kita dari keputusan yang tergesa-gesa.'
  },
  {
    word: 'WAHYU',
    clue: 'Kitab terakhir Alkitab yang ditulis Rasul Yohanes di Pulau Patmos.',
    passageReference: 'Wahyu 21:4',
    passageText: 'Dan Ia akan menghapus segala air mata dari mata mereka, dan maut tidak akan ada lagi.',
    devotionalSnippet: 'Akhir kisah orang percaya adalah kemenangan dan sukacita kekal bersama Kristus.'
  },
  {
    word: 'MARTA',
    clue: 'Saudari Maria dan Lazarus di Betania yang sibuk melayani tamu.',
    passageReference: 'Lukas 10:41-42',
    passageText: 'Marta, Marta, engkau kuatir dan menyusahkan diri dengan banyak perkara, tetapi hanya satu saja yang perlu.',
    devotionalSnippet: 'Pelayanan yang terbaik selalu lahir dari waktu teduh duduk di kaki Yesus.'
  },
  {
    word: 'MARIA',
    clue: 'Ibu Yesus yang dengan rendah hati menjawab: jadilah padaku menurut perkataanmu.',
    passageReference: 'Lukas 1:38',
    passageText: 'Sesungguhnya aku ini adalah hamba Tuhan; jadilah padaku menurut perkataanmu itu.',
    devotionalSnippet: 'Penyerahan diri yang tulus membuka jalan bagi karya Allah yang luar biasa.'
  },
  {
    word: 'DEBORA',
    clue: 'Nabiah dan hakim perempuan pemberani yang memimpin bangsa Israel.',
    passageReference: 'Hakim-hakim 4:4',
    passageText: 'Pada waktu itu Debora, seorang nabiah, isteri Lapidot, memerintah sebagai hakim atas orang Israel.',
    devotionalSnippet: 'Tuhan memanggil dan memperlengkapi siapa saja yang bersedia taat untuk memimpin umat-Nya.'
  },
  {
    word: 'GIDEON',
    clue: 'Hakim Israel yang mengalahkan Midian hanya dengan 300 orang pilihan.',
    passageReference: 'Hakim-hakim 7:7',
    passageText: 'Dengan ketiga ratus orang yang menghirup itu akan Kuselamatkan kamu.',
    devotionalSnippet: 'Kemenangan bukan ditentukan oleh jumlah atau kekuatan kita, melainkan penyertaan Tuhan.'
  },
  {
    word: 'JEMAAT',
    clue: 'Persekutuan orang-orang percaya sebagai tubuh Kristus di bumi.',
    passageReference: '1 Korintus 12:27',
    passageText: 'Kamu semua adalah tubuh Kristus dan kamu masing-masing adalah anggotanya.',
    devotionalSnippet: 'Kita dipanggil untuk saling menopang, bertumbuh, dan melayani bersama dalam persekutuan.'
  }
];

// 60 Soal Kuis Tangga Iman (15 TOKOH, 15 MUKJIZAT, 15 KISAH_RASUL, 15 AMSAL)
export const SEED_TRIVIA_QUESTIONS: TriviaCatalogItem[] = [
  // ======================== 1. TOKOH (15) ========================
  {
    category: 'TOKOH',
    question: 'Siapakah tokoh Alkitab yang mengalahkan raksasa Goliat hanya dengan umban dan sebuah batu licin?',
    options: ['Saul', 'Daud', 'Salomo', 'Yonatan'],
    correctAnswer: 'Daud',
    passageReference: '1 Samuel 17:49-50',
    explanation: 'Daud, seorang gembala muda, mengandalkan nama TUHAN semesta alam saat menghadapi Goliat dan meraih kemenangan gemilang.',
    points: 15
  },
  {
    category: 'TOKOH',
    question: 'Siapakah nabi yang diangkat ke surga dalam angin badai dengan kereta berapi dan kuda berapi?',
    options: ['Elia', 'Elisa', 'Yesaya', 'Yeremia'],
    correctAnswer: 'Elia',
    passageReference: '2 Raja-raja 2:11',
    explanation: 'Nabi Elia diangkat ke surga tanpa mengalami kematian biasa, disaksikan langsung oleh Elisa muridnya.',
    points: 15
  },
  {
    category: 'TOKOH',
    question: 'Siapakah nama ratu Yahudi yang memberanikan diri menghadap raja demi menyelamatkan bangsanya dari kebinasaan?',
    options: ['Rut', 'Ester', 'Debora', 'Ribka'],
    correctAnswer: 'Ester',
    passageReference: 'Ester 4:14-16',
    explanation: 'Ratu Ester dengan perkataan legendaris "Kalau terpaksa aku mati, biarlah aku mati", berpuasa dan menyelamatkan bangsanya.',
    points: 15
  },
  {
    category: 'TOKOH',
    question: 'Siapakah bapa orang beriman yang rela pergi meninggalkan negerinya menuju tanah yang dijanjikan Allah?',
    options: ['Nuh', 'Abraham', 'Ishak', 'Yakub'],
    correctAnswer: 'Abraham',
    passageReference: 'Kejadian 12:1-4',
    explanation: 'Abraham taat berangkat ketika Allah memanggilnya keluar dari Ur-Kasdim menuju Kanaan.',
    points: 15
  },
  {
    category: 'TOKOH',
    question: 'Siapakah perempuan Moab yang setia mengikuti mertuanya Naomi dan berkata "bangsamulah bangsaku dan Allahmulah Allahku"?',
    options: ['Orpa', 'Rut', 'Hana', 'Rahab'],
    correctAnswer: 'Rut',
    passageReference: 'Rut 1:16',
    explanation: 'Kesetiaan Rut kepada Naomi dan Allah Israel menjadikannya bagian dari garis keturunan Raja Daud dan Yesus Kristus.',
    points: 15
  },
  {
    category: 'TOKOH',
    question: 'Siapakah raja Israel yang terkenal paling bijaksana dan membangun Bait Suci pertama di Yerusalem?',
    options: ['Daud', 'Saul', 'Salomo', 'Yosia'],
    correctAnswer: 'Salomo',
    passageReference: '1 Raja-raja 3:9-12',
    explanation: 'Raja Salomo meminta hati yang paham menimbang perkara, dan Allah mengaruniakan hikmat yang tiada bandingnya.',
    points: 15
  },
  {
    category: 'TOKOH',
    question: 'Siapakah nabi yang ditelan ikan besar selama tiga hari tiga malam karena melarikan diri dari panggilan ke Niniwe?',
    options: ['Amos', 'Yunus', 'Mikha', 'Nahum'],
    correctAnswer: 'Yunus',
    passageReference: 'Yunus 1:17',
    explanation: 'Dari dalam perut ikan, Yunus berdoa dan bertobat, lalu Allah mengutusnya kembali memberitakan pertobatan di Niniwe.',
    points: 15
  },
  {
    category: 'TOKOH',
    question: 'Siapakah tokoh Perjanjian Lama yang tetap sabar dan tidak mengutuki Allah meskipun kehilangan harta, anak-anak, dan kesehatannya?',
    options: ['Ayub', 'Yusuf', 'Daniel', 'Nehemia'],
    correctAnswer: 'Ayub',
    passageReference: 'Ayub 1:21-22',
    explanation: 'Ayub tetap setia dan berkata: "TUHAN yang memberi, TUHAN yang mengambil, terpujilah nama TUHAN!"',
    points: 15
  },
  {
    category: 'TOKOH',
    question: 'Siapakah pemimpin yang memimpin pembangunan kembali tembok kota Yerusalem dalam waktu 52 hari?',
    options: ['Ezra', 'Nehemia', 'Zerubabel', 'Hagai'],
    correctAnswer: 'Nehemia',
    passageReference: 'Nehemia 6:15',
    explanation: 'Nehemia, juru minuman raja yang berbeban bagi Yerusalem, memimpin umat membangun kembali tembok dengan doa dan kerja sama.',
    points: 15
  },
  {
    category: 'TOKOH',
    question: 'Siapakah pemungut cukai bertubuh pendek di Yerikho yang memanjat pohon ara demi melihat Yesus?',
    options: ['Matius', 'Zakeus', 'Bartimeus', 'Nikodemus'],
    correctAnswer: 'Zakeus',
    passageReference: 'Lukas 19:2-4',
    explanation: 'Perjumpaan Zakeus dengan Yesus mengubah hidupnya total sehingga ia bertobat dan mengembalikan harta yang diambilnya.',
    points: 15
  },
  {
    category: 'TOKOH',
    question: 'Siapakah murid Yesus yang mula-mula ragu akan kebangkitan Yesus sebelum melihat bekas paku di tangan-Nya?',
    options: ['Filipus', 'Tomas', 'Andreas', 'Bartolomeus'],
    correctAnswer: 'Tomas',
    passageReference: 'Yohanes 20:24-28',
    explanation: 'Ketika Yesus menampakkan diri, Tomas percaya dan mengaku: "Ya Tuhanku dan Allahku!"',
    points: 15
  },
  {
    category: 'TOKOH',
    question: 'Siapakah hakim Israel yang sangat kuat namun kekuatannya terletak pada ikrar nazir di rambutnya?',
    options: ['Gideon', 'Simson', 'Yefta', 'Otniel'],
    correctAnswer: 'Simson',
    passageReference: 'Hakim-hakim 16:17',
    explanation: 'Simson adalah seorang nazir Allah sejak lahir; kekuatannya berasal dari Roh TUHAN yang menyertainya.',
    points: 15
  },
  {
    category: 'TOKOH',
    question: 'Siapakah ibu dari Nabi Samuel yang tekun berdoa di Silo memohon seorang anak laki-laki kepada TUHAN?',
    options: ['Sara', 'Hana', 'Rahel', 'Elisabet'],
    correctAnswer: 'Hana',
    passageReference: '1 Samuel 1:10-20',
    explanation: 'Hana menepati nazarnya dengan menyerahkan Samuel untuk melayani TUHAN seumur hidup di kemah suci.',
    points: 15
  },
  {
    category: 'TOKOH',
    question: 'Siapakah tokoh yang menjual hak kesulungannya hanya demi semangkuk masakan kacang merah?',
    options: ['Yakub', 'Esau', 'Ruben', 'Yehuda'],
    correctAnswer: 'Esau',
    passageReference: 'Kejadian 25:33-34',
    explanation: 'Esau memandang ringan hak kesulungan demi kepuasan sesaat — pelajaran agar kita menghargai hal-hal rohani.',
    points: 15
  },
  {
    category: 'TOKOH',
    question: 'Siapakah orang Farisi yang datang menemui Yesus pada waktu malam untuk bertanya tentang lahir baru?',
    options: ['Gamaliel', 'Nikodemus', 'Kayafas', 'Yusuf dari Arimatea'],
    correctAnswer: 'Nikodemus',
    passageReference: 'Yohanes 3:1-3',
    explanation: 'Kepada Nikodemus, Yesus mengajarkan tentang kelahiran baru dari air dan Roh serta kasih Allah dalam Yohanes 3:16.',
    points: 15
  },

  // ======================== 2. MUKJIZAT (15) ========================
  {
    category: 'MUKJIZAT',
    question: 'Di kota manakah Yesus mengadakan mukjizat pertama-Nya dengan mengubah air menjadi anggur?',
    options: ['Yerusalem', 'Kapernaum', 'Kana di Galilea', 'Nazaret'],
    correctAnswer: 'Kana di Galilea',
    passageReference: 'Yohanes 2:11',
    explanation: 'Mukjizat di pesta pernikahan Kana di Galilea adalah tanda pertama di mana Yesus menyatakan kemuliaan-Nya.',
    points: 15
  },
  {
    category: 'MUKJIZAT',
    question: 'Berapakah bekal awal yang diperbanyak Yesus untuk memberi makan lima ribu orang laki-laki?',
    options: ['5 roti dan 2 ikan', '7 roti dan beberapa ikan kecil', '3 roti dan 1 ikan', '12 bakul roti'],
    correctAnswer: '5 roti dan 2 ikan',
    passageReference: 'Matius 14:17-21',
    explanation: 'Dari bekal kecil seorang anak yaitu 5 roti jelai dan 2 ikan, Yesus memberi makan ribuan orang bahkan bersisa 12 bakul.',
    points: 15
  },
  {
    category: 'MUKJIZAT',
    question: 'Siapakah sahabat Yesus yang dibangkitkan dari kematian setelah empat hari berada di dalam kubur?',
    options: ['Zakeus', 'Lazarus', 'Bartimeus', 'Yairus'],
    correctAnswer: 'Lazarus',
    passageReference: 'Yohanes 11:43-44',
    explanation: 'Yesus berseru: "Lazarus, marilah ke luar!" membuktikan bahwa Dialah kebangkitan dan hidup.',
    points: 15
  },
  {
    category: 'MUKJIZAT',
    question: 'Laut apakah yang dibelah Allah melalui tongkat Musa sehingga bangsa Israel berjalan di tanah kering?',
    options: ['Laut Mati', 'Laut Teberau (Laut Merah)', 'Danau Galilea', 'Laut Tengah'],
    correctAnswer: 'Laut Teberau (Laut Merah)',
    passageReference: 'Keluaran 14:21-22',
    explanation: 'Allah membelah Laut Teberau sepanjang malam sehingga Israel selamat dari kejaran pasukan Firaun.',
    points: 15
  },
  {
    category: 'MUKJIZAT',
    question: 'Berapa lama perempuan yang menderita pendarahan sakit sebelum sembuh saat menjamah jumbai jubah Yesus?',
    options: ['7 tahun', '12 tahun', '18 tahun', '38 tahun'],
    correctAnswer: '12 tahun',
    passageReference: 'Markus 5:25-29',
    explanation: 'Dengan iman yang teguh ia menjamah jubah Yesus dan seketika itu juga sembuh dari sakitnya.',
    points: 15
  },
  {
    category: 'MUKJIZAT',
    question: 'Dari sepuluh orang kusta yang disembuhkan Yesus, berapa orangkah yang kembali untuk mengucap syukur?',
    options: ['1 orang', '3 orang', '5 orang', '9 orang'],
    correctAnswer: '1 orang',
    passageReference: 'Lukas 17:15-17',
    explanation: 'Hanya satu orang — seorang Samaria — yang kembali tersungkur mengucap syukur kepada Yesus.',
    points: 15
  },
  {
    category: 'MUKJIZAT',
    question: 'Siapakah panglima tentara Aram yang sembuh dari penyakit kusta setelah mandi tujuh kali di Sungai Yordan?',
    options: ['Benhadad', 'Naaman', 'Hazael', 'Gehazi'],
    correctAnswer: 'Naaman',
    passageReference: '2 Raja-raja 5:14',
    explanation: 'Ketika Naaman merendahkan hati dan taat pada perkataan Nabi Elisa, kulitnya pulih seperti kulit seorang anak kecil.',
    points: 15
  },
  {
    category: 'MUKJIZAT',
    question: 'Tembok kota manakah yang runtuh setelah dikelilingi bangsa Israel selama tujuh hari sambil meniup sangkakala?',
    options: ['Ai', 'Yerikho', 'Hebron', 'Betel'],
    correctAnswer: 'Yerikho',
    passageReference: 'Yosua 6:20',
    explanation: 'Karena iman dan ketaatan umat Israel pada strategi Tuhan, tembok Yerikho yang kokoh runtuh.',
    points: 15
  },
  {
    category: 'MUKJIZAT',
    question: 'Di kolam manakah Yesus menyembuhkan seorang lumpuh yang sudah sakit selama 38 tahun?',
    options: ['Kolam Siloam', 'Kolam Betesda', 'Sungai Yordan', 'Danau Genesaret'],
    correctAnswer: 'Kolam Betesda',
    passageReference: 'Yohanes 5:2-9',
    explanation: 'Yesus berkata: "Bangunlah, angkatlah tilammu dan berjalanlah," dan seketika itu juga orang itu sembuh.',
    points: 15
  },
  {
    category: 'MUKJIZAT',
    question: 'Siapakah pengemis buta di pinggir jalan Yerikho yang berseru "Yesus, Anak Daud, kasihanilah aku!" lalu dicelikkan matanya?',
    options: ['Lazarus', 'Bartimeus', 'Malkhus', 'Kornelius'],
    correctAnswer: 'Bartimeus',
    passageReference: 'Markus 10:46-52',
    explanation: 'Yesus memuji iman Bartimeus dan memulihkan penglihatannya sehingga ia langsung mengikut Yesus.',
    points: 15
  },
  {
    category: 'MUKJIZAT',
    question: 'Bagaimana keempat sahabat membawa seorang lumpuh agar bisa sampai ke hadapan Yesus di Kapernaum?',
    options: ['Lewat pintu belakang', 'Membongkar atap rumah dan menurunkannya', 'Menunggu di luar kota', 'Menggunakan perahu'],
    correctAnswer: 'Membongkar atap rumah dan menurunkannya',
    passageReference: 'Markus 2:4-5',
    explanation: 'Melihat iman para sahabat itu, Yesus mengampuni dosa dan menyembuhkan orang lumpuh tersebut.',
    points: 15
  },
  {
    category: 'MUKJIZAT',
    question: 'Siapakah murid Yesus yang sempat berjalan di atas air mendekati Yesus di tengah badai Danau Galilea?',
    options: ['Yohanes', 'Yakobus', 'Petrus', 'Andreas'],
    correctAnswer: 'Petrus',
    passageReference: 'Matius 14:28-31',
    explanation: 'Selama memandang Yesus, Petrus berjalan di atas air; saat mulai takut melihat gelombang, Yesus segera mengulurkan tangan menolongnya.',
    points: 15
  },
  {
    category: 'MUKJIZAT',
    question: 'Siapakah tiga sahabat Daniel yang tetap selamat tidak terbakar sedikit pun di dalam perapian yang menyala-nyala?',
    options: ['Sadrakh, Mesakh, dan Abednego', 'Ruben, Simeon, dan Lewi', 'Sem, Ham, dan Yafet', 'Petrus, Yakobus, dan Yohanes'],
    correctAnswer: 'Sadrakh, Mesakh, dan Abednego',
    passageReference: 'Daniel 3:25-27',
    explanation: 'Mereka menolak menyembah patung emas, dan Tuhan sendiri hadir menyertai mereka di tengah perapian.',
    points: 15
  },
  {
    category: 'MUKJIZAT',
    question: 'Anak perempuan kepala rumah ibadat siapakah yang dibangkitkan Yesus dengan perkataan "Talita kum"?',
    options: ['Yairus', 'Nikodemus', 'Kornelius', 'Zakharia'],
    correctAnswer: 'Yairus',
    passageReference: 'Markus 5:41-42',
    explanation: '"Talita kum" berarti "Hai anak, Aku berkata kepadamu, bangunlah!" dan anak Yairus seketika bangkit.',
    points: 15
  },
  {
    category: 'MUKJIZAT',
    question: 'Di gunung manakah Nabi Elia berdoa sehingga api TUHAN turun dari langit menyambar korban bakaran di hadapan nabi-nabi Baal?',
    options: ['Gunung Sinai', 'Gunung Karmel', 'Gunung Hermon', 'Gunung Zaitun'],
    correctAnswer: 'Gunung Karmel',
    passageReference: '1 Raja-raja 18:36-39',
    explanation: 'Mukjizat api dari langit di Gunung Karmel membuktikan kepada seluruh Israel bahwa TUHAN sajalah Allah yang hidup.',
    points: 15
  },

  // ======================== 3. KISAH RASUL (15) ========================
  {
    category: 'KISAH_RASUL',
    question: 'Pada hari raya apakah Roh Kudus dicurahkan ke atas para murid di Yerusalem dengan lidah-lidah seperti nyala api?',
    options: ['Paskah', 'Pentakosta', 'Pondok Daun', 'Purim'],
    correctAnswer: 'Pentakosta',
    passageReference: 'Kisah Para Rasul 2:1-4',
    explanation: 'Hari Pentakosta menandai lahirnya gereja mula-mula saat Roh Kudus memenuhi para rasul dan memberi mereka keberanian bersaksi.',
    points: 15
  },
  {
    category: 'KISAH_RASUL',
    question: 'Di manakah murid-murid Yesus untuk pertama kalinya disebut sebagai "Kristen"?',
    options: ['Antiokhia', 'Roma', 'Efesus', 'Korintus'],
    correctAnswer: 'Antiokhia',
    passageReference: 'Kisah Para Rasul 11:26',
    explanation: 'Jemaat di Antiokhia hidup begitu meneladani Kristus sehingga masyarakat sekitar untuk pertama kalinya menyebut mereka "Kristen".',
    points: 15
  },
  {
    category: 'KISAH_RASUL',
    question: 'Siapakah martir Kristen pertama yang dirajam batu sambil berdoa mengampuni orang-orang yang melemparinya?',
    options: ['Filipus', 'Stefanus', 'Barnabas', 'Yakobus'],
    correctAnswer: 'Stefanus',
    passageReference: 'Kisah Para Rasul 7:59-60',
    explanation: 'Stefanus penuh Roh Kudus dan meneladani kasih Kristus dengan mendoakan pengampunan bagi para penganiayanya.',
    points: 15
  },
  {
    category: 'KISAH_RASUL',
    question: 'Di jalan menuju kota manakah Saulus mengalami perjumpaan dengan cahaya dari langit dan suara Yesus?',
    options: ['Yerusalem', 'Damsyik', 'Tarsus', 'Kaisarea'],
    correctAnswer: 'Damsyik',
    passageReference: 'Kisah Para Rasul 9:3-6',
    explanation: 'Perjumpaan di jalan menuju Damsyik mengubah Saulus si penganiaya jemaat menjadi Rasul Paulus yang gigih memberitakan Injil.',
    points: 15
  },
  {
    category: 'KISAH_RASUL',
    question: 'Siapakah perwira pasukan Italia di Kaisarea yang menjadi orang bukan Yahudi pertama menerima Roh Kudus melalui pelayanan Petrus?',
    options: ['Kornelius', 'Feliks', 'Festus', 'Yulius'],
    correctAnswer: 'Kornelius',
    passageReference: 'Kisah Para Rasul 10:1-48',
    explanation: 'Melalui keluarga Kornelius, gereja mula-mula menyaksikan bahwa keselamatan dari Allah terbuka bagi segala bangsa.',
    points: 15
  },
  {
    category: 'KISAH_RASUL',
    question: 'Apa yang dilakukan Paulus dan Silas pada tengah malam di dalam penjara Filipi sebelum gempa bumi melepaskan belenggu mereka?',
    options: ['Tidur nyenyak', 'Berdoa dan menyanyikan puji-pujian', 'Berdebat dengan kepala penjara', 'Menulis surat'],
    correctAnswer: 'Berdoa dan menyanyikan puji-pujian',
    passageReference: 'Kisah Para Rasul 16:25-26',
    explanation: 'Pujian di tengah penderitaan membuka jalan bagi pertobatan kepala penjara Filipi beserta seluruh keluarganya.',
    points: 15
  },
  {
    category: 'KISAH_RASUL',
    question: 'Siapakah yang dipilih menggantikan Yudas Iskariot untuk melengkapi jumlah kedua belas rasul?',
    options: ['Barnabas', 'Matias', 'Silas', 'Timotius'],
    correctAnswer: 'Matias',
    passageReference: 'Kisah Para Rasul 1:26',
    explanation: 'Setelah berdoa bersama, undian jatuh kepada Matias untuk bergabung dengan kesebelas rasul lainnya.',
    points: 15
  },
  {
    category: 'KISAH_RASUL',
    question: 'Di gerbang Bait Allah bernama apakah Petrus dan Yohanes menyembuhkan seorang lumpuh sejak lahir?',
    options: ['Gerbang Domba', 'Gerbang Indah', 'Gerbang Timur', 'Gerbang Air'],
    correctAnswer: 'Gerbang Indah',
    passageReference: 'Kisah Para Rasul 3:2-7',
    explanation: 'Petrus berkata: "Emas dan perak tidak ada padaku, tetapi apa yang kupunyai kuberikan kepadamu: Demi nama Yesus Kristus, berjalanlah!"',
    points: 15
  },
  {
    category: 'KISAH_RASUL',
    question: 'Siapakah penjual kain ungu dari Tiatira yang hatinya dibuka Tuhan untuk menerima Injil dari Paulus di Filipi?',
    options: ['Priskila', 'Lidia', 'Dorkas', 'Febe'],
    correctAnswer: 'Lidia',
    passageReference: 'Kisah Para Rasul 16:14-15',
    explanation: 'Lidia dan seisi rumahnya dibaptis, lalu ia membuka rumahnya menjadi tempat persekutuan jemaat mula-mula di Filipi.',
    points: 15
  },
  {
    category: 'KISAH_RASUL',
    question: 'Siapakah perempuan di Yope yang terkenal banyak berbuat baik dan menjahit pakaian bagi para janda lalu dibangkitkan Petrus?',
    options: ['Lidia', 'Tabita (Dorkas)', 'Maria', 'Priskila'],
    correctAnswer: 'Tabita (Dorkas)',
    passageReference: 'Kisah Para Rasul 9:36-41',
    explanation: 'Pelayanan kasih Tabita sangat berdampak bagi jemaat Yope; kebangkitannya membuat banyak orang percaya kepada Tuhan.',
    points: 15
  },
  {
    category: 'KISAH_RASUL',
    question: 'Siapakah penginjil yang dibimbing Roh Kudus menjelaskan Kitab Yesaya dan membaptis sida-sida dari Etiopia?',
    options: ['Stefanus', 'Filipus', 'Petrus', 'Barnabas'],
    correctAnswer: 'Filipus',
    passageReference: 'Kisah Para Rasul 8:26-38',
    explanation: 'Ketaatan Filipus terhadap tuntunan Roh membawa kabar baik Injil sampai ke benua Afrika.',
    points: 15
  },
  {
    category: 'KISAH_RASUL',
    question: 'Siapakah penulis Kitab Kisah Para Rasul yang juga menulis salah satu dari keempat Kitab Injil?',
    options: ['Matius', 'Markus', 'Lukas', 'Yohanes'],
    correctAnswer: 'Lukas',
    passageReference: 'Kisah Para Rasul 1:1',
    explanation: 'Tabib Lukas menulis Injil Lukas dan Kisah Para Rasul kepada Teofilus untuk mencatat karya Yesus dan Roh Kudus.',
    points: 15
  },
  {
    category: 'KISAH_RASUL',
    question: 'Siapakah pasangan suami istri pembuat kemah yang menjadi rekan sekerja setia Rasul Paulus di Korintus dan Efesus?',
    options: ['Ananias dan Safira', 'Akwila dan Priskila', 'Zakharia dan Elisabet', 'Yusuf dan Maria'],
    correctAnswer: 'Akwila dan Priskila',
    passageReference: 'Kisah Para Rasul 18:2-3',
    explanation: 'Akwila dan Priskila melayani bersama Paulus dan turut membimbing Apolos mengenal jalan Allah lebih teliti.',
    points: 15
  },
  {
    category: 'KISAH_RASUL',
    question: 'Di pulau manakah Rasul Paulus terdampar setelah kapal karam dan dipatuk ular beludak namun tetap selamat?',
    options: ['Siprus', 'Kreta', 'Malta', 'Patmos'],
    correctAnswer: 'Malta',
    passageReference: 'Kisah Para Rasul 28:1-6',
    explanation: 'Di Pulau Malta, Tuhan melindungi Paulus dari bisa ular dan memakainya menyembuhkan banyak penduduk pulau itu.',
    points: 15
  },
  {
    category: 'KISAH_RASUL',
    question: 'Berapa kira-kira jumlah orang yang memberi diri dibaptis pada hari Pentakosta setelah khotbah pertama Petrus?',
    options: ['300 orang', '1.000 orang', '3.000 orang', '5.000 orang'],
    correctAnswer: '3.000 orang',
    passageReference: 'Kisah Para Rasul 2:41',
    explanation: 'Kuasa Roh Kudus bekerja luar biasa melalui pemberitaan firman sehingga sekitar 3.000 jiwa bertobat dalam satu hari.',
    points: 15
  },

  // ======================== 4. AMSAL (15) ========================
  {
    category: 'AMSAL',
    question: 'Menurut Amsal 1:7, apakah permulaan dari segala pengetahuan?',
    options: ['Kekayaan dan hikmat', 'Takut akan TUHAN', 'Rajin membaca Taurat', 'Pengalaman hidup'],
    correctAnswer: 'Takut akan TUHAN',
    passageReference: 'Amsal 1:7',
    explanation: 'Takut akan TUHAN adalah dasar dan fondasi sejati untuk memperoleh hikmat dan pengertian yang benar.',
    points: 15
  },
  {
    category: 'AMSAL',
    question: 'Apakah yang dikatakan Amsal 15:1 mengenai jawaban yang dapat meredakan kegeraman?',
    options: ['Jawaban yang lemah lembut', 'Jawaban yang tegas', 'Diam tanpa kata', 'Jawaban yang cepat'],
    correctAnswer: 'Jawaban yang lemah lembut',
    passageReference: 'Amsal 15:1',
    explanation: '"Jawaban yang lemah lembut meredakan kegeraman, tetapi perkataan yang pedas membangkitkan marah."',
    points: 15
  },
  {
    category: 'AMSAL',
    question: 'Menurut Amsal 4:23, apakah yang harus kita jaga dengan segala kewaspadaan karena dari situlah terpancar kehidupan?',
    options: ['Harta benda', 'Hati', 'Nama baik', 'Kesehatan fisik'],
    correctAnswer: 'Hati',
    passageReference: 'Amsal 4:23',
    explanation: 'Hati adalah pusat pikiran, motivasi, dan perasaan kita; menjaganya tetap murni menjaga arah seluruh hidup kita.',
    points: 15
  },
  {
    category: 'AMSAL',
    question: 'Menurut Amsal 17:22, apakah yang dikatakan sebagai "obat yang manjur"?',
    options: ['Tidur yang cukup', 'Hati yang gembira', 'Makanan sehat', 'Harta yang melimpah'],
    correctAnswer: 'Hati yang gembira',
    passageReference: 'Amsal 17:22',
    explanation: '"Hati yang gembira adalah obat yang manjur, tetapi semangat yang patah mengeringkan tulang."',
    points: 15
  },
  {
    category: 'AMSAL',
    question: 'Hewan kecil apakah yang dijadikan teladan ketekunan bekerja bagi si pemalas dalam Amsal 6:6?',
    options: ['Lebah', 'Semut', 'Burung pipit', 'Belalang'],
    correctAnswer: 'Semut',
    passageReference: 'Amsal 6:6-8',
    explanation: 'Semut rajin mempersiapkan makanannya pada musim panas tanpa perlu diperintah — teladan disiplin dan kerja keras.',
    points: 15
  },
  {
    category: 'AMSAL',
    question: 'Menurut Amsal 3:5, kepada siapakah kita harus percaya dengan segenap hati dan tidak bersandar pada pengertian sendiri?',
    options: ['Kepada sesama', 'Kepada TUHAN', 'Kepada pengalaman', 'Kepada pemimpin'],
    correctAnswer: 'Kepada TUHAN',
    passageReference: 'Amsal 3:5-6',
    explanation: 'Ketika kita mengakui TUHAN dalam segala laku kita, Ia sendiri yang akan meluruskan jalan kita.',
    points: 15
  },
  {
    category: 'AMSAL',
    question: 'Menurut Amsal 16:18, apakah yang mendahului kehancuran dan kejatuhan?',
    options: ['Kemiskinan', 'Kecongkakan dan tinggi hati', 'Kesibukan', 'Keraguan'],
    correctAnswer: 'Kecongkakan dan tinggi hati',
    passageReference: 'Amsal 16:18',
    explanation: 'Kesombongan membutakan kita dari koreksi, sedangkan kerendahan hati mendahului kehormatan.',
    points: 15
  },
  {
    category: 'AMSAL',
    question: 'Menurut Amsal 22:1, apakah yang lebih berharga daripada kekayaan besar?',
    options: ['Nama baik', 'Jabatan tinggi', 'Rumah mewah', 'Kepopuleran'],
    correctAnswer: 'Nama baik',
    passageReference: 'Amsal 22:1',
    explanation: 'Integritas dan nama baik lebih berharga daripada emas dan perak.',
    points: 15
  },
  {
    category: 'AMSAL',
    question: 'Menurut Amsal 17:17, bagaimana sikap seorang sahabat sejati?',
    options: ['Menaruh kasih setiap waktu', 'Hanya hadir saat senang', 'Selalu setuju dalam segala hal', 'Memberi hadiah mahal'],
    correctAnswer: 'Menaruh kasih setiap waktu',
    passageReference: 'Amsal 17:17',
    explanation: '"Seorang sahabat menaruh kasih setiap waktu, dan menjadi seorang saudara dalam kesukaran."',
    points: 15
  },
  {
    category: 'AMSAL',
    question: 'Menurut Amsal 10:12, kebencian menimbulkan pertengkaran, tetapi apakah yang menutupi segala pelanggaran?',
    options: ['Waktu', 'Kasih', 'Uang', 'Hukuman'],
    correctAnswer: 'Kasih',
    passageReference: 'Amsal 10:12',
    explanation: 'Kasih mendorong kita untuk mengampuni dan memulihkan relasi, bukan memperbesar konflik.',
    points: 15
  },
  {
    category: 'AMSAL',
    question: 'Menurut Amsal 27:17, "Besi menajamkan besi, orang menajamkan..."?',
    options: ['Pikirannya', 'Sesamanya', 'Pedangnya', 'Ucapannya'],
    correctAnswer: 'Sesamanya',
    passageReference: 'Amsal 27:17',
    explanation: 'Persekutuan yang sehat membuat jemaat saling meneguhkan, menasihati, dan bertumbuh bersama.',
    points: 15
  },
  {
    category: 'AMSAL',
    question: 'Menurut Amsal 18:21, hidup dan mati dikuasai oleh bagian tubuh apakah?',
    options: ['Tangan', 'Lidah', 'Mata', 'Kaki'],
    correctAnswer: 'Lidah',
    passageReference: 'Amsal 18:21',
    explanation: 'Perkataan kita bisa membangun dan menghidupkan semangat orang lain, atau sebaliknya melukai.',
    points: 15
  },
  {
    category: 'AMSAL',
    question: 'Menurut Amsal 22:6, jika orang muda dididik menurut jalan yang patut baginya, apakah yang terjadi pada masa tuanya?',
    options: ['Ia akan menjadi kaya', 'Ia tidak akan menyimpang dari pada jalan itu', 'Ia akan menjadi raja', 'Ia tidak akan sakit'],
    correctAnswer: 'Ia tidak akan menyimpang dari pada jalan itu',
    passageReference: 'Amsal 22:6',
    explanation: 'Pendidikan iman dan karakter sejak dini menjadi fondasi kokoh seumur hidup.',
    points: 15
  },
  {
    category: 'AMSAL',
    question: 'Menurut Amsal 11:25, "Siapa banyak memberi berkat, diberi kelimpahan, siapa memberi minum..."?',
    options: ['Akan dipuji orang', 'Ia sendiri akan diberi minum', 'Akan menjadi pemimpin', 'Tidak akan lelah'],
    correctAnswer: 'Ia sendiri akan diberi minum',
    passageReference: 'Amsal 11:25',
    explanation: 'Kemurahan hati mendatangkan berkat timbal balik dari Tuhan dalam hidup kita.',
    points: 15
  },
  {
    category: 'AMSAL',
    question: 'Menurut Amsal 31:30, kemolekan adalah bohong dan kecantikan adalah sia-sia, tetapi istri yang bagaimanakah yang dipuji-puji?',
    options: ['Yang paling kaya', 'Yang takut akan TUHAN', 'Yang paling terkenal', 'Yang paling pandai berbicara'],
    correctAnswer: 'Yang takut akan TUHAN',
    passageReference: 'Amsal 31:30',
    explanation: 'Kecantikan sejati yang abadi adalah hati yang takut akan TUHAN dan berbuah kebaikan.',
    points: 15
  }
];
