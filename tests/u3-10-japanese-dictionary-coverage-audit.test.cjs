const test=require("node:test");
const assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const run=(script,args)=>execFileSync(process.execPath,[path.join(root,script),...args],{cwd:root,encoding:"utf8"});

test("Japanese Dictionary missing-entry report matches the complete runtime coverage audit",()=>{
  const audit=JSON.parse(run("scripts/japanese/audit-runtime-dictionary-coverage.cjs",["all","--limit=1"]));
  const listed=run("scripts/japanese/list-missing-dictionary-entries.cjs",["--limit=1"])
    .trim().split(/\r?\n/).map(line=>JSON.parse(line));
  assert.deepEqual(listed.map(row=>row.course),["en","zh","ms"]);
  for(const row of listed){
    const expected=audit.languages[row.course];
    assert.equal(row.total,expected.totalEntries,row.course+" total source entries");
    assert.equal(row.translated,expected.translatedEntries,row.course+" translated entries");
    assert.equal(row.missing,expected.missingEntries,row.course+" missing entries");
    assert.equal(row.translated+row.missing,row.total,row.course+" coverage arithmetic");
    assert.equal(expected.entriesWithAnyJapaneseSense,expected.translatedEntries,row.course+" any-sense count");
    assert.equal(
      expected.fullyTranslatedEntries+expected.partiallyTranslatedEntries+expected.entriesWithoutAnyJapaneseSense,
      expected.totalEntries,
      row.course+" full/partial/empty entry partition"
    );
    assert.equal(
      expected.fullyTranslatedEntries+expected.partiallyTranslatedEntries,
      expected.entriesWithAnyJapaneseSense,
      row.course+" translated-entry partition"
    );
    assert.equal(expected.translatedSenses+expected.missingSenses,expected.totalSenses,row.course+" sense coverage arithmetic");
    assert.ok(expected.entriesWithJapaneseHeadword<=expected.totalEntries,row.course+" headword coverage");
  }
});

test("U3.10 release copy matches exact full-runtime Japanese Dictionary coverage",()=>{
  const audit=JSON.parse(run("scripts/japanese/audit-runtime-dictionary-coverage.cjs",["all","--limit=1"]));
  const expected={
    en:{translatedEntries:2414,fullyTranslatedEntries:2414,partiallyTranslatedEntries:0,translatedSenses:3029,missingSenses:0},
    zh:{translatedEntries:1710,fullyTranslatedEntries:1710,partiallyTranslatedEntries:0,entriesWithoutAnyJapaneseSense:0,translatedSenses:1849,missingSenses:0},
    ms:{translatedEntries:3848,fullyTranslatedEntries:3848,partiallyTranslatedEntries:0,translatedSenses:3870,missingSenses:0}
  };
  assert.equal(audit.languages.zh.missingEntries,0,"Chinese entries without Japanese translations");
  assert.equal(audit.languages.ms.missingEntries,0,"Malay entries without Japanese translations");
  assert.deepEqual(audit.languages.zh.partialSenseSamples,[],"Chinese partial senses");
  for(const [code,values] of Object.entries(expected)){
    for(const [field,value] of Object.entries(values)){
      assert.equal(audit.languages[code][field],value,code+" "+field+" release coverage");
    }
  }
});

test("Japanese Dictionary source-record dump includes U3.6/U3.7 expansion assets",()=>{
  const output=run("scripts/japanese/dump-dictionary-source-records.cjs",[
    "en=difference,discipline",
    "zh=一,两",
    "ms=baik,berani"
  ]).trim().split(/\r?\n/).map(line=>JSON.parse(line));
  assert.deepEqual(output.map(row=>row.found),[2,2,2]);
});

