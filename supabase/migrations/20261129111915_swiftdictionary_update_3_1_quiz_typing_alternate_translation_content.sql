-- SwiftDictionary Update 3.1 — alternate translation-pair Quiz typing content.
-- All answer keys remain private. Alternate prompts and explanations follow selected translation language.
begin;

-- en learning / ms translation / beginner (20 items).
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-en-beg-ms-001',1,'en','ms','b-present','verb-tenses','beginner','She {{blank}} to work by train every day.','Dia {{blank}} ke tempat kerja dengan kereta api setiap hari.','en','u31-en-beg-001-ms','fill_blank',null,null,'Use the third-person singular present-simple form.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-002',1,'en','ms','b-present','verb-tenses','beginner','Does your brother {{blank}} to school by bus?','Adik lelaki anda {{blank}} ke sekolah dengan bas?','en','u31-en-beg-002-ms','fill_blank',null,null,'After does, use the base form of the main verb.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-003',1,'en','ms','b-present','verb-tenses','beginner','The shop {{blank}} at nine every morning.','Kedai itu {{blank}} pada pukul sembilan setiap pagi.','en','u31-en-beg-003-ms','fill_blank',null,null,'A singular subject takes the third-person singular verb form.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-004',1,'en','ms','b-present','verb-tenses','beginner','She usually {{blank}} tea in the evening.','Dia biasanya {{blank}} teh pada waktu petang.','en','u31-en-beg-004-ms','fill_blank',null,null,'Use the present simple for a regular habit.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-005',1,'en','ms','b-sentence','sentence-basics','beginner','Isabella reads a {{blank}} every evening.','Isabella membaca sebuah {{blank}} setiap petang.','en','u31-en-beg-005-ms','fill_blank',null,null,'The missing word is the object of reads.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-006',1,'en','ms','b-sentence','sentence-basics','beginner','The children {{blank}} flowers in the garden.','Kanak-kanak itu {{blank}} bunga di taman.','en','u31-en-beg-006-ms','fill_blank',null,null,'Choose the verb that describes putting flowers in soil.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-007',1,'en','ms','b-sentence','sentence-basics','beginner','There {{blank}} three chairs in the room.','{{blank}} tiga buah kerusi di dalam bilik.','en','u31-en-beg-007-ms','fill_blank',null,null,'Use the plural form of there be with a plural noun.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-008',1,'en','ms','b-articles','nouns-and-articles','beginner','She packed {{blank}} umbrella.','Dia mengemas {{blank}} payung.','en','u31-en-beg-008-ms','fill_blank',null,null,'Umbrella begins with a vowel sound.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-009',1,'en','ms','b-articles','nouns-and-articles','beginner','I saw {{blank}} owl near the tree.','Saya ternampak {{blank}} burung hantu berhampiran pokok itu.','en','u31-en-beg-009-ms','fill_blank',null,null,'Owl begins with a vowel sound.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-010',1,'en','ms','b-articles','nouns-and-articles','beginner','Please close {{blank}} door.','Sila tutup pintu {{blank}}.','en','u31-en-beg-010-ms','fill_blank',null,null,'The particular door is identifiable from the situation.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-011',1,'en','ms','b-countable-nouns','nouns-and-quantity','beginner','We need {{blank}} information before making a decision.','Kami memerlukan {{blank}} maklumat sebelum membuat keputusan.','en','u31-en-beg-011-ms','fill_blank',null,null,'Information is uncountable in standard English.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-012',1,'en','ms','b-countable-nouns','nouns-and-quantity','beginner','She gave me two pieces of {{blank}}.','Dia memberikan saya dua {{blank}}.','en','u31-en-beg-012-ms','fill_blank',null,null,'Use a piece of to count this uncountable noun.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-013',1,'en','ms','b-countable-nouns','nouns-and-quantity','beginner','There isn''t {{blank}} furniture in this small room.','Tidak terdapat {{blank}} perabot di dalam bilik kecil ini.','en','u31-en-beg-013-ms','fill_blank',null,null,'Furniture is uncountable, so use much in this negative sentence.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-014',1,'en','ms','b-verb-combinations','everyday-vocabulary','beginner','Please {{blank}} attention to the road.','Sila {{blank}} perhatian kepada jalan raya.','en','u31-en-beg-014-ms','fill_blank',null,null,'The natural collocation is pay attention.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-015',1,'en','ms','b-verb-combinations','everyday-vocabulary','beginner','Everyone can {{blank}} a mistake when tired.','Semua orang boleh {{blank}} kesilapan apabila letih.','en','u31-en-beg-015-ms','fill_blank',null,null,'The natural collocation is make a mistake.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-016',1,'en','ms','b-verb-combinations','everyday-vocabulary','beginner','Let''s {{blank}} a short break after this exercise.','Mari kita {{blank}} sebentar selepas latihan ini.','en','u31-en-beg-016-ms','fill_blank',null,null,'The natural collocation is take a break.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-017',1,'en','ms','b-greetings-polite-expressions','everyday-vocabulary','beginner','You can reply “You''re {{blank}}” after someone says thank you.','Anda boleh membalas dengan ucapan “{{blank}}” selepas seseorang mengucapkan terima kasih.','en','u31-en-beg-017-ms','fill_blank',null,null,'This is a conventional polite reply to thanks.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-018',1,'en','ms','b-greetings-polite-expressions','everyday-vocabulary','beginner','“Good {{blank}}” is a common greeting before noon.','“Selamat {{blank}}” ialah sapaan biasa sebelum tengah hari.','en','u31-en-beg-018-ms','fill_blank',null,null,'Choose the greeting used in the early part of the day.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-019',1,'en','ms','b-places-getting-around','everyday-vocabulary','beginner','You can borrow books from a {{blank}}.','Anda boleh meminjam buku dari {{blank}}.','en','u31-en-beg-019-ms','fill_blank',null,null,'This public place lends books to visitors.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-beg-ms-020',1,'en','ms','b-places-getting-around','everyday-vocabulary','beginner','A {{blank}} treats people who need basic medical care.','Sebuah {{blank}} menyediakan rawatan perubatan asas kepada pesakit.','en','u31-en-beg-020-ms','fill_blank',null,null,'Choose the place that provides basic medical treatment.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-en-beg-ms-001',1,'en','travels','{}'::text[]),
('u31-en-beg-ms-002',1,'en','go','{}'::text[]),
('u31-en-beg-ms-003',1,'en','opens','{}'::text[]),
('u31-en-beg-ms-004',1,'en','drinks','{}'::text[]),
('u31-en-beg-ms-005',1,'en','book','{}'::text[]),
('u31-en-beg-ms-006',1,'en','plant','{}'::text[]),
('u31-en-beg-ms-007',1,'en','are','{}'::text[]),
('u31-en-beg-ms-008',1,'en','an','{}'::text[]),
('u31-en-beg-ms-009',1,'en','an','{}'::text[]),
('u31-en-beg-ms-010',1,'en','the','{}'::text[]),
('u31-en-beg-ms-011',1,'en','some','{}'::text[]),
('u31-en-beg-ms-012',1,'en','advice','{}'::text[]),
('u31-en-beg-ms-013',1,'en','much','{}'::text[]),
('u31-en-beg-ms-014',1,'en','pay','{}'::text[]),
('u31-en-beg-ms-015',1,'en','make','{}'::text[]),
('u31-en-beg-ms-016',1,'en','take','{}'::text[]),
('u31-en-beg-ms-017',1,'en','welcome','{}'::text[]),
('u31-en-beg-ms-018',1,'en','morning','{}'::text[]),
('u31-en-beg-ms-019',1,'en','library','{}'::text[]),
('u31-en-beg-ms-020',1,'en','clinic','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-en-beg-ms-001','u31-en-beg-ms-002','u31-en-beg-ms-003','u31-en-beg-ms-004','u31-en-beg-ms-005','u31-en-beg-ms-006','u31-en-beg-ms-007','u31-en-beg-ms-008','u31-en-beg-ms-009','u31-en-beg-ms-010','u31-en-beg-ms-011','u31-en-beg-ms-012','u31-en-beg-ms-013','u31-en-beg-ms-014','u31-en-beg-ms-015','u31-en-beg-ms-016','u31-en-beg-ms-017','u31-en-beg-ms-018','u31-en-beg-ms-019','u31-en-beg-ms-020')
  and revision=1 and question_type='fill_blank';

