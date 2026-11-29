-- Restore the Malay learning-language prompts after translation-context branch updates.
begin;
update private.quiz_question_bank
set status='draft'
where question_id in ('u31-ms-beg-002','u31-ms-beg-zh-002','u31-ms-beg-010','u31-ms-beg-zh-010');
update private.quiz_question_bank
set prompt_learning=case
 when question_id in ('u31-ms-beg-002','u31-ms-beg-zh-002')
  then 'Untuk meminta izin masuk ke sebuah bilik, anda boleh berkata “Boleh saya {{blank}}?”'
 when question_id in ('u31-ms-beg-010','u31-ms-beg-zh-010')
  then 'Dalam ayat “Aina menyiram pokok di halaman”, kata kerja yang menunjukkan perbuatan ialah {{blank}}.'
 else prompt_learning end,
 status='approved',approved_at=pg_catalog.now()
where question_id in ('u31-ms-beg-002','u31-ms-beg-zh-002','u31-ms-beg-010','u31-ms-beg-zh-010');
commit;
