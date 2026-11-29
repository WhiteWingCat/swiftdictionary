/* SwiftDictionary U3.1 — original one-blank Lesson practice content.
 * Each language is authored independently. These records are not translations of one another.
 * Provenance: Original SwiftDictionary instructional content, authored 2026-11-29.
 */
(() => {
  "use strict";
  const packs = {
    en: {
      target: window.SWIFT_ENGLISH_LESSONS,
      lessons: {
        "b-sentence": [
          ["en-b-sentence-01","Before bed, Maya borrows a story {{blank}} from the school library.","book","Choose the item that contains a written story."],
          ["en-b-sentence-02","During the gardening club, the children {{blank}} sunflower seeds in small pots.","plant","Choose the verb for putting seeds into soil."],
          ["en-b-sentence-03","When the guests arrive, there {{blank}} three empty seats near the window.","are","The noun after the blank is plural."],
          ["en-b-sentence-04","In “a quiet street”, the adjective quiet appears {{blank}} the noun street.","before","In the usual English adjective order, the describing word comes first."]
        ],
        "b-present": [
          ["en-b-present-01","Every Sunday, Aisha {{blank}} badminton with her cousins at the community hall.","plays","The subject is one person, and the activity is a regular habit."],
          ["en-b-present-02","Because parking is expensive, my brother {{blank}} to work by train each weekday.","travels","The sentence describes a repeated weekday routine."],
          ["en-b-present-03","The children prefer juice; they {{blank}} drink coffee in the morning.","don't","Use the present-simple negative form with they."],
          ["en-b-present-04","The shop is hiring. Does your neighbour {{blank}} nearby?","work","After does, the main verb stays in its base form."]
        ],
        "b-articles": [
          ["en-b-articles-01","The weather forecast predicted rain, so Lina packed {{blank}} umbrella in her bag.","an","The next word begins with a vowel sound."],
          ["en-b-articles-02","During the night walk, we spotted {{blank}} owl resting on a branch.","an","Use the article that comes before a vowel sound."],
          ["en-b-articles-03","Cold air is coming into the room; please close {{blank}} door beside you.","the","The sentence points to one identifiable door."]
        ]
      }
    },
    zh: {
      target: window.SWIFT_CHINESE_LESSONS,
      lessons: {
        "zh-b-greetings-introductions": [
          ["zh-b-greetings-01","别人说“谢谢”时，可以回答“不{{blank}}”。","客气","这是常见的礼貌回应。"],
          ["zh-b-greetings-02","初次见面时，可以说“很高{{blank}}认识你”。","兴","“高兴”表示愉快。"],
          ["zh-b-greetings-03","询问近况时，可以说“你{{blank}}吗？”","好","这是常见的问候句式。"],
          ["zh-b-greetings-04","介绍自己的名字时，可以说“我{{blank}}李明”。","叫","用这个动词说明姓名。"]
        ],
        "zh-b-numbers-dates-time": [
          ["zh-b-time-01","一年有十{{blank}}个月。","二","十加二组成十二。"],
          ["zh-b-time-02","星期一的下一天是星期{{blank}}。","二","按星期顺序往后数一天。"],
          ["zh-b-time-03","晚上十二点也可以说“夜里{{blank}}点”。","零","十二点对应零点。"]
        ],
        "zh-b-pronouns-basic-sentences": [
          ["zh-b-pronoun-01","“我”和“你”都是人称{{blank}}词。","代","它们用来指代说话者或听话者。"],
          ["zh-b-pronoun-02","“他们”通常指多个{{blank}}。","人","这个词表示一群人。"],
          ["zh-b-pronoun-03","“她”通常用来指女性；“他”通常用来指{{blank}}性。","男","注意这两个代词的常见书写区别。"]
        ]
      }
    },
    ms: {
      target: window.SWIFT_MALAY_LESSONS,
      lessons: {
        "ms-b-greetings": [
          ["ms-b-greetings-01","Pada waktu pagi, kita mengucapkan “Selamat {{blank}}”.","pagi","Gunakan sapaan yang sesuai pada awal hari."],
          ["ms-b-greetings-02","“Terima kasih” boleh dibalas dengan “Sama-{{blank}}”.","sama","Ini ialah ungkapan balasan yang sopan."],
          ["ms-b-greetings-03","Soalan “Apa khabar?” bertujuan bertanya tentang {{blank}} seseorang.","keadaan","Fikirkan perkara yang ingin diketahui melalui sapaan itu."],
          ["ms-b-greetings-04","“Selamat malam” digunakan pada waktu {{blank}}.","malam","Sapaan ini sepadan dengan waktu selepas petang."]
        ],
        "ms-b-personal-information": [
          ["ms-b-personal-01","Untuk memperkenalkan nama, kita boleh berkata “Nama {{blank}} Aina”.","saya","Ungkapan ini bermaksud “My name is Aina”."],
          ["ms-b-personal-02","“Saya tinggal {{blank}} Shah Alam” menyatakan tempat kediaman.","di","Gunakan kata sendi yang menunjukkan lokasi."],
          ["ms-b-personal-03","“Saya berasal {{blank}} Johor” menyatakan tempat asal.","dari","Kata sendi ini membawa maksud “from”."],
        ],
        "ms-b-basic-sentence-order": [
          ["ms-b-order-01","Ayat penyata lazimnya mempunyai subjek dan {{blank}}.","predikat","Bahagian ini memberikan maklumat tentang subjek."],
          ["ms-b-order-02","Dalam ayat “Kakak memasak nasi”, perkataan “Kakak” ialah {{blank}}.","subjek","Kenal pasti pihak yang melakukan perbuatan."],
          ["ms-b-order-03","Ayat “Adik tidur” sudah lengkap kerana mempunyai subjek dan {{blank}}.","predikat","Kata kerja memberikan maklumat tentang subjek."]
        ]
      }
    }
  };
  for (const [language, pack] of Object.entries(packs)) {
    if (!pack.target || typeof pack.target !== "object") continue;
    for (const [lessonId, rows] of Object.entries(pack.lessons)) {
      const lesson = ["beginner","intermediate","advanced"]
        .flatMap(level => Array.isArray(pack.target[level]) ? pack.target[level] : [])
        .find(item => item && item.id === lessonId);
      if (!lesson) continue;
      lesson.typedPractices = rows.map(([id,prompt,answer,hint]) => ({
        id, language, prompt, answer, hint,
        acceptedAnswers: [],
        provenance: "Original SwiftDictionary U3.1 content, authored 2026-11-29; not machine-translated.",
        reviewStatus: "approved"
      }));
    }
  }
})();
