-- U3.1 owner feedback: Chinese prompt pinyin, translation alignment and sentence-level typing.
begin;

-- Keep the original question IDs and answer keys. Prompt pinyin is presentation
-- metadata and is copied into immutable Quiz session snapshots at issuance.
update private.quiz_question_bank q
set prompt_pinyin = p.pinyin
from (values
('u31-zh-beg-001','bié rén shuō “xièxie” shí, kěyǐ huídá “bù ______”.'),
('u31-zh-beg-002','chūcì jiànmiàn shí, kěyǐ shuō “hěn gāo ______ rènshi nǐ”.'),
('u31-zh-beg-003','jièshào zìjǐ de míngzi shí, kěyǐ shuō “wǒ ______ Lǐ Míng”.'),
('u31-zh-beg-004','“nǐ ______?” shì xúnwèn jìnkuàng de chángjiàn wènhòu.'),
('u31-zh-beg-005','yì nián yǒu shí ______ gè yuè.'),
('u31-zh-beg-006','xīngqī yī de xià yì tiān shì xīngqī ______.'),
('u31-zh-beg-007','wǎnshang shí’èr diǎn yě kěyǐ shuō “yèli ______ diǎn”.'),
('u31-zh-beg-008','“wǒ” hé “nǐ” dōu shì rénchēng ______ cí.'),
('u31-zh-beg-009','“tāmen” tōngcháng zhǐ duō ge ______.'),
('u31-zh-beg-010','“tā” tōngcháng yòng lái zhǐ nǚxìng; “tā” tōngcháng yòng lái zhǐ ______ xìng.'),
('u31-zh-beg-011','wǒ měitiān zǎoshang ______ shuǐ.'),
('u31-zh-beg-012','tā xǐhuān kàn ______.'),
('u31-zh-beg-013','tā zhèngzài ______ fàn.'),
('u31-zh-beg-014','wǒ zhèngzài ______ zhōngwén.'),
('u31-zh-beg-015','wǒ měitiān qù ______ xuéxí.'),
('u31-zh-beg-016','qǐngwèn, ______ zài nǎlǐ?'),
('u31-zh-beg-017','wǒ qù ______ jiè shū.'),
('u31-zh-beg-018','tā ______ lǎoshī.'),
('u31-zh-beg-019','nǐ ______ qù nǎlǐ?'),
('u31-zh-beg-020','nǐ xǐhuān chá ______ kāfēi?'),
('u31-zh-int-001','zhè jiā diàn mǎi le sān ______ xīn zhuōzi.'),
('u31-zh-int-002','lǎoshī gěi měi wèi xuéshēng fā le yì ______ liànxí zhǐ.'),
('u31-zh-int-003','ménkǒu tíngzhe liǎng ______ zìxíngchē.'),
('u31-zh-int-004','wǒ xiǎng mǎi yì ______ cídiǎn.'),
('u31-zh-int-005','zhuō shàng fàngzhe yì ______ yàoshi.'),
('u31-zh-int-006','wǒ yǐjīng zuò ______ zuòyè, xiànzài kěyǐ xiūxi le.'),
('u31-zh-int-007','tā bǐ wǒ gāo ______.'),
('u31-zh-int-008','zhè běn shū wǒ kàn ______ liǎng biàn le.'),
('u31-zh-int-009','tā zhèngzài ______ bàogào, bié dǎrǎo tā.'),
('u31-zh-int-010','rúguǒ nǐ yǒu wèntí, kěyǐ suíshí wèn ______.'),
('u31-zh-int-011','huìyì cóng shàngwǔ jiǔ diǎn ______ xiàwǔ sì diǎn.'),
('u31-zh-int-012','wǒ bān dào zhèlǐ ______ sān nián le.'),
('u31-zh-int-013','tā ______ wán wǎnfàn jiù qù sànbù.'),
('u31-zh-int-014','wǒmen zuìhǎo tíqián shí fēnzhōng ______, yǐmiǎn chídào.'),
('u31-zh-int-015','tā tōngcháng ______ wǎnshang liànxí gāngqín.'),
('u31-zh-int-016','zhè tiáo lù bǐ nà tiáo lù ______ de duō.'),
('u31-zh-int-017','jīntiān de tiānqì méiyǒu zuótiān ______.'),
('u31-zh-int-018','zhè xiàng rènwù bǐ wǒ xiǎngxiàng de ______.'),
('u31-zh-int-019','tā shuō de bǐ wǒ ______.'),
('u31-zh-int-020','yīnwèi xiàyǔ, bǐsài ______ dào xià zhōu jǔxíng.'),
('u31-zh-adv-001','jǐnguǎn tiānqì èliè, huódòng réngrán ______ jǔxíng.'),
('u31-zh-adv-002','zhǐyǒu rènzhēn héduì zīliào, cái néng bìmiǎn bù bìyào de ______.'),
('u31-zh-adv-003','yǔqí yíwèi bàoyuàn, bùrú zhǔdòng xúnzhǎo jiějué ______.'),
('u31-zh-adv-004','zhè xiàng guīdìng yí jīng gōngbù, biàn yǐnqǐ shèhuì guǎngfàn ______.'),
('u31-zh-adv-005','yóuyú zhèngjù bùzú, diàochá gōngzuò zànshí bèi ______.'),
('u31-zh-adv-006','wúlùn jiéguǒ rúhé, wǒmen dōu yīng bǎochí ______.'),
('u31-zh-adv-007','gāi fāng’àn jì kǎolǜ chéngběn, yě jiāngù shíjì ______.'),
('u31-zh-adv-008','tā bùjǐn wánchéng le rènwù, hái tíchū le jùyǒu ______ xìng de jiànyì.'),
('u31-zh-adv-009','sài wēng shī mǎ, ______ fēi fú.'),
('u31-zh-adv-010','huà shé tiān zú, fǎn’ér xiǎnde duō cǐ yì ______.'),
('u31-zh-adv-011','tā zuòshì zǒng shì sān sī ér ______, hěn shǎo chōngdòng juédìng.'),
('u31-zh-adv-012','wáng yáng bǔ láo, wéi shí wèi ______.'),
('u31-zh-adv-013','tā duì xìjié de guānchá shífēn ______.'),
('u31-zh-adv-014','zhège cí dài yǒu míngxiǎn de ______ sècǎi.'),
('u31-zh-adv-015','tā de yǔqì bìng fēi zébèi, ér shì lüè dài ______.'),
('u31-zh-adv-016','zhè xiàng yánjiū de jiélùn réng yǒu dài jìnyíbù ______.'),
('u31-zh-adv-017','gāi zuòpǐn tōngguò xìnì miáoxiě chéngxiàn rénwù nèixīn de ______.'),
('u31-zh-adv-018','xùshù zhě cǎiyòng dì yī rénchēng, zēngqiáng le gùshi de ______ gǎn.'),
('u31-zh-adv-019','zhè yí duàn wénzì yǐ hánxù de fāngshì biǎodá líbié de ______.'),
('u31-zh-adv-020','zuòzhě jiè jǐng shūqíng, shǐ zìrán jǐngwù chéngwéi qíngxù de ______.')
) as p(base_id,pinyin)
where regexp_replace(q.question_id,'-ms$','')=p.base_id
  and q.learning_language_code='zh'
  and q.question_type='fill_blank';

