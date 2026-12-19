import assert from "node:assert/strict";
import {validateEnvelope,deduplicateEnvelopes,MAX_BATCH,MAX_RECORD_BYTES} from "./enqueue-via-oidc.mjs";

const valid={
 contentType:"lesson",sourceId:"en-beginner-hello",sourceRevision:"3",sourceLanguage:"en",
 schemaVersion:"lesson-v1",promptVersion:"u3.11-lesson-1",
 payload:{id:"en-beginner-hello",title:"Greetings",summary:"Common greetings."}
};
const normalized=validateEnvelope(valid);
assert.equal(normalized.content_type,"lesson");
assert.equal(normalized.source_id,"en-beginner-hello");
assert.equal(normalized.source_language,"en");
assert.deepEqual(normalized.payload,valid.payload);
assert.equal(deduplicateEnvelopes([normalized,normalized]).length,1);
assert.equal(MAX_BATCH,20);
assert.equal(MAX_RECORD_BYTES,64000);

assert.throws(()=>validateEnvelope({...valid,contentType:"unknown"}),/Unsupported source content type/);
assert.throws(()=>validateEnvelope({...valid,sourceRevision:""}),/sourceRevision is required/);
assert.throws(()=>validateEnvelope({...valid,sourceLanguage:"english"}),/language code is invalid/);
assert.throws(()=>validateEnvelope({...valid,payload:{text:"x".repeat(64001)}}),/64 KB limit/);
assert.throws(()=>deduplicateEnvelopes([
 normalized,{...normalized,payload:{...normalized.payload,title:"Different"}}
]),/Conflicting duplicate/);
assert.throws(()=>deduplicateEnvelopes([
 normalized,{...normalized,source_revision:"4"}
]),/Conflicting duplicate/);

process.stdout.write("OIDC source enqueue contract tests passed.\n");