-- en learning / ms translation / intermediate (20 items).
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-en-int-ms-001',1,'en','ms','i-perfect','verb-tenses','intermediate','By the time we arrived, the film {{blank}} already started.','Sebaik sahaja kami tiba, filem itu {{blank}} pun bermula.','en','u31-en-int-001-ms','fill_blank',null,null,'Use the past perfect for an earlier past event.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-002',1,'en','ms','i-perfect','verb-tenses','intermediate','She has worked at this company {{blank}} 2021.','Dia telah bekerja di syarikat ini {{blank}} tahun 2021.','en','u31-en-int-002-ms','fill_blank',null,null,'Since introduces the starting point of an action continuing to now.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-003',1,'en','ms','i-perfect','verb-tenses','intermediate','I {{blank}} never visited Penang before last year.','Saya {{blank}} pernah melawat Pulau Pinang sebelum tahun lepas.','en','u31-en-int-003-ms','fill_blank',null,null,'Use had with the past participle to describe experience before a past time.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-004',1,'en','ms','i-perfect','verb-tenses','intermediate','They have lived here {{blank}} five years.','Mereka telah tinggal di sini {{blank}} lima tahun.','en','u31-en-int-004-ms','fill_blank',null,null,'For introduces a duration.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-005',1,'en','ms','i-perfect','verb-tenses','intermediate','When the phone rang, I {{blank}} cooking dinner.','Apabila telefon berdering, saya sedang {{blank}} makan malam.','en','u31-en-int-005-ms','fill_blank',null,null,'The past continuous describes an action in progress at a past moment.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-006',1,'en','ms','i-phrasal','phrasal-verbs','intermediate','Please {{blank}} the form before you submit it.','Sila {{blank}} borang sebelum menghantarnya.','en','u31-en-int-006-ms','fill_blank',null,null,'Fill in means complete missing information on a form.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-007',1,'en','ms','i-phrasal','phrasal-verbs','intermediate','We had to {{blank}} the meeting because the manager was ill.','Kami terpaksa {{blank}} mesyuarat kerana pengurus jatuh sakit.','en','u31-en-int-007-ms','fill_blank',null,null,'Put off means postpone an event.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-008',1,'en','ms','i-phrasal','phrasal-verbs','intermediate','Could you {{blank}} this word in the dictionary?','Bolehkah anda {{blank}} perkataan ini dalam kamus?','en','u31-en-int-008-ms','fill_blank',null,null,'Look up means search for information in a reference source.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-009',1,'en','ms','i-phrasal','phrasal-verbs','intermediate','The plane will {{blank}} at 8:30 if the weather is clear.','Pesawat itu akan {{blank}} pada pukul 8:30 jika cuaca baik.','en','u31-en-int-009-ms','fill_blank',null,null,'Take off means leave the ground when an aircraft begins to fly.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-010',1,'en','ms','i-phrasal','phrasal-verbs','intermediate','Please {{blank}} your shoes before entering the room.','Sila {{blank}} kasut anda sebelum memasuki bilik.','en','u31-en-int-010-ms','fill_blank',null,null,'Take off can also mean remove clothing or footwear.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-011',1,'en','ms','i-collocations','collocations','intermediate','The team needs to {{blank}} a decision before Friday.','Pasukan itu perlu {{blank}} keputusan sebelum hari Jumaat.','en','u31-en-int-011-ms','fill_blank',null,null,'The standard collocation is make a decision.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-012',1,'en','ms','i-collocations','collocations','intermediate','The new policy will {{blank}} an effect on small businesses.','Dasar baharu itu akan {{blank}} kesan terhadap perniagaan kecil.','en','u31-en-int-012-ms','fill_blank',null,null,'The standard collocation is have an effect on.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-013',1,'en','ms','i-collocations','collocations','intermediate','Please {{blank}} a close look at the final paragraph.','Sila {{blank}} perenggan terakhir dengan teliti.','en','u31-en-int-013-ms','fill_blank',null,null,'The natural phrase is take a close look.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-014',1,'en','ms','i-collocations','collocations','intermediate','The speaker will {{blank}} a presentation about climate adaptation.','Penceramah itu akan {{blank}} pembentangan tentang penyesuaian iklim.','en','u31-en-int-014-ms','fill_blank',null,null,'The natural collocation is give a presentation.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-015',1,'en','ms','i-word-families','word-formation','intermediate','The instructions were clear, so the task was easy to {{blank}}.','Arahan itu jelas, maka tugasan tersebut mudah untuk {{blank}}.','en','u31-en-int-015-ms','fill_blank',null,null,'Use the verb form after to.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-016',1,'en','ms','i-word-families','word-formation','intermediate','Regular practice can lead to a steady {{blank}} in confidence.','Latihan berkala boleh membawa kepada {{blank}} keyakinan yang berterusan.','en','u31-en-int-016-ms','fill_blank',null,null,'A noun is needed after the adjective steady.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-017',1,'en','ms','i-word-families','word-formation','intermediate','The report provides a useful {{blank}} of the survey results.','Laporan itu memberikan {{blank}} yang berguna tentang hasil tinjauan.','en','u31-en-int-017-ms','fill_blank',null,null,'The sentence needs a noun meaning a brief account.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-018',1,'en','ms','i-word-families','word-formation','intermediate','The instructions were written {{blank}} to avoid confusion.','Arahan itu ditulis dengan {{blank}} bagi mengelakkan kekeliruan.','en','u31-en-int-018-ms','fill_blank',null,null,'An adverb describes how the instructions were written.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-019',1,'en','ms','i-conditionals','conditional-sentences','intermediate','If the train is delayed, we can {{blank}} the bus instead.','Jika kereta api lewat, kita boleh {{blank}} bas sebagai ganti.','en','u31-en-int-019-ms','fill_blank',null,null,'Use the first conditional for a real future possibility.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-int-ms-020',1,'en','ms','i-conditionals','conditional-sentences','intermediate','If I {{blank}} more time, I would join the course.','Jika saya {{blank}} lebih banyak masa, saya akan menyertai kursus itu.','en','u31-en-int-020-ms','fill_blank',null,null,'The second conditional uses a past-form verb in the if-clause.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-en-int-ms-001',1,'en','had','{}'::text[]),
('u31-en-int-ms-002',1,'en','since','{}'::text[]),
('u31-en-int-ms-003',1,'en','had','{}'::text[]),
('u31-en-int-ms-004',1,'en','for','{}'::text[]),
('u31-en-int-ms-005',1,'en','was','{}'::text[]),
('u31-en-int-ms-006',1,'en','complete','{}'::text[]),
('u31-en-int-ms-007',1,'en','postpone','{}'::text[]),
('u31-en-int-ms-008',1,'en','find','{}'::text[]),
('u31-en-int-ms-009',1,'en','depart','{}'::text[]),
('u31-en-int-ms-010',1,'en','remove','{}'::text[]),
('u31-en-int-ms-011',1,'en','make','{}'::text[]),
('u31-en-int-ms-012',1,'en','have','{}'::text[]),
('u31-en-int-ms-013',1,'en','take','{}'::text[]),
('u31-en-int-ms-014',1,'en','give','{}'::text[]),
('u31-en-int-ms-015',1,'en','understand','{}'::text[]),
('u31-en-int-ms-016',1,'en','improvement','{}'::text[]),
('u31-en-int-ms-017',1,'en','summary','{}'::text[]),
('u31-en-int-ms-018',1,'en','clearly','{}'::text[]),
('u31-en-int-ms-019',1,'en','take','{}'::text[]),
('u31-en-int-ms-020',1,'en','had','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-en-int-ms-001','u31-en-int-ms-002','u31-en-int-ms-003','u31-en-int-ms-004','u31-en-int-ms-005','u31-en-int-ms-006','u31-en-int-ms-007','u31-en-int-ms-008','u31-en-int-ms-009','u31-en-int-ms-010','u31-en-int-ms-011','u31-en-int-ms-012','u31-en-int-ms-013','u31-en-int-ms-014','u31-en-int-ms-015','u31-en-int-ms-016','u31-en-int-ms-017','u31-en-int-ms-018','u31-en-int-ms-019','u31-en-int-ms-020')
  and revision=1 and question_type='fill_blank';