-- Correct the most consequential blank/translation mismatches and add
-- discriminating context where the original prompt allowed multiple readings.
update private.quiz_question_bank q
set prompt_translation = case
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-beg-005' and q.translation_language_code='en'
    then 'A year has ten plus {{blank}} months.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-beg-005' and q.translation_language_code='ms'
    then 'Setahun mempunyai sepuluh tambah {{blank}} bulan.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-beg-016' and q.translation_language_code='en'
    then 'Excuse me, where is the bus {{blank}}?'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-beg-016' and q.translation_language_code='ms'
    then 'Maaf, di manakah {{blank}} bas itu?'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-beg-019' and q.translation_language_code='en'
    then 'The word {{blank}} can express an intention to do something.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-beg-019' and q.translation_language_code='ms'
    then 'Perkataan {{blank}} boleh menyatakan niat untuk melakukan sesuatu.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-int-001' and q.translation_language_code='en'
    then 'In Chinese, the measure word used for three new tables is {{blank}}.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-int-001' and q.translation_language_code='ms'
    then 'Dalam bahasa Cina, penjodoh bilangan untuk tiga meja baharu ialah {{blank}}.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-int-002' and q.translation_language_code='en'
    then 'In Chinese, practice-paper sheets are counted with {{blank}}.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-int-002' and q.translation_language_code='ms'
    then 'Dalam bahasa Cina, helai kertas latihan dihitung dengan {{blank}}.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-int-003' and q.translation_language_code='en'
    then 'In Chinese, the measure word for two bicycles is {{blank}}.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-int-003' and q.translation_language_code='ms'
    then 'Dalam bahasa Cina, penjodoh bilangan untuk dua basikal ialah {{blank}}.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-int-004' and q.translation_language_code='en'
    then 'In Chinese, the measure word before the word for dictionary is {{blank}}.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-int-004' and q.translation_language_code='ms'
    then 'Dalam bahasa Cina, penjodoh bilangan sebelum perkataan kamus ialah {{blank}}.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-int-005' and q.translation_language_code='en'
    then 'In Chinese, the measure word used for one key in this phrase is {{blank}}.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-int-005' and q.translation_language_code='ms'
    then 'Dalam bahasa Cina, penjodoh bilangan untuk satu anak kunci dalam frasa ini ialah {{blank}}.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-int-008' and q.translation_language_code='en'
    then 'In Chinese, the particle marking the completed action in this sentence is {{blank}}.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-int-008' and q.translation_language_code='ms'
    then 'Dalam bahasa Cina, partikel yang menandakan perbuatan selesai dalam ayat ini ialah {{blank}}.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-int-012' and q.translation_language_code='en'
    then 'In this sentence, {{blank}} indicates that the duration has continued up to now.'
  when regexp_replace(q.question_id,'-ms$','')='u31-zh-int-012' and q.translation_language_code='ms'
    then 'Dalam ayat ini, {{blank}} menunjukkan tempoh yang berterusan hingga sekarang.'
  else q.prompt_translation
