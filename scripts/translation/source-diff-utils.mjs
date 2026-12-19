/* Shared revision-aware source diff logic for the U3.11 translation bus. */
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
  const samePayload=JSON.stringify(old.payload)===JSON.stringify(row.payload);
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