-- en learning / ms translation / advanced (20 items).
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-en-adv-ms-001',1,'en','ms','a-inversion','advanced-grammar','advanced','Rarely {{blank}} we see such a careful analysis of the evidence.','Jarang sekali kita {{blank}} analisis bukti yang begitu teliti.','en','u31-en-adv-001-ms','fill_blank',null,null,'After a negative adverb such as rarely, auxiliary inversion is used.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-002',1,'en','ms','a-inversion','advanced-grammar','advanced','Under no circumstances {{blank}} confidential files be shared outside the team.','Dalam apa jua keadaan, fail sulit {{blank}} dikongsi di luar pasukan.','en','u31-en-adv-002-ms','fill_blank',null,null,'Under no circumstances requires subject–auxiliary inversion with a modal.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-003',1,'en','ms','a-inversion','advanced-grammar','advanced','Only after checking every figure {{blank}} the analyst publish the report.','Hanya selepas menyemak setiap angka, penganalisis itu {{blank}} laporan tersebut.','en','u31-en-adv-003-ms','fill_blank',null,null,'Only after a fronted phrase, the main clause uses auxiliary inversion.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-004',1,'en','ms','a-inversion','advanced-grammar','advanced','Not until the final chapter {{blank}} the reader understand the title.','Hanya pada bab terakhir pembaca {{blank}} maksud tajuk tersebut.','en','u31-en-adv-004-ms','fill_blank',null,null,'Not until at the beginning triggers inversion in the main clause.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-005',1,'en','ms','a-idioms','idioms-fixed-expressions','advanced','After several revisions, the proposal finally saw the light of {{blank}}.','Selepas beberapa pindaan, cadangan itu akhirnya {{blank}}.','en','u31-en-adv-005-ms','fill_blank',null,null,'The idiom see the light of day means to become known or available.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-006',1,'en','ms','a-idioms','idioms-fixed-expressions','advanced','She decided to take his criticism with a grain of {{blank}}.','Dia memutuskan untuk menerima kritikannya dengan {{blank}}.','en','u31-en-adv-006-ms','fill_blank',null,null,'Take something with a grain of salt means do not accept it as completely true.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-007',1,'en','ms','a-idioms','idioms-fixed-expressions','advanced','His explanation was a red {{blank}} that distracted the committee from the real issue.','Penjelasannya merupakan satu {{blank}} yang mengalihkan perhatian jawatankuasa daripada isu sebenar.','en','u31-en-adv-007-ms','fill_blank',null,null,'A red herring is something that distracts from the main issue.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-008',1,'en','ms','a-idioms','idioms-fixed-expressions','advanced','Before making a public accusation, we should not jump to {{blank}}.','Sebelum membuat tuduhan terbuka, kita tidak patut membuat {{blank}} terburu-buru.','en','u31-en-adv-008-ms','fill_blank',null,null,'Jump to conclusions means decide too quickly without enough evidence.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-009',1,'en','ms','a-idioms','idioms-fixed-expressions','advanced','The new director quickly got to {{blank}} with the complex project.','Pengarah baharu itu cepat memahami selok-belok projek yang {{blank}} itu.','en','u31-en-adv-009-ms','fill_blank',null,null,'Get to grips with means understand or deal with something difficult.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-010',1,'en','ms','a-hedging','academic-professional-english','advanced','The preliminary results {{blank}} suggest a link between sleep and memory.','Keputusan awal itu {{blank}} menunjukkan hubungan antara tidur dengan ingatan.','en','u31-en-adv-010-ms','fill_blank',null,null,'May expresses possibility rather than certainty.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-011',1,'en','ms','a-hedging','academic-professional-english','advanced','This pattern appears to be {{blank}} with earlier findings.','Corak ini kelihatan {{blank}} dengan dapatan terdahulu.','en','u31-en-adv-011-ms','fill_blank',null,null,'Consistent with is a cautious phrase for describing agreement with evidence.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-012',1,'en','ms','a-hedging','academic-professional-english','advanced','The observed difference is {{blank}} small and may not be meaningful.','Perbezaan yang diperhatikan agak {{blank}} dan mungkin tidak bermakna.','en','u31-en-adv-012-ms','fill_blank',null,null,'Relatively qualifies the degree of smallness without overstating it.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-013',1,'en','ms','a-hedging','academic-professional-english','advanced','These figures should be interpreted with {{blank}} because the sample is limited.','Angka ini harus ditafsirkan dengan {{blank}} kerana sampelnya terhad.','en','u31-en-adv-013-ms','fill_blank',null,null,'With caution signals that a result should not be treated as definitive.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-014',1,'en','ms','a-hedging','academic-professional-english','advanced','The available evidence is {{blank}} to support a firm conclusion.','Bukti yang ada {{blank}} untuk menyokong kesimpulan yang kukuh.','en','u31-en-adv-014-ms','fill_blank',null,null,'Insufficient means not enough for the stated purpose.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-015',1,'en','ms','a-near-synonyms','precise-vocabulary','advanced','To infer is to reach a conclusion from evidence; to imply is to {{blank}} an idea indirectly.','Infer bermaksud membuat kesimpulan berdasarkan bukti; imply pula bermaksud {{blank}} sesuatu idea secara tidak langsung.','en','u31-en-adv-015-ms','fill_blank',null,null,'Suggest means communicate an idea indirectly in this contrast.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-016',1,'en','ms','a-near-synonyms','precise-vocabulary','advanced','An economic policy concerns the economy, while an economical choice is {{blank}}.','Economic berkaitan dengan ekonomi, manakala pilihan economical bermaksud {{blank}}.','en','u31-en-adv-016-ms','fill_blank',null,null,'Cost-effective describes something that achieves value without unnecessary cost.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-017',1,'en','ms','a-near-synonyms','precise-vocabulary','advanced','A historic event is important in history; a historical document is simply related to the {{blank}}.','Historic merujuk kepada peristiwa penting dalam sejarah; historical pula berkaitan dengan {{blank}}.','en','u31-en-adv-017-ms','fill_blank',null,null,'Past refers to an earlier period of time.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-018',1,'en','ms','a-near-synonyms','precise-vocabulary','advanced','A reluctant person is unwilling, whereas a hesitant person shows {{blank}} before acting.','Reluctant bermaksud tidak rela, manakala hesitant menunjukkan {{blank}} sebelum bertindak.','en','u31-en-adv-018-ms','fill_blank',null,null,'Hesitation often reflects uncertainty about what to do.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-019',1,'en','ms','a-mixed-conditionals','advanced-grammar','advanced','If I had studied medicine, I would {{blank}} a doctor now.','Jika saya belajar perubatan dahulu, sekarang saya {{blank}} seorang doktor.','en','u31-en-adv-019-ms','fill_blank',null,null,'A past unreal condition can describe a present unreal result.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-en-adv-ms-020',1,'en','ms','a-mixed-conditionals','advanced-grammar','advanced','If they had not moved abroad, they would {{blank}} near us now.','Jika mereka tidak berpindah ke luar negara dahulu, sekarang mereka akan {{blank}} berhampiran kami.','en','u31-en-adv-020-ms','fill_blank',null,null,'The past condition affects the present situation in a mixed conditional.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-en-adv-ms-001',1,'en','do','{}'::text[]),
('u31-en-adv-ms-002',1,'en','should','{}'::text[]),
('u31-en-adv-ms-003',1,'en','did','{}'::text[]),
('u31-en-adv-ms-004',1,'en','does','{}'::text[]),
('u31-en-adv-ms-005',1,'en','day','{}'::text[]),
('u31-en-adv-ms-006',1,'en','salt','{}'::text[]),
('u31-en-adv-ms-007',1,'en','herring','{}'::text[]),
('u31-en-adv-ms-008',1,'en','conclusions','{}'::text[]),
('u31-en-adv-ms-009',1,'en','grips','{}'::text[]),
('u31-en-adv-ms-010',1,'en','may','{}'::text[]),
('u31-en-adv-ms-011',1,'en','consistent','{}'::text[]),
('u31-en-adv-ms-012',1,'en','relatively','{}'::text[]),
('u31-en-adv-ms-013',1,'en','caution','{}'::text[]),
('u31-en-adv-ms-014',1,'en','insufficient','{}'::text[]),
('u31-en-adv-ms-015',1,'en','suggest','{}'::text[]),
('u31-en-adv-ms-016',1,'en','cost-effective','{}'::text[]),
('u31-en-adv-ms-017',1,'en','past','{}'::text[]),
('u31-en-adv-ms-018',1,'en','uncertainty','{}'::text[]),
('u31-en-adv-ms-019',1,'en','be','{}'::text[]),
('u31-en-adv-ms-020',1,'en','live','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-en-adv-ms-001','u31-en-adv-ms-002','u31-en-adv-ms-003','u31-en-adv-ms-004','u31-en-adv-ms-005','u31-en-adv-ms-006','u31-en-adv-ms-007','u31-en-adv-ms-008','u31-en-adv-ms-009','u31-en-adv-ms-010','u31-en-adv-ms-011','u31-en-adv-ms-012','u31-en-adv-ms-013','u31-en-adv-ms-014','u31-en-adv-ms-015','u31-en-adv-ms-016','u31-en-adv-ms-017','u31-en-adv-ms-018','u31-en-adv-ms-019','u31-en-adv-ms-020')
  and revision=1 and question_type='fill_blank';

-- zh learning / ms translation / beginner (20 items).
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-zh-beg-ms-001',1,'zh','ms','zh-b-greetings-introductions','zh-greetings-introductions','beginner','别人说“谢谢”时，可以回答“不{{blank}}”。','Apabila seseorang berkata “terima kasih”, kita boleh menjawab “sama-{{blank}}”.','zh','u31-zh-beg-001-ms','fill_blank',null,null,'这是常见的礼貌回应。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-002',1,'zh','ms','zh-b-greetings-introductions','zh-greetings-introductions','beginner','初次见面时，可以说“很高{{blank}}认识你”。','Apabila bertemu seseorang buat kali pertama, kita boleh berkata “gembira {{blank}} dengan anda”.','zh','u31-zh-beg-002-ms','fill_blank',null,null,'“高兴”表示愉快。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-003',1,'zh','ms','zh-b-greetings-introductions','zh-greetings-introductions','beginner','介绍自己的名字时，可以说“我{{blank}}李明”。','Untuk memperkenalkan nama, kita boleh berkata “Saya {{blank}} Li Ming”.','zh','u31-zh-beg-003-ms','fill_blank',null,null,'用这个动词说明姓名。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-004',1,'zh','ms','zh-b-greetings-introductions','zh-greetings-introductions','beginner','“你{{blank}}？”是询问近况的常见问候。','“Apa {{blank}}?” ialah sapaan untuk bertanya keadaan seseorang.','zh','u31-zh-beg-004-ms','fill_blank',null,null,'这是常见的问候句式。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-005',1,'zh','ms','zh-b-numbers-dates-time','zh-numbers-dates-time','beginner','一年有十{{blank}}个月。','Setahun mempunyai sepuluh tambah {{blank}} bulan.','zh','u31-zh-beg-005-ms','fill_blank',null,null,'十加二组成十二。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-006',1,'zh','ms','zh-b-numbers-dates-time','zh-numbers-dates-time','beginner','星期一的下一天是星期{{blank}}。','Hari selepas Isnin ialah hari {{blank}}.','zh','u31-zh-beg-006-ms','fill_blank',null,null,'按星期顺序往后数一天。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-007',1,'zh','ms','zh-b-numbers-dates-time','zh-numbers-dates-time','beginner','晚上十二点也可以说“夜里{{blank}}点”。','Pukul dua belas tengah malam juga boleh disebut pukul {{blank}}.','zh','u31-zh-beg-007-ms','fill_blank',null,null,'十二点对应零点。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-008',1,'zh','ms','zh-b-pronouns-basic-sentences','zh-pronouns-basic-sentences','beginner','“我”和“你”都是人称{{blank}}词。','“Saya” dan “anda” ialah kata ganti nama {{blank}}.','zh','u31-zh-beg-008-ms','fill_blank',null,null,'它们用来指代说话者或听话者。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-009',1,'zh','ms','zh-b-pronouns-basic-sentences','zh-pronouns-basic-sentences','beginner','“他们”通常指多个{{blank}}。','“他们” merujuk kepada beberapa {{blank}}.','zh','u31-zh-beg-009-ms','fill_blank',null,null,'这个词表示一群人。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-010',1,'zh','ms','zh-b-pronouns-basic-sentences','zh-pronouns-basic-sentences','beginner','“她”通常用来指女性；“他”通常用来指{{blank}}性。','“她” lazimnya merujuk kepada perempuan, manakala “他” merujuk kepada {{blank}}.','zh','u31-zh-beg-010-ms','fill_blank',null,null,'注意这两个代词的常见书写区别。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-011',1,'zh','ms','zh-b-common-actions','zh-common-actions','beginner','我每天早上{{blank}}水。','Saya {{blank}} air setiap pagi.','zh','u31-zh-beg-011-ms','fill_blank',null,null,'“喝”表示饮用液体。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-012',1,'zh','ms','zh-b-common-actions','zh-common-actions','beginner','她喜欢看{{blank}}。','Dia suka membaca {{blank}}.','zh','u31-zh-beg-012-ms','fill_blank',null,null,'“看书”是常见的动宾搭配。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-013',1,'zh','ms','zh-b-common-actions','zh-common-actions','beginner','他正在{{blank}}饭。','Dia sedang {{blank}} nasi.','zh','u31-zh-beg-013-ms','fill_blank',null,null,'用这个动词表示进食。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-014',1,'zh','ms','zh-b-common-actions','zh-common-actions','beginner','我正在{{blank}}中文。','Saya sedang {{blank}} bahasa Cina.','zh','u31-zh-beg-014-ms','fill_blank',null,null,'这个动词表示学习知识或技能。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-015',1,'zh','ms','zh-b-places-getting-around','zh-places-getting-around','beginner','我每天去{{blank}}学习。','Saya pergi ke {{blank}} untuk belajar setiap hari.','zh','u31-zh-beg-015-ms','fill_blank',null,null,'这是学生上课和学习的地方。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-016',1,'zh','ms','zh-b-places-getting-around','zh-places-getting-around','beginner','请问，{{blank}}在哪里？','Maaf, di manakah {{blank}}?','zh','u31-zh-beg-016-ms','fill_blank',null,null,'这是人们乘车出行的地点。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-017',1,'zh','ms','zh-b-places-getting-around','zh-places-getting-around','beginner','我去{{blank}}借书。','Saya pergi ke {{blank}} untuk meminjam buku.','zh','u31-zh-beg-017-ms','fill_blank',null,null,'这个地方提供借阅书籍的服务。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-018',1,'zh','ms','zh-b-questions-negation','zh-questions-negation','beginner','他{{blank}}老师。','Dia {{blank}} seorang guru.','zh','u31-zh-beg-018-ms','fill_blank',null,null,'用“不是”表达对身份或事实的否定。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-019',1,'zh','ms','zh-b-questions-negation','zh-questions-negation','beginner','你{{blank}}去哪里？','Awak {{blank}} pergi ke mana?','zh','u31-zh-beg-019-ms','fill_blank',null,null,'“要”可以表示打算或将要做某事。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-beg-ms-020',1,'zh','ms','zh-b-questions-negation','zh-questions-negation','beginner','你喜欢茶{{blank}}咖啡？','Awak suka teh {{blank}} kopi?','zh','u31-zh-beg-020-ms','fill_blank',null,null,'在选择疑问句中，用“还是”连接选项。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-zh-beg-ms-001',1,'zh','客气','{}'::text[]),
('u31-zh-beg-ms-002',1,'zh','兴','{}'::text[]),
('u31-zh-beg-ms-003',1,'zh','叫','{}'::text[]),
('u31-zh-beg-ms-004',1,'zh','好吗','{}'::text[]),
('u31-zh-beg-ms-005',1,'zh','二','{}'::text[]),
('u31-zh-beg-ms-006',1,'zh','二','{}'::text[]),
('u31-zh-beg-ms-007',1,'zh','零','{}'::text[]),
('u31-zh-beg-ms-008',1,'zh','代','{}'::text[]),
('u31-zh-beg-ms-009',1,'zh','人','{}'::text[]),
('u31-zh-beg-ms-010',1,'zh','男','{}'::text[]),
('u31-zh-beg-ms-011',1,'zh','喝','{}'::text[]),
('u31-zh-beg-ms-012',1,'zh','书','{}'::text[]),
('u31-zh-beg-ms-013',1,'zh','吃','{}'::text[]),
('u31-zh-beg-ms-014',1,'zh','学习','{}'::text[]),
('u31-zh-beg-ms-015',1,'zh','学校','{}'::text[]),
('u31-zh-beg-ms-016',1,'zh','车站','{}'::text[]),
('u31-zh-beg-ms-017',1,'zh','图书馆','{}'::text[]),
('u31-zh-beg-ms-018',1,'zh','不是','{}'::text[]),
('u31-zh-beg-ms-019',1,'zh','要','{}'::text[]),
('u31-zh-beg-ms-020',1,'zh','还是','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-zh-beg-ms-001','u31-zh-beg-ms-002','u31-zh-beg-ms-003','u31-zh-beg-ms-004','u31-zh-beg-ms-005','u31-zh-beg-ms-006','u31-zh-beg-ms-007','u31-zh-beg-ms-008','u31-zh-beg-ms-009','u31-zh-beg-ms-010','u31-zh-beg-ms-011','u31-zh-beg-ms-012','u31-zh-beg-ms-013','u31-zh-beg-ms-014','u31-zh-beg-ms-015','u31-zh-beg-ms-016','u31-zh-beg-ms-017','u31-zh-beg-ms-018','u31-zh-beg-ms-019','u31-zh-beg-ms-020')
  and revision=1 and question_type='fill_blank';

