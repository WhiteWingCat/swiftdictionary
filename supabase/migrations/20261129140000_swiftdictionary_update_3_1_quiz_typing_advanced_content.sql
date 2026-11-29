-- SwiftDictionary Update 3.1 — Advanced Quiz typing content.
-- Original language-owned questions with private answer keys.
begin;

-- English Advanced: 20 original items.
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-en-adv-001',1,'en','zh','a-inversion','advanced-grammar','advanced','Rarely {{blank}} we see such a careful analysis of the evidence.','我们很少{{blank}}到对证据进行如此细致的分析。','en','u31-en-advanced-advanced-grammar','fill_blank',null,null,'After a negative adverb such as rarely, auxiliary inversion is used.','以 rarely 等否定副词开头时，通常需要使用助动词倒装。','draft'),
('u31-en-adv-002',1,'en','zh','a-inversion','advanced-grammar','advanced','Under no circumstances {{blank}} confidential files be shared outside the team.','在任何情况下，都{{blank}}将机密文件分享给团队以外的人。','en','u31-en-advanced-advanced-grammar','fill_blank',null,null,'Under no circumstances requires subject–auxiliary inversion with a modal.','Under no circumstances 开头时，情态动词需置于主语之前。','draft'),
('u31-en-adv-003',1,'en','zh','a-inversion','advanced-grammar','advanced','Only after checking every figure {{blank}} the analyst publish the report.','分析员只有核对完所有数字后才{{blank}}报告。','en','u31-en-advanced-advanced-grammar','fill_blank',null,null,'Only after a fronted phrase, the main clause uses auxiliary inversion.','Only after 引导的前置状语后，主句使用助动词倒装。','draft'),
('u31-en-adv-004',1,'en','zh','a-inversion','advanced-grammar','advanced','Not until the final chapter {{blank}} the reader understand the title.','直到最后一章，读者才{{blank}}标题的含义。','en','u31-en-advanced-advanced-grammar','fill_blank',null,null,'Not until at the beginning triggers inversion in the main clause.','Not until 位于句首时，主句需要倒装。','draft'),
('u31-en-adv-005',1,'en','zh','a-idioms','idioms-fixed-expressions','advanced','After several revisions, the proposal finally saw the light of {{blank}}.','经过多次修改，这项提案终于得以{{blank}}。','en','u31-en-advanced-idioms-fixed-expressions','fill_blank',null,null,'The idiom see the light of day means to become known or available.','see the light of day 是指某事终于出现或面世。','draft'),
('u31-en-adv-006',1,'en','zh','a-idioms','idioms-fixed-expressions','advanced','She decided to take his criticism with a grain of {{blank}}.','她决定对他的批评持{{blank}}态度。','en','u31-en-advanced-idioms-fixed-expressions','fill_blank',null,null,'Take something with a grain of salt means do not accept it as completely true.','take something with a grain of salt 表示不要全盘相信。','draft'),
('u31-en-adv-007',1,'en','zh','a-idioms','idioms-fixed-expressions','advanced','His explanation was a red {{blank}} that distracted the committee from the real issue.','他的解释只是一个{{blank}}，令委员会偏离真正的问题。','en','u31-en-advanced-idioms-fixed-expressions','fill_blank',null,null,'A red herring is something that distracts from the main issue.','red herring 指转移注意力、偏离重点的事物。','draft'),
('u31-en-adv-008',1,'en','zh','a-idioms','idioms-fixed-expressions','advanced','Before making a public accusation, we should not jump to {{blank}}.','在公开指责之前，我们不应贸然{{blank}}。','en','u31-en-advanced-idioms-fixed-expressions','fill_blank',null,null,'Jump to conclusions means decide too quickly without enough evidence.','jump to conclusions 表示证据不足时过早下结论。','draft'),
('u31-en-adv-009',1,'en','zh','a-idioms','idioms-fixed-expressions','advanced','The new director quickly got to {{blank}} with the complex project.','新任主管很快掌握了这个复杂项目的{{blank}}。','en','u31-en-advanced-idioms-fixed-expressions','fill_blank',null,null,'Get to grips with means understand or deal with something difficult.','get to grips with 表示着手理解或处理困难的事情。','draft'),
('u31-en-adv-010',1,'en','zh','a-hedging','academic-professional-english','advanced','The preliminary results {{blank}} suggest a link between sleep and memory.','初步结果{{blank}}显示睡眠与记忆之间存在联系。','en','u31-en-advanced-academic-professional-english','fill_blank',null,null,'May expresses possibility rather than certainty.','may 用来表达可能性，而非确定结论。','draft'),
('u31-en-adv-011',1,'en','zh','a-hedging','academic-professional-english','advanced','This pattern appears to be {{blank}} with earlier findings.','这一模式似乎与先前的研究结果{{blank}}。','en','u31-en-advanced-academic-professional-english','fill_blank',null,null,'Consistent with is a cautious phrase for describing agreement with evidence.','consistent with 是描述与证据相符的审慎表达。','draft'),
('u31-en-adv-012',1,'en','zh','a-hedging','academic-professional-english','advanced','The observed difference is {{blank}} small and may not be meaningful.','观察到的差异{{blank}}较小，未必具有实际意义。','en','u31-en-advanced-academic-professional-english','fill_blank',null,null,'Relatively qualifies the degree of smallness without overstating it.','relatively 用来限定程度，避免过度断言。','draft'),
('u31-en-adv-013',1,'en','zh','a-hedging','academic-professional-english','advanced','These figures should be interpreted with {{blank}} because the sample is limited.','由于样本有限，这些数据应当{{blank}}解读。','en','u31-en-advanced-academic-professional-english','fill_blank',null,null,'With caution signals that a result should not be treated as definitive.','with caution 表示不应把结果视为绝对结论。','draft'),
('u31-en-adv-014',1,'en','zh','a-hedging','academic-professional-english','advanced','The available evidence is {{blank}} to support a firm conclusion.','现有证据{{blank}}支持明确结论。','en','u31-en-advanced-academic-professional-english','fill_blank',null,null,'Insufficient means not enough for the stated purpose.','insufficient 表示不足以达到所述目的。','draft'),
('u31-en-adv-015',1,'en','zh','a-near-synonyms','precise-vocabulary','advanced','To infer is to reach a conclusion from evidence; to imply is to {{blank}} an idea indirectly.','infer 是根据证据得出结论；imply 则是间接{{blank}}某种意思。','en','u31-en-advanced-precise-vocabulary','fill_blank',null,null,'Suggest means communicate an idea indirectly in this contrast.','在这组词语的对比中，suggest 表示间接表达某种意思。','draft'),
('u31-en-adv-016',1,'en','zh','a-near-synonyms','precise-vocabulary','advanced','An economic policy concerns the economy, while an economical choice is {{blank}}.','economic 指与经济有关；economical 则表示选择较为{{blank}}。','en','u31-en-advanced-precise-vocabulary','fill_blank',null,null,'Cost-effective describes something that achieves value without unnecessary cost.','cost-effective 表示以合理成本取得效益。','draft'),
('u31-en-adv-017',1,'en','zh','a-near-synonyms','precise-vocabulary','advanced','A historic event is important in history; a historical document is simply related to the {{blank}}.','historic 表示具有历史意义；historical 则表示与{{blank}}有关。','en','u31-en-advanced-precise-vocabulary','fill_blank',null,null,'Past refers to an earlier period of time.','past 指较早的时期。','draft'),
('u31-en-adv-018',1,'en','zh','a-near-synonyms','precise-vocabulary','advanced','A reluctant person is unwilling, whereas a hesitant person shows {{blank}} before acting.','reluctant 表示不情愿；hesitant 则表示行动前有所{{blank}}。','en','u31-en-advanced-precise-vocabulary','fill_blank',null,null,'Hesitation often reflects uncertainty about what to do.','hesitation 通常反映对如何行动缺乏确定性。','draft'),
('u31-en-adv-019',1,'en','zh','a-mixed-conditionals','advanced-grammar','advanced','If I had studied medicine, I would {{blank}} a doctor now.','如果我当年学医，现在就{{blank}}一名医生。','en','u31-en-advanced-advanced-grammar','fill_blank',null,null,'A past unreal condition can describe a present unreal result.','过去的非真实条件可以产生现在的非真实结果。','draft'),
('u31-en-adv-020',1,'en','zh','a-mixed-conditionals','advanced-grammar','advanced','If they had not moved abroad, they would {{blank}} near us now.','如果他们当初没有移居国外，现在就会{{blank}}我们附近。','en','u31-en-advanced-advanced-grammar','fill_blank',null,null,'The past condition affects the present situation in a mixed conditional.','混合条件句用过去条件解释现在的情况。','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-en-adv-001',1,'en','do','{}'::text[]),
('u31-en-adv-002',1,'en','should','{}'::text[]),
('u31-en-adv-003',1,'en','did','{}'::text[]),
('u31-en-adv-004',1,'en','does','{}'::text[]),
('u31-en-adv-005',1,'en','day','{}'::text[]),
('u31-en-adv-006',1,'en','salt','{}'::text[]),
('u31-en-adv-007',1,'en','herring','{}'::text[]),
('u31-en-adv-008',1,'en','conclusions','{}'::text[]),
('u31-en-adv-009',1,'en','grips','{}'::text[]),
('u31-en-adv-010',1,'en','may','{}'::text[]),
('u31-en-adv-011',1,'en','consistent','{}'::text[]),
('u31-en-adv-012',1,'en','relatively','{}'::text[]),
('u31-en-adv-013',1,'en','caution','{}'::text[]),
('u31-en-adv-014',1,'en','insufficient','{}'::text[]),
('u31-en-adv-015',1,'en','suggest','{}'::text[]),
('u31-en-adv-016',1,'en','cost-effective','{}'::text[]),
('u31-en-adv-017',1,'en','past','{}'::text[]),
('u31-en-adv-018',1,'en','uncertainty','{}'::text[]),
('u31-en-adv-019',1,'en','be','{}'::text[]),
('u31-en-adv-020',1,'en','live','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-en-adv-001','u31-en-adv-002','u31-en-adv-003','u31-en-adv-004','u31-en-adv-005','u31-en-adv-006','u31-en-adv-007','u31-en-adv-008','u31-en-adv-009','u31-en-adv-010','u31-en-adv-011','u31-en-adv-012','u31-en-adv-013','u31-en-adv-014','u31-en-adv-015','u31-en-adv-016','u31-en-adv-017','u31-en-adv-018','u31-en-adv-019','u31-en-adv-020')
  and revision=1 and question_type='fill_blank';

