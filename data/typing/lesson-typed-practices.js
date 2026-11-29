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
          ["en-b-sentence-01","Maya reads a {{blank}} every evening.","book","Use the object that can be read."],
          ["en-b-sentence-02","The children {{blank}} flowers in the garden.","plant","The verb describes putting seeds or young plants in soil."],
          ["en-b-sentence-03","There {{blank}} three chairs in the room.","are","Use the plural form of there be."],
          ["en-b-sentence-04","A descriptive adjective usually comes {{blank}} its noun.","before","Think about the usual position of adjectives in English."]
        ],
        "b-present": [
          ["en-b-present-01","She {{blank}} tennis on Sundays.","plays","With she, he or it, add the usual present-simple ending."],
          ["en-b-present-02","My brother {{blank}} to work by train every day.","travels","The subject is third-person singular."],
          ["en-b-present-03","They {{blank}} like coffee.","don't","Use the present-simple negative with they."],
          ["en-b-present-04","Does he {{blank}} here?","work","After does, use the base form of the main verb."]
        ],
        "b-articles": [
          ["en-b-articles-01","She packed {{blank}} umbrella.","an","Choose the article by the first sound."],
          ["en-b-articles-02","I saw {{blank}} owl near the tree.","an","Owl begins with a vowel sound."],
          ["en-b-articles-03","Please close {{blank}} door.","the","The listener can identify the particular door."]
        ]
      }
    },
    zh: {
      target: window.SWIFT_CHINESE_LESSONS,
      lessons: {
        "zh-b-greetings-introductions": [
          ["zh-b-greetings-01","别人说“谢谢”时，可以回答“不{{blank}}”。","客气","这是常见的礼貌回应。"],
          ["zh-b-greetings-02","初次见面时，可以说“很高{{blank}}认识你”。","兴","“高兴”表示愉快。"],
          ["zh-b-greetings-03","询问近况时，可以说“你{{blank}}吗？”","好吗","这是常见的问候句式。"],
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