-- zh learning / ms translation / intermediate (20 items).
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-zh-int-ms-001',1,'zh','ms','zh-i-measure-words','zh-measure-words','intermediate','这家店买了三{{blank}}新桌子。','Kedai itu membeli tiga {{blank}} meja baharu.','zh','u31-zh-int-001-ms','fill_blank',null,null,'量词“张”常用于桌子、纸张等平面物品。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-002',1,'zh','ms','zh-i-measure-words','zh-measure-words','intermediate','老师给每位学生发了一{{blank}}练习纸。','Guru memberikan se{{blank}} kertas latihan kepada setiap murid.','zh','u31-zh-int-002-ms','fill_blank',null,null,'纸张通常用“张”来计量。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-003',1,'zh','ms','zh-i-measure-words','zh-measure-words','intermediate','门口停着两{{blank}}自行车。','Dua {{blank}} basikal diletakkan di pintu masuk.','zh','u31-zh-int-003-ms','fill_blank',null,null,'“辆”用于汽车、自行车等车辆。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-004',1,'zh','ms','zh-i-measure-words','zh-measure-words','intermediate','我想买一{{blank}}词典。','Saya ingin membeli se{{blank}} kamus.','zh','u31-zh-int-004-ms','fill_blank',null,null,'书籍和词典通常用“本”作量词。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-005',1,'zh','ms','zh-i-measure-words','zh-measure-words','intermediate','桌上放着一{{blank}}钥匙。','Terdapat se{{blank}} kunci di atas meja.','zh','u31-zh-int-005-ms','fill_blank',null,null,'“把”可用于有把手或便于握持的物品，如钥匙。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-006',1,'zh','ms','zh-i-grammar-particles','zh-grammar-particles','intermediate','我已经做{{blank}}作业，现在可以休息了。','Saya telah {{blank}} kerja rumah, sekarang boleh berehat.','zh','u31-zh-int-006-ms','fill_blank',null,null,'“做完”表示动作已经完成。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-007',1,'zh','ms','zh-i-grammar-particles','zh-grammar-particles','intermediate','她比我高{{blank}}。','Dia lebih tinggi {{blank}} daripada saya.','zh','u31-zh-int-007-ms','fill_blank',null,null,'“一点”或“一些”可表示程度差异；此处使用“一点”。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-008',1,'zh','ms','zh-i-grammar-particles','zh-grammar-particles','intermediate','这本书我看{{blank}}两遍了。','Saya {{blank}} membaca buku ini sebanyak dua kali.','zh','u31-zh-int-008-ms','fill_blank',null,null,'句末“了”可以表示新情况或动作完成。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-009',1,'zh','ms','zh-i-grammar-particles','zh-grammar-particles','intermediate','他正在{{blank}}报告，别打扰他。','Dia sedang {{blank}} laporan, jangan ganggu dia.','zh','u31-zh-int-009-ms','fill_blank',null,null,'“写”是动词，放在“正在”之后表示正在进行的动作。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-010',1,'zh','ms','zh-i-grammar-particles','zh-grammar-particles','intermediate','如果你有问题，可以随时问{{blank}}。','Jika anda mempunyai soalan, anda boleh bertanya kepada {{blank}} pada bila-bila masa.','zh','u31-zh-int-010-ms','fill_blank',null,null,'我在这里作动词“问”的宾语。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-011',1,'zh','ms','zh-i-time-expressions','zh-time-expressions','intermediate','会议从上午九点{{blank}}下午四点。','Mesyuarat berlangsung dari pukul 9 pagi {{blank}} pukul 4 petang.','zh','u31-zh-int-011-ms','fill_blank',null,null,'“从……到……”表示时间或范围的起点和终点。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-012',1,'zh','ms','zh-i-time-expressions','zh-time-expressions','intermediate','我搬到这里{{blank}}三年了。','Saya {{blank}} tinggal di sini selama tiga tahun.','zh','u31-zh-int-012-ms','fill_blank',null,null,'“已经”表示某事到现在为止已经发生或持续。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-013',1,'zh','ms','zh-i-time-expressions','zh-time-expressions','intermediate','他{{blank}}完晚饭就去散步。','Dia {{blank}} makan malam sebelum pergi berjalan-jalan.','zh','u31-zh-int-013-ms','fill_blank',null,null,'The verb 吃 completes the phrase 吃完晚饭.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-014',1,'zh','ms','zh-i-time-expressions','zh-time-expressions','intermediate','我们最好提前十分钟{{blank}}，以免迟到。','Kita sebaik-baiknya {{blank}} sepuluh minit lebih awal supaya tidak lewat.','zh','u31-zh-int-014-ms','fill_blank',null,null,'“出发”表示开始启程。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-015',1,'zh','ms','zh-i-time-expressions','zh-time-expressions','intermediate','她通常{{blank}}晚上练习钢琴。','Dia biasanya berlatih piano {{blank}} waktu malam.','zh','u31-zh-int-015-ms','fill_blank',null,null,'在 can introduce the time or setting of an action.','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-016',1,'zh','ms','zh-i-comparisons','zh-comparisons','intermediate','这条路比那条路{{blank}}得多。','Jalan ini jauh lebih {{blank}} daripada jalan itu.','zh','u31-zh-int-016-ms','fill_blank',null,null,'“宽”表示宽度大，常用于比较道路或空间。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-017',1,'zh','ms','zh-i-comparisons','zh-comparisons','intermediate','今天的天气没有昨天{{blank}}。','Cuaca hari ini tidak se{{blank}} semalam.','zh','u31-zh-int-017-ms','fill_blank',null,null,'“没有……那么……”用于否定比较。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-018',1,'zh','ms','zh-i-comparisons','zh-comparisons','intermediate','这项任务比我想象的{{blank}}。','Tugas ini lebih {{blank}} daripada yang saya sangkakan.','zh','u31-zh-int-018-ms','fill_blank',null,null,'“难”表示不容易完成或理解。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-019',1,'zh','ms','zh-i-comparisons','zh-comparisons','intermediate','她说得比我{{blank}}。','Dia bercakap dengan lebih {{blank}} daripada saya.','zh','u31-zh-int-019-ms','fill_blank',null,null,'“清楚”可作补语，说明说话的清晰程度。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-int-ms-020',1,'zh','ms','zh-i-sentence-expansion','zh-sentence-expansion','intermediate','因为下雨，比赛{{blank}}到下周举行。','Disebabkan hujan, perlawanan itu {{blank}} ke minggu hadapan.','zh','u31-zh-int-020-ms','fill_blank',null,null,'“改到”表示把时间安排调整到另一个日期。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-zh-int-ms-001',1,'zh','张','{}'::text[]),
('u31-zh-int-ms-002',1,'zh','张','{}'::text[]),
('u31-zh-int-ms-003',1,'zh','辆','{}'::text[]),
('u31-zh-int-ms-004',1,'zh','本','{}'::text[]),
('u31-zh-int-ms-005',1,'zh','把','{}'::text[]),
('u31-zh-int-ms-006',1,'zh','完','{}'::text[]),
('u31-zh-int-ms-007',1,'zh','一点','{}'::text[]),
('u31-zh-int-ms-008',1,'zh','了','{}'::text[]),
('u31-zh-int-ms-009',1,'zh','写','{}'::text[]),
('u31-zh-int-ms-010',1,'zh','我','{}'::text[]),
('u31-zh-int-ms-011',1,'zh','到','{}'::text[]),
('u31-zh-int-ms-012',1,'zh','已经','{}'::text[]),
('u31-zh-int-ms-013',1,'zh','吃','{}'::text[]),
('u31-zh-int-ms-014',1,'zh','出发','{}'::text[]),
('u31-zh-int-ms-015',1,'zh','在','{}'::text[]),
('u31-zh-int-ms-016',1,'zh','宽','{}'::text[]),
('u31-zh-int-ms-017',1,'zh','热','{}'::text[]),
('u31-zh-int-ms-018',1,'zh','难','{}'::text[]),
('u31-zh-int-ms-019',1,'zh','清楚','{}'::text[]),
('u31-zh-int-ms-020',1,'zh','改','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-zh-int-ms-001','u31-zh-int-ms-002','u31-zh-int-ms-003','u31-zh-int-ms-004','u31-zh-int-ms-005','u31-zh-int-ms-006','u31-zh-int-ms-007','u31-zh-int-ms-008','u31-zh-int-ms-009','u31-zh-int-ms-010','u31-zh-int-ms-011','u31-zh-int-ms-012','u31-zh-int-ms-013','u31-zh-int-ms-014','u31-zh-int-ms-015','u31-zh-int-ms-016','u31-zh-int-ms-017','u31-zh-int-ms-018','u31-zh-int-ms-019','u31-zh-int-ms-020')
  and revision=1 and question_type='fill_blank';

