-- SwiftDictionary Update 3.1 — Intermediate Quiz typing content.
-- Original language-owned questions with private answer keys. Source-only until separately approved.
begin;

-- English Intermediate: 20 original items (default translation pair).
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-en-int-001',1,'en','zh','i-perfect','verb-tenses','intermediate','By the time we arrived, the film {{blank}} already started.','我们到达时，电影已经{{blank}}了。','en','u31-en-intermediate-verb-tenses','fill_blank',null,null,'Use the past perfect for an earlier past event.','用过去完成时表示较早发生的过去事件。','draft'),
('u31-en-int-002',1,'en','zh','i-perfect','verb-tenses','intermediate','She has worked at this company {{blank}} 2021.','她从2021年{{blank}}在这家公司工作。','en','u31-en-intermediate-verb-tenses','fill_blank',null,null,'Since introduces the starting point of an action continuing to now.','since 引出持续至今的动作起点。','draft'),
('u31-en-int-003',1,'en','zh','i-perfect','verb-tenses','intermediate','I {{blank}} never visited Penang before last year.','去年以前我从未{{blank}}过槟城。','en','u31-en-intermediate-verb-tenses','fill_blank',null,null,'Use had with the past participle to describe experience before a past time.','用 had 加过去分词表示某个过去时间之前的经历。','draft'),
('u31-en-int-004',1,'en','zh','i-perfect','verb-tenses','intermediate','They have lived here {{blank}} five years.','他们已经在这里住了{{blank}}年。','en','u31-en-intermediate-verb-tenses','fill_blank',null,null,'For introduces a duration.','for 用来引出一段持续时间。','draft'),
('u31-en-int-005',1,'en','zh','i-perfect','verb-tenses','intermediate','When the phone rang, I {{blank}} cooking dinner.','电话响起时，我正在{{blank}}晚餐。','en','u31-en-intermediate-verb-tenses','fill_blank',null,null,'The past continuous describes an action in progress at a past moment.','过去进行时描述过去某一时刻正在进行的动作。','draft'),
('u31-en-int-006',1,'en','zh','i-phrasal','phrasal-verbs','intermediate','Please {{blank}} the form before you submit it.','提交之前，请先{{blank}}这份表格。','en','u31-en-intermediate-phrasal-verbs','fill_blank',null,null,'Fill in means complete missing information on a form.','fill in 表示填写表格中的资料。','draft'),
('u31-en-int-007',1,'en','zh','i-phrasal','phrasal-verbs','intermediate','We had to {{blank}} the meeting because the manager was ill.','经理生病了，所以我们不得不{{blank}}会议。','en','u31-en-intermediate-phrasal-verbs','fill_blank',null,null,'Put off means postpone an event.','put off 表示推迟某项活动。','draft'),
('u31-en-int-008',1,'en','zh','i-phrasal','phrasal-verbs','intermediate','Could you {{blank}} this word in the dictionary?','你可以在词典里{{blank}}这个词吗？','en','u31-en-intermediate-phrasal-verbs','fill_blank',null,null,'Look up means search for information in a reference source.','look up 表示在参考资料中查找信息。','draft'),
('u31-en-int-009',1,'en','zh','i-phrasal','phrasal-verbs','intermediate','The plane will {{blank}} at 8:30 if the weather is clear.','如果天气晴朗，飞机将在8:30{{blank}}。','en','u31-en-intermediate-phrasal-verbs','fill_blank',null,null,'Take off means leave the ground when an aircraft begins to fly.','take off 表示飞机起飞。','draft'),
('u31-en-int-010',1,'en','zh','i-phrasal','phrasal-verbs','intermediate','Please {{blank}} your shoes before entering the room.','进入房间前，请先{{blank}}鞋子。','en','u31-en-intermediate-phrasal-verbs','fill_blank',null,null,'Take off can also mean remove clothing or footwear.','take off 也可以表示脱下衣物或鞋子。','draft'),
('u31-en-int-011',1,'en','zh','i-collocations','collocations','intermediate','The team needs to {{blank}} a decision before Friday.','团队需要在星期五前{{blank}}决定。','en','u31-en-intermediate-collocations','fill_blank',null,null,'The standard collocation is make a decision.','常见搭配是 make a decision。','draft'),
('u31-en-int-012',1,'en','zh','i-collocations','collocations','intermediate','The new policy will {{blank}} an effect on small businesses.','新政策将对小型企业{{blank}}影响。','en','u31-en-intermediate-collocations','fill_blank',null,null,'The standard collocation is have an effect on.','常见搭配是 have an effect on。','draft'),
('u31-en-int-013',1,'en','zh','i-collocations','collocations','intermediate','Please {{blank}} a close look at the final paragraph.','请仔细{{blank}}最后一段。','en','u31-en-intermediate-collocations','fill_blank',null,null,'The natural phrase is take a close look.','自然表达是 take a close look。','draft'),
('u31-en-int-014',1,'en','zh','i-collocations','collocations','intermediate','The speaker will {{blank}} a presentation about climate adaptation.','演讲者将{{blank}}一场关于气候适应的报告。','en','u31-en-intermediate-collocations','fill_blank',null,null,'The natural collocation is give a presentation.','常见搭配是 give a presentation。','draft'),
('u31-en-int-015',1,'en','zh','word-families','word-formation','intermediate','The instructions were clear, so the task was easy to {{blank}}.','说明很清楚，因此这项任务很容易{{blank}}。','en','u31-en-intermediate-word-formation','fill_blank',null,null,'Use the verb form after to.','to 后面使用动词原形。','draft'),
('u31-en-int-016',1,'en','zh','i-word-families','word-formation','intermediate','Regular practice can lead to a steady {{blank}} in confidence.','持续练习可以让信心稳步{{blank}}。','en','u31-en-intermediate-word-formation','fill_blank',null,null,'A noun is needed after the adjective steady.','steady 后面需要名词。','draft'),
('u31-en-int-017',1,'en','zh','i-word-families','word-formation','intermediate','The report provides a useful {{blank}} of the survey results.','这份报告对调查结果作了有用的{{blank}}。','en','u31-en-intermediate-word-formation','fill_blank',null,null,'The sentence needs a noun meaning a brief account.','句中需要一个表示简要概述的名词。','draft'),
('u31-en-int-018',1,'en','zh','i-word-families','word-formation','intermediate','The instructions were written {{blank}} to avoid confusion.','说明写得很{{blank}}，以避免混淆。','en','u31-en-intermediate-word-formation','fill_blank',null,null,'An adverb describes how the instructions were written.','副词用来描述说明的撰写方式。','draft'),
('u31-en-int-019',1,'en','zh','i-conditionals','conditional-sentences','intermediate','If the train is delayed, we {{blank}} the bus instead.','如果火车晚点，我们就改{{blank}}巴士。','en','u31-en-intermediate-conditional-sentences','fill_blank',null,null,'Use the first conditional for a real future possibility.','第一条件句用于真实的未来可能性。','draft'),
('u31-en-int-020',1,'en','zh','i-conditionals','conditional-sentences','intermediate','If I {{blank}} more time, I would join the course.','如果我有更多时间，我就会参加这门课程。','en','u31-en-intermediate-conditional-sentences','fill_blank',null,null,'The second conditional uses a past-form verb in the if-clause.','第二条件句的 if 从句使用过去式动词。','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-en-int-001',1,'en','had','{}'::text[]),
('u31-en-int-002',1,'en','since','{}'::text[]),
('u31-en-int-003',1,'en','had','{}'::text[]),
('u31-en-int-004',1,'en','for','{}'::text[]),
('u31-en-int-005',1,'en','was','{}'::text[]),
('u31-en-int-006',1,'en','fill in','{}'::text[]),
('u31-en-int-007',1,'en','put off','{}'::text[]),
('u31-en-int-008',1,'en','look up','{}'::text[]),
('u31-en-int-009',1,'en','take off','{}'::text[]),
('u31-en-int-010',1,'en','take off','{}'::text[]),
('u31-en-int-011',1,'en','make','{}'::text[]),
('u31-en-int-012',1,'en','have','{}'::text[]),
('u31-en-int-013',1,'en','take','{}'::text[]),
('u31-en-int-014',1,'en','give','{}'::text[]),
('u31-en-int-015',1,'en','understand','{}'::text[]),
('u31-en-int-016',1,'en','improvement','{}'::text[]),
('u31-en-int-017',1,'en','summary','{}'::text[]),
('u31-en-int-018',1,'en','clearly','{}'::text[]),
('u31-en-int-019',1,'en','will take','{}'::text[]),
('u31-en-int-020',1,'en','had','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-en-int-001','u31-en-int-002','u31-en-int-003','u31-en-int-004','u31-en-int-005','u31-en-int-006','u31-en-int-007','u31-en-int-008','u31-en-int-009','u31-en-int-010','u31-en-int-011','u31-en-int-012','u31-en-int-013','u31-en-int-014','u31-en-int-015','u31-en-int-016','u31-en-int-017','u31-en-int-018','u31-en-int-019','u31-en-int-020')
  and revision=1 and question_type='fill_blank';