end
where q.learning_language_code='zh'
  and q.question_type='fill_blank'
  and regexp_replace(q.question_id,'-ms$','') in (
    'u31-zh-beg-005','u31-zh-beg-016','u31-zh-beg-019',
    'u31-zh-int-001','u31-zh-int-002','u31-zh-int-003','u31-zh-int-004',
    'u31-zh-int-005','u31-zh-int-008','u31-zh-int-012'
  );

-- Three full-sentence Chinese production questions for each supported
-- Chinese-course support language. The source sentence is fully visible;
-- the learner must type the complete Chinese sentence, not a single word.
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status,prompt_pinyin
) values
('u31-zh-sentence-en-001',1,'zh','en','zh-b-greetings-introductions','zh-greetings-introductions','beginner','请完整写出这句话：{{blank}}','I am a university student. Write the complete sentence in Chinese: {{blank}}','zh','zh-greetings-introductions','fill_blank',null,null,'请根据英文句子的意思，写出完整、自然的中文句子。','Translate the complete sentence into natural Simplified Chinese.','draft','qǐng wánzhěng xiěchū zhè jù huà: ________'),
('u31-zh-sentence-en-002',1,'zh','en','zh-b-numbers-dates-time','zh-numbers-dates-time','beginner','请完整写出这句话：{{blank}}','We are going to the library to study tomorrow. Write the complete sentence in Chinese: {{blank}}','zh','zh-numbers-dates-time','fill_blank',null,null,'注意时间词“明天”在句子中的位置，并写出完整句子。','Include the time expression and write the entire sentence in Chinese.','draft','qǐng wánzhěng xiěchū zhè jù huà: ________'),
('u31-zh-sentence-en-003',1,'zh','en','zh-b-pronouns-basic-sentences','zh-pronouns-basic-sentences','beginner','请完整写出这句话：{{blank}}','Because it is raining today, I brought an umbrella. Write the complete sentence in Chinese: {{blank}}','zh','zh-pronouns-basic-sentences','fill_blank',null,null,'使用“因为……所以……”表达原因和结果。','Use the Chinese cause-and-result structure to translate the full sentence.','draft','qǐng wánzhěng xiěchū zhè jù huà: ________'),
('u31-zh-sentence-ms-001',1,'zh','ms','zh-b-greetings-introductions','zh-greetings-introductions','beginner','请完整写出这句话：{{blank}}','Saya seorang pelajar universiti. Tulis keseluruhan ayat dalam bahasa Cina: {{blank}}','zh','zh-greetings-introductions','fill_blank',null,null,'请根据马来文句子的意思，写出完整、自然的中文句子。','Terjemahkan keseluruhan ayat ini ke dalam bahasa Cina ringkas.','draft','qǐng wánzhěng xiěchū zhè jù huà: ________'),
('u31-zh-sentence-ms-002',1,'zh','ms','zh-b-numbers-dates-time','zh-numbers-dates-time','beginner','请完整写出这句话：{{blank}}','Esok, kami akan pergi ke perpustakaan untuk belajar. Tulis keseluruhan ayat dalam bahasa Cina: {{blank}}','zh','zh-numbers-dates-time','fill_blank',null,null,'注意时间词“明天”在句子中的位置，并写出完整句子。','Masukkan ungkapan masa dan tulis keseluruhan ayat dalam bahasa Cina.','draft','qǐng wánzhěng xiěchū zhè jù huà: ________'),
('u31-zh-sentence-ms-003',1,'zh','ms','zh-b-pronouns-basic-sentences','zh-pronouns-basic-sentences','beginner','请完整写出这句话：{{blank}}','Oleh sebab hujan turun hari ini, saya membawa payung. Tulis keseluruhan ayat dalam bahasa Cina: {{blank}}','zh','zh-pronouns-basic-sentences','fill_blank',null,null,'使用“因为……所以……”表达原因和结果。','Gunakan struktur sebab dan akibat dalam bahasa Cina untuk menterjemah ayat penuh.','draft','qǐng wánzhěng xiěchū zhè jù huà: ________');

insert into private.quiz_typed_answer_keys(
 question_id,revision,answer_language_code,expected_answer,accepted_alternatives
) values
('u31-zh-sentence-en-001',1,'zh','我是一名大学生。','{}'::text[]),
('u31-zh-sentence-en-002',1,'zh','明天我们要去图书馆学习。','{}'::text[]),
('u31-zh-sentence-en-003',1,'zh','因为今天下雨，所以我带了雨伞。','{}'::text[]),
('u31-zh-sentence-ms-001',1,'zh','我是一名大学生。','{}'::text[]),
('u31-zh-sentence-ms-002',1,'zh','明天我们要去图书馆学习。','{}'::text[]),
('u31-zh-sentence-ms-003',1,'zh','因为今天下雨，所以我带了雨伞。','{}'::text[]);

update private.quiz_question_bank
set status='approved',approved_at=pg_catalog.now()
where question_id like 'u31-zh-sentence-%' and revision=1;

commit;
