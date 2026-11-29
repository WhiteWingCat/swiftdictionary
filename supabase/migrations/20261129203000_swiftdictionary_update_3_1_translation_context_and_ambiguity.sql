-- Tighten ambiguous English Quiz blanks and remove repeated Malay Quiz items.
begin;

update private.quiz_question_bank
set status='draft'
where question_id in (
 'u31-en-beg-001','u31-en-beg-en-001','u31-en-beg-ms-001',
 'u31-en-beg-002','u31-en-beg-en-002','u31-en-beg-ms-002',
 'u31-en-beg-008','u31-en-beg-en-008','u31-en-beg-ms-008',
 'u31-en-beg-009','u31-en-beg-en-009','u31-en-beg-ms-009',
 'u31-en-beg-010','u31-en-beg-en-010','u31-en-beg-ms-010',
 'u31-en-beg-014','u31-en-beg-en-014','u31-en-beg-ms-014',
 'u31-en-beg-016','u31-en-beg-en-016','u31-en-beg-ms-016',
 'u31-en-beg-017','u31-en-beg-en-017','u31-en-beg-ms-017',
 'u31-en-beg-018','u31-en-beg-en-018','u31-en-beg-ms-018',
 'u31-ms-beg-002','u31-ms-beg-zh-002',
 'u31-ms-beg-010','u31-ms-beg-zh-010',
 'u31-ms-beg-020','u31-ms-beg-zh-020'
);

update private.quiz_typed_answer_keys
set expected_answer='masuk',accepted_alternatives='{}'::text[]
where question_id in ('u31-ms-beg-002','u31-ms-beg-zh-002') and revision=1;
update private.quiz_typed_answer_keys
set expected_answer='menyiram',accepted_alternatives='{}'::text[]
where question_id in ('u31-ms-beg-010','u31-ms-beg-zh-010') and revision=1;