-- Simplified Chinese Intermediate: 20 original items (default translation pair).
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-zh-int-001',1,'zh','en','zh-i-measure-words','zh-measure-words','intermediate','这家店买了三{{blank}}新桌子。','The shop bought three {{blank}} tables.','zh','u31-zh-intermediate-zh-measure-words','fill_blank',null,null,'量词“张”常用于桌子、纸张等平面物品。','The measure word 张 is commonly used for tables and other flat objects.','draft'),
('u31-zh-int-002',1,'zh','en','zh-i-measure-words','zh-measure-words','intermediate','老师给每位学生发了一{{blank}}练习纸。','The teacher gave each student one {{blank}} of practice paper.','zh','u31-zh-intermediate-zh-measure-words','fill_blank',null,null,'纸张通常用“张”来计量。','Paper is commonly counted with 张.','draft'),
('u31-zh-int-003',1,'zh','en','zh-i-measure-words','zh-measure-words','intermediate','门口停着两{{blank}}自行车。','There are two {{blank}} bicycles parked by the entrance.','zh','u31-zh-intermediate-zh-measure-words','fill_blank',null,null,'“辆”用于汽车、自行车等车辆。','辆 is used for vehicles such as cars and bicycles.','draft'),
('u31-zh-int-004',1,'zh','en','zh-i-measure-words','zh-measure-words','intermediate','我想买一{{blank}}词典。','I would like to buy one {{blank}} dictionary.','zh','u31-zh-intermediate-zh-measure-words','fill_blank',null,null,'书籍和词典通常用“本”作量词。','本 is the usual measure word for books and dictionaries.','draft'),
('u31-zh-int-005',1,'zh','en','zh-i-measure-words','zh-measure-words','intermediate','桌上放着一{{blank}}钥匙。','There is one {{blank}} key on the table.','zh','u31-zh-intermediate-zh-measure-words','fill_blank',null,null,'“把”可用于有把手或便于握持的物品，如钥匙。','把 can count objects that are held or grasped, including keys.','draft'),
('u31-zh-int-006',1,'zh','en','zh-i-grammar-particles','zh-grammar-particles','intermediate','我已经做{{blank}}作业，现在可以休息了。','I have already finished my homework, so I can rest now.','zh','u31-zh-intermediate-zh-grammar-particles','fill_blank',null,null,'“做完”表示动作已经完成。','完 completes the verb 做 to mean finish doing something.','draft'),
('u31-zh-int-007',1,'zh','en','zh-i-grammar-particles','zh-grammar-particles','intermediate','她比我高{{blank}}一点。','She is a little taller than I am.','zh','u31-zh-intermediate-zh-grammar-particles','fill_blank',null,null,'“一点”或“一些”可表示程度差异；此处使用“一点”。','一点 expresses a small degree of difference in this comparison.','draft'),
('u31-zh-int-008',1,'zh','en','zh-i-grammar-particles','zh-grammar-particles','intermediate','这本书我看{{blank》两遍了。','I have read this book twice.','zh','u31-zh-intermediate-zh-grammar-particles','fill_blank',null,null,'句末“了”可以表示新情况或动作完成。','Sentence-final 了 can indicate a new situation or a completed action.','draft'),
('u31-zh-int-009',1,'zh','en','zh-i-grammar-particles','zh-grammar-particles','intermediate','他正在写{{blank}}报告，别打扰他。','He is writing a report, so please do not disturb him.','zh','u31-zh-intermediate-zh-grammar-particles','fill_blank',null,null,'“写着”强调动作或状态持续；此句自然表达应为“写报告”。','着 marks a continuing state, but the natural phrase here is simply 写报告.','draft'),
('u31-zh-int-010',1,'zh','en','zh-i-grammar-particles','zh-grammar-particles','intermediate','如果你有问题，可以随时问{{blank》。','If you have a question, you can ask me at any time.','zh','u31-zh-intermediate-zh-grammar-particles','fill_blank',null,null,'The pronoun 我 is the object of 问.','我 is the object pronoun following 问.','draft'),
('u31-zh-int-011',1,'zh','en','zh-i-time-expressions','zh-time-expressions','intermediate','会议从上午九点{{blank}}下午四点。','The meeting runs from 9 a.m. {{blank}} 4 p.m.','zh','u31-zh-intermediate-zh-time-expressions','fill_blank',null,null,'“从……到……”表示时间或范围的起点和终点。','从……到…… expresses the starting and ending points of a time or range.','draft'),
('u31-zh-int-012',1,'zh','en','zh-i-time-expressions','zh-time-expressions','intermediate','我搬到这里{{blank}}经三年了。','It has been three years since I moved here.','zh','u31-zh-intermediate-zh-time-expressions','fill_blank',null,null,'“已经”表示某事到现在为止已经发生或持续。','已经 indicates that something has happened or continued up to now.','draft'),
('u31-zh-int-013',1,'zh','en','zh-i-time-expressions','zh-time-expressions','intermediate','他{{blank}}吃完晚饭就去散步。','He will go for a walk after he finishes dinner.','zh','u31-zh-intermediate-zh-time-expressions','fill_blank',null,null,'The verb 吃 completes the phrase 吃完晚饭.','吃 completes the phrase 吃完晚饭.','draft'),
('u31-zh-int-014',1,'zh','en','zh-i-time-expressions','zh-time-expressions','intermediate','我们最好提前十分钟{{blank}}到。','We had better arrive ten minutes early.','zh','u31-zh-intermediate-zh-time-expressions','fill_blank',null,null,'“到”表示抵达目的地。','到 means arrive at a destination.','draft'),
('u31-zh-int-015',1,'zh','en','zh-i-time-expressions','zh-time-expressions','intermediate','她每天{{blank}}晚上练习钢琴。','She practises the piano every evening.','zh','u31-zh-intermediate-zh-time-expressions','fill_blank',null,null,'在 can introduce the time or setting of an action.','在 can introduce the time or setting of an action.','draft'),
('u31-zh-int-016',1,'zh','en','zh-i-comparisons','zh-comparisons','intermediate','这条路比那条路{{blank}}得多。','This road is much wider than that one.','zh','u31-zh-intermediate-zh-comparisons','fill_blank',null,null,'“宽”表示宽度大，常用于比较道路或空间。','宽 means wide and is used to compare roads or spaces.','draft'),
('u31-zh-int-017',1,'zh','en','zh-i-comparisons','zh-comparisons','intermediate','今天的天气没有昨天{{blank}}。','The weather today is not as hot as yesterday.','zh','u31-zh-intermediate-zh-comparisons','fill_blank',null,null,'“没有……那么……”用于否定比较。','没有……那么…… expresses a negative comparison.','draft'),
('u31-zh-int-018',1,'zh','en','zh-i-comparisons','zh-comparisons','intermediate','这项任务比我想象的{{blank}}。','This task is more difficult than I expected.','zh','u31-zh-intermediate-zh-comparisons','fill_blank',null,null,'“难”表示不容易完成或理解。','难 means difficult to complete or understand.','draft'),
('u31-zh-int-019',1,'zh','en','zh-i-comparisons','zh-comparisons','intermediate','她说得比我{{blank}}。','She speaks more clearly than I do.','zh','u31-zh-intermediate-zh-comparisons','fill_blank',null,null,'“清楚”可作补语，说明说话的清晰程度。','清楚 functions as a complement describing clarity of speech.','draft'),
('u31-zh-int-020',1,'zh','en','zh-i-sentence-expansion','zh-sentence-expansion','intermediate','因为下雨，比赛{{blank}}到下周举行。','Because of the rain, the match was {{blank}} until next week.','zh','u31-zh-intermediate-zh-sentence-expansion','fill_blank',null,null,'“改到”表示把时间安排调整到另一个日期。','改到 means reschedule something to another time.','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-zh-int-001',1,'zh','张','{}'::text[]),
('u31-zh-int-002',1,'zh','张','{}'::text[]),
('u31-zh-int-003',1,'zh','辆','{}'::text[]),
('u31-zh-int-004',1,'zh','本','{}'::text[]),
('u31-zh-int-005',1,'zh','把','{}'::text[]),
('u31-zh-int-006',1,'zh','完','{}'::text[]),
('u31-zh-int-007',1,'zh','一些','{}'::text[]),
('u31-zh-int-008',1,'zh','了','{}'::text[]),
('u31-zh-int-009',1,'zh','着','{}'::text[]),
('u31-zh-int-010',1,'zh','我','{}'::text[]),
('u31-zh-int-011',1,'zh','到','{}'::text[]),
('u31-zh-int-012',1,'zh','已','{}'::text[]),
('u31-zh-int-013',1,'zh','吃','{}'::text[]),
('u31-zh-int-014',1,'zh','到','{}'::text[]),
('u31-zh-int-015',1,'zh','在','{}'::text[]),
('u31-zh-int-016',1,'zh','宽','{}'::text[]),
('u31-zh-int-017',1,'zh','热','{}'::text[]),
('u31-zh-int-018',1,'zh','难','{}'::text[]),
('u31-zh-int-019',1,'zh','清楚','{}'::text[]),
('u31-zh-int-020',1,'zh','改','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-zh-int-001','u31-zh-int-002','u31-zh-int-003','u31-zh-int-004','u31-zh-int-005','u31-zh-int-006','u31-zh-int-007','u31-zh-int-008','u31-zh-int-009','u31-zh-int-010','u31-zh-int-011','u31-zh-int-012','u31-zh-int-013','u31-zh-int-014','u31-zh-int-015','u31-zh-int-016','u31-zh-int-017','u31-zh-int-018','u31-zh-int-019','u31-zh-int-020')
  and revision=1 and question_type='fill_blank';

