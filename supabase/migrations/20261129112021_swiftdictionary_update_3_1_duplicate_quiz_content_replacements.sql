-- U3.1 owner feedback: replace Quiz typing items duplicated by permanent MC practice.
begin;

-- Put the affected approved rows into draft state so their private answer keys
-- can be revised through the same guarded key-validation trigger.
update private.quiz_question_bank
set status='draft'
where question_id in (
 'u31-ms-beg-001','u31-ms-beg-zh-001',
 'u31-ms-beg-002','u31-ms-beg-zh-002',
 'u31-ms-beg-005','u31-ms-beg-zh-005',
 'u31-ms-beg-010','u31-ms-beg-zh-010',
 'u31-ms-beg-011','u31-ms-beg-zh-011',
 'u31-ms-beg-012','u31-ms-beg-zh-012',
 'u31-zh-beg-001','u31-zh-beg-ms-001',
 'u31-zh-beg-002','u31-zh-beg-ms-002',
 'u31-zh-beg-003','u31-zh-beg-ms-003',
 'u31-zh-beg-010','u31-zh-beg-ms-010'
);

update private.quiz_typed_answer_keys k
set expected_answer=v.expected_answer, accepted_alternatives='{}'::text[]
from (values
 ('u31-ms-beg-001','tengah hari'),('u31-ms-beg-zh-001','tengah hari'),
 ('u31-ms-beg-002','minta'),('u31-ms-beg-zh-002','minta'),
 ('u31-ms-beg-005','Jun'),('u31-ms-beg-zh-005','Jun'),
 ('u31-ms-beg-010','membaca'),('u31-ms-beg-zh-010','membaca'),
 ('u31-ms-beg-011','karangan'),('u31-ms-beg-zh-011','karangan'),
 ('u31-ms-beg-012','tempat'),('u31-ms-beg-zh-012','tempat'),
 ('u31-zh-beg-001','对不起'),('u31-zh-beg-ms-001','对不起'),
 ('u31-zh-beg-003','来自'),('u31-zh-beg-ms-003','来自'),
 ('u31-zh-beg-010','相同'),('u31-zh-beg-ms-010','相同')
) as v(question_id,expected_answer)
where k.question_id=v.question_id and k.revision=1;