update private.quiz_question_bank q
set prompt_learning=case
 when q.question_id like 'u31-en-beg-001%' then 'In the present simple, the third-person singular form of “travel” is {{blank}}.'
 when q.question_id like 'u31-en-beg-002%' then 'After the auxiliary “does”, the base form of “goes” is {{blank}}.'
 when q.question_id like 'u31-en-beg-008%' then 'Choose the correct indefinite article before the vowel-sound word “umbrella”: {{blank}}.'
 when q.question_id like 'u31-en-beg-009%' then 'Choose the correct indefinite article before the vowel-sound word “owl”: {{blank}}.'
 when q.question_id like 'u31-en-beg-010%' then 'When referring to a specific door already known to both speakers, the definite article is {{blank}}.'
 when q.question_id like 'u31-en-beg-014%' then 'In the fixed English expression “pay attention”, the verb is {{blank}}.'
 when q.question_id like 'u31-en-beg-016%' then 'In the fixed English expression “take a break”, the verb is {{blank}}.'
 when q.question_id like 'u31-en-beg-017%' then 'Complete the polite English reply to “thank you”: “You’re {{blank}}.”'
 when q.question_id like 'u31-en-beg-018%' then 'Complete the common English greeting used before noon: “Good {{blank}}.”'
 when q.question_id like 'u31-ms-beg-002%' then 'Untuk meminta izin masuk ke sebuah bilik, anda boleh berkata “Boleh saya {{blank}}?”'
 when q.question_id like 'u31-ms-beg-010%' then 'Dalam ayat “Aina menyiram pokok di halaman”, kata kerja yang menunjukkan perbuatan ialah {{blank}}.'
 when q.question_id like 'u31-ms-beg-020%' then 'Pada waktu malam, adik membaca beberapa halaman buku cerita sebelum tidur.'
 else q.prompt_learning end,
 prompt_translation=case
 when q.learning_language_code='en' and q.translation_language_code='zh' then case
  when q.question_id like '%-001' then '英语动词“travel”在一般现在时与第三人称单数主语搭配时，形式是{{blank}}。'
  when q.question_id like '%-002' then '助动词“does”后面应使用动词原形；“goes”的原形是{{blank}}。'
  when q.question_id like '%-008' then '英语中，元音音素开头的“umbrella”前应使用不定冠词{{blank}}。'
  when q.question_id like '%-009' then '英语中，元音音素开头的“owl”前应使用不定冠词{{blank}}。'
  when q.question_id like '%-010' then '双方都知道具体指哪一扇门时，应使用定冠词{{blank}}。'
  when q.question_id like '%-014' then '英语固定搭配“pay attention”中的动词是{{blank}}。'
  when q.question_id like '%-016' then '英语固定搭配“take a break”中的动词是{{blank}}。'
  when q.question_id like '%-017' then '英语中回应“thank you”时，可以说“You’re {{blank}}”。'
  when q.question_id like '%-018' then '英语中，中午前常用的问候语是“Good {{blank}}”。'
  else q.prompt_translation end
 when q.learning_language_code='en' and q.translation_language_code='en' then case
  when q.question_id like '%-001' then 'The present-simple third-person singular form of “travel” is {{blank}}.'
  when q.question_id like '%-002' then 'The base form of “goes” after “does” is {{blank}}.'
  when q.question_id like '%-008' then 'The indefinite article before “umbrella” is {{blank}}.'
  when q.question_id like '%-009' then 'The indefinite article before “owl” is {{blank}}.'
  when q.question_id like '%-010' then 'The definite article for a specific known door is {{blank}}.'
  when q.question_id like '%-014' then 'The verb in the fixed expression “pay attention” is {{blank}}.'
  when q.question_id like '%-016' then 'The verb in the fixed expression “take a break” is {{blank}}.'
  when q.question_id like '%-017' then 'The polite reply to “thank you” is “You’re {{blank}}”.'
  when q.question_id like '%-018' then 'The common greeting before noon is “Good {{blank}}”.'
  else q.prompt_translation end
 when q.learning_language_code='en' and q.translation_language_code='ms' then case
  when q.question_id like '%-001' then 'Bentuk kata kerja “travel” untuk subjek orang ketiga tunggal dalam present simple ialah {{blank}}.'
  when q.question_id like '%-002' then 'Bentuk asal kata kerja “goes” selepas “does” ialah {{blank}}.'
  when q.question_id like '%-008' then 'Kata sandang tak tentu sebelum “umbrella” ialah {{blank}}.'
  when q.question_id like '%-009' then 'Kata sandang tak tentu sebelum “owl” ialah {{blank}}.'
  when q.question_id like '%-010' then 'Kata sandang tentu untuk pintu khusus yang diketahui oleh kedua-dua penutur ialah {{blank}}.'
  when q.question_id like '%-014' then 'Kata kerja dalam ungkapan tetap “pay attention” ialah {{blank}}.'
  when q.question_id like '%-016' then 'Kata kerja dalam ungkapan tetap “take a break” ialah {{blank}}.'
  when q.question_id like '%-017' then 'Balasan sopan dalam bahasa Inggeris kepada “thank you” ialah “You’re {{blank}}”.'
  when q.question_id like '%-018' then 'Ucapan bahasa Inggeris yang biasa digunakan sebelum tengah hari ialah “Good {{blank}}”.'
  else q.prompt_translation end
 when q.learning_language_code='ms' and q.translation_language_code='en' then case
  when q.question_id like '%-002' then 'To politely ask permission to enter a room, complete “Boleh saya {{blank}}?”'
  when q.question_id like '%-010' then 'In “Aina menyiram pokok di halaman”, the Malay action verb is {{blank}}.'
  when q.question_id like '%-020' then 'At night, my younger sibling reads a few pages of a storybook before going to sleep. The Malay verb is {{blank}}.'
  else q.prompt_translation end
 when q.learning_language_code='ms' and q.translation_language_code='zh' then case
  when q.question_id like '%-002' then '要礼貌地请求进入房间，可以说马来语：“Boleh saya {{blank}}?”'
  when q.question_id like '%-010' then '在“Aina menyiram pokok di halaman”中，表示动作的马来语动词是{{blank}}。'
  when q.question_id like '%-020' then '晚上，弟弟睡前会读几页故事书。这里的马来语动词是{{blank}}。'
  else q.prompt_translation end
 else q.prompt_translation end,
 explanation_learning=case
 when q.learning_language_code='ms' and q.question_id like '%-002' then 'Masuk digunakan apabila meminta izin untuk memasuki sesuatu ruang.'
 when q.learning_language_code='ms' and q.question_id like '%-010' then 'Menyiram menerangkan perbuatan memberikan air kepada pokok.'
 when q.learning_language_code='ms' and q.question_id like '%-020' then 'Konteks beberapa halaman buku cerita menjelaskan aktiviti membaca.'
 else q.explanation_learning end,
 explanation_translation=case
 when q.learning_language_code='ms' and q.translation_language_code='en' and q.question_id like '%-002' then 'Masuk means to enter.'
 when q.learning_language_code='ms' and q.translation_language_code='en' and q.question_id like '%-010' then 'Menyiram means to water plants.'
 when q.learning_language_code='ms' and q.translation_language_code='en' and q.question_id like '%-020' then 'The context specifies reading a storybook.'
 when q.learning_language_code='ms' and q.translation_language_code='zh' and q.question_id like '%-002' then 'Masuk 表示进入。'
 when q.learning_language_code='ms' and q.translation_language_code='zh' and q.question_id like '%-010' then 'Menyiram 表示给植物浇水。'
 when q.learning_language_code='ms' and q.translation_language_code='zh' and q.question_id like '%-020' then '上下文明确说明了读故事书的活动。'
 else q.explanation_translation end