-- zh learning / ms translation / advanced (20 items).
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-zh-adv-ms-001',1,'zh','ms','zh-a-complex-sentences','zh-complex-sentences','advanced','尽管天气恶劣，活动仍然{{blank}}举行。','Walaupun cuaca buruk, acara itu tetap diadakan mengikut {{blank}}.','zh','u31-zh-adv-001-ms','fill_blank',null,null,'“如期”表示按照原定时间进行。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-002',1,'zh','ms','zh-a-complex-sentences','zh-complex-sentences','advanced','只有认真核对资料，才能避免不必要的{{blank}}。','Dengan menyemak maklumat secara teliti, kita dapat mengelakkan {{blank}} yang tidak perlu.','zh','u31-zh-adv-002-ms','fill_blank',null,null,'“疏漏”指因疏忽而遗漏或出现差错。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-003',1,'zh','ms','zh-a-complex-sentences','zh-complex-sentences','advanced','与其一味抱怨，不如主动寻找解决{{blank}}。','Daripada terus mengeluh, lebih baik kita mencari {{blank}} penyelesaian.','zh','u31-zh-adv-003-ms','fill_blank',null,null,'“解决办法”是处理问题时常用的搭配。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-004',1,'zh','ms','zh-a-complex-sentences','zh-complex-sentences','advanced','这项规定一经公布，便引起社会广泛{{blank}}。','Peraturan itu mendapat {{blank}} meluas daripada masyarakat selepas diumumkan.','zh','u31-zh-adv-004-ms','fill_blank',null,null,'“引起关注”表示受到人们注意。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-005',1,'zh','ms','zh-a-connectors','zh-connectors','advanced','由于证据不足，调查工作暂时被{{blank}}。','Disebabkan kekurangan bukti, siasatan itu telah {{blank}} buat sementara waktu.','zh','u31-zh-adv-005-ms','fill_blank',null,null,'“搁置”表示暂时停止处理某件事。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-006',1,'zh','ms','zh-a-connectors','zh-connectors','advanced','无论结果如何，我们都应保持{{blank}}。','Walau apa pun keputusannya, kita harus kekal {{blank}}.','zh','u31-zh-adv-006-ms','fill_blank',null,null,'“保持冷静”表示控制情绪并理性应对。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-007',1,'zh','ms','zh-a-connectors','zh-connectors','advanced','该方案既考虑成本，也兼顾实际{{blank}}。','Cadangan itu mengambil kira kos dan juga {{blank}} sebenar.','zh','u31-zh-adv-007-ms','fill_blank',null,null,'“实际需求”指现实情况下真正需要的事项。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-008',1,'zh','ms','zh-a-connectors','zh-connectors','advanced','他不仅完成了任务，还提出了具有{{blank}}性的建议。','Dia bukan sahaja menyelesaikan tugasan, malah mengemukakan cadangan yang {{blank}}.','zh','u31-zh-adv-008-ms','fill_blank',null,null,'“建设性建议”指有助于改善情况的建议。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-009',1,'zh','ms','zh-a-idioms-proverbs','zh-idioms-proverbs','advanced','塞翁失马，{{blank}}非福。','Peribahasa ini membawa maksud bahawa nasib malang mungkin menjadi {{blank}}.','zh','u31-zh-adv-009-ms','fill_blank',null,null,'“焉知非福”表示坏事未必不会带来好结果。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-010',1,'zh','ms','zh-a-idioms-proverbs','zh-idioms-proverbs','advanced','画蛇添足，反而显得多此一{{blank}}。','Perbuatan menambah perkara yang tidak perlu hanya menjadikan usaha itu suatu {{blank}}.','zh','u31-zh-adv-010-ms','fill_blank',null,null,'“多此一举”指做了不必要的事。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-011',1,'zh','ms','zh-a-idioms-proverbs','zh-idioms-proverbs','advanced','他做事总是三思而{{blank}}，很少冲动决定。','Dia sentiasa berfikir dengan teliti sebelum {{blank}}.','zh','u31-zh-adv-011-ms','fill_blank',null,null,'“三思而后行”提醒人们考虑清楚再行动。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-012',1,'zh','ms','zh-a-idioms-proverbs','zh-idioms-proverbs','advanced','亡羊补牢，为时未{{blank}}。','Masih belum terlalu {{blank}} untuk membetulkan kesilapan.','zh','u31-zh-adv-012-ms','fill_blank',null,null,'“为时未晚”表示现在采取行动仍然来得及。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-013',1,'zh','ms','zh-a-nuanced-vocabulary','zh-nuanced-vocabulary','advanced','他对细节的观察十分{{blank}}。','Pemerhatiannya terhadap butiran sangat {{blank}}.','zh','u31-zh-adv-013-ms','fill_blank',null,null,'“敏锐”表示感知或判断能力强。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-014',1,'zh','ms','zh-a-nuanced-vocabulary','zh-nuanced-vocabulary','advanced','这个词带有明显的{{blank}}色彩。','Perkataan ini mempunyai konotasi yang jelas {{blank}}.','zh','u31-zh-adv-014-ms','fill_blank',null,null,'“贬义”表示带有负面或贬低的含义。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-015',1,'zh','ms','zh-a-nuanced-vocabulary','zh-nuanced-vocabulary','advanced','他的语气并非责备，而是略带{{blank}}。','Nada suaranya bukan menyalahkan, tetapi sedikit {{blank}}.','zh','u31-zh-adv-015-ms','fill_blank',null,null,'“无奈”表达无法改变现状的感受。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-016',1,'zh','ms','zh-a-nuanced-vocabulary','zh-nuanced-vocabulary','advanced','这项研究的结论仍有待进一步{{blank}}。','Kesimpulan kajian ini masih perlu {{blank}} dengan lebih lanjut.','zh','u31-zh-adv-016-ms','fill_blank',null,null,'“验证”表示通过证据或方法确认是否正确。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-017',1,'zh','ms','zh-a-natural-expression-literature','zh-natural-expression-literature','advanced','该作品通过细腻描写呈现人物内心的{{blank}}。','Karya itu menggambarkan {{blank}} dalam jiwa watak melalui huraian yang halus.','zh','u31-zh-adv-017-ms','fill_blank',null,null,'“转变”表示状态、想法或方向发生变化。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-018',1,'zh','ms','zh-a-natural-expression-literature','zh-natural-expression-literature','advanced','叙述者采用第一人称，增强了故事的{{blank}}感。','Penggunaan sudut pandangan orang pertama meningkatkan rasa {{blank}} dalam cerita.','zh','u31-zh-adv-018-ms','fill_blank',null,null,'“真实感”表示让读者觉得可信、贴近现实。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-019',1,'zh','ms','zh-a-natural-expression-literature','zh-natural-expression-literature','advanced','这一段文字以含蓄的方式表达离别的{{blank}}。','Petikan ini menyampaikan rasa {{blank}} akibat perpisahan secara tersirat.','zh','u31-zh-adv-019-ms','fill_blank',null,null,'“感伤”表示因离别或回忆而产生的忧伤情绪。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft'),
('u31-zh-adv-ms-020',1,'zh','ms','zh-a-natural-expression-literature','zh-natural-expression-literature','advanced','作者借景抒情，使自然景物成为情绪的{{blank}}。','Penulis menggunakan gambaran alam sebagai {{blank}} untuk menyampaikan emosi.','zh','u31-zh-adv-020-ms','fill_blank',null,null,'“载体”指承载或传达某种内容的媒介。','Perhatikan makna ayat dan pilih perkataan yang paling sesuai.','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-zh-adv-ms-001',1,'zh','如期','{}'::text[]),
('u31-zh-adv-ms-002',1,'zh','疏漏','{}'::text[]),
('u31-zh-adv-ms-003',1,'zh','办法','{}'::text[]),
('u31-zh-adv-ms-004',1,'zh','关注','{}'::text[]),
('u31-zh-adv-ms-005',1,'zh','搁置','{}'::text[]),
('u31-zh-adv-ms-006',1,'zh','冷静','{}'::text[]),
('u31-zh-adv-ms-007',1,'zh','需求','{}'::text[]),
('u31-zh-adv-ms-008',1,'zh','建设','{}'::text[]),
('u31-zh-adv-ms-009',1,'zh','焉知','{}'::text[]),
('u31-zh-adv-ms-010',1,'zh','举','{}'::text[]),
('u31-zh-adv-ms-011',1,'zh','后行','{}'::text[]),
('u31-zh-adv-ms-012',1,'zh','晚','{}'::text[]),
('u31-zh-adv-ms-013',1,'zh','敏锐','{}'::text[]),
('u31-zh-adv-ms-014',1,'zh','贬义','{}'::text[]),
('u31-zh-adv-ms-015',1,'zh','无奈','{}'::text[]),
('u31-zh-adv-ms-016',1,'zh','验证','{}'::text[]),
('u31-zh-adv-ms-017',1,'zh','转变','{}'::text[]),
('u31-zh-adv-ms-018',1,'zh','真实','{}'::text[]),
('u31-zh-adv-ms-019',1,'zh','感伤','{}'::text[]),
('u31-zh-adv-ms-020',1,'zh','载体','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-zh-adv-ms-001','u31-zh-adv-ms-002','u31-zh-adv-ms-003','u31-zh-adv-ms-004','u31-zh-adv-ms-005','u31-zh-adv-ms-006','u31-zh-adv-ms-007','u31-zh-adv-ms-008','u31-zh-adv-ms-009','u31-zh-adv-ms-010','u31-zh-adv-ms-011','u31-zh-adv-ms-012','u31-zh-adv-ms-013','u31-zh-adv-ms-014','u31-zh-adv-ms-015','u31-zh-adv-ms-016','u31-zh-adv-ms-017','u31-zh-adv-ms-018','u31-zh-adv-ms-019','u31-zh-adv-ms-020')
  and revision=1 and question_type='fill_blank';

