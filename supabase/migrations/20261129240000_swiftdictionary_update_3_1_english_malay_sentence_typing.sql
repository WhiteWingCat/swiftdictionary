-- Add three full-sentence typing questions to English and Malay Beginner Quiz banks.
begin;
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status,prompt_pinyin
) values
('u31-en-sentence-zh-001',1,'en','zh','b-present','verb-tenses','beginner','Write the complete English sentence: {{blank}}','我是一名大学生。 请用英文写出完整句子：{{blank}}','en','u31-en-sentence-001-zh','fill_blank',null,null,'Translate the complete meaning naturally and preserve the sentence structure.','Translate the full Chinese sentence into English.','draft',null),
('u31-en-sentence-en-001',1,'en','en','b-present','verb-tenses','beginner','Write the complete English sentence: {{blank}}','Translate the Malay source sentence into English: Saya seorang pelajar universiti. Write the complete sentence: {{blank}}','en','u31-en-sentence-001-en','fill_blank',null,null,'Translate the complete meaning naturally and preserve the sentence structure.','Translate the complete Malay sentence into English.','draft',null),
('u31-en-sentence-ms-001',1,'en','ms','b-present','verb-tenses','beginner','Write the complete English sentence: {{blank}}','Saya seorang pelajar universiti. Tulis ayat penuh dalam bahasa Inggeris: {{blank}}','en','u31-en-sentence-001-ms','fill_blank',null,null,'Translate the complete meaning naturally and preserve the sentence structure.','Terjemahkan keseluruhan ayat bahasa Melayu ke dalam bahasa Inggeris.','draft',null),
('u31-en-sentence-zh-002',1,'en','zh','b-sentence','sentence-basics','beginner','Write the complete English sentence: {{blank}}','明天我们要去图书馆学习。 请用英文写出完整句子：{{blank}}','en','u31-en-sentence-002-zh','fill_blank',null,null,'Translate the complete meaning naturally and preserve the sentence structure.','Translate the full Chinese sentence into English.','draft',null),
('u31-en-sentence-en-002',1,'en','en','b-sentence','sentence-basics','beginner','Write the complete English sentence: {{blank}}','Translate the Malay source sentence into English: Esok, kami akan pergi ke perpustakaan untuk belajar. Write the complete sentence: {{blank}}','en','u31-en-sentence-002-en','fill_blank',null,null,'Translate the complete meaning naturally and preserve the sentence structure.','Translate the complete Malay sentence into English.','draft',null),
('u31-en-sentence-ms-002',1,'en','ms','b-sentence','sentence-basics','beginner','Write the complete English sentence: {{blank}}','Esok, kami akan pergi ke perpustakaan untuk belajar. Tulis ayat penuh dalam bahasa Inggeris: {{blank}}','en','u31-en-sentence-002-ms','fill_blank',null,null,'Translate the complete meaning naturally and preserve the sentence structure.','Terjemahkan keseluruhan ayat bahasa Melayu ke dalam bahasa Inggeris.','draft',null),
('u31-en-sentence-zh-003',1,'en','zh','b-articles','nouns-and-articles','beginner','Write the complete English sentence: {{blank}}','因为今天下雨，所以我带了雨伞。 请用英文写出完整句子：{{blank}}','en','u31-en-sentence-003-zh','fill_blank',null,null,'Translate the complete meaning naturally and preserve the sentence structure.','Translate the full Chinese sentence into English.','draft',null),
('u31-en-sentence-en-003',1,'en','en','b-articles','nouns-and-articles','beginner','Write the complete English sentence: {{blank}}','Translate the Malay source sentence into English: Oleh sebab hujan turun hari ini, saya membawa payung. Write the complete sentence: {{blank}}','en','u31-en-sentence-003-en','fill_blank',null,null,'Translate the complete meaning naturally and preserve the sentence structure.','Translate the complete Malay sentence into English.','draft',null),
('u31-en-sentence-ms-003',1,'en','ms','b-articles','nouns-and-articles','beginner','Write the complete English sentence: {{blank}}','Oleh sebab hujan turun hari ini, saya membawa payung. Tulis ayat penuh dalam bahasa Inggeris: {{blank}}','en','u31-en-sentence-003-ms','fill_blank',null,null,'Translate the complete meaning naturally and preserve the sentence structure.','Terjemahkan keseluruhan ayat bahasa Melayu ke dalam bahasa Inggeris.','draft',null),
('u31-ms-sentence-en-001',1,'ms','en','ms-b-greetings','ms-greetings','beginner','Tulis keseluruhan ayat bahasa Melayu: {{blank}}','I am a university student. Write the complete Malay sentence: {{blank}}','ms','u31-ms-sentence-001-en','fill_blank',null,null,'Terjemahkan maksud ayat sepenuhnya dengan susunan bahasa Melayu yang semula jadi.','Translate the complete English sentence into natural Malay.','draft',null),
('u31-ms-sentence-zh-001',1,'ms','zh','ms-b-greetings','ms-greetings','beginner','Tulis keseluruhan ayat bahasa Melayu: {{blank}}','我是一名大学生。 请用马来语写出完整句子：{{blank}}','ms','u31-ms-sentence-001-zh','fill_blank',null,null,'Terjemahkan maksud ayat sepenuhnya dengan susunan bahasa Melayu yang semula jadi.','Terjemahkan keseluruhan ayat bahasa Cina ke dalam bahasa Melayu.','draft',null),
('u31-ms-sentence-en-002',1,'ms','en','ms-b-personal-information','ms-personal-information','beginner','Tulis keseluruhan ayat bahasa Melayu: {{blank}}','We are going to the library to study tomorrow. Write the complete Malay sentence: {{blank}}','ms','u31-ms-sentence-002-en','fill_blank',null,null,'Terjemahkan maksud ayat sepenuhnya dengan susunan bahasa Melayu yang semula jadi.','Translate the complete English sentence into natural Malay.','draft',null),
('u31-ms-sentence-zh-002',1,'ms','zh','ms-b-personal-information','ms-personal-information','beginner','Tulis keseluruhan ayat bahasa Melayu: {{blank}}','明天我们要去图书馆学习。 请用马来语写出完整句子：{{blank}}','ms','u31-ms-sentence-002-zh','fill_blank',null,null,'Terjemahkan maksud ayat sepenuhnya dengan susunan bahasa Melayu yang semula jadi.','Terjemahkan keseluruhan ayat bahasa Cina ke dalam bahasa Melayu.','draft',null),
('u31-ms-sentence-en-003',1,'ms','en','ms-b-basic-sentence-order','ms-basic-sentence-order','beginner','Tulis keseluruhan ayat bahasa Melayu: {{blank}}','Because it is raining today, I brought an umbrella. Write the complete Malay sentence: {{blank}}','ms','u31-ms-sentence-003-en','fill_blank',null,null,'Terjemahkan maksud ayat sepenuhnya dengan susunan bahasa Melayu yang semula jadi.','Translate the complete English sentence into natural Malay.','draft',null),
('u31-ms-sentence-zh-003',1,'ms','zh','ms-b-basic-sentence-order','ms-basic-sentence-order','beginner','Tulis keseluruhan ayat bahasa Melayu: {{blank}}','因为今天下雨，所以我带了雨伞。 请用马来语写出完整句子：{{blank}}','ms','u31-ms-sentence-003-zh','fill_blank',null,null,'Terjemahkan maksud ayat sepenuhnya dengan susunan bahasa Melayu yang semula jadi.','Terjemahkan keseluruhan ayat bahasa Cina ke dalam bahasa Melayu.','draft',null);

