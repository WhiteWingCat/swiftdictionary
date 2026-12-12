/* U3.7 Malay Dictionary — curated derivational families and newly searchable headwords.
 * Original AI-assisted draft content; Malaysian Standard Malay editorial review pending.
 * Keep inflection, clitics and merely related vocabulary out of derivational families.
 */
(() => {
  "use strict";
  const dictionary = window.SWIFT_MALAY_DICTIONARY;
  if (!Array.isArray(dictionary)) throw new Error("Malay Dictionary must load before U3.7 word families.");
  const makeEntry = (slug,word,part,definition,definitionEn,definitionZh,examples,related,categories,morpheme,baseWord) => {
    const id = "ms.dict." + slug;
    return {
      id,schemaVersion:1,languageCode:"ms",contentVersion:"u3-ms-dict-0.9.0",
      word,part,definition,definitionEn,definitionZh,examples,related,categories,
      searchForms:[],
      morphology:{type:"kata terbitan",derivedFrom:baseWord,morpheme,forms:[],notes:"Entri kata terbitan berasingan. Hubungan keluarga kata menerangkan pembentukan dan perubahan makna; bentuk ini bukan sekadar alias carian."},
      senses:[{id:id+".s1",definition,definitionEn,definitionZh,translationStatus:{en:"machine_assisted_draft",zh:"machine_assisted_draft"},examples}],
      provenance:{authoringMethod:"original-authored",sourcesConsulted:[],sourceTextCopied:false,authoringNote:"Original AI-assisted Malaysian Standard Malay draft; lexical and usage verification pending.",licenceStatus:"original-draft-rights-review-pending",editorialStatus:"draft",reviewerId:null}
    };
  };
  const additions = [
    makeEntry("pembaca","pembaca","kata nama","Orang yang membaca sesuatu bahan bertulis atau bercetak.","A reader; a person who reads written or printed material.","读者；阅读书面或印刷材料的人。",["Pembaca digalakkan menyemak sumber sebelum berkongsi maklumat.","Buku itu ditulis untuk pembaca muda."],["baca","pembacaan","penulis"],["pendidikan","komunikasi"],"peN- (pembentukan kata nama pelaku)","baca"),
    makeEntry("pembacaan","pembacaan","kata nama","Perbuatan atau proses membaca; juga tafsiran terhadap sesuatu teks atau keadaan.","Reading; the act or process of reading, or an interpretation of a text or situation.","阅读；阅读的行为或过程，也可指对文本或情况的解读。",["Pembacaan yang teliti membantu murid memahami maksud petikan.","Pembacaan laporan itu mengambil masa beberapa minit."],["baca","pembaca","bacaan"],["pendidikan","komunikasi"],"peN-...-an (proses atau kegiatan)","baca"),
    makeEntry("pengajar","pengajar","kata nama","Orang yang mengajar atau menyampaikan ilmu dan kemahiran.","An instructor or teacher; a person who teaches knowledge or skills.","教师；讲师；传授知识或技能的人。",["Pengajar itu menerangkan tatabahasa dengan contoh yang mudah.","Setiap pengajar perlu menyediakan bahan pembelajaran."],["ajar","pengajaran","pelajar"],["pendidikan","manusia"],"peN- (kata nama pelaku; ajar → ajar/pengajar)","ajar"),
    makeEntry("pengajaran","pengajaran","kata nama","Perihal, kaedah atau proses mengajar; juga perkara yang dapat dijadikan iktibar.","Teaching or instruction; the process or method of teaching, and also a lesson learned from an experience.","教学；教导；也可指从经历中得到的教训。",["Pengajaran bahasa itu menggunakan aktiviti berkumpulan.","Kejadian tersebut memberikan pengajaran kepada semua pihak."],["ajar","pengajar","pembelajaran"],["pendidikan","pemikiran"],"peN-...-an (proses atau hasil)","ajar"),
    makeEntry("pembelajaran","pembelajaran","kata nama","Proses memperoleh pengetahuan, kemahiran atau pemahaman melalui pembelajaran, latihan dan pengalaman.","Learning; the process of acquiring knowledge, skills or understanding through study, practice and experience.","学习；通过学习、练习和经验获取知识、技能或理解的过程。",["Pembelajaran kendiri memerlukan disiplin dan perancangan.","Teknologi boleh menyokong pembelajaran di dalam dan di luar kelas."],["belajar","pelajaran","pengajaran"],["pendidikan"],"peN-...-an daripada kata kerja belajar","belajar"),
    makeEntry("penulis","penulis","kata nama","Orang yang menghasilkan karya, rencana, laporan atau bahan bertulis.","A writer or author; a person who produces written works, articles, reports or other text.","作者；写作者；创作书面作品、文章或报告的人。",["Penulis itu sedang menyiapkan novel pertamanya.","Nama penulis dicatat pada halaman judul."],["tulis","penulisan","pembaca"],["komunikasi","pekerjaan"],"peN- (kata nama pelaku; tulis → penulis)","tulis"),
    makeEntry("penulisan","penulisan","kata nama","Perbuatan, proses atau hasil menulis sesuatu bahan.","Writing; the act, process or product of producing written material.","写作；书写的行为、过程或成果。",["Penulisan laporan itu perlu menggunakan bahasa yang jelas.","Kursus tersebut memberi tumpuan kepada penulisan akademik."],["tulis","penulis","tulisan"],["pendidikan","komunikasi"],"peN-...-an (proses atau kegiatan)","tulis"),
    makeEntry("tulisan","tulisan","kata nama","Sesuatu yang ditulis; hasil penulisan atau bentuk aksara yang digunakan.","Writing or written text; something that has been written, or a writing system/script.","文字；书写内容；写下来的东西，也可指文字体系。",["Tulisan pada papan itu sukar dibaca dari jauh.","Murid itu berlatih menghasilkan tulisan yang kemas."],["tulis","penulisan","abjad"],["komunikasi","pendidikan"],"-an (hasil atau benda yang ditulis)","tulis"),
    makeEntry("penggunaan","penggunaan","kata nama","Perihal atau cara sesuatu digunakan; tindakan menggunakan sesuatu untuk tujuan tertentu.","Use or usage; the act or manner of using something for a particular purpose.","使用；用法；为特定目的使用某物的行为或方式。",["Penggunaan air perlu dikawal ketika musim kemarau.","Panduan itu menerangkan penggunaan aplikasi dengan selamat."],["guna","kegunaan","menggunakan"],["kehidupan harian","teknologi"],"peN-...-an (proses atau tindakan menggunakan)","guna"),
    makeEntry("kegunaan","kegunaan","kata nama","Fungsi, tujuan atau manfaat sesuatu benda atau perkara.","Use, purpose or usefulness; the function or benefit of something.","用途；用处；某物的功能、目的或益处。",["Alat itu mempunyai pelbagai kegunaan di rumah.","Label tersebut menerangkan kegunaan setiap bahan."],["guna","penggunaan","manfaat"],["kehidupan harian","teknologi"],"ke-...-an (fungsi atau sifat berguna)","guna"),
    makeEntry("penilaian","penilaian","kata nama","Proses menilai atau menentukan mutu, nilai, pencapaian atau keberkesanan sesuatu.","Assessment or evaluation; the process of judging quality, value, achievement or effectiveness.","评估；评价；判断质量、价值、成就或成效的过程。",["Penilaian prestasi dijalankan pada akhir tahun.","Guru menggunakan beberapa kaedah penilaian."],["nilai","menilai","ukuran"],["pendidikan","pekerjaan"],"peN-...-an (proses menilai)","nilai"),
    makeEntry("bernilai","bernilai","kata adjektif","Mempunyai nilai, harga, kepentingan atau manfaat tertentu.","Valuable or worthwhile; having a particular value, price, importance or benefit.","有价值的；有意义的；具有一定价值、价格、重要性或益处的。",["Nasihat itu sangat bernilai kepada peserta baharu.","Mereka menemui artifak yang bernilai dari segi sejarah."],["nilai","penilaian","berharga"],["sifat","pemikiran"],"ber- (mempunyai nilai)","nilai"),
    makeEntry("penerima","penerima","kata nama","Orang atau pihak yang menerima sesuatu.","A recipient or receiver; a person or party that receives something.","接收者；收件人；接受某物的人或一方。",["Penerima bantuan perlu mengisi borang pengesahan.","Nama penerima ditulis pada bungkusan itu."],["terima","penerimaan","pengirim"],["komunikasi","perkhidmatan"],"peN- (kata nama pelaku; terima → penerima)","terima"),
    makeEntry("penerimaan","penerimaan","kata nama","Perihal atau proses menerima sesuatu; juga keadaan sesuatu diterima atau dipersetujui.","Acceptance or receipt; the act or process of receiving or accepting something.","接受；接收；接纳或收到某物的行为或过程。",["Penerimaan tawaran itu perlu disahkan secara bertulis.","Penerimaan masyarakat terhadap perubahan tersebut semakin baik."],["terima","penerima","persetujuan"],["komunikasi","pemikiran"],"peN-...-an (proses menerima)","terima")
  ];
  const existing = new Set(dictionary.map(entry=>String(entry?.word||"").toLocaleLowerCase("ms-MY")));
  const duplicates = additions.filter(entry=>existing.has(entry.word.toLocaleLowerCase("ms-MY")));
  if (duplicates.length) throw new Error("U3.7 Malay word-family entries already exist: "+duplicates.map(entry=>entry.word).join(", "));
  const newHeadwords = new Set(additions.map(entry=>entry.word.toLocaleLowerCase("ms-MY")));
  for (const entry of dictionary) {
    entry.searchForms = (Array.isArray(entry.searchForms)?entry.searchForms:[]).filter(form=>!newHeadwords.has(String(form).toLocaleLowerCase("ms-MY")));
    if (Array.isArray(entry.morphology?.forms)) entry.morphology.forms=entry.morphology.forms.filter(form=>!newHeadwords.has(String(form).toLocaleLowerCase("ms-MY")));
  }
  dictionary.push(...additions);
  window.SWIFT_MALAY_WORD_FAMILIES_U37 = {
    version:"u3.7.0-wf1",
    families:[
      {id:"baca",title:"Keluarga kata: baca",description:"Awalan peN- membentuk kata nama pelaku dan proses; bentuk meN- dan di- ialah bentuk kata kerja yang berkaitan.",members:[["baca","kata dasar",""],["pembaca","kata nama pelaku","peN-"],["pembacaan","kata nama proses","peN-...-an"]]},
      {id:"ajar",title:"Keluarga kata: ajar",description:"Keluarga ini membezakan pelaku yang mengajar, proses pengajaran dan proses pembelajaran.",members:[["ajar","kata dasar",""],["pengajar","kata nama pelaku","peN-"],["pengajaran","kata nama proses / hasil","peN-...-an"],["belajar","kata kerja terbitan","beR-"],["pembelajaran","kata nama proses","peN-...-an"]]},
      {id:"tulis",title:"Keluarga kata: tulis",description:"Bentuk peN- berubah kepada pen- sebelum kata dasar tulis; -an boleh membentuk hasil tulisan atau proses penulisan.",members:[["tulis","kata dasar",""],["penulis","kata nama pelaku","peN-"],["penulisan","kata nama proses","peN-...-an"],["tulisan","kata nama hasil","-an"]]},
      {id:"guna",title:"Keluarga kata: guna",description:"Penggunaan merujuk kepada tindakan atau cara menggunakan; kegunaan menekankan fungsi atau manfaat.",members:[["guna","kata dasar",""],["penggunaan","kata nama proses","peN-...-an"],["kegunaan","kata nama fungsi / manfaat","ke-...-an"]]},
      {id:"nilai",title:"Keluarga kata: nilai",description:"Penilaian ialah proses menilai, manakala bernilai menerangkan sesuatu yang mempunyai nilai.",members:[["nilai","kata dasar",""],["penilaian","kata nama proses","peN-...-an"],["bernilai","kata adjektif","ber-"]]},
      {id:"terima",title:"Keluarga kata: terima",description:"Penerima merujuk kepada pihak yang menerima; penerimaan merujuk kepada proses atau keadaan menerima.",members:[["terima","kata dasar",""],["penerima","kata nama pelaku","peN-"],["penerimaan","kata nama proses","peN-...-an"]]}
    ]
  };
})();