update private.quiz_question_bank q
set prompt_learning=case q.question_id
 when 'u31-ms-beg-001' then 'Pada pukul 1.00 tengah hari, kita menyapa rakan dengan ucapan “Selamat {{blank}}”.'
 when 'u31-ms-beg-zh-001' then 'Pada pukul 1.00 tengah hari, kita menyapa rakan dengan ucapan “Selamat {{blank}}”.'
 when 'u31-ms-beg-002' then 'Untuk meminta bantuan membawa kotak, anda boleh berkata “Boleh saya {{blank}} bantuan?”'
 when 'u31-ms-beg-zh-002' then 'Untuk meminta bantuan membawa kotak, anda boleh berkata “Boleh saya {{blank}} bantuan?”'
 when 'u31-ms-beg-005' then 'Pada borang pendaftaran, lengkapkan ayat: “Saya dilahirkan pada bulan {{blank}}.”'
 when 'u31-ms-beg-zh-005' then 'Pada borang pendaftaran, lengkapkan ayat: “Saya dilahirkan pada bulan {{blank}}.”'
 when 'u31-ms-beg-010' then 'Dalam ayat “Aina membaca buku di perpustakaan”, kata kerja yang menunjukkan perbuatan ialah {{blank}}.'
 when 'u31-ms-beg-zh-010' then 'Dalam ayat “Aina membaca buku di perpustakaan”, kata kerja yang menunjukkan perbuatan ialah {{blank}}.'
 when 'u31-ms-beg-011' then 'Dalam ayat “Murid itu menulis karangan”, benda yang ditulis ialah {{blank}}.'
 when 'u31-ms-beg-zh-011' then 'Dalam ayat “Murid itu menulis karangan”, benda yang ditulis ialah {{blank}}.'
 when 'u31-ms-beg-012' then 'Dalam ayat “Ibu memasak di dapur”, frasa “di dapur” menunjukkan {{blank}}.'
 when 'u31-ms-beg-zh-012' then 'Dalam ayat “Ibu memasak di dapur”, frasa “di dapur” menunjukkan {{blank}}.'
 when 'u31-zh-beg-001' then '在走廊不小心撞到同学时，应马上说“{{blank}}。”'
 when 'u31-zh-beg-ms-001' then '在走廊不小心撞到同学时，应马上说“{{blank}}。”'
 when 'u31-zh-beg-002' then '听到朋友考上大学，你可以说：“真替你感到高{{blank}}！”'
 when 'u31-zh-beg-ms-002' then '听到朋友考上大学，你可以说：“真替你感到高{{blank}}！”'
 when 'u31-zh-beg-003' then '介绍家乡时，可以说：“我{{blank}}马来西亚。”'
 when 'u31-zh-beg-ms-003' then '介绍家乡时，可以说：“我{{blank}}马来西亚。”'
 when 'u31-zh-beg-010' then '在普通话中，“他”和“她”的发音都为{{blank}}。'
 when 'u31-zh-beg-ms-010' then '在普通话中，“他”和“她”的发音都为{{blank}}。'
 else q.prompt_learning end,
 prompt_translation=case
 when q.learning_language_code='ms' and q.translation_language_code='en' then case
  when q.question_id like '%-001' then 'At 1 p.m., the Malay greeting is “Selamat {{blank}}”.'
  when q.question_id like '%-002' then 'To politely ask for help carrying a box, complete the Malay phrase “Boleh saya {{blank}} bantuan?”'
  when q.question_id like '%-005' then 'Complete the Malay sentence on a registration form: “Saya dilahirkan pada bulan {{blank}}.”'
  when q.question_id like '%-010' then 'In “Aina membaca buku di perpustakaan”, the Malay action verb is {{blank}}.'
  when q.question_id like '%-011' then 'In “Murid itu menulis karangan”, the thing being written is {{blank}}.'
  when q.question_id like '%-012' then 'In “Ibu memasak di dapur”, the phrase “di dapur” tells us the {{blank}}.'
  else q.prompt_translation end
 when q.learning_language_code='ms' and q.translation_language_code='zh' then case
  when q.question_id like '%-001' then '马来语中，下午一点的问候语是“Selamat {{blank}}”。'
  when q.question_id like '%-002' then '要礼貌地请求别人帮忙搬箱子，可以说马来语：“Boleh saya {{blank}} bantuan?”'
  when q.question_id like '%-005' then '填写登记表时，完成马来语句子：“Saya dilahirkan pada bulan {{blank}}。”'
  when q.question_id like '%-010' then '在“Aina membaca buku di perpustakaan”中，表示动作的马来语动词是{{blank}}。'
  when q.question_id like '%-011' then '在“Murid itu menulis karangan”中，被写下的内容是{{blank}}。'
  when q.question_id like '%-012' then '在“Ibu memasak di dapur”中，“di dapur”说明了{{blank}}。'
  else q.prompt_translation end
 when q.learning_language_code='zh' and q.translation_language_code='en' then case
  when q.question_id like '%-001' then 'In Chinese, a polite apology after accidentally bumping into someone is “{{blank}}”.'
  when q.question_id like '%-002' then 'The Chinese word meaning “happy” in the phrase 高兴 is {{blank}}.'
  when q.question_id like '%-003' then 'To say where you come from in Chinese, complete “我{{blank}}马来西亚。”'
  when q.question_id like '%-010' then 'In Mandarin, 他 and 她 have the same pronunciation: {{blank}}.'
  else q.prompt_translation end
 when q.learning_language_code='zh' and q.translation_language_code='ms' then case
  when q.question_id like '%-001' then 'Dalam bahasa Cina, permohonan maaf yang sopan selepas terlanggar seseorang ialah “{{blank}}”.'
  when q.question_id like '%-002' then 'Perkataan Cina yang bermaksud “happy” dalam frasa 高兴 ialah {{blank}}.'
  when q.question_id like '%-003' then 'Untuk menyatakan tempat asal dalam bahasa Cina, lengkapkan “我{{blank}}马来西亚。”'
  when q.question_id like '%-010' then 'Dalam bahasa Mandarin, 他 dan 她 mempunyai sebutan yang sama: {{blank}}.'
  else q.prompt_translation end
 else q.prompt_translation end,
 explanation_learning=case
 when q.question_id like '%-001' and q.learning_language_code='ms' then 'Tengah hari ialah waktu sekitar pukul 12 hingga awal petang.'
 when q.question_id like '%-002' and q.learning_language_code='ms' then 'Minta ialah kata kerja yang digunakan untuk memohon sesuatu dengan sopan.'
 when q.question_id like '%-005' and q.learning_language_code='ms' then 'Gunakan nama bulan untuk menyatakan bulan kelahiran.'
 when q.question_id like '%-010' and q.learning_language_code='ms' then 'Membaca ialah kata kerja yang menerangkan perbuatan Aina.'
 when q.question_id like '%-011' and q.learning_language_code='ms' then 'Karangan ialah objek yang ditulis oleh murid itu.'
 when q.question_id like '%-012' and q.learning_language_code='ms' then 'Di dapur menunjukkan tempat sesuatu perbuatan berlaku.'
 when q.question_id like '%-001' and q.learning_language_code='zh' then '对不起用于表达歉意，适合不小心碰到别人时使用。'
 when q.question_id like '%-003' and q.learning_language_code='zh' then '来自用于说明一个人来自哪里。'
 when q.question_id like '%-010' and q.learning_language_code='zh' then '他和她的普通话读音相同，都是 tā。'
 else q.explanation_learning end,
 explanation_translation=case
 when q.learning_language_code='ms' then case
  when q.question_id like '%-001' then 'Tengah hari merujuk waktu sekitar tengah hari hingga awal petang.'
  when q.question_id like '%-002' then 'Minta ialah kata kerja untuk meminta sesuatu.'
  when q.question_id like '%-005' then 'Masukkan nama bulan kelahiran.'
  when q.question_id like '%-010' then 'Membaca ialah kata kerja dalam ayat tersebut.'
  when q.question_id like '%-011' then 'Karangan ialah perkara yang ditulis.'
  when q.question_id like '%-012' then 'Frasa itu menunjukkan tempat.'
  else q.explanation_translation end
 when q.learning_language_code='zh' then case
  when q.question_id like '%-001' then '对不起是表达歉意的常用说法。'
  when q.question_id like '%-003' then '来自表示来源或出身。'
  when q.question_id like '%-010' then '他和她的声调及发音相同。'
  else q.explanation_translation end
 else q.explanation_translation end