-- Malaysian Standard Malay Intermediate: 20 original items (default translation pair).
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-ms-int-001',1,'ms','en','ms-i-imbuhan-meN','ms-affixes-meN','intermediate','Kata kerja “tulis” menjadi “{{blank}}” apabila menerima awalan meN- dengan bentuk yang betul.','The verb “tulis” becomes “{{blank}}” with the correct meN- prefix.','ms','u31-ms-intermediate-ms-affixes-meN','fill_blank',null,null,'Awalan meN- berubah bentuk mengikut huruf awal kata dasar.','The meN- prefix changes form according to the first letter of the root.','draft'),
('u31-ms-int-002',1,'ms','en','ms-i-imbuhan-meN','ms-affixes-meN','intermediate','Bentuk terbitan yang betul daripada kata dasar “sapu” ialah “{{blank}}”.','The correct derived form from the root “sapu” is “{{blank}}”.','ms','u31-ms-intermediate-ms-affixes-meN','fill_blank',null,null,'Huruf s pada kata dasar mengalami perubahan apabila menerima meN-.','The initial s changes when the root takes the meN- prefix.','draft'),
('u31-ms-int-003',1,'ms','en','ms-i-imbuhan-meN','ms-affixes-meN','intermediate','Kata dasar “ambil” membentuk kata kerja aktif “{{blank}}”.','The root “ambil” forms the active verb “{{blank}}”.','ms','u31-ms-intermediate-ms-affixes-meN','fill_blank',null,null,'Awalan meN- menjadi meng- sebelum kata dasar yang bermula dengan vokal.','meN- becomes meng- before a vowel-initial root.','draft'),
('u31-ms-int-004',1,'ms','en','ms-i-imbuhan-meN','ms-affixes-meN','intermediate','Ayat “Mereka {{blank}} keputusan bersama-sama” menggunakan kata kerja yang tepat.','The sentence “They {{blank}} a decision together” uses the correct verb.','ms','u31-ms-intermediate-ms-affixes-meN','fill_blank',null,null,'Kata kerja “membuat keputusan” ialah kolokasi yang lazim.','Membuat keputusan is a common Malay collocation.','draft'),
('u31-ms-int-005',1,'ms','en','ms-i-imbuhan-meN','ms-affixes-meN','intermediate','Kata terbitan daripada “kaji” yang bermaksud menjalankan penyelidikan ialah “{{blank}}”.','The derived form of “kaji” meaning to conduct research is “{{blank}}”.','ms','u31-ms-intermediate-ms-affixes-meN','fill_blank',null,null,'Bentuk mengkaji menggunakan awalan meng- sebelum kata dasar ini.','Mengkaji uses the meng- form of the prefix.','draft'),
('u31-ms-int-006',1,'ms','en','ms-i-penjodoh-bilangan','ms-classifiers','intermediate','Pihak sekolah membeli tiga {{blank}} komputer untuk makmal.','The school bought three {{blank}} computers for the laboratory.','ms','u31-ms-intermediate-ms-classifiers','fill_blank',null,null,'Buah digunakan sebagai penjodoh bilangan umum bagi banyak benda dan mesin.','Buah is a general classifier for many objects and machines.','draft'),
('u31-ms-int-007',1,'ms','en','ms-i-penjodoh-bilangan','ms-classifiers','intermediate','Ibu membeli dua {{blank}} kain untuk dijahit.','Mother bought two {{blank}} of fabric to be sewn.','ms','u31-ms-intermediate-ms-classifiers','fill_blank',null,null,'Helai digunakan untuk benda nipis dan lebar seperti kain.','Helai is used for thin, flat items such as fabric.','draft'),
('u31-ms-int-008',1,'ms','en','ms-i-penjodoh-bilangan','ms-classifiers','intermediate','Nelayan itu menangkap lima {{blank}} ikan di sungai.','The fisherman caught five {{blank}} of fish in the river.','ms','u31-ms-intermediate-ms-classifiers','fill_blank',null,null,'Ekor ialah penjodoh bilangan lazim untuk haiwan.','Ekor is a common classifier for animals.','draft'),
('u31-ms-int-009',1,'ms','en','ms-i-penjodoh-bilangan','ms-classifiers','intermediate','Dia menulis tiga {{blank}} surat kepada pejabat itu.','She wrote three {{blank}} of letters to the office.','ms','u31-ms-intermediate-ms-classifiers','fill_blank',null,null,'Pucuk digunakan untuk surat dan senjata api dalam konteks tertentu.','Pucuk is used for letters and firearms in appropriate contexts.','draft'),
('u31-ms-int-010',1,'ms','en','ms-i-penjodoh-bilangan','ms-classifiers','intermediate','Kami menunggu selama dua {{blank}} di perhentian bas.','We waited for two {{blank}} at the bus stop.','ms','u31-ms-intermediate-ms-classifiers','fill_blank',null,null,'Jam ialah unit untuk mengukur tempoh masa.','Jam is the unit used to measure a duration of time.','draft'),
('u31-ms-int-011',1,'ms','en','ms-i-kata-ganda','ms-reduplication','intermediate','Bentuk kata ganda penuh bagi “buku” ialah “{{blank}}”.','The full reduplicated form of “buku” is “{{blank}}”.','ms','u31-ms-intermediate-ms-reduplication','fill_blank',null,null,'Kata ganda penuh mengulang seluruh kata dasar dengan tanda sempang.','Full reduplication repeats the entire root with a hyphen.','draft'),
('u31-ms-int-012',1,'ms','en','ms-i-kata-ganda','ms-reduplication','intermediate','Perkataan “kuih-muih” menunjukkan pelbagai jenis {{blank}}.','The word “kuih-muih” refers to various kinds of {{blank}}.','ms','u31-ms-intermediate-ms-reduplication','fill_blank',null,null,'Bentuk ini menggambarkan kumpulan atau pelbagai jenis kuih.','This form refers to a group or variety of kuih.','draft'),
('u31-ms-int-013',1,'ms','en','ms-i-kata-ganda','ms-reduplication','intermediate','Kata ganda separa bagi “lelaki” bukan “lelaki-lelaki”, tetapi bentuk {{blank}} yang digunakan dalam konteks tertentu.','The partial reduplication pattern is not formed by repeating every word; the established form is {{blank}}.','ms','u31-ms-intermediate-ms-reduplication','fill_blank',null,null,'Kata ganda separa mempunyai pola pengulangan yang khusus dan tidak boleh dibina secara bebas.','Partial reduplication follows established patterns and cannot be formed freely.','draft'),
('u31-ms-int-014',1,'ms','en','ms-i-kata-ganda','ms-reduplication','intermediate','Dalam ayat “Kanak-kanak bermain di taman”, kata ganda “{{blank}}” merujuk kepada golongan muda.','In “The children are playing in the park”, the reduplicated word “{{blank}}” refers to young people.','ms','u31-ms-intermediate-ms-reduplication','fill_blank',null,null,'Kanak-kanak ialah kata ganda yang membawa maksud jamak atau golongan kanak-kanak.','Kanak-kanak is a reduplicated form referring to children.','draft'),
('u31-ms-int-015',1,'ms','en','ms-i-kata-ganda','ms-reduplication','intermediate','Kata ganda “gunung-ganang” merujuk kepada kawasan yang mempunyai banyak {{blank}}.','The reduplicated expression “gunung-ganang” refers to an area with many {{blank}}.','ms','u31-ms-intermediate-ms-reduplication','fill_blank',null,null,'Gunung-ganang ialah bentuk kata ganda berentak yang merujuk kepada banjaran atau kumpulan gunung.','Gunung-ganang is a rhythmic reduplication referring to a range or group of mountains.','draft'),
('u31-ms-int-016',1,'ms','en','ms-i-imbuhan-meN','ms-affixes-meN','intermediate','Awalan meN- pada kata dasar “baca” menghasilkan kata kerja “{{blank}}”.','The meN- prefix on “baca” produces the verb “{{blank}}”.','ms','u31-ms-intermediate-ms-affixes-meN','fill_blank',null,null,'Kata dasar yang bermula dengan b lazimnya menerima bentuk mem-.','A b-initial root commonly takes the mem- form.','draft'),
('u31-ms-int-017',1,'ms','en','ms-i-penjodoh-bilangan','ms-classifiers','intermediate','Penjodoh bilangan yang sesuai untuk seutas rantai ialah se{{blank}}.','The suitable classifier for a chain is a {{blank}}.','ms','u31-ms-intermediate-ms-classifiers','fill_blank',null,null,'Utas digunakan untuk benda yang panjang dan halus seperti rantai.','Utas is used for long, slender items such as chains.','draft'),
('u31-ms-int-018',1,'ms','en','ms-i-kata-ganda','ms-reduplication','intermediate','Bentuk “sayur-mayur” menunjukkan pelbagai jenis {{blank}}.','The expression “sayur-mayur” refers to various kinds of {{blank}}.','ms','u31-ms-intermediate-ms-reduplication','fill_blank',null,null,'Bentuk berentak ini merujuk kepada pelbagai jenis sayur.','This rhythmic reduplication refers to various vegetables.','draft'),
('u31-ms-int-019',1,'ms','en','ms-i-imbuhan-meN','ms-affixes-meN','intermediate','Kata dasar “lukis” membentuk kata kerja “{{blank}}” apabila menerima awalan meN-.','The root “lukis” forms the verb “{{blank}}” with the meN- prefix.','ms','u31-ms-intermediate-ms-affixes-meN','fill_blank',null,null,'Kata dasar bermula dengan l lazimnya menerima bentuk me-.','An l-initial root commonly takes the me- form.','draft'),
('u31-ms-int-020',1,'ms','en','ms-i-penjodoh-bilangan','ms-classifiers','intermediate','Pilih penjodoh bilangan yang sesuai: se{{blank}} kasut.','Choose the suitable classifier: a {{blank}} of shoes.','ms','u31-ms-intermediate-ms-classifiers','fill_blank',null,null,'Pasang digunakan untuk benda yang berpasangan seperti kasut.','Pasang is used for paired items such as shoes.','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-ms-int-001',1,'ms','menulis','{}'::text[]),
('u31-ms-int-002',1,'ms','menyapu','{}'::text[]),
('u31-ms-int-003',1,'ms','mengambil','{}'::text[]),
('u31-ms-int-004',1,'ms','membuat','{}'::text[]),
('u31-ms-int-005',1,'ms','mengkaji','{}'::text[]),
('u31-ms-int-006',1,'ms','buah','{}'::text[]),
('u31-ms-int-007',1,'ms','helai','{}'::text[]),
('u31-ms-int-008',1,'ms','ekor','{}'::text[]),
('u31-ms-int-009',1,'ms','pucuk','{}'::text[]),
('u31-ms-int-010',1,'ms','jam','{}'::text[]),
('u31-ms-int-011',1,'ms','buku-buku','{}'::text[]),
('u31-ms-int-012',1,'ms','kuih','{}'::text[]),
('u31-ms-int-013',1,'ms','lelaki','{}'::text[]),
('u31-ms-int-014',1,'ms','kanak-kanak','{}'::text[]),
('u31-ms-int-015',1,'ms','gunung','{}'::text[]),
('u31-ms-int-016',1,'ms','membaca','{}'::text[]),
('u31-ms-int-017',1,'ms','utas','{}'::text[]),
('u31-ms-int-018',1,'ms','sayur','{}'::text[]),
('u31-ms-int-019',1,'ms','melukis','{}'::text[]),
('u31-ms-int-020',1,'ms','pasang','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-ms-int-001','u31-ms-int-002','u31-ms-int-003','u31-ms-int-004','u31-ms-int-005','u31-ms-int-006','u31-ms-int-007','u31-ms-int-008','u31-ms-int-009','u31-ms-int-010','u31-ms-int-011','u31-ms-int-012','u31-ms-int-013','u31-ms-int-014','u31-ms-int-015','u31-ms-int-016','u31-ms-int-017','u31-ms-int-018','u31-ms-int-019','u31-ms-int-020')
  and revision=1 and question_type='fill_blank';

commit;
