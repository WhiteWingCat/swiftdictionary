import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

test("U3.6 English EducationTile baseline and UK/US supplements pass the read-only audit",()=>{
 const output=execFileSync(process.execPath,["scripts/educationtile/audit-english-u3-6.mjs"],{encoding:"utf8"});
 const result=JSON.parse(output);
 assert.equal(result.status,"passed");
 assert.equal(result.approvedEnglishBanks["en->en"].total,240);
 assert.equal(result.approvedEnglishBanks["en->ms"].total,240);
 assert.equal(result.approvedEnglishBanks["en->zh"].total,240);
 assert.equal(result.variantSupplements["en-en"].total,24);
 assert.equal(result.variantSupplements["en-ms"].total,24);
 assert.equal(result.status,"passed");
 assert.equal(result.unlabelledVariantAnswerFindings,0);
});
