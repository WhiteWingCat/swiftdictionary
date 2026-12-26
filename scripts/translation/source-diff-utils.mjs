/* Shared revision-aware source diff logic for the U3.11 translation bus. */
function comparablePayload(row,contentType,sourceLanguage){
 const payload=JSON.parse(JSON.stringify(row.payload));
 if(contentType==="dictionary_entry"&&sourceLanguage==="ja"){
  // These fields are preserved as source metadata but are not translated.
  // Exporter projection changes must not force a source revision bump unless
  // a translatable field (including reading notes) actually changed.
  for(const key of [
   "forms","reading","romaji","furigana","jlpt_band","jlpt_rationale",
   "record_kind","related_word_ids","character_components","grid_reading_id",
   "standalone_word_id","word_family_ids"
  ])delete payload[key];
  if(Array.isArray(payload.readings)){
   payload.readings=payload.readings.map(reading=>({
    id:reading.id,
    note:reading.note
   }));
  }
 }
 return payload;
}
export function compareSourceRecords(base,head,contentType,sourceLanguage){
 const prior=new Map();
 for(const row of base){
  if(prior.has(row.sourceId))throw new Error("Duplicate source ID in base export: "+row.sourceId);
  prior.set(row.sourceId,row);
 }
 const current=new Set(),changed=[],removed=[];
 for(const row of head){
  if(current.has(row.sourceId))throw new Error("Duplicate source ID in head export: "+row.sourceId);
  current.add(row.sourceId);
  const old=prior.get(row.sourceId);
  if(!old){changed.push(row);continue;}
  const samePayload=JSON.stringify(comparablePayload(old,contentType,sourceLanguage))===
   JSON.stringify(comparablePayload(row,contentType,sourceLanguage));
  if(!samePayload&&old.sourceRevision===row.sourceRevision){
   throw new Error("Translatable source changed without a revision bump: "+row.sourceId+" (revision "+row.sourceRevision+").");
  }
  // A revision-only change also needs a new catalogue binding even when the
  // translated text payload is unchanged.
  if(!samePayload||old.sourceRevision!==row.sourceRevision)changed.push(row);
 }
 for(const row of base){
  if(!current.has(row.sourceId))removed.push({
   content_type:contentType,source_id:row.sourceId,source_language:sourceLanguage
  });
 }
 return {changed,removed};
}
export function jsonl(rows){
 return rows.map(row=>JSON.stringify(row)).join("\n")+(rows.length?"\n":"");
}
