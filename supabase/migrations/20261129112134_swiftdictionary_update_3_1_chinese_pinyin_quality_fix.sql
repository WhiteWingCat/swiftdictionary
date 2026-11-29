-- Correct remaining Chinese Quiz prompt pinyin that was absent or mismatched.
begin;
update private.quiz_question_bank
set prompt_pinyin=case question_id
 when 'u31-zh-beg-002' then 'tīng dào péngyou kǎo shàng dàxué, nǐ kěyǐ shuō: “zhēn tì nǐ gǎndào gāo ______!”'
 when 'u31-zh-beg-ms-002' then 'tīng dào péngyou kǎo shàng dàxué, nǐ kěyǐ shuō: “zhēn tì nǐ gǎndào gāo ______!”'
 when 'zh-en-a-complex-sentences-04' then 'nǎ zhǒng jùxíng biǎoshì “bùlùn tiáojiàn rúhé, jiéguǒ dōu bú biàn”?'
 when 'zh-en-a-natural-expression-literature-02' then 'nǎge biǎodá kěyǐ biǎoshì duì tārén fùchū de rènkě?'
 when 'zh-en-a-nuanced-vocabulary-01' then 'nǎge cí cháng biǎoshì mǒu shì fāshēng de bǐ yùqī wǎn?'
 when 'zh-en-b-pinyin-foundations-02' then 'nǎge hànzì dú zuò dì sān shēng de mǎ?'
 else prompt_pinyin end
where question_id in (
 'u31-zh-beg-002','u31-zh-beg-ms-002',
 'zh-en-a-complex-sentences-04',
 'zh-en-a-natural-expression-literature-02',
 'zh-en-a-nuanced-vocabulary-01',
 'zh-en-b-pinyin-foundations-02'
) and learning_language_code='zh' and status='approved';
commit;
