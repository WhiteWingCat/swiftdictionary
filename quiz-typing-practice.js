/* SwiftDictionary U3.1 Quiz typing UI helper.
 * Deliberately contains no answer keys and performs no grading.
 */
(function(root){
  "use strict";
  const MAX_CODE_POINTS=128;
  function isTypedQuestion(question){return question?.question_type==="fill_blank";}
  function isFullSentenceQuestion(question){return typeof question?.question_id==="string"&&question.question_id.startsWith("u31-zh-sentence-");}
  function isAnswered(question){return Boolean(question?.is_answered||question?.answered_at||question?.selected_option_id);}
  function validateDraft(value){
    if(typeof value!=="string")return {valid:false,reason:"invalid"};
    const normalized=value.normalize("NFC").trim().replace(/\s+/gu," ");
    if(!normalized)return {valid:false,reason:"empty"};
    if(Array.from(normalized).length>MAX_CODE_POINTS)return {valid:false,reason:"too-long"};
    return {valid:true};
  }
  root.SwiftQuizTyping=Object.freeze({MAX_CODE_POINTS,isTypedQuestion,isFullSentenceQuestion,isAnswered,validateDraft});
})(typeof window!=="undefined"?window:globalThis);
