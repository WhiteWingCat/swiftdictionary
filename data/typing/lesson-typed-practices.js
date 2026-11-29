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
          ["zh-b-greetings-01","同学帮你捡起掉在地上的书，你可以说：“不{{blank}}。”","客气","这是接受感谢时常用的礼貌回应。""],
          ["zh-b-greetings-02","主持人介绍两位新同事认识时，其中一人可以说：“很高{{blank}}认识你。”","兴","“高兴”表示见面时感到愉快。""],
          ["zh-b-greetings-03","早上在办公室遇见同事时，你可以问：“你{{blank}}吗？”","好","这是询问对方近况的常见问候。""],
          ["zh-b-greetings-04","新同学向班级介绍自己时说：“我{{blank}}李明。”","叫","这个动词用于说明一个人的名字。""]
        ],
        "zh-b-numbers-dates-time": [
          ["zh-b-time-01","日历上，一年有十{{blank}}个月，而不是十一个月。","二","把十和缺少的数合起来，组成十二。""],
          ["zh-b-time-02","如果今天是星期一，明天就是星期{{blank}}。","二","按照星期的顺序向后数一天。""],
          ["zh-b-time-03","24 小时制的时间显示 00:00，也就是夜里{{blank}}点。","零","24 小时制用零点表示午夜。""]
        ],
        "zh-b-pronouns-basic-sentences": [
          ["zh-b-pronoun-01","在“我来帮你”这句话里，“我”和“你”都是人称{{blank}}词。","代","这类词用来代替人物名称或身份。""],
          ["zh-b-pronoun-02","老师说“他们已经到教室了”，这里的“他们”指多个{{blank}}。","人","这个词在此指一群人。""],
          ["zh-b-pronoun-03","写人物介绍时，“她”指女性，而“他”通常指{{blank}}性。","男","注意这两个代词常见的书写区别。""]
        ]
      }
    },
    ms: {
      target: window.SWIFT_MALAY_LESSONS,
      lessons: {
        "ms-b-greetings": [
          ["ms-b-greetings-01","Apabila tiba di pejabat pada awal hari, kita menyapa rakan dengan “Selamat {{blank}}”.","pagi","Pilih sapaan yang sesuai untuk waktu sebelum tengah hari."],
          ["ms-b-greetings-02","Selepas menerima bantuan jiran, anda boleh membalas “Sama-{{blank}}” apabila dia mengucapkan terima kasih.","sama","Lengkapkan ungkapan balasan yang sopan."],
          ["ms-b-greetings-03","Apabila bertanya “Apa khabar?”, kita ingin mengetahui {{blank}} seseorang.","keadaan","Perkataan ini merujuk kepada situasi atau kesihatan seseorang."],
          ["ms-b-greetings-04","Sebelum pulang selepas makan malam, kita boleh mengucapkan “Selamat {{blank}}”.","malam","Pilih sapaan yang sesuai pada penghujung hari."]
        ],
        "ms-b-personal-information": [
          ["ms-b-personal-01","Semasa memperkenalkan diri kepada kelas baharu, Aina berkata, “Nama {{blank}} Aina.”","saya","Kata ganti nama ini merujuk kepada orang yang sedang bercakap."],
          ["ms-b-personal-02","Dalam borang alamat, Aina menulis, “Saya tinggal {{blank}} Shah Alam.”","di","Kata sendi ini menunjukkan lokasi tempat tinggal."],
          ["ms-b-personal-03","Apabila ditanya tentang negeri asal, Farid menjawab, “Saya berasal {{blank}} Johor.”","dari","Kata sendi ini menunjukkan tempat seseorang datang."],
        ],
        "ms-b-basic-sentence-order": [
          ["ms-b-order-01","Dalam tatabahasa, bahagian selepas subjek yang menerangkan subjek dikenali sebagai {{blank}}.","predikat","Istilah ini melengkapkan struktur asas ayat penyata."],
          ["ms-b-order-02","Dalam ayat “Kakak memasak nasi untuk keluarga”, perkataan “Kakak” ialah {{blank}}.","subjek","Kenal pasti perkara atau orang yang diterangkan dalam ayat."],
          ["ms-b-order-03","Dalam ayat ringkas “Adik tidur”, perkataan “tidur” membentuk bahagian {{blank}}.","predikat","Bahagian ini menyatakan sesuatu tentang subjek."]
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