-- ms learning / zh translation / beginner (20 items).
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-ms-beg-zh-001',1,'ms','zh','ms-b-greetings','ms-greetings','beginner','Pada waktu pagi, kita mengucapkan “Selamat {{blank}}”.','早上，我们说“{{blank}}”。','ms','u31-ms-beg-001-zh','fill_blank',null,null,'Gunakan sapaan yang sesuai pada awal hari.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-002',1,'ms','zh','ms-b-greetings','ms-greetings','beginner','Balasan lazim bagi “Terima kasih” ialah “Sama-{{blank}}”.','“谢谢”可以回答“不{{blank}}”。','ms','u31-ms-beg-002-zh','fill_blank',null,null,'Ini ialah ungkapan balasan yang sopan.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-003',1,'ms','zh','ms-b-greetings','ms-greetings','beginner','Jawapan biasa bagi “Apa khabar?” ialah “Khabar {{blank}}, terima kasih”.','“Apa khabar?” 是询问近况的问候，常见回答是“{{blank}}”。','ms','u31-ms-beg-003-zh','fill_blank',null,null,'Ungkapan ini menyatakan keadaan yang positif.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-004',1,'ms','zh','ms-b-greetings','ms-greetings','beginner','“Selamat malam” digunakan pada waktu {{blank}}.','“Selamat malam” 用于{{blank}}。','ms','u31-ms-beg-004-zh','fill_blank',null,null,'Sapaan ini sepadan dengan waktu selepas petang.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-005',1,'ms','zh','ms-b-personal-information','ms-personal-information','beginner','Untuk memperkenalkan nama, kita boleh berkata “Nama {{blank}} Aina”.','介绍姓名时，可以说“{{blank}} Aina”。','ms','u31-ms-beg-005-zh','fill_blank',null,null,'Ungkapan ini bermaksud “My name is Aina”.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-006',1,'ms','zh','ms-b-personal-information','ms-personal-information','beginner','“Saya tinggal {{blank}} Shah Alam” menyatakan tempat kediaman.','“Saya tinggal {{blank}} Shah Alam”表示居住在 Shah Alam。','ms','u31-ms-beg-006-zh','fill_blank',null,null,'Gunakan kata sendi yang menunjukkan lokasi.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-007',1,'ms','zh','ms-b-personal-information','ms-personal-information','beginner','“Saya berasal {{blank}} Johor” menyatakan tempat asal.','“Saya berasal {{blank}} Johor”中的介词表示“来自”。','ms','u31-ms-beg-007-zh','fill_blank',null,null,'Kata sendi ini membawa maksud “from”.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-008',1,'ms','zh','ms-b-personal-information','ms-personal-information','beginner','Ayat “Nama saya Farid” digunakan untuk memperkenalkan {{blank}}.','“Nama saya Farid”用于介绍自己的{{blank}}。','ms','u31-ms-beg-008-zh','fill_blank',null,null,'Fikirkan maklumat diri yang dinyatakan dalam ayat itu.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-009',1,'ms','zh','ms-b-basic-sentence-order','ms-basic-sentence-order','beginner','Murid itu {{blank}} buku di perpustakaan.','那名学生在图书馆{{blank}}书。','ms','u31-ms-beg-009-zh','fill_blank',null,null,'Pilih kata kerja yang sesuai dengan objek “buku”.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-010',1,'ms','zh','ms-b-basic-sentence-order','ms-basic-sentence-order','beginner','Dalam ayat “Kakak memasak nasi”, “Kakak” ialah {{blank}}.','在“Kakak memasak nasi”中，“Kakak”是{{blank}}。','ms','u31-ms-beg-010-zh','fill_blank',null,null,'Kenal pasti pihak yang melakukan perbuatan.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-011',1,'ms','zh','ms-b-basic-sentence-order','ms-basic-sentence-order','beginner','Ayat penyata lazimnya mempunyai subjek dan {{blank}}.','陈述句通常由主语和{{blank}}组成。','ms','u31-ms-beg-011-zh','fill_blank',null,null,'Bahagian ini memberikan maklumat tentang subjek.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-012',1,'ms','zh','ms-b-basic-sentence-order','ms-basic-sentence-order','beginner','Dalam ayat “Adik tidur”, “tidur” ialah bahagian {{blank}}.','在“Adik tidur”中，“tidur”属于{{blank}}部分。','ms','u31-ms-beg-012-zh','fill_blank',null,null,'Bahagian ini menerangkan perkara tentang subjek.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-013',1,'ms','zh','ms-b-asking-for-help','ms-topic-asking-for-help','beginner','Untuk meminta bantuan dengan sopan, kita boleh berkata “Boleh saya {{blank}} bantuan?”','礼貌地请求帮助时，可以说“Boleh saya {{blank}} bantuan?”','ms','u31-ms-beg-013-zh','fill_blank',null,null,'Kata kerja ini digunakan untuk menyatakan permintaan.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-014',1,'ms','zh','ms-b-asking-for-help','ms-topic-asking-for-help','beginner','“Boleh kamu {{blank}} saya?” ialah permintaan bantuan.','“Boleh kamu bantu saya?” 是请求对方提供{{blank}}。','ms','u31-ms-beg-014-zh','fill_blank',null,null,'Pilih kata kerja yang bermaksud memberi pertolongan.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-015',1,'ms','zh','ms-b-community-places','ms-topic-community-places','beginner','Kita boleh meminjam buku di {{blank}}.','我们可以在{{blank}}借书。','ms','u31-ms-beg-015-zh','fill_blank',null,null,'Tempat ini menyediakan perkhidmatan pinjaman buku.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-016',1,'ms','zh','ms-b-community-places','ms-topic-community-places','beginner','Pesakit boleh mendapatkan rawatan asas di {{blank}}.','病人可以在{{blank}}接受基本治疗。','ms','u31-ms-beg-016-zh','fill_blank',null,null,'Tempat ini menyediakan pemeriksaan dan rawatan kesihatan asas.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-017',1,'ms','zh','ms-b-daily-activities','ms-topic-daily-activities','beginner','Saya {{blank}} sebelum pergi bekerja.','我在上班前{{blank}}。','ms','u31-ms-beg-017-zh','fill_blank',null,null,'Kata kerja ini bermaksud mengambil hidangan pagi.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-018',1,'ms','zh','ms-b-daily-activities','ms-topic-daily-activities','beginner','Mereka {{blank}} ke sekolah pada pukul tujuh.','他们在早上七点{{blank}}去学校。','ms','u31-ms-beg-018-zh','fill_blank',null,null,'Gunakan kata kerja yang menyatakan pergerakan ke sesuatu tempat.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-019',1,'ms','zh','ms-b-daily-activities','ms-topic-daily-activities','beginner','Selepas bangun tidur, saya {{blank}} muka.','起床后，我会{{blank}}脸。','ms','u31-ms-beg-019-zh','fill_blank',null,null,'Pilih kata kerja yang bermaksud membersihkan dengan air.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-beg-zh-020',1,'ms','zh','ms-b-daily-activities','ms-topic-daily-activities','beginner','Pada waktu malam, adik {{blank}} sebelum tidur.','晚上，弟弟在睡觉前会{{blank}}。','ms','u31-ms-beg-020-zh','fill_blank',null,null,'Aktiviti ini dilakukan dengan melihat dan memahami tulisan.','请结合句意和语境，选择最合适的词语。','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-ms-beg-zh-001',1,'ms','pagi','{}'::text[]),
('u31-ms-beg-zh-002',1,'ms','sama','{}'::text[]),
('u31-ms-beg-zh-003',1,'ms','baik','{}'::text[]),
('u31-ms-beg-zh-004',1,'ms','malam','{}'::text[]),
('u31-ms-beg-zh-005',1,'ms','saya','{}'::text[]),
('u31-ms-beg-zh-006',1,'ms','di','{}'::text[]),
('u31-ms-beg-zh-007',1,'ms','dari','{}'::text[]),
('u31-ms-beg-zh-008',1,'ms','nama','{}'::text[]),
('u31-ms-beg-zh-009',1,'ms','membaca','{}'::text[]),
('u31-ms-beg-zh-010',1,'ms','subjek','{}'::text[]),
('u31-ms-beg-zh-011',1,'ms','predikat','{}'::text[]),
('u31-ms-beg-zh-012',1,'ms','predikat','{}'::text[]),
('u31-ms-beg-zh-013',1,'ms','minta','{}'::text[]),
('u31-ms-beg-zh-014',1,'ms','bantu','{}'::text[]),
('u31-ms-beg-zh-015',1,'ms','perpustakaan','{}'::text[]),
('u31-ms-beg-zh-016',1,'ms','klinik','{}'::text[]),
('u31-ms-beg-zh-017',1,'ms','bersarapan','{}'::text[]),
('u31-ms-beg-zh-018',1,'ms','pergi','{}'::text[]),
('u31-ms-beg-zh-019',1,'ms','membasuh','{}'::text[]),
('u31-ms-beg-zh-020',1,'ms','membaca','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-ms-beg-zh-001','u31-ms-beg-zh-002','u31-ms-beg-zh-003','u31-ms-beg-zh-004','u31-ms-beg-zh-005','u31-ms-beg-zh-006','u31-ms-beg-zh-007','u31-ms-beg-zh-008','u31-ms-beg-zh-009','u31-ms-beg-zh-010','u31-ms-beg-zh-011','u31-ms-beg-zh-012','u31-ms-beg-zh-013','u31-ms-beg-zh-014','u31-ms-beg-zh-015','u31-ms-beg-zh-016','u31-ms-beg-zh-017','u31-ms-beg-zh-018','u31-ms-beg-zh-019','u31-ms-beg-zh-020')
  and revision=1 and question_type='fill_blank';

