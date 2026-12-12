/* U3.6 legacy English Lessons expansion — Malaysian Standard Malay support.
   Machine-assisted draft; independent language review remains required. */
(() => {
  const root = window.SWIFT_LESSON_TRANSLATIONS_MS || {};
  const additions = {
    "b-question-forms-negatives": {
      topic: "Asas ayat",
      title: "Bina soalan dan ayat negatif",
      summary: "Gunakan be, do dan did untuk membina soalan serta ayat negatif.",
      explanation: "Dalam soalan bahasa Inggeris, susunan subjek dan kata bantu sering berubah. Dengan kata kerja be, letakkan am, is atau are sebelum subjek: Are you ready? Bagi kata kerja present simple selain be, gunakan do dengan I, you, we dan they, serta does dengan he, she dan it. Selepas do atau does, kekalkan kata kerja utama dalam bentuk asas. Untuk ayat negatif, gunakan do not/don't atau does not/doesn't diikuti kata kerja asas. Bagi soalan dan ayat negatif past simple, gunakan did atau didn't dan kembalikan kata kerja utama kepada bentuk asas. Kata tanya seperti what, where, when, why dan how biasanya hadir sebelum kata bantu. Jika kata tanya itu sendiri ialah subjek, do-support tidak digunakan: Who called you?",
      points: [
        "Dengan be, letakkan am, is atau are sebelum subjek dalam soalan ya/tidak.",
        "Gunakan do dengan I/you/we/they dan does dengan he/she/it untuk soalan present simple.",
        "Bentuk negatif present simple menggunakan don't atau doesn't + kata kerja asas.",
        "Soalan dan ayat negatif past simple menggunakan did/didn't + kata kerja asas.",
        "Selepas do, does atau did, kata kerja utama kekal dalam bentuk asas.",
        "Soalan subjek seperti Who called? tidak memerlukan do-support."
      ],
      examples: [
        "Are you ready for the lesson?",
        "Does Maya work near the station?",
        "Where do your friends study?",
        "He doesn't drink coffee.",
        "Did you see the message yesterday?",
        "We didn't visit the museum last weekend.",
        "Who opened the window?"
      ],
      breakdown: {
        title: "Bina soalan present simple",
        intro: "Letakkan kata bantu sebelum subjek dan kekalkan kata kerja utama dalam bentuk asas.",
        sentence: [
          { text: "Does", role: "auxiliary" },
          { text: "Maya", role: "subject" },
          { text: "work", role: "verb" },
          { text: "here?", role: "adverbial" }
        ],
        parts: [
          { text: "Does", label: "Kata bantu · membentuk soalan" },
          { text: "Maya", label: "Subjek · pihak yang ditanya" },
          { text: "work", label: "Kata kerja utama · bentuk asas selepas does" },
          { text: "here", label: "Tempat · lokasi tindakan berlaku" }
        ]
      },
      mistakes: [
        "Salah: Does she likes tea? Betul: Does she like tea.",
        "Salah: Did you went home? Betul: Did you go home.",
        "Gunakan Who called you? apabila who ialah subjek; jangan tambah did yang tidak diperlukan."
      ],
      practices: [
        { q: "Pilih soalan yang betul.", options: ["Does Mia work here?", "Does Mia works here?", "Do Mia work here?"] },
        { q: "He ___ like coffee. Pilih bentuk negatif yang betul.", options: ["don't", "doesn't", "isn't"] },
        { q: "___ you call me yesterday? Pilih kata bantu yang betul.", options: ["Did", "Do", "Does"] },
        { q: "Pilih soalan WH yang betul.", options: ["Where do they live?", "Where they do live?", "Where does they live?"] },
        { q: "Pilih soalan yang menggunakan who sebagai subjek dengan betul.", options: ["Who opened the door?", "Who did opened the door?", "Who does opened the door?"] }
      ]
    },
    "i-passive-voice": {
      topic: "Kala kata kerja",
      title: "Gunakan ayat pasif apabila tindakan lebih penting",
      summary: "Bina ayat pasif dengan be + past participle dan tentukan sama ada pelaku perlu dinyatakan.",
      explanation: "Ayat pasif mengalihkan tumpuan daripada orang atau benda yang melakukan tindakan kepada tindakan itu sendiri atau pihak yang menerimanya. Bentuk ayat pasif menggunakan bentuk be yang sesuai diikuti past participle. Present simple menggunakan is/are + past participle; past simple menggunakan was/were + past participle; dan present perfect menggunakan has/have been + past participle. Tambahkan by + pelaku apabila pihak yang bertanggungjawab penting. Gugurkan pelaku apabila tidak diketahui, sudah jelas atau kurang penting. Ayat pasif lazim digunakan dalam penerangan proses, laporan dan notis. Pilih kala berdasarkan masa peristiwa berlaku, bukan semata-mata kerana ayat itu berbentuk pasif.",
      points: [
        "Bentuk asas ayat pasif: be + past participle.",
        "Pasif present simple: is/are + past participle.",
        "Pasif past simple: was/were + past participle.",
        "Pasif present perfect: has/have been + past participle.",
        "Gunakan by + pelaku apabila pihak yang bertanggungjawab penting.",
        "Gugurkan pelaku apabila tidak diketahui, sudah jelas atau bukan fokus ayat."
      ],
      examples: [
        "The classroom is cleaned every evening.",
        "The bridge was built in 1998.",
        "The invitations have been sent.",
        "The report was prepared by the research team.",
        "English is spoken in many countries.",
        "The package was delivered this morning."
      ],
      breakdown: {
        title: "Fahami ayat pasif",
        intro: "Penerima tindakan menjadi subjek; kata kerja pasif menerangkan perkara yang berlaku kepadanya.",
        sentence: [
          { text: "The report", role: "subject" },
          { text: "was prepared", role: "verb" },
          { text: "by the team.", role: "agent" }
        ],
        parts: [
          { text: "The report", label: "Subjek · perkara yang menerima tindakan" },
          { text: "was prepared", label: "Kata kerja pasif · was + past participle" },
          { text: "by the team", label: "Pelaku · pihak yang melakukan tindakan" }
        ]
      },
      mistakes: [
        "Salah: The emails sent yesterday. Betul: The emails were sent yesterday.",
        "Salah: The report was wrote. Betul: The report was written."
      ],
      practices: [
        { q: "The bridge ___ in 1998. Pilih bentuk pasif yang betul.", options: ["built", "was built", "is building"] },
        { q: "The emails ___ every morning. Pilih bentuk yang betul.", options: ["are checked", "check", "is checked"] },
        { q: "Pilih ayat pasif past simple yang betul.", options: ["The room cleaned yesterday.", "The room was cleaned yesterday.", "The room was clean yesterday."] },
        { q: "Ayat manakah menyatakan pelaku tindakan?", options: ["The portrait was painted by Lina.", "The portrait was painted yesterday.", "The portrait is displayed upstairs."] },
        { q: "Pilih bentuk pasif present perfect yang betul.", options: ["The results have published.", "The results have been published.", "The results are publish."] }
      ]
    },
    "a-reported-speech": {
      topic: "Tatabahasa lanjutan",
      title: "Laporkan pernyataan, soalan dan permintaan dengan tepat",
      summary: "Gunakan kata kerja pelaporan, susunan kata serta perubahan kala dan rujukan yang sesuai.",
      explanation: "Reported speech menyampaikan perkara yang dikatakan seseorang tanpa mengulang kata-kata asal secara tepat. Gunakan said (that) untuk pernyataan, atau told + objek + (that) apabila pendengar dinyatakan: She said that she was busy; She told us that she was busy. Apabila kata kerja pelaporan berbentuk lampau, kala lazimnya berundur: present simple menjadi past simple, present perfect menjadi past perfect, dan will menjadi would. Kata ganti nama dan ungkapan masa hanya berubah apabila sudut pandangan penutur atau rujukan masa berubah. Pengunduran kala tidak semestinya diperlukan bagi fakta yang masih benar atau apabila kata kerja pelaporan digunakan dalam present tense. Laporkan soalan ya/tidak dengan asked + if/whether dan soalan WH dengan kata tanya yang diikuti susunan ayat penyata. Jangan gunakan penyongsangan do/does/did dalam soalan yang dilaporkan. Laporkan permintaan dan arahan dengan asked/told + objek + to-infinitive; gunakan not to untuk arahan negatif. Setiap kata kerja pelaporan mempunyai pola tatabahasa tersendiri.",
      points: [
        "Gunakan said (that) untuk pernyataan; gunakan told + objek apabila pendengar dinyatakan.",
        "Kata kerja pelaporan lampau lazimnya menyebabkan pengunduran kala: is → was, have finished → had finished, will → would.",
        "Ubah kata ganti nama dan ungkapan masa apabila sudut pandangan berubah.",
        "Gunakan asked + if/whether untuk soalan ya/tidak yang dilaporkan.",
        "Kekalkan susunan ayat penyata dalam soalan WH yang dilaporkan: kata tanya + subjek + kata kerja.",
        "Gunakan told/asked + objek + to-infinitive untuk arahan dan permintaan.",
        "Gunakan not to + kata kerja untuk arahan negatif yang dilaporkan."
      ],
      examples: [
        "Direct: “I am tired.” → She said that she was tired.",
        "Direct: “Where do you work?” → He asked where I worked.",
        "Direct: “Don't touch the wire.” → She warned us not to touch the wire.",
        "Direct: “We will arrive tomorrow.” → They said they would arrive the next day.",
        "Direct: “Have you finished?” → He asked whether I had finished.",
        "Direct: “Please wait here.” → The guide asked us to wait there."
      ],
      breakdown: {
        title: "Laporkan soalan WH",
        intro: "Kekalkan kata tanya, kemudian gunakan susunan ayat penyata dan bukannya susunan soalan songsang.",
        sentence: [
          { text: "He asked", role: "reporting-clause" },
          { text: "where", role: "question-word" },
          { text: "I worked.", role: "reported-clause" }
        ],
        parts: [
          { text: "He asked", label: "Klausa pelaporan · memperkenalkan soalan" },
          { text: "where", label: "Kata tanya · mengekalkan fokus soalan asal" },
          { text: "I worked", label: "Klausa yang dilaporkan · subjek mendahului kata kerja" }
        ]
      },
      mistakes: [
        "Salah: He asked where did I live. Betul: He asked where I lived.",
        "Gunakan objek selepas told: She told me that she was ready.",
        "Jangan tukar tomorrow kepada the next day kecuali masa atau sudut pandangan pelaporan telah berubah."
      ],
      practices: [
        { q: "“I am busy,” she said. Pilih ayat yang dilaporkan dengan betul.", options: ["She said she was busy.", "She said she is busy yesterday.", "She told that she busy."] },
        { q: "“Where do you work?” He asked ___.", options: ["where did I work", "where I worked", "where do I work"] },
        { q: "“Don't open the door.” She told us ___.", options: ["to not opened the door", "not to open the door", "don't open the door"] },
        { q: "“We will arrive tomorrow.” They said they ___ the next day.", options: ["will arrive", "would arrive", "had arrive"] },
        { q: "“Have you finished?” He asked whether I ___.", options: ["had finished", "have finished", "did finished"] }
      ]
    }
  };
  for (const id of Object.keys(additions)) {
    if (root.en?.[id]) throw new Error("Duplicate Malay lesson translation: " + id);
  }
  window.SWIFT_LESSON_TRANSLATIONS_MS = Object.freeze({
    ...root,
    en: Object.freeze({ ...(root.en || {}), ...additions })
  });
})();
