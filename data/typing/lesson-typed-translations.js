/* U3.1 Lesson typing prompt/hint translations. Authored independently for each target-language item. */
(() => {
  "use strict";
  const translations = {
    "en-b-sentence-01": {zh:"Isabella 每天晚上读一本{{blank}}。",ms:"Isabella membaca sebuah {{blank}} setiap petang."},
    "en-b-sentence-02": {zh:"孩子们在花园里{{blank}}花。",ms:"Kanak-kanak itu {{blank}} bunga di taman."},
    "en-b-sentence-03": {zh:"房间里{{blank}}三把椅子。",ms:"Terdapat tiga buah kerusi di dalam bilik."},
    "en-b-sentence-04": {zh:"描述性形容词通常放在名词{{blank}}。",ms:"Kata adjektif penerang biasanya diletakkan {{blank}} kata nama."},
    "en-b-present-01": {zh:"她每逢星期日都{{blank}}网球。",ms:"Dia {{blank}} tenis pada setiap hari Ahad."},
    "en-b-present-02": {zh:"我哥哥每天乘火车{{blank}}上班。",ms:"Abang saya {{blank}} ke tempat kerja dengan kereta api setiap hari."},
    "en-b-present-03": {zh:"他们{{blank}}喜欢咖啡。",ms:"Mereka {{blank}} suka kopi."},
    "en-b-present-04": {zh:"他在这里{{blank}}吗？",ms:"Adakah dia {{blank}} di sini?"},
    "en-b-articles-01": {zh:"她带了{{blank}}把雨伞。",ms:"Dia membawa {{blank}} payung."},
    "en-b-articles-02": {zh:"我在树旁看见{{blank}}只猫头鹰。",ms:"Saya ternampak {{blank}} ekor burung hantu berhampiran pokok itu."},
    "en-b-articles-03": {zh:"请把{{blank}}扇门关上。",ms:"Sila tutup {{blank}} pintu itu."},

    "zh-b-greetings-01": {en:"When someone says thank you, you can reply “You're welcome”.",ms:"Apabila seseorang mengucapkan terima kasih, anda boleh menjawab “Sama-sama”."},
    "zh-b-greetings-02": {en:"When meeting someone for the first time, you can say “Nice to meet you”.",ms:"Apabila bertemu seseorang buat kali pertama, anda boleh berkata “Gembira berkenalan dengan anda”."},
    "zh-b-greetings-03": {en:"To ask how someone is, you can say “How are you?”",ms:"Untuk bertanya khabar seseorang, anda boleh berkata “Apa khabar?”"},
    "zh-b-greetings-04": {en:"To introduce your name, you can say “My name is Li Ming”.",ms:"Untuk memperkenalkan nama, anda boleh berkata “Nama saya Li Ming”."},
    "zh-b-time-01": {en:"There are twelve months in a year.",ms:"Setahun mempunyai dua belas bulan."},
    "zh-b-time-02": {en:"The day after Monday is Tuesday.",ms:"Hari selepas Isnin ialah Selasa."},
    "zh-b-time-03": {en:"Twelve at night can also be called midnight, or zero o'clock.",ms:"Pukul dua belas tengah malam juga boleh disebut pukul sifar."},
    "zh-b-pronoun-01": {en:"“I” and “you” are both personal pronouns.",ms:"“Saya” dan “anda” kedua-duanya kata ganti nama diri."},
    "zh-b-pronoun-02": {en:"“They” usually refers to multiple people.",ms:"“Mereka” biasanya merujuk kepada beberapa orang."},
    "zh-b-pronoun-03": {en:"“She” usually refers to a female; “he” usually refers to a male.",ms:"“Dia” boleh merujuk kepada lelaki atau perempuan; dalam bahasa Cina, tulisan “她” lazimnya merujuk kepada perempuan dan “他” kepada lelaki."},

    "ms-b-greetings-01": {en:"In the morning, we say “Good morning”.",zh:"早上，我们说“早上好”。"},
    "ms-b-greetings-02": {en:"“Thank you” can be answered with “You're welcome”.",zh:"“谢谢”可以用“不客气”回应。"},
    "ms-b-greetings-03": {en:"The question “How are you?” asks about a person's condition.",zh:"“你好吗？”是询问一个人的近况。"},
    "ms-b-greetings-04": {en:"“Good night” is used at night.",zh:"“晚上好”或“晚安”用于夜间。"},
    "ms-b-personal-01": {en:"To introduce a name, we can say “My name is Aina”.",zh:"介绍姓名时，可以说“我叫 Aina”。"},
    "ms-b-personal-02": {en:"“I live in Shah Alam” states a place of residence.",zh:"“我住在 Shah Alam”说明居住地点。"},
    "ms-b-personal-03": {en:"“I come from Johor” states a place of origin.",zh:"“我来自 Johor”说明来源地。"},
    "ms-b-order-01": {en:"A statement commonly has a subject and a predicate.",zh:"陈述句通常有主语和谓语。"},
    "ms-b-order-02": {en:"In “Older sister cooks rice”, the word “older sister” is the subject.",zh:"在“Kakak memasak nasi”中，“Kakak”是主语。"},
    "ms-b-order-03": {en:"The sentence “Younger sibling sleeps” is complete because it has a subject and a predicate.",zh:"“Adik tidur”这个句子完整，因为它有主语和谓语。"}
  };
  const hints = {
    "en-b-sentence-01": {zh:"想一想可以阅读的物品。",ms:"Fikirkan benda yang boleh dibaca."},
    "en-b-sentence-02": {zh:"这个动词表示把植物种在土里。",ms:"Kata kerja ini bermaksud meletakkan tumbuhan di dalam tanah."},
    "en-b-sentence-03": {zh:"there be 结构要使用复数形式。",ms:"Gunakan bentuk jamak bagi struktur there be."},
    "en-b-sentence-04": {zh:"想一想形容词在英语名词前后的常见位置。",ms:"Fikirkan kedudukan biasa kata adjektif dalam bahasa Inggeris."},
    "en-b-present-01": {zh:"主语是第三人称单数。",ms:"Subjek ialah orang ketiga tunggal."},
    "en-b-present-02": {zh:"主语是第三人称单数。",ms:"Subjek ialah orang ketiga tunggal."},
    "en-b-present-03": {zh:"they 的一般现在时否定形式。",ms:"Gunakan bentuk negatif present simple untuk “they”."},
    "en-b-present-04": {zh:"does 后面使用动词原形。",ms:"Gunakan kata kerja dasar selepas “does”."},
    "en-b-articles-01": {zh:"根据单词开头的发音选择冠词。",ms:"Pilih kata sandang berdasarkan bunyi awal perkataan."},
    "en-b-articles-02": {zh:"owl 的开头是元音音素。",ms:"Perkataan “owl” bermula dengan bunyi vokal."},
    "en-b-articles-03": {zh:"听话者能够辨认出是哪一扇门。",ms:"Pendengar boleh mengenal pasti pintu yang dimaksudkan."},

    "zh-b-greetings-01": {en:"This is a common polite reply.",ms:"Ini ialah jawapan sopan yang biasa digunakan."},
    "zh-b-greetings-02": {en:"“Happy” is the word used to express pleasure.",ms:"Perkataan ini menyatakan perasaan gembira."},
    "zh-b-greetings-03": {en:"This is a common greeting pattern.",ms:"Ini ialah bentuk sapaan yang biasa digunakan."},
    "zh-b-greetings-04": {en:"Use this verb to state a person's name.",ms:"Gunakan kata kerja ini untuk menyatakan nama seseorang."},
    "zh-b-time-01": {en:"Ten plus two makes twelve.",ms:"Sepuluh tambah dua menjadi dua belas."},
    "zh-b-time-02": {en:"Move forward one day in the weekly sequence.",ms:"Ikut turutan hari dan maju satu hari."},
    "zh-b-time-03": {en:"Twelve midnight corresponds to zero o'clock.",ms:"Pukul dua belas tengah malam bersamaan pukul sifar."},
    "zh-b-pronoun-01": {en:"These words refer to the speaker and the listener.",ms:"Kedua-dua perkataan merujuk kepada penutur dan pendengar."},
    "zh-b-pronoun-02": {en:"The word refers to a group of people.",ms:"Perkataan ini merujuk kepada sekumpulan orang."},
    "zh-b-pronoun-03": {en:"Notice the common written distinction between the two pronouns.",ms:"Perhatikan perbezaan tulisan yang biasa bagi kedua-dua kata ganti nama ini."},

    "ms-b-greetings-01": {en:"Use the greeting that matches the start of the day.",zh:"使用适合一天开始时的问候语。"},
    "ms-b-greetings-02": {en:"This is a common polite response.",zh:"这是常见的礼貌回应。"},
    "ms-b-greetings-03": {en:"Think about what a person wants to know when asking this greeting.",zh:"想一想人们用这句问候语想了解什么。"},
    "ms-b-greetings-04": {en:"This greeting matches the time after the afternoon.",zh:"这个问候语适用于傍晚之后。"},
    "ms-b-personal-01": {en:"This expression means “My name is Aina”.",zh:"这个表达的意思是“我叫 Aina”。"},
    "ms-b-personal-02": {en:"Use the preposition that indicates a location.",zh:"使用表示地点的介词。"},
    "ms-b-personal-03": {en:"This preposition means “from”.",zh:"这个介词表示“来自”。"},
    "ms-b-order-01": {en:"This part gives information about the subject.",zh:"这一部分提供有关主语的信息。"},
    "ms-b-order-02": {en:"Identify who performs the action.",zh:"找出执行动作的人或事物。"},
    "ms-b-order-03": {en:"The verb gives information about the subject.",zh:"动词部分提供有关主语的信息。"}
  };
  const packages = [window.SWIFT_ENGLISH_LESSONS,window.SWIFT_CHINESE_LESSONS,window.SWIFT_MALAY_LESSONS].filter(Boolean);
  for(const pack of packages) {
    for(const level of ["beginner","intermediate","advanced"]) {
      for(const lesson of pack[level]||[]) {
        for(const item of lesson.typedPractices||[]) {
          const values=translations[item.id];
          if(values) item.promptTranslations=values;
          if(hints[item.id]) item.hintTranslations=hints[item.id];
        }
      }
    }
  }
})();