where q.question_id in (
 'u31-ms-beg-001','u31-ms-beg-zh-001',
 'u31-ms-beg-002','u31-ms-beg-zh-002',
 'u31-ms-beg-005','u31-ms-beg-zh-005',
 'u31-ms-beg-010','u31-ms-beg-zh-010',
 'u31-ms-beg-011','u31-ms-beg-zh-011',
 'u31-ms-beg-012','u31-ms-beg-zh-012',
 'u31-zh-beg-001','u31-zh-beg-ms-001',
 'u31-zh-beg-002','u31-zh-beg-ms-002',
 'u31-zh-beg-003','u31-zh-beg-ms-003',
 'u31-zh-beg-010','u31-zh-beg-ms-010'
);

update private.quiz_question_bank q
set prompt_pinyin=case regexp_replace(q.question_id,'-ms-','-')
 when 'u31-zh-beg-001' then 'zài zǒuláng bù xiǎoxīn zhuàng dào tóngxué shí, yīng mǎshàng shuō “______”.'
 when 'u31-zh-beg-002' then 'tīng dào péngyou kǎo shàng dàxué, nǐ kěyǐ shuō: “zhēn tì nǐ gǎn dào gāo ______!”'
 when 'u31-zh-beg-003' then 'jièshào jiāxiāng shí, kěyǐ shuō: “wǒ ______ Mǎláixīyà”.'
 when 'u31-zh-beg-010' then 'zài pǔtōnghuà zhōng, “tā” hé “tā” de fāyīn dōu wéi ______.'
 else q.prompt_pinyin end
where q.learning_language_code='zh'
and q.question_id in ('u31-zh-beg-001','u31-zh-beg-ms-001','u31-zh-beg-002','u31-zh-beg-ms-002','u31-zh-beg-003','u31-zh-beg-ms-003','u31-zh-beg-010','u31-zh-beg-ms-010');

update private.quiz_question_bank
set status='approved',approved_at=pg_catalog.now()
where question_id in (
 'u31-ms-beg-001','u31-ms-beg-zh-001',
 'u31-ms-beg-002','u31-ms-beg-zh-002',
 'u31-ms-beg-005','u31-ms-beg-zh-005',
 'u31-ms-beg-010','u31-ms-beg-zh-010',
 'u31-ms-beg-011','u31-ms-beg-zh-011',
 'u31-ms-beg-012','u31-ms-beg-zh-012',
 'u31-zh-beg-001','u31-zh-beg-ms-001',
 'u31-zh-beg-002','u31-zh-beg-ms-002',
 'u31-zh-beg-003','u31-zh-beg-ms-003',
 'u31-zh-beg-010','u31-zh-beg-ms-010'
);

commit;
