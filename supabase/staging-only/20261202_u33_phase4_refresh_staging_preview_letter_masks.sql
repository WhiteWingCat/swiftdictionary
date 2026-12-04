-- STAGING ONLY: refresh existing preview L prompts so longer answers hide more letters.
-- Apply only to SwiftDictionary Indie Staging (ivatvkfrtifgfheeaelj).
with source as (
 select question_id,revision,prompt_learning,prompt_translation,accepted_answers[1] as answer,
        pg_catalog.char_length(accepted_answers[1]) as answer_length,
        case when pg_catalog.char_length(accepted_answers[1])<=4 then 1
             when pg_catalog.char_length(accepted_answers[1])<=8 then 2
             when pg_catalog.char_length(accepted_answers[1])<=10 then 3 else 4 end as missing_count
 from private.educationtile_question_bank
 where status='preview' and question_type='L'
   and coalesce(pg_catalog.cardinality(accepted_answers),0)>0
   and pg_catalog.char_length(accepted_answers[1])>=3
), masks as (
 select s.question_id,s.revision,
        pg_catalog.string_agg(
          case when p.position=1 or p.position=s.answer_length then pg_catalog.substr(s.answer,p.position,1)
               when p.position in (
                 select pg_catalog.round(k*(s.answer_length-1)::numeric/(s.missing_count+1))::integer+1
                 from pg_catalog.generate_series(1,s.missing_count) k
               ) then '＿'
               else pg_catalog.substr(s.answer,p.position,1) end,''
          order by p.position) as masked_word,
        s.prompt_learning,s.prompt_translation
 from source s
 cross join lateral pg_catalog.generate_series(1,s.answer_length) p(position)
 group by s.question_id,s.revision,s.answer,s.answer_length,s.missing_count,s.prompt_learning,s.prompt_translation
)
update private.educationtile_question_bank q
set prompt_learning=pg_catalog.regexp_replace(m.prompt_learning,'([:：]\s*)([^\s（(]+)','\1'||m.masked_word),
    prompt_translation=case when m.prompt_translation is null then null
      else pg_catalog.regexp_replace(m.prompt_translation,'([:：]\s*)([^\s（(]+)','\1'||m.masked_word) end,
    updated_at=pg_catalog.now()
from masks m
where q.question_id=m.question_id and q.revision=m.revision
  and (q.prompt_learning is distinct from pg_catalog.regexp_replace(m.prompt_learning,'([:：]\s*)([^\s（(]+)','\1'||m.masked_word)
    or q.prompt_translation is distinct from case when m.prompt_translation is null then null
      else pg_catalog.regexp_replace(m.prompt_translation,'([:：]\s*)([^\s（(]+)','\1'||m.masked_word) end);