-- ms learning / zh translation / intermediate (20 items).
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-ms-int-zh-001',1,'ms','zh','ms-i-imbuhan-meN','ms-affixes-meN','intermediate','Kata kerja “tulis” menjadi “{{blank}}” apabila menerima awalan meN- dengan bentuk yang betul.','动词“tulis”加上 meN- 前缀后变成“{{blank}}”。','ms','u31-ms-int-001-zh','fill_blank',null,null,'Awalan meN- berubah bentuk mengikut huruf awal kata dasar.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-002',1,'ms','zh','ms-i-imbuhan-meN','ms-affixes-meN','intermediate','Bentuk terbitan yang betul daripada kata dasar “sapu” ialah “{{blank}}”.','词根“sapu”的正确派生形式是“{{blank}}”。','ms','u31-ms-int-002-zh','fill_blank',null,null,'Huruf s pada kata dasar mengalami perubahan apabila menerima meN-.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-003',1,'ms','zh','ms-i-imbuhan-meN','ms-affixes-meN','intermediate','Kata dasar “ambil” membentuk kata kerja aktif “{{blank}}”.','词根“ambil”形成的主动动词是“{{blank}}”。','ms','u31-ms-int-003-zh','fill_blank',null,null,'Awalan meN- menjadi meng- sebelum kata dasar yang bermula dengan vokal.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-004',1,'ms','zh','ms-i-imbuhan-meN','ms-affixes-meN','intermediate','Ayat “Mereka {{blank}} keputusan bersama-sama” menggunakan kata kerja yang tepat.','他们一起{{blank}}决定。','ms','u31-ms-int-004-zh','fill_blank',null,null,'Kata kerja “membuat keputusan” ialah kolokasi yang lazim.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-005',1,'ms','zh','ms-i-imbuhan-meN','ms-affixes-meN','intermediate','Kata terbitan daripada “kaji” yang bermaksud menjalankan penyelidikan ialah “{{blank}}”.','表示进行研究的“kaji”派生词是“{{blank}}”。','ms','u31-ms-int-005-zh','fill_blank',null,null,'Bentuk mengkaji menggunakan awalan meng- sebelum kata dasar ini.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-006',1,'ms','zh','ms-i-penjodoh-bilangan','ms-classifiers','intermediate','Pihak sekolah membeli tiga {{blank}} komputer untuk makmal.','学校为实验室购买了三{{blank}}电脑。','ms','u31-ms-int-006-zh','fill_blank',null,null,'Buah digunakan sebagai penjodoh bilangan umum bagi banyak benda dan mesin.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-007',1,'ms','zh','ms-i-penjodoh-bilangan','ms-classifiers','intermediate','Ibu membeli dua {{blank}} kain untuk dijahit.','妈妈买了两{{blank}}布料来缝制。','ms','u31-ms-int-007-zh','fill_blank',null,null,'Helai digunakan untuk benda nipis dan lebar seperti kain.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-008',1,'ms','zh','ms-i-penjodoh-bilangan','ms-classifiers','intermediate','Nelayan itu menangkap lima {{blank}} ikan di sungai.','渔夫在河里捕获了五{{blank}}鱼。','ms','u31-ms-int-008-zh','fill_blank',null,null,'Ekor ialah penjodoh bilangan lazim untuk haiwan.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-009',1,'ms','zh','ms-i-penjodoh-bilangan','ms-classifiers','intermediate','Dia menulis tiga {{blank}} surat kepada pejabat itu.','她写了三{{blank}}信寄给办公室。','ms','u31-ms-int-009-zh','fill_blank',null,null,'Pucuk digunakan untuk surat dan senjata api dalam konteks tertentu.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-010',1,'ms','zh','ms-i-penjodoh-bilangan','ms-classifiers','intermediate','Kami menunggu selama dua {{blank}} di perhentian bas.','我们在巴士站等了两个{{blank}}。','ms','u31-ms-int-010-zh','fill_blank',null,null,'Jam ialah unit untuk mengukur tempoh masa.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-011',1,'ms','zh','ms-i-kata-ganda','ms-reduplication','intermediate','Bentuk kata ganda penuh bagi “buku” ialah “{{blank}}”.','“buku”的完全重叠形式是“{{blank}}”。','ms','u31-ms-int-011-zh','fill_blank',null,null,'Kata ganda penuh mengulang seluruh kata dasar dengan tanda sempang.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-012',1,'ms','zh','ms-i-kata-ganda','ms-reduplication','intermediate','Perkataan “kuih-muih” menunjukkan pelbagai jenis {{blank}}.','“kuih-muih”表示各种各样的{{blank}}。','ms','u31-ms-int-012-zh','fill_blank',null,null,'Bentuk ini menggambarkan kumpulan atau pelbagai jenis kuih.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-013',1,'ms','zh','ms-i-kata-ganda','ms-reduplication','intermediate','Bentuk kata ganda separa bagi perkataan “pohon” ialah “{{blank}}”.','“pohon”的部分重叠形式是“{{blank}}”。','ms','u31-ms-int-013-zh','fill_blank',null,null,'Kata ganda separa mengulang sebahagian bunyi atau suku kata awal kata dasar, seperti pohon menjadi pepohon.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-014',1,'ms','zh','ms-i-kata-ganda','ms-reduplication','intermediate','Dalam ayat “Kanak-kanak bermain di taman”, kata ganda “{{blank}}” merujuk kepada golongan muda.','“Kanak-kanak bermain di taman”中的重叠词“{{blank}}”指儿童。','ms','u31-ms-int-014-zh','fill_blank',null,null,'Kanak-kanak ialah kata ganda yang membawa maksud jamak atau golongan kanak-kanak.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-015',1,'ms','zh','ms-i-kata-ganda','ms-reduplication','intermediate','Kata ganda “gunung-ganang” merujuk kepada kawasan yang mempunyai banyak {{blank}}.','“gunung-ganang”指有许多{{blank}}的地区。','ms','u31-ms-int-015-zh','fill_blank',null,null,'Gunung-ganang ialah bentuk kata ganda berentak yang merujuk kepada banjaran atau kumpulan gunung.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-016',1,'ms','zh','ms-i-imbuhan-meN','ms-affixes-meN','intermediate','Awalan meN- pada kata dasar “baca” menghasilkan kata kerja “{{blank}}”.','词根“baca”加上 meN- 前缀后形成“{{blank}}”。','ms','u31-ms-int-016-zh','fill_blank',null,null,'Kata dasar yang bermula dengan b lazimnya menerima bentuk mem-.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-017',1,'ms','zh','ms-i-penjodoh-bilangan','ms-classifiers','intermediate','Penjodoh bilangan yang sesuai untuk seutas rantai ialah se{{blank}}.','“seutas rantai”中的量词是“{{blank}}”。','ms','u31-ms-int-017-zh','fill_blank',null,null,'Utas digunakan untuk benda yang panjang dan halus seperti rantai.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-018',1,'ms','zh','ms-i-kata-ganda','ms-reduplication','intermediate','Bentuk “sayur-mayur” menunjukkan pelbagai jenis {{blank}}.','“sayur-mayur”表示各种各样的{{blank}}。','ms','u31-ms-int-018-zh','fill_blank',null,null,'Bentuk berentak ini merujuk kepada pelbagai jenis sayur.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-019',1,'ms','zh','ms-i-imbuhan-meN','ms-affixes-meN','intermediate','Kata dasar “lukis” membentuk kata kerja “{{blank}}” apabila menerima awalan meN-.','词根“lukis”加上 meN- 前缀后形成“{{blank}}”。','ms','u31-ms-int-019-zh','fill_blank',null,null,'Kata dasar bermula dengan l lazimnya menerima bentuk me-.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-int-zh-020',1,'ms','zh','ms-i-penjodoh-bilangan','ms-classifiers','intermediate','Pilih penjodoh bilangan yang sesuai: se{{blank}} kasut.','请选择适合的量词：一{{blank}}鞋。','ms','u31-ms-int-020-zh','fill_blank',null,null,'Pasang digunakan untuk benda yang berpasangan seperti kasut.','请结合句意和语境，选择最合适的词语。','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-ms-int-zh-001',1,'ms','menulis','{}'::text[]),
('u31-ms-int-zh-002',1,'ms','menyapu','{}'::text[]),
('u31-ms-int-zh-003',1,'ms','mengambil','{}'::text[]),
('u31-ms-int-zh-004',1,'ms','membuat','{}'::text[]),
('u31-ms-int-zh-005',1,'ms','mengkaji','{}'::text[]),
('u31-ms-int-zh-006',1,'ms','buah','{}'::text[]),
('u31-ms-int-zh-007',1,'ms','helai','{}'::text[]),
('u31-ms-int-zh-008',1,'ms','ekor','{}'::text[]),
('u31-ms-int-zh-009',1,'ms','pucuk','{}'::text[]),
('u31-ms-int-zh-010',1,'ms','jam','{}'::text[]),
('u31-ms-int-zh-011',1,'ms','buku-buku','{}'::text[]),
('u31-ms-int-zh-012',1,'ms','kuih','{}'::text[]),
('u31-ms-int-zh-013',1,'ms','pepohon','{}'::text[]),
('u31-ms-int-zh-014',1,'ms','kanak-kanak','{}'::text[]),
('u31-ms-int-zh-015',1,'ms','gunung','{}'::text[]),
('u31-ms-int-zh-016',1,'ms','membaca','{}'::text[]),
('u31-ms-int-zh-017',1,'ms','utas','{}'::text[]),
('u31-ms-int-zh-018',1,'ms','sayur','{}'::text[]),
('u31-ms-int-zh-019',1,'ms','melukis','{}'::text[]),
('u31-ms-int-zh-020',1,'ms','pasang','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-ms-int-zh-001','u31-ms-int-zh-002','u31-ms-int-zh-003','u31-ms-int-zh-004','u31-ms-int-zh-005','u31-ms-int-zh-006','u31-ms-int-zh-007','u31-ms-int-zh-008','u31-ms-int-zh-009','u31-ms-int-zh-010','u31-ms-int-zh-011','u31-ms-int-zh-012','u31-ms-int-zh-013','u31-ms-int-zh-014','u31-ms-int-zh-015','u31-ms-int-zh-016','u31-ms-int-zh-017','u31-ms-int-zh-018','u31-ms-int-zh-019','u31-ms-int-zh-020')
  and revision=1 and question_type='fill_blank';