test("Japanese Dictionary tranche 55 adds 150 complete source-linked entries across English and Malay",()=>{
 const output=run("scripts/japanese/dump-dictionary-source-records.cjs",[
  "en=college,countryside,object,owner,page,pair,paper,part,party,period,power,problem,product,quality,role,room,safety,science,side,skill,situation,society,space,sport,staff,story,success,task,team,person,office,school,subject,tradition,student,assignment,classroom,dictionary,essay,exam,grammar,homework,lesson,meaning,notebook,paragraph,pencil,sentence,teacher,textbook",
  "ms=pasir,perak,tembaga,kadbod,gam,tali,gelas,teko,karpet,wayar,mentol,halaman,tiang,tulang,saraf,nafas,usus,lidah,gusi,dahi,pipi,leher,peha,dada,peluh,air liur,air mata,vitamin,protein,karbohidrat,serat,lada,rempah,beras,gandum,jagung,tauhu,tempe,mi,biskut,coklat,tembikai,betik,nanas,durian,rambutan,manggis,nangka,anggur,strawberi,kurma,bayam,kangkung,kubis,brokoli,timun,cendawan,bawang,halia,kunyit,serai,ketam,penyu,buaya,biawak,katak,cicak,helang,merpati,pipit,gagak,kelawar,rama-rama,pepatung,belalang,lebah,lipas,anai-anai,nyamuk,labah-labah,tupai,rusa,kerbau,kambing,unta,gajah,singa,harimau,beruang,lumba-lumba,jerung,belut,ladang,kebun,sawah,racun perosak,tanaman,ternakan,nelayan,petani"
 ]).trim().split(/\r?\n/).map(line=>JSON.parse(line));
 assert.equal(output.length,2);
 assert.deepEqual(output.map(row=>row.found),[50,100]);
 const audit=JSON.parse(run("scripts/japanese/audit-runtime-dictionary-coverage.cjs",["all","--limit=1"]));
 assert.ok(audit.languages.en.translatedEntries>=1251);
 assert.equal(audit.languages.ms.translatedEntries,3689);
});

test("Japanese Dictionary tranche 56 adds 150 complete source-linked entries across English and Malay",()=>{const output=run("scripts/japanese/dump-dictionary-source-records.cjs",["en=angry,attractive,awful,beautiful,bright,careful,cheerful,clever,comfortable,confused,dangerous,delighted,different,difficult,easy,excited,famous,fantastic,fresh,friendly,funny,gentle,glad,healthy,helpful,hungry,important,impossible,lazy,lucky,nice,yoga,meditate,sew,decorate,dine,ice skate,algorithm,app,battery,browser,camera,computer,data,device,digital,internet,keyboard,laptop,password","ms=hidrogen,nitrogen,sel,tisu,organ,organisma,bakteria,virus,kulat,ekosistem,habitat,spesies,evolusi,genetik,gen,kromosom,fotosintesis,respirasi,pencernaan,pembiakan,pertumbuhan,penyesuaian,pendebungaan,percambahan,persenyawaan,teleskop,eksperimen,hipotesis,pemerhatian,inovasi,ciptaan,reka bentuk,robot,sensor,mikrofon,projektor,cermin mata,seluar,kemeja,blaus,skirt,gaun,uniform,gelang,cincin,subang,penyapu,penyodok,mop,span,kain lap,ubat gigi,berus gigi,pencukur,deodoran,losen,lampin,kereta sorong bayi,topi keledar,alat pemadam api,peti pertolongan cemas,stetoskop,kerusi roda,perigi,terusan,feri,bot,sampan,van,lori,ambulans,gear,stereng,radiator,alat ganti,penyelenggaraan,pembaikan,peranti,sumber,bekalan,kemudahan,aktiviti,projek,matlamat,strategi,kaedah,peringkat,tempoh,permulaan,pengakhiran,kesinambungan,kemajuan,kejayaan,kegagalan,cabaran,penyelesaian,pertimbangan,pendapat,cadangan,nasihat"]).trim().split(/\r?\n/).map(line=>JSON.parse(line));assert.equal(output.length,2);assert.deepEqual(output.map(row=>row.found),[50,100]);const audit=JSON.parse(run("scripts/japanese/audit-runtime-dictionary-coverage.cjs",["all","--limit=1"]));assert.ok(audit.languages.en.translatedEntries>=1251);assert.equal(audit.languages.ms.translatedEntries,3689);});