-- Simplified Chinese Advanced: 20 original items.
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-zh-adv-001',1,'zh','en','zh-a-complex-sentences','zh-complex-sentences','advanced','尽管天气恶劣，活动仍然{{blank}}举行。','Despite the severe weather, the event was still held {{blank}}.','zh','u31-zh-advanced-zh-complex-sentences','fill_blank',null,null,'“如期”表示按照原定时间进行。','如期 means that something takes place as scheduled.','draft'),
('u31-zh-adv-002',1,'zh','en','zh-a-complex-sentences','zh-complex-sentences','advanced','只有认真核对资料，才能避免不必要的{{blank}}。','Only by checking the information carefully can we avoid unnecessary {{blank}}.','zh','u31-zh-advanced-zh-complex-sentences','fill_blank',null,null,'“疏漏”指因疏忽而遗漏或出现差错。','疏漏 refers to an omission or mistake caused by oversight.','draft'),
('u31-zh-adv-003',1,'zh','en','zh-a-complex-sentences','zh-complex-sentences','advanced','与其一味抱怨，不如主动寻找解决{{blank}}。','Rather than complain, we should actively look for a {{blank}} to the problem.','zh','u31-zh-advanced-zh-complex-sentences','fill_blank',null,null,'“解决办法”是处理问题时常用的搭配。','办法 is commonly used in the phrase meaning a way to solve a problem.','draft'),
('u31-zh-adv-004',1,'zh','en','zh-a-complex-sentences','zh-complex-sentences','advanced','这项规定一经公布，便引起社会广泛{{blank}}。','Once announced, the regulation attracted widespread public {{blank}}.','zh','u31-zh-advanced-zh-complex-sentences','fill_blank',null,null,'“引起关注”表示受到人们注意。','关注 means attention; 引起关注 means attract attention.','draft'),
('u31-zh-adv-005',1,'zh','en','zh-a-connectors','zh-connectors','advanced','由于证据不足，调查工作暂时被{{blank}}。','Because of insufficient evidence, the investigation was temporarily {{blank}}.','zh','u31-zh-advanced-zh-connectors','fill_blank',null,null,'“搁置”表示暂时停止处理某件事。','搁置 means to put something on hold temporarily.','draft'),
('u31-zh-adv-006',1,'zh','en','zh-a-connectors','zh-connectors','advanced','无论结果如何，我们都应保持{{blank}}。','Whatever the outcome, we should remain {{blank}}.','zh','u31-zh-advanced-zh-connectors','fill_blank',null,null,'“保持冷静”表示控制情绪并理性应对。','保持冷静 means remain calm and respond rationally.','draft'),
('u31-zh-adv-007',1,'zh','en','zh-a-connectors','zh-connectors','advanced','该方案既考虑成本，也兼顾实际{{blank}}。','The proposal considers cost while also taking practical {{blank}} into account.','zh','u31-zh-advanced-zh-connectors','fill_blank',null,null,'“实际需求”指现实情况下真正需要的事项。','实际需求 means needs in practical circumstances.','draft'),
('u31-zh-adv-008',1,'zh','en','zh-a-connectors','zh-connectors','advanced','他不仅完成了任务，还提出了具有{{blank}}性的建议。','He not only completed the task but also offered a {{blank}} suggestion.','zh','u31-zh-advanced-zh-connectors','fill_blank',null,null,'“建设性建议”指有助于改善情况的建议。','建设性建议 means a suggestion intended to improve a situation.','draft'),
('u31-zh-adv-009',1,'zh','en','zh-a-idioms-proverbs','zh-idioms-proverbs','advanced','塞翁失马，{{blank}}非福。','A loss may turn out to be a blessing in {{blank}}.','zh','u31-zh-advanced-zh-idioms-proverbs','fill_blank',null,null,'“焉知非福”表示坏事未必不会带来好结果。','焉知非福 means an apparent misfortune may lead to a good outcome.','draft'),
('u31-zh-adv-010',1,'zh','en','zh-a-idioms-proverbs','zh-idioms-proverbs','advanced','画蛇添足，反而显得多此一{{blank}}。','Adding unnecessary details is a pointless {{blank}}.','zh','u31-zh-advanced-zh-idioms-proverbs','fill_blank',null,null,'“多此一举”指做了不必要的事。','多此一举 means doing something unnecessary.','draft'),
('u31-zh-adv-011',1,'zh','en','zh-a-idioms-proverbs','zh-idioms-proverbs','advanced','他做事总是三思而{{blank}}，很少冲动决定。','He always thinks carefully before {{blank}} and rarely makes impulsive decisions.','zh','u31-zh-advanced-zh-idioms-proverbs','fill_blank',null,null,'“三思而后行”提醒人们考虑清楚再行动。','三思而后行 advises people to think carefully before acting.','draft'),
('u31-zh-adv-012',1,'zh','en','zh-a-idioms-proverbs','zh-idioms-proverbs','advanced','亡羊补牢，为时未{{blank}}。','It is not too {{blank}} to correct a mistake.','zh','u31-zh-advanced-zh-idioms-proverbs','fill_blank',null,null,'“为时未晚”表示现在采取行动仍然来得及。','为时未晚 means there is still time to act.','draft'),
('u31-zh-adv-013',1,'zh','en','zh-a-nuanced-vocabulary','zh-nuanced-vocabulary','advanced','他对细节的观察十分{{blank}}。','His observation of details is extremely {{blank}}.','zh','u31-zh-advanced-zh-nuanced-vocabulary','fill_blank',null,null,'“敏锐”表示感知或判断能力强。','敏锐 means perceptive or keen.','draft'),
('u31-zh-adv-014',1,'zh','en','zh-a-nuanced-vocabulary','zh-nuanced-vocabulary','advanced','这个词带有明显的{{blank}}色彩。','This word carries a clearly {{blank}} tone.','zh','u31-zh-advanced-zh-nuanced-vocabulary','fill_blank',null,null,'“贬义”表示带有负面或贬低的含义。','贬义 means a negative or derogatory connotation.','draft'),
('u31-zh-adv-015',1,'zh','en','zh-a-nuanced-vocabulary','zh-nuanced-vocabulary','advanced','他的语气并非责备，而是略带{{blank}}。','His tone was not critical but carried a hint of {{blank}}.','zh','u31-zh-advanced-zh-nuanced-vocabulary','fill_blank',null,null,'“无奈”表达无法改变现状的感受。','无奈 expresses a feeling of helplessness or resignation.','draft'),
('u31-zh-adv-016',1,'zh','en','zh-a-nuanced-vocabulary','zh-nuanced-vocabulary','advanced','这项研究的结论仍有待进一步{{blank}}。','The study''s conclusion still requires further {{blank}}.','zh','u31-zh-advanced-zh-nuanced-vocabulary','fill_blank',null,null,'“验证”表示通过证据或方法确认是否正确。','验证 means to verify something using evidence or a method.','draft'),
('u31-zh-adv-017',1,'zh','en','zh-a-natural-expression-literature','zh-natural-expression-literature','advanced','该作品通过细腻描写呈现人物内心的{{blank}}。','The work portrays the {{blank}} in the character''s inner world through delicate description.','zh','u31-zh-advanced-zh-natural-expression-literature','fill_blank',null,null,'“转变”表示状态、想法或方向发生变化。','转变 means a change in state, thought or direction.','draft'),
('u31-zh-adv-018',1,'zh','en','zh-a-natural-expression-literature','zh-natural-expression-literature','advanced','叙述者采用第一人称，增强了故事的{{blank}}感。','The first-person narrator strengthens the story''s sense of {{blank}}.','zh','u31-zh-advanced-zh-natural-expression-literature','fill_blank',null,null,'“真实感”表示让读者觉得可信、贴近现实。','真实感 means a sense of realism or authenticity.','draft'),
('u31-zh-adv-019',1,'zh','en','zh-a-natural-expression-literature','zh-natural-expression-literature','advanced','这一段文字以含蓄的方式表达离别的{{blank}}。','This passage subtly conveys the {{blank}} of parting.','zh','u31-zh-advanced-zh-natural-expression-literature','fill_blank',null,null,'“感伤”表示因离别或回忆而产生的忧伤情绪。','感伤 means a feeling of sadness, often linked to parting or memory.','draft'),
('u31-zh-adv-020',1,'zh','en','zh-a-natural-expression-literature','zh-natural-expression-literature','advanced','作者借景抒情，使自然景物成为情绪的{{blank}}。','The author uses scenery to express emotion, making nature a {{blank}} for feeling.','zh','u31-zh-advanced-zh-natural-expression-literature','fill_blank',null,null,'“载体”指承载或传达某种内容的媒介。','载体 means a medium or vehicle that carries something.','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-zh-adv-001',1,'zh','如期','{}'::text[]),
('u31-zh-adv-002',1,'zh','疏漏','{}'::text[]),
('u31-zh-adv-003',1,'zh','办法','{}'::text[]),
('u31-zh-adv-004',1,'zh','关注','{}'::text[]),
('u31-zh-adv-005',1,'zh','搁置','{}'::text[]),
('u31-zh-adv-006',1,'zh','冷静','{}'::text[]),
('u31-zh-adv-007',1,'zh','需求','{}'::text[]),
('u31-zh-adv-008',1,'zh','建设','{}'::text[]),
('u31-zh-adv-009',1,'zh','焉知','{}'::text[]),
('u31-zh-adv-010',1,'zh','举','{}'::text[]),
('u31-zh-adv-011',1,'zh','后行','{}'::text[]),
('u31-zh-adv-012',1,'zh','晚','{}'::text[]),
('u31-zh-adv-013',1,'zh','敏锐','{}'::text[]),
('u31-zh-adv-014',1,'zh','贬义','{}'::text[]),
('u31-zh-adv-015',1,'zh','无奈','{}'::text[]),
('u31-zh-adv-016',1,'zh','验证','{}'::text[]),
('u31-zh-adv-017',1,'zh','转变','{}'::text[]),
('u31-zh-adv-018',1,'zh','真实','{}'::text[]),
('u31-zh-adv-019',1,'zh','感伤','{}'::text[]),
('u31-zh-adv-020',1,'zh','载体','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-zh-adv-001','u31-zh-adv-002','u31-zh-adv-003','u31-zh-adv-004','u31-zh-adv-005','u31-zh-adv-006','u31-zh-adv-007','u31-zh-adv-008','u31-zh-adv-009','u31-zh-adv-010','u31-zh-adv-011','u31-zh-adv-012','u31-zh-adv-013','u31-zh-adv-014','u31-zh-adv-015','u31-zh-adv-016','u31-zh-adv-017','u31-zh-adv-018','u31-zh-adv-019','u31-zh-adv-020')
  and revision=1 and question_type='fill_blank';