-- ms learning / zh translation / advanced (20 items).
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-ms-adv-zh-001',1,'ms','zh','ms-a-ragam-bahasa','ms-register','advanced','Dalam penulisan rasmi, kata ganti nama diri hendaklah digunakan secara {{blank}}.','正式写作中，人称代词的使用应保持{{blank}}。','ms','u31-ms-adv-001-zh','fill_blank',null,null,'Penggunaan kata ganti nama yang konsisten mengekalkan laras bahasa yang sesuai.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-002',1,'ms','zh','ms-a-ragam-bahasa','ms-register','advanced','Pemilihan laras bahasa perlu disesuaikan dengan {{blank}} komunikasi.','语体选择应符合沟通的{{blank}}。','ms','u31-ms-adv-002-zh','fill_blank',null,null,'Laras bahasa bergantung pada tujuan, khalayak dan konteks komunikasi.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-003',1,'ms','zh','ms-a-ragam-bahasa','ms-register','advanced','Perkataan “mohon” lebih sesuai digunakan dalam surat {{blank}}.','“mohon”一词更适合用于{{blank}}信函。','ms','u31-ms-adv-003-zh','fill_blank',null,null,'“Mohon” lazim digunakan dalam urusan dan surat-menyurat rasmi.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-004',1,'ms','zh','ms-a-ragam-bahasa','ms-register','advanced','Elakkan penggunaan bahasa pasar dalam penulisan {{blank}}.','学术写作应避免使用{{blank}}语言。','ms','u31-ms-adv-004-zh','fill_blank',null,null,'Penulisan akademik memerlukan laras yang baku dan tepat.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-005',1,'ms','zh','ms-a-ragam-bahasa','ms-register','advanced','Laras bahasa undang-undang lazimnya bersifat tepat dan {{blank}}.','法律语体通常准确且具有{{blank}}性。','ms','u31-ms-adv-005-zh','fill_blank',null,null,'Istilah khusus membantu menyampaikan maksud undang-undang dengan tepat.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-006',1,'ms','zh','ms-a-wacana-penanda','ms-discourse-markers','advanced','Penanda wacana “sebaliknya” digunakan untuk menunjukkan {{blank}}.','连接词“sebaliknya”用于表示{{blank}}。','ms','u31-ms-adv-006-zh','fill_blank',null,null,'Sebaliknya memperkenalkan idea yang berlawanan atau berbeza.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-007',1,'ms','zh','ms-a-wacana-penanda','ms-discourse-markers','advanced','Frasa “oleh itu” lazimnya memperkenalkan {{blank}} daripada sesuatu keadaan.','“oleh itu”通常引出某种情况的{{blank}}。','ms','u31-ms-adv-007-zh','fill_blank',null,null,'Oleh itu menghubungkan sebab dengan kesan atau rumusan.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-008',1,'ms','zh','ms-a-wacana-penanda','ms-discourse-markers','advanced','Untuk menambah hujah, penulis boleh menggunakan frasa “tambahan {{blank}}”.','补充论点时，可以使用“tambahan {{blank}}”。','ms','u31-ms-adv-008-zh','fill_blank',null,null,'Tambahan pula digunakan untuk menambah maklumat atau hujah.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-009',1,'ms','zh','ms-a-wacana-penanda','ms-discourse-markers','advanced','Frasa “walau bagaimanapun” menunjukkan hubungan {{blank}} antara dua idea.','“walau bagaimanapun”表示两个观点之间的{{blank}}关系。','ms','u31-ms-adv-009-zh','fill_blank',null,null,'Walau bagaimanapun memperkenalkan idea yang mengakui batas atau pertentangan.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-010',1,'ms','zh','ms-a-wacana-penanda','ms-discourse-markers','advanced','Penanda wacana “kesimpulannya” lazimnya digunakan pada bahagian {{blank}}.','“kesimpulannya”通常用于文章的{{blank}}部分。','ms','u31-ms-adv-010-zh','fill_blank',null,null,'Kesimpulannya menandakan bahagian akhir yang merumuskan hujah.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-011',1,'ms','zh','ms-a-penyuntingan','ms-editing','advanced','Elakkan penggandaan kata nama selepas kata bilangan jamak “para”; tulis “para {{blank}}”, bukan “para pelajar-pelajar”.','在“para”之后不应重复名词；应写作“para {{blank}}”，而不是“para pelajar-pelajar”。','ms','u31-ms-adv-011-zh','fill_blank',null,null,'Para sudah membawa maksud jamak, maka kata nama selepasnya tidak perlu digandakan.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-012',1,'ms','zh','ms-a-penyuntingan','ms-editing','advanced','Ejaan yang betul ialah “kerjasama”, bukan “kerja {{blank}}”.','“kerjasama”意为“合作”，它由“kerja”和“{{blank}}”构成。','ms','u31-ms-adv-012-zh','fill_blank',null,null,'Kerjasama dieja sebagai satu perkataan.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-013',1,'ms','zh','ms-a-penyuntingan','ms-editing','advanced','Kata sendi nama “di” yang menunjukkan tempat ditulis secara {{blank}} daripada kata nama.','表示地点的介词“di”应与名词{{blank}}书写。','ms','u31-ms-adv-013-zh','fill_blank',null,null,'Di sebagai kata sendi nama ditulis terpisah, contohnya di rumah.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-014',1,'ms','zh','ms-a-penyuntingan','ms-editing','advanced','Bentuk yang baku ialah “dari semasa ke {{blank}}”, bukan “dari masa ke semasa”.','表达“dari semasa ke semasa”表示“{{blank}}”。','ms','u31-ms-adv-014-zh','fill_blank',null,null,'Ungkapan yang baku ialah dari semasa ke semasa.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-015',1,'ms','zh','ms-a-penyuntingan','ms-editing','advanced','Kata pemeri “ialah” lazimnya diikuti oleh frasa {{blank}}.','系词“ialah”通常后接{{blank}}短语。','ms','u31-ms-adv-015-zh','fill_blank',null,null,'Ialah lazimnya hadir sebelum frasa nama.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-016',1,'ms','zh','ms-a-hujah-berasas','ms-reasoned-argument','advanced','Hujah yang kukuh perlu disokong oleh bukti yang {{blank}}.','有力的论点必须有{{blank}}的证据支持。','ms','u31-ms-adv-016-zh','fill_blank',null,null,'Bukti sahih boleh disemak dan menyokong dakwaan yang dikemukakan.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-017',1,'ms','zh','ms-a-hujah-berasas','ms-reasoned-argument','advanced','Penulis perlu membezakan fakta daripada {{blank}} peribadi.','作者应区分事实与个人{{blank}}。','ms','u31-ms-adv-017-zh','fill_blank',null,null,'Pendapat ialah pandangan seseorang dan tidak semestinya fakta.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-018',1,'ms','zh','ms-a-hujah-berasas','ms-reasoned-argument','advanced','Sumber yang berwibawa meningkatkan {{blank}} sesuatu hujah.','可靠来源能够提高论点的{{blank}}。','ms','u31-ms-adv-018-zh','fill_blank',null,null,'Kredibiliti merujuk kepada tahap kebolehpercayaan sesuatu hujah atau sumber.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-019',1,'ms','zh','ms-a-kohesi-wacana','ms-discourse-cohesion','advanced','Kata ganti nama perlu mempunyai rujukan yang {{blank}}.','代词必须有{{blank}}的指代对象。','ms','u31-ms-adv-019-zh','fill_blank',null,null,'Rujukan yang jelas membantu pembaca mengenal pasti perkara yang dimaksudkan.','请结合句意和语境，选择最合适的词语。','draft'),
('u31-ms-adv-zh-020',1,'ms','zh','ms-a-kohesi-wacana','ms-discourse-cohesion','advanced','Perenggan yang padu menghubungkan ayat secara {{blank}}.','连贯的段落应以{{blank}}的方式连接句子。','ms','u31-ms-adv-020-zh','fill_blank',null,null,'Hubungan yang logik menjadikan aliran idea lebih mudah diikuti.','请结合句意和语境，选择最合适的词语。','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-ms-adv-zh-001',1,'ms','konsisten','{}'::text[]),
('u31-ms-adv-zh-002',1,'ms','konteks','{}'::text[]),
('u31-ms-adv-zh-003',1,'ms','rasmi','{}'::text[]),
('u31-ms-adv-zh-004',1,'ms','akademik','{}'::text[]),
('u31-ms-adv-zh-005',1,'ms','khusus','{}'::text[]),
('u31-ms-adv-zh-006',1,'ms','pertentangan','{}'::text[]),
('u31-ms-adv-zh-007',1,'ms','kesan','{}'::text[]),
('u31-ms-adv-zh-008',1,'ms','pula','{}'::text[]),
('u31-ms-adv-zh-009',1,'ms','konsesi','{}'::text[]),
('u31-ms-adv-zh-010',1,'ms','penutup','{}'::text[]),
('u31-ms-adv-zh-011',1,'ms','pelajar','{}'::text[]),
('u31-ms-adv-zh-012',1,'ms','sama','{}'::text[]),
('u31-ms-adv-zh-013',1,'ms','terpisah','{}'::text[]),
('u31-ms-adv-zh-014',1,'ms','semasa','{}'::text[]),
('u31-ms-adv-zh-015',1,'ms','nama','{}'::text[]),
('u31-ms-adv-zh-016',1,'ms','sahih','{}'::text[]),
('u31-ms-adv-zh-017',1,'ms','pendapat','{}'::text[]),
('u31-ms-adv-zh-018',1,'ms','kredibiliti','{}'::text[]),
('u31-ms-adv-zh-019',1,'ms','jelas','{}'::text[]),
('u31-ms-adv-zh-020',1,'ms','logik','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-ms-adv-zh-001','u31-ms-adv-zh-002','u31-ms-adv-zh-003','u31-ms-adv-zh-004','u31-ms-adv-zh-005','u31-ms-adv-zh-006','u31-ms-adv-zh-007','u31-ms-adv-zh-008','u31-ms-adv-zh-009','u31-ms-adv-zh-010','u31-ms-adv-zh-011','u31-ms-adv-zh-012','u31-ms-adv-zh-013','u31-ms-adv-zh-014','u31-ms-adv-zh-015','u31-ms-adv-zh-016','u31-ms-adv-zh-017','u31-ms-adv-zh-018','u31-ms-adv-zh-019','u31-ms-adv-zh-020')
  and revision=1 and question_type='fill_blank';

commit;