insert into private.quiz_typed_answer_keys(
 question_id,revision,answer_language_code,expected_answer,accepted_alternatives
) values
('u31-en-sentence-zh-001',1,'en','I am a university student.',array['I''m a university student.','I am a university student']),
('u31-en-sentence-en-001',1,'en','I am a university student.',array['I''m a university student.']),
('u31-en-sentence-ms-001',1,'en','I am a university student.',array['I''m a university student.']),
('u31-en-sentence-zh-002',1,'en','We are going to the library to study tomorrow.',array['Tomorrow, we are going to the library to study.','We will go to the library to study tomorrow.']),
('u31-en-sentence-en-002',1,'en','We are going to the library to study tomorrow.',array['Tomorrow, we are going to the library to study.']),
('u31-en-sentence-ms-002',1,'en','We are going to the library to study tomorrow.',array['Tomorrow, we are going to the library to study.']),
('u31-en-sentence-zh-003',1,'en','Because it is raining today, I brought an umbrella.',array['It is raining today, so I brought an umbrella.','Because it is raining today I brought an umbrella.']),
('u31-en-sentence-en-003',1,'en','Because it is raining today, I brought an umbrella.',array['It is raining today, so I brought an umbrella.']),
('u31-en-sentence-ms-003',1,'en','Because it is raining today, I brought an umbrella.',array['It is raining today, so I brought an umbrella.']),
('u31-ms-sentence-en-001',1,'ms','Saya seorang pelajar universiti.',array['Saya pelajar universiti.']),
('u31-ms-sentence-zh-001',1,'ms','Saya seorang pelajar universiti.',array['Saya pelajar universiti.']),
('u31-ms-sentence-en-002',1,'ms','Esok, kami akan pergi ke perpustakaan untuk belajar.',array['Kami akan pergi ke perpustakaan untuk belajar esok.']),
('u31-ms-sentence-zh-002',1,'ms','Esok, kami akan pergi ke perpustakaan untuk belajar.',array['Kami akan pergi ke perpustakaan untuk belajar esok.']),
('u31-ms-sentence-en-003',1,'ms','Oleh sebab hujan turun hari ini, saya membawa payung.',array['Kerana hujan turun hari ini, saya membawa payung.','Hari ini hujan, jadi saya membawa payung.']),
('u31-ms-sentence-zh-003',1,'ms','Oleh sebab hujan turun hari ini, saya membawa payung.',array['Kerana hujan turun hari ini, saya membawa payung.','Hari ini hujan, jadi saya membawa payung.']);

update private.quiz_question_bank
set status='approved',approved_at=pg_catalog.now()
where question_id like 'u31-en-sentence-%' or question_id like 'u31-ms-sentence-%';

commit;