-- Malaysian Standard Malay Advanced: 20 original items.
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-ms-adv-001',1,'ms','en','ms-a-ragam-bahasa','ms-register','advanced','Dalam penulisan rasmi, kata ganti nama diri hendaklah digunakan secara {{blank}}.','In formal writing, personal pronouns should be used {{blank}}.','ms','u31-ms-advanced-ms-register','fill_blank',null,null,'Penggunaan kata ganti nama yang konsisten mengekalkan laras bahasa yang sesuai.','Consistent pronoun use helps maintain an appropriate register.','draft'),
('u31-ms-adv-002',1,'ms','en','ms-a-ragam-bahasa','ms-register','advanced','Pemilihan laras bahasa perlu disesuaikan dengan {{blank}} komunikasi.','The choice of language register should suit the communication {{blank}}.','ms','u31-ms-advanced-ms-register','fill_blank',null,null,'Laras bahasa bergantung pada tujuan, khalayak dan konteks komunikasi.','Register depends on the purpose, audience and communication context.','draft'),
('u31-ms-adv-003',1,'ms','en','ms-a-ragam-bahasa','ms-register','advanced','Perkataan “mohon” lebih sesuai digunakan dalam surat {{blank}}.','The word “mohon” is more suitable in a {{blank}} letter.','ms','u31-ms-advanced-ms-register','fill_blank',null,null,'“Mohon” lazim digunakan dalam urusan dan surat-menyurat rasmi.','Mohon is commonly used in formal correspondence.','draft'),
('u31-ms-adv-004',1,'ms','en','ms-a-ragam-bahasa','ms-register','advanced','Elakkan penggunaan bahasa pasar dalam penulisan {{blank}}.','Avoid colloquial language in {{blank}} writing.','ms','u31-ms-advanced-ms-register','fill_blank',null,null,'Penulisan akademik memerlukan laras yang baku dan tepat.','Academic writing requires standard and precise language.','draft'),
('u31-ms-adv-005',1,'ms','en','ms-a-ragam-bahasa','ms-register','advanced','Laras bahasa undang-undang lazimnya bersifat tepat dan {{blank}}.','The language register of legal writing is usually precise and {{blank}}.','ms','u31-ms-advanced-ms-register','fill_blank',null,null,'Istilah khusus membantu menyampaikan maksud undang-undang dengan tepat.','Specialised terms help convey legal meanings precisely.','draft'),
('u31-ms-adv-006',1,'ms','en','ms-a-wacana-penanda','ms-discourse-markers','advanced','Penanda wacana “sebaliknya” digunakan untuk menunjukkan {{blank}}.','The discourse marker “sebaliknya” is used to show {{blank}}.','ms','u31-ms-advanced-ms-discourse-markers','fill_blank',null,null,'Sebaliknya memperkenalkan idea yang berlawanan atau berbeza.','Sebaliknya introduces a contrasting or opposing idea.','draft'),
('u31-ms-adv-007',1,'ms','en','ms-a-wacana-penanda','ms-discourse-markers','advanced','Frasa “oleh itu” lazimnya memperkenalkan {{blank}} daripada sesuatu keadaan.','The phrase “oleh itu” commonly introduces the {{blank}} of a situation.','ms','u31-ms-advanced-ms-discourse-markers','fill_blank',null,null,'Oleh itu menghubungkan sebab dengan kesan atau rumusan.','Oleh itu links a cause to its effect or a conclusion.','draft'),
('u31-ms-adv-008',1,'ms','en','ms-a-wacana-penanda','ms-discourse-markers','advanced','Untuk menambah hujah, penulis boleh menggunakan frasa “tambahan {{blank}}”.','To add an argument, a writer may use the phrase “tambahan {{blank}}”.','ms','u31-ms-advanced-ms-discourse-markers','fill_blank',null,null,'Tambahan pula digunakan untuk menambah maklumat atau hujah.','Tambahan pula is used to add information or an argument.','draft'),
('u31-ms-adv-009',1,'ms','en','ms-a-wacana-penanda','ms-discourse-markers','advanced','Frasa “walau bagaimanapun” menunjukkan hubungan {{blank}} antara dua idea.','The phrase “walau bagaimanapun” shows a {{blank}} relationship between two ideas.','ms','u31-ms-advanced-ms-discourse-markers','fill_blank',null,null,'Walau bagaimanapun memperkenalkan idea yang mengakui batas atau pertentangan.','Walau bagaimanapun introduces a concession or contrast.','draft'),
('u31-ms-adv-010',1,'ms','en','ms-a-wacana-penanda','ms-discourse-markers','advanced','Penanda wacana “kesimpulannya” lazimnya digunakan pada bahagian {{blank}}.','The discourse marker “kesimpulannya” is usually used in the {{blank}} section.','ms','u31-ms-advanced-ms-discourse-markers','fill_blank',null,null,'Kesimpulannya menandakan bahagian akhir yang merumuskan hujah.','Kesimpulannya signals the closing section that summarises an argument.','draft'),
('u31-ms-adv-011',1,'ms','en','ms-a-penyuntingan','ms-editing','advanced','Elakkan penggandaan kata nama selepas kata bilangan jamak “para”; tulis “para {{blank}}”, bukan “para pelajar-pelajar”.','Avoid repeating a plural noun after “para”; write “para {{blank}}”, not “para pelajar-pelajar”.','ms','u31-ms-advanced-ms-editing','fill_blank',null,null,'Para sudah membawa maksud jamak, maka kata nama selepasnya tidak perlu digandakan.','Para already indicates plurality, so the following noun should not be reduplicated.','draft'),
('u31-ms-adv-012',1,'ms','en','ms-a-penyuntingan','ms-editing','advanced','Ejaan yang betul ialah “kerjasama”, bukan “kerja {{blank}}”.','The correct spelling is “kerjasama”, not “kerja {{blank}}”.','ms','u31-ms-advanced-ms-editing','fill_blank',null,null,'Kerjasama dieja sebagai satu perkataan.','Kerjasama is written as one word.','draft'),
('u31-ms-adv-013',1,'ms','en','ms-a-penyuntingan','ms-editing','advanced','Kata sendi nama “di” yang menunjukkan tempat ditulis secara {{blank}} daripada kata nama.','The preposition “di” for a place is written {{blank}} from the noun.','ms','u31-ms-advanced-ms-editing','fill_blank',null,null,'Di sebagai kata sendi nama ditulis terpisah, contohnya di rumah.','Di as a preposition is written separately, as in di rumah.','draft'),
('u31-ms-adv-014',1,'ms','en','ms-a-penyuntingan','ms-editing','advanced','Bentuk yang baku ialah “dari semasa ke {{blank}}”, bukan “dari masa ke semasa”.','The standard expression is “dari semasa ke {{blank}}”, not “dari masa ke semasa”.','ms','u31-ms-advanced-ms-editing','fill_blank',null,null,'Ungkapan yang baku ialah dari semasa ke semasa.','The standard expression is dari semasa ke semasa.','draft'),
('u31-ms-adv-015',1,'ms','en','ms-a-penyuntingan','ms-editing','advanced','Kata pemeri “ialah” lazimnya diikuti oleh frasa {{blank}}.','The copula “ialah” is commonly followed by a {{blank}} phrase.','ms','u31-ms-advanced-ms-editing','fill_blank',null,null,'Ialah lazimnya hadir sebelum frasa nama.','Ialah commonly precedes a noun phrase.','draft'),
('u31-ms-adv-016',1,'ms','en','ms-a-hujah-berasas','ms-reasoned-argument','advanced','Hujah yang kukuh perlu disokong oleh bukti yang {{blank}}.','A strong argument must be supported by {{blank}} evidence.','ms','u31-ms-advanced-ms-reasoned-argument','fill_blank',null,null,'Bukti sahih boleh disemak dan menyokong dakwaan yang dikemukakan.','Valid evidence can be checked and supports the claim being made.','draft'),
('u31-ms-adv-017',1,'ms','en','ms-a-hujah-berasas','ms-reasoned-argument','advanced','Penulis perlu membezakan fakta daripada {{blank}} peribadi.','Writers should distinguish facts from personal {{blank}}.','ms','u31-ms-advanced-ms-reasoned-argument','fill_blank',null,null,'Pendapat ialah pandangan seseorang dan tidak semestinya fakta.','An opinion is a person''s view and is not necessarily a fact.','draft'),
('u31-ms-adv-018',1,'ms','en','ms-a-hujah-berasas','ms-reasoned-argument','advanced','Sumber yang berwibawa meningkatkan {{blank}} sesuatu hujah.','Credible sources strengthen the {{blank}} of an argument.','ms','u31-ms-advanced-ms-reasoned-argument','fill_blank',null,null,'Kredibiliti merujuk kepada tahap kebolehpercayaan sesuatu hujah atau sumber.','Credibility refers to how trustworthy an argument or source is.','draft'),
('u31-ms-adv-019',1,'ms','en','ms-a-kohesi-wacana','ms-discourse-cohesion','advanced','Kata ganti nama perlu mempunyai rujukan yang {{blank}}.','A pronoun should have a {{blank}} reference.','ms','u31-ms-advanced-ms-discourse-cohesion','fill_blank',null,null,'Rujukan yang jelas membantu pembaca mengenal pasti perkara yang dimaksudkan.','A clear reference helps readers identify what is meant.','draft'),
('u31-ms-adv-020',1,'ms','en','ms-a-kohesi-wacana','ms-discourse-cohesion','advanced','Perenggan yang padu menghubungkan ayat secara {{blank}}.','A coherent paragraph connects sentences {{blank}}.','ms','u31-ms-advanced-ms-discourse-cohesion','fill_blank',null,null,'Hubungan yang logik menjadikan aliran idea lebih mudah diikuti.','Logical connections make the flow of ideas easier to follow.','draft');