where q.question_id in (
 'u31-en-beg-001','u31-en-beg-en-001','u31-en-beg-ms-001',
 'u31-en-beg-002','u31-en-beg-en-002','u31-en-beg-ms-002',
 'u31-en-beg-008','u31-en-beg-en-008','u31-en-beg-ms-008',
 'u31-en-beg-009','u31-en-beg-en-009','u31-en-beg-ms-009',
 'u31-en-beg-010','u31-en-beg-en-010','u31-en-beg-ms-010',
 'u31-en-beg-014','u31-en-beg-en-014','u31-en-beg-ms-014',
 'u31-en-beg-016','u31-en-beg-en-016','u31-en-beg-ms-016',
 'u31-en-beg-017','u31-en-beg-en-017','u31-en-beg-ms-017',
 'u31-en-beg-018','u31-en-beg-en-018','u31-en-beg-ms-018',
 'u31-ms-beg-002','u31-ms-beg-zh-002',
 'u31-ms-beg-010','u31-ms-beg-zh-010',
 'u31-ms-beg-020','u31-ms-beg-zh-020'
);

update private.quiz_question_bank
set status='approved',approved_at=pg_catalog.now()
where question_id in (
 'u31-en-beg-001','u31-en-beg-en-001','u31-en-beg-ms-001',
 'u31-en-beg-002','u31-en-beg-en-002','u31-en-beg-ms-002',
 'u31-en-beg-008','u31-en-beg-en-008','u31-en-beg-ms-008',
 'u31-en-beg-009','u31-en-beg-en-009','u31-en-beg-ms-009',
 'u31-en-beg-010','u31-en-beg-en-010','u31-en-beg-ms-010',
 'u31-en-beg-014','u31-en-beg-en-014','u31-en-beg-ms-014',
 'u31-en-beg-016','u31-en-beg-en-016','u31-en-beg-ms-016',
 'u31-en-beg-017','u31-en-beg-en-017','u31-en-beg-ms-017',
 'u31-en-beg-018','u31-en-beg-en-018','u31-en-beg-ms-018',
 'u31-ms-beg-002','u31-ms-beg-zh-002',
 'u31-ms-beg-010','u31-ms-beg-zh-010',
 'u31-ms-beg-020','u31-ms-beg-zh-020'
);
commit;
