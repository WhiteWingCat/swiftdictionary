/* U3.1 Lesson typing prompt/hint translations. Authored independently for each target-language item. */
(() => {
  "use strict";
  const translations = {
    "en-b-sentence-01": {zh:"Maya 每天晚上读一本{{blank}}。",ms:"Maya membaca sebuah {{blank}} setiap petang."},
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
  const packages = [window.SWIFT_ENGLISH_LESSONS,window.SWIFT_CHINESE_LESSONS,window.SWIFT_MALAY_LESSONS].filter(Boolean);
  for(const pack of packages) {
    for(const level of ["beginner","intermediate","advanced"]) {
      for(const lesson of pack[level]||[]) {
        for(const item of lesson.typedPractices||[]) {
          const values=translations[item.id];
          if(values) item.promptTranslations=values;
        }
      }
    }
  }
})();