insert into private.quiz_typed_answer_keys(question_id,revision,answer_language_code,expected_answer,accepted_alternatives) values
('u31-ms-adv-001',1,'ms','konsisten','{}'::text[]),
('u31-ms-adv-002',1,'ms','konteks','{}'::text[]),
('u31-ms-adv-003',1,'ms','rasmi','{}'::text[]),
('u31-ms-adv-004',1,'ms','akademik','{}'::text[]),
('u31-ms-adv-005',1,'ms','khusus','{}'::text[]),
('u31-ms-adv-006',1,'ms','pertentangan','{}'::text[]),
('u31-ms-adv-007',1,'ms','kesan','{}'::text[]),
('u31-ms-adv-008',1,'ms','pula','{}'::text[]),
('u31-ms-adv-009',1,'ms','konsesi','{}'::text[]),
('u31-ms-adv-010',1,'ms','penutup','{}'::text[]),
('u31-ms-adv-011',1,'ms','pelajar','{}'::text[]),
('u31-ms-adv-012',1,'ms','sama','{}'::text[]),
('u31-ms-adv-013',1,'ms','terpisah','{}'::text[]),
('u31-ms-adv-014',1,'ms','semasa','{}'::text[]),
('u31-ms-adv-015',1,'ms','nama','{}'::text[]),
('u31-ms-adv-016',1,'ms','sahih','{}'::text[]),
('u31-ms-adv-017',1,'ms','pendapat','{}'::text[]),
('u31-ms-adv-018',1,'ms','kredibiliti','{}'::text[]),
('u31-ms-adv-019',1,'ms','jelas','{}'::text[]),
('u31-ms-adv-020',1,'ms','logik','{}'::text[]);

update private.quiz_question_bank set status='approved'
where question_id in ('u31-ms-adv-001','u31-ms-adv-002','u31-ms-adv-003','u31-ms-adv-004','u31-ms-adv-005','u31-ms-adv-006','u31-ms-adv-007','u31-ms-adv-008','u31-ms-adv-009','u31-ms-adv-010','u31-ms-adv-011','u31-ms-adv-012','u31-ms-adv-013','u31-ms-adv-014','u31-ms-adv-015','u31-ms-adv-016','u31-ms-adv-017','u31-ms-adv-018','u31-ms-adv-019','u31-ms-adv-020')
  and revision=1 and question_type='fill_blank';

commit;
