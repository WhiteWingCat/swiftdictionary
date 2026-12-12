import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const detailContext={window:{},document:{}};
vm.runInNewContext(fs.readFileSync("js/languages/english-dictionary-detail.js","utf8"),detailContext);
const detail=detailContext.window.SwiftEnglishDictionaryDetail;

test("English verb forms show inflections only, without tense constructions",()=>{
  assert.deepEqual(Array.from(detail.verbForms("admit"),row=>Array.from(row)),[
    ["Base form","admit"],["Third-person singular","admits"],["Past tense","admitted"],["Past participle","admitted"],["-ing form","admitting"]
  ]);
  assert.equal(detail.verbForms("access")[4][1],"accessing");
  assert.equal(detail.verbForms("analyze")[4][1],"analyzing");
  assert.equal(detail.verbForms("go")[2][1],"went");
  assert.equal(detail.verbForms("go")[3][1],"gone");
  assert.deepEqual(Array.from(detail.verbForms("sew"),row=>Array.from(row)),[["Base form","sew"],["Third-person singular","sews"],["Past tense","sewed"],["Past participle","sewn / sewed"],["-ing form","sewing"]]);
  assert.equal(detail.verbForms("take off")[1][1],"takes off");
  assert.equal(detail.verbForms("take off")[2][1],"took off");
  assert.equal(detail.verbForms("take off")[3][1],"taken off");
  assert.equal(detail.verbForms("take off")[4][1],"taking off");
  assert.deepEqual(Array.from(detail.verbForms("ice skate"),row=>Array.from(row)),[
    ["Base form","ice skate"],["Third-person singular","ice skates"],["Past tense","ice skated"],["Past participle","ice skated"],["-ing form","ice skating"]
  ]);
  assert.deepEqual(Array.from(detail.verbForms("text message"),row=>Array.from(row)),[
    ["Base form","text message"],["Third-person singular","text messages"],["Past tense","text messaged"],["Past participle","text messaged"],["-ing form","text messaging"]
  ]);
  assert.equal(detail.verbForms("travel")[4][1],"traveling (US) / travelling (UK)");
  assert.equal(detail.verbForms("age")[4][1],"aging (US) / ageing (UK)");
  assert.equal(detail.verbForms("age")[2][1],"aged");
  assert.equal(detail.verbForms("queue")[4][1],"queuing / queueing");
  assert.equal(detail.verbForms("queue")[2][1],"queued");
  assert.equal(detail.verbForms("stop")[2][1],"stopped");
  assert.equal(detail.verbForms("stop")[4][1],"stopping");
  assert.equal(detail.verbForms("plan")[4][1],"planning");
  assert.equal(detail.verbForms("program")[2][1],"programmed");
  assert.equal(detail.verbForms("program")[4][1],"programming");
  assert.equal(detail.verbForms("panic")[2][1],"panicked");
  assert.equal(detail.verbForms("panic")[4][1],"panicking");
  assert.equal(detail.verbForms("arc")[2][1],"arced");
  assert.equal(detail.verbForms("arc")[4][1],"arcing");
  assert.equal(detail.verbForms("singe")[2][1],"singed");
  assert.equal(detail.verbForms("singe")[4][1],"singeing");
  assert.equal(detail.verbForms("tinge")[2][1],"tinged");
  assert.equal(detail.verbForms("tinge")[4][1],"tingeing");
  assert.equal(detail.verbForms("dye")[4][1],"dyeing");
  assert.equal(detail.verbForms("dye")[2][1],"dyed");
  assert.match(detail.verbForms("lie")[2][1],/lay.*lied/);
  assert.equal(detail.verbForms("arise")[2][1],"arose");
  assert.equal(detail.verbForms("arise")[3][1],"arisen");
  assert.equal(detail.verbForms("withdraw")[2][1],"withdrew");
  assert.equal(detail.verbForms("undertake")[2][1],"undertook");
  assert.equal(detail.verbForms("undertake")[3][1],"undertaken");
  assert.equal(detail.verbForms("overcome")[2][1],"overcame");
  assert.equal(detail.verbForms("overcome")[3][1],"overcome");
  assert.equal(detail.verbForms("undergo")[2][1],"underwent");
  assert.equal(detail.verbForms("undergo")[3][1],"undergone");
  assert.equal(detail.verbForms("misunderstand")[2][1],"misunderstood");
  assert.equal(detail.verbForms("misunderstand")[3][1],"misunderstood");
  assert.equal(detail.verbForms("broadcast")[2][1],"broadcast");
  assert.equal(detail.verbForms("admit","en","ms")[3][0],"Partisipel lampau");
  assert.equal(detail.verbForms("admit","ms"),null);
  assert.equal(detail.verbForms("admit","en","zh")[0][0],"基本形式");
  assert.equal(detail.verbForms("admit","en","ms")[0][0],"Kata dasar");
  assert.equal(detail.verbForms("admit").some(row=>/future|continuous/i.test(row[0])),false);
});

test("English -ing form explanation is accurate and localized",()=>{
  assert.match(detail.wordFormNote("en"),/present participle or a gerund/i);
  assert.match(detail.wordFormNote("en"),/does not, by itself, express future time/i);
  assert.equal(detail.wordFormNote("zh"),"-ing 形式可用作现在分词或动名词；它本身并不表示将来时间。");
  assert.match(detail.wordFormNote("ms"),/partisipel kini atau gerund/);
  assert.match(detail.wordFormNote("ms"),/tidak menyatakan masa hadapan/);
  assert.equal(detail.wordFormNote("unknown"),detail.wordFormNote("en"));
});

test("English word-family morpheme labels localize with the selected support language",()=>{
  assert.equal(detail.localizedMorpheme("un- prefix + -ly suffix","zh"),"un- 前缀 + -ly 后缀");
  assert.equal(detail.localizedMorpheme("un- prefix + -ly suffix","ms"),"un- awalan + -ly akhiran");
  assert.equal(detail.localizedMorpheme("class + room compound","zh"),"class + room 复合词");
  assert.equal(detail.localizedMorpheme("historical derivation from the same Latin root","ms"),"terbitan sejarah daripada akar Latin yang sama");
  assert.equal(detail.localizedMorpheme("un- prefix + -ly suffix","en"),"un- prefix + -ly suffix");
  assert.equal(detail.localizedMorpheme("-less + -ly suffixes","zh"),"-less + -ly 后缀");
  assert.equal(detail.localizedMorpheme("-less + -ly suffixes","ms"),"-less + -ly akhiran");
  assert.equal(detail.localizedMorpheme("historical -ure derivation from the same Latin root","zh"),"源自相同拉丁词根的历史 -ure 派生形式");
  assert.equal(detail.localizedMorpheme("irregular related form (ablaut)","zh"),"不规则相关形式（元音交替）");
  assert.equal(detail.localizedMorpheme("British English -ce / -se distinction","ms"),"perbezaan -ce / -se dalam Bahasa Inggeris British");
  assert.equal(detail.localizedMorpheme("-er suffix / comparative form","zh"),"-er 后缀 / 比较级 形式");
  assert.equal(detail.localizedMorpheme("irregular spelling change (-ise to -ice); uncountable noun","ms"),"perubahan ejaan tidak sekata (-ise kepada -ice); kata nama tidak boleh dikira");
});

test("English countable nouns show singular and plural forms",()=>{
  assert.deepEqual(Array.from(detail.nounForms("child"),row=>Array.from(row)),[["Singular","child"],["Plural","children"]]);
  assert.equal(detail.nounForms("analysis")[1][1],"analyses");
  assert.equal(detail.nounForms("autopoiesis")[1][1],"autopoieses");
  assert.equal(detail.nounForms("anastomosis")[1][1],"anastomoses");
  assert.equal(detail.nounForms("hydrolysis")[1][1],"hydrolyses");
  assert.equal(detail.nounForms("locus")[1][1],"loci");
  assert.equal(detail.nounForms("acoustics"),null);
  assert.equal(detail.nounForms("debris"),null);
  assert.deepEqual(Array.from(detail.nounForms("people"),row=>Array.from(row)),[["Singular","person"],["Plural","people"]]);
  assert.deepEqual(Array.from(detail.nounForms("criteria"),row=>Array.from(row)),[["Singular","criterion"],["Plural","criteria"]]);
  assert.deepEqual(Array.from(detail.nounForms("media"),row=>Array.from(row)),[["Singular","medium"],["Plural","media"]]);
  assert.deepEqual(Array.from(detail.nounForms("bacteria"),row=>Array.from(row)),[["Singular","bacterium"],["Plural","bacteria"]]);
  assert.deepEqual(Array.from(detail.nounForms("species"),row=>Array.from(row)),[["Singular","species"],["Plural","species"]]);
  assert.deepEqual(Array.from(detail.nounForms("aircraft"),row=>Array.from(row)),[["Singular","aircraft"],["Plural","aircraft"]]);
  assert.deepEqual(Array.from(detail.wordForms("people","noun"),row=>Array.from(row)),[["Singular","person"],["Plural","people"]]);
  assert.equal(detail.nounForms("box")[1][1],"boxes");
  assert.equal(detail.nounForms("quiz")[1][1],"quizzes");
  assert.equal(detail.nounForms("book")[1][1],"books");
  assert.equal(detail.nounForms("leaf")[1][1],"leaves");
  assert.equal(detail.nounForms("sheep")[1][1],"sheep");
  assert.equal(detail.nounForms("information"),null);
  assert.deepEqual(Array.from(detail.wordForms("book","noun"),row=>Array.from(row)),[["Singular","book"],["Plural","books"]]);
  assert.equal(detail.wordForms("admit","verb")[4][1],"admitting");
  assert.equal(detail.wordForms("book","noun","en","ms")[0][0],"Tunggal");
});



test("all English dictionary verb headwords produce complete Word Forms",()=>{
  const sources=[
    "data/languages/english-dictionary.js",
    "data/english-expansion.js",
    ...Array.from({length:17},(_,i)=>`data/english-expansion-u3-6-batch-${String(i+1).padStart(2,"0")}.js`)
  ];
  const verbs=new Set();
  for(const source of sources){
    const text=fs.readFileSync(source,"utf8");
    for(const match of text.matchAll(/"word"\s*:\s*"([^"]+)"\s*,\s*"part"\s*:\s*"([^"]+)"/g)){
      if(/\bverb\b/i.test(match[2]))verbs.add(match[1].toLowerCase());
    }
  }
  assert.equal(verbs.size,605,"English verb headword inventory");
  for(const word of verbs){
    const forms=detail.verbForms(word);
    assert.ok(forms&&forms.length===5,word+" should have five verb forms");
    assert.equal(forms[0][1],word,word+" base form should be preserved");
    assert.ok(forms.every(row=>row.length===2&&row[1]),word+" should have complete form rows");
  }
});

test("curated English word families resolve to dictionary entries or complete family detail records",()=>{
  const context={window:{}};
  vm.runInNewContext(fs.readFileSync("data/english-word-families-u3-6.js","utf8"),context);
  const families=context.window.SWIFT_ENGLISH_WORD_FAMILIES_U36.families;
  const untranslatedMorphologyTerms=/\b(?:prefixes?|suffixes?|compound|derivation|root|irregular|related|form|British English|US spelling|UK spelling|uncountable|comparative|distinction|stem|spelling|past|ending|noun|adjective)\b/i;
  const allMorphemeLabels=[...new Set(families.flatMap(family=>family.members.map(member=>member.morpheme||"").filter(Boolean)))];
  for(const label of allMorphemeLabels){
    assert.doesNotMatch(detail.localizedMorpheme(label,"zh"),untranslatedMorphologyTerms,"Chinese morpheme localization: "+label);
    assert.doesNotMatch(detail.localizedMorpheme(label,"ms"),untranslatedMorphologyTerms,"Malay morpheme localization: "+label);
  }
  assert.ok(families.length>=258);
  assert.ok(new Set(families.flatMap(family=>family.members.map(member=>member.word.toLowerCase())  )).size>=699);
  const sources=[
    "data/languages/english-dictionary.js",
    "data/english-expansion.js",
    ...Array.from({length:17},(_,i)=>`data/english-expansion-u3-6-batch-${String(i+1).padStart(2,"0")}.js`)
  ];
  const dictionaryWords=new Set();
  for(const source of sources){
    const text=fs.readFileSync(source,"utf8");
    for(const match of text.matchAll(/"word"\s*:\s*"([^"]+)"/g))dictionaryWords.add(match[1].toLowerCase());
  }
  for(const family of families){
    assert.ok(family.members.length>=2,family.id);
    const words=new Set();
    for(const member of family.members){
      const word=member.word.toLowerCase();
      assert.ok(!words.has(word),`${family.id} repeats ${word}`);
      words.add(word);
      if(member.entry){
        assert.ok(member.entry.definition,word+" definition");
        assert.ok(member.entry.definitionZh,word+" Chinese definition");
        assert.ok(member.entry.definitionMs,word+" Malay definition");
        assert.equal(member.entry.examples.length,2,word+" English examples");
        assert.equal(member.entry.examplesZh.length,2,word+" Chinese examples");
        assert.equal(member.entry.examplesMs.length,2,word+" Malay examples");
      }else{
        assert.ok(dictionaryWords.has(word),`${family.id} references missing dictionary headword ${word}`);
      }
    }
  }
  const byId=Object.fromEntries(families.map(family=>[family.id,family]));
  assert.ok(byId.fortune.members.some(member=>member.word==="unfortunate"&&member.morpheme==="un- prefix"));
  assert.ok(byId.stable.members.some(member=>member.word==="unstable"&&member.morpheme==="un- prefix"));
  assert.ok(byId.activate.members.some(member=>member.word==="deactivate"&&member.morpheme==="de- prefix"));
  assert.ok(byId.analyze.members.some(member=>member.word==="analysis"));
  assert.ok(byId.understand.members.some(member=>member.word==="misunderstanding"));
  assert.ok(byId.depend.members.some(member=>member.word==="independent"));
  assert.ok(byId.achieve.members.some(member=>member.word==="achievable"));
  assert.ok(byId.efficient.members.some(member=>member.word==="efficiency"));
  assert.ok(byId.familiar.members.some(member=>member.word==="familiarity"));
  assert.ok(byId.active.members.some(member=>member.word==="interaction"));
  assert.ok(byId.productive.members.some(member=>member.word==="reproduction"));
  assert.ok(byId.believe.members.some(member=>member.word==="believable"));
  assert.ok(byId.confidence.members.some(member=>member.word==="confident"));
  assert.ok(byId.come.members.some(member=>member.word==="outcome"));
  assert.ok(byId.empathy.members.some(member=>member.word==="empathetic"));

  assert.ok(byId.archive.members.some(member=>member.word==="archival"));
  assert.ok(byId.exact.members.some(member=>member.word==="exactly"));
  assert.ok(byId.operational.members.some(member=>member.word==="operationalize"));
  assert.ok(byId.real.members.some(member=>member.word==="realise"));
  assert.ok(byId.real.members.some(member=>member.word==="realize"));
  assert.ok(byId.conclude.members.some(member=>member.word==="conclusion"));
  assert.ok(byId.distribute.members.some(member=>member.word==="distribution"));
  assert.ok(byId.interpret.members.some(member=>member.word==="interpretation"));
  assert.ok(byId.observe.members.some(member=>member.word==="observation"));
  assert.ok(byId.sensitive.members.some(member=>member.word==="sensitivity"));
  assert.ok(byId.specific.members.some(member=>member.word==="specificity"));
  assert.ok(byId.state.members.some(member=>member.word==="statement"));
  assert.ok(byId.substitute.members.some(member=>member.word==="substitution"));
  assert.ok(byId.survive.members.some(member=>member.word==="survivor"));
  assert.ok(byId.compare.members.some(member=>member.word==="comparable"));
  assert.ok(byId.announce.members.some(member=>member.word==="announcement"));
  assert.ok(byId.invite.members.some(member=>member.word==="invitation"));
  assert.ok(byId.remind.members.some(member=>member.word==="reminder"));
  assert.ok(byId.cooperate.members.some(member=>member.word==="cooperation"));
  assert.ok(byId.negotiate.members.some(member=>member.word==="negotiation"));
  assert.ok(byId.examine.members.some(member=>member.word==="examination"));
  assert.ok(byId.search.members.some(member=>member.word==="researcher"));
  assert.ok(byId.prior.members.some(member=>member.word==="priority"));
  assert.ok(byId.expert.members.some(member=>member.word==="expertise"));
  assert.ok(byId.turn.members.some(member=>member.word==="return"));
  assert.ok(byId.view.members.some(member=>member.word==="review"));
  assert.ok(byId.ability.members.some(member=>member.word==="able"));
  assert.ok(byId.ability.members.some(member=>member.word==="ability"));
  assert.ok(byId.ability.members.some(member=>member.word==="disability"));
  assert.ok(byId.art.members.some(member=>member.word==="artist"));
  assert.ok(byId.take.members.some(member=>member.word==="undertake"));
  assert.ok(byId.advise.members.some(member=>member.word==="advise"));
  assert.ok(byId.apply.members.some(member=>member.word==="apply"));
  assert.ok(byId.know.members.some(member=>member.word==="know"));
  assert.ok(byId.strong.members.some(member=>member.word==="strong"));
  assert.ok(byId.young.members.some(member=>member.word==="young"));
  assert.ok(byId.lose.members.some(member=>member.word==="lose"));
  assert.ok(byId.live.members.some(member=>member.word==="live"));
  assert.ok(byId.receive.members.some(member=>member.word==="receive"));
  assert.ok(byId.safe.members.some(member=>member.word==="safe"));
  assert.ok(byId.different.members.some(member=>member.word==="different"));
  assert.ok(byId.significant.members.some(member=>member.word==="significant"));
  assert.ok(byId.transmit.members.some(member=>member.word==="transmit"));
  assert.ok(byId.possess.members.some(member=>member.word==="possess"));
  assert.ok(byId.advise.members.some(member=>member.word==="advice"));
  assert.ok(byId.apply.members.some(member=>member.word==="application"));
  assert.ok(byId.apply.members.some(member=>member.word==="applicant"));
  assert.ok(byId.apply.members.some(member=>member.word==="applicable"));
  assert.ok(byId.know.members.some(member=>member.word==="knowledge"));
  assert.ok(byId.strong.members.some(member=>member.word==="strength"));
  assert.ok(byId.young.members.some(member=>member.word==="youth"));
  assert.ok(byId.lose.members.some(member=>member.word==="loss"));
  assert.ok(byId.live.members.some(member=>member.word==="life"));
  assert.ok(byId.live.members.some(member=>member.word==="alive"));
  assert.ok(byId.receive.members.some(member=>member.word==="receipt"));
  assert.ok(byId.safe.members.some(member=>member.word==="safety"));
  assert.ok(byId.different.members.some(member=>member.word==="difference"));
  assert.ok(byId.significant.members.some(member=>member.word==="significance"));
  assert.ok(byId.transmit.members.some(member=>member.word==="transmission"));
  assert.ok(byId.possess.members.some(member=>member.word==="possession"));
  assert.ok(byId.practice.members.some(member=>member.word==="practise"));
  assert.ok(byId.science.members.some(member=>member.word==="scientist"));
  assert.ok(byId.politics.members.some(member=>member.word==="political"));
  assert.ok(byId.politics.members.some(member=>member.word==="politician"));

  assert.ok(byId.simple.members.some(member=>member.word==="simplification"));
  assert.ok(byId.apply.members.some(member=>member.word==="appliance"));
  assert.ok(byId.manage.members.some(member=>member.word==="management"));
  assert.ok(byId.class.members.some(member=>member.word==="classroom"));
  assert.ok(byId.side.members.some(member=>member.word==="sidewalk"));
  assert.ok(byId.rain.members.some(member=>member.word==="rainbow"));
  assert.ok(byId.home.members.some(member=>member.word==="homework"));
  assert.ok(byId.rain.members.some(member=>member.word==="rainfall"));
  assert.ok(byId.earth.members.some(member=>member.word==="earthquake"));
  assert.ok(byId.work.members.some(member=>member.word==="workplace"));
  assert.ok(byId.water.members.some(member=>member.word==="waterfall"));
  assert.ok(byId.worth.members.some(member=>member.word==="worthwhile"));
  assert.ok(byId.risk.members.some(member=>member.word==="risky"));
  assert.ok(byId.luck.members.some(member=>member.word==="lucky"));
  assert.ok(byId.emotion.members.some(member=>member.word==="emotional"));
  assert.ok(byId.noise.members.some(member=>member.word==="noisy"));
  assert.ok(byId.describe.members.some(member=>member.word==="description"));
  assert.ok(byId.complain.members.some(member=>member.word==="complaint"));
  assert.ok(byId.behave.members.some(member=>member.word==="behaviour"));
  assert.ok(byId.contribute.members.some(member=>member.word==="contribution"));
  assert.ok(byId.respond.members.some(member=>member.word==="response"));
  assert.ok(byId.prove.members.some(member=>member.word==="proof"));
  assert.ok(byId.argue.members.some(member=>member.word==="argument"));
  assert.ok(byId.permit.members.some(member=>member.word==="permission"));
  assert.ok(byId.reduce.members.some(member=>member.word==="reduction"));
  assert.ok(byId.introduce.members.some(member=>member.word==="introduction"));
  assert.ok(byId.explain.members.some(member=>member.word==="explanation"));
  assert.ok(byId.qualify.members.some(member=>member.word==="qualification"));
  assert.ok(byId.profession.members.some(member=>member.word==="professional"));
  assert.ok(byId.simple.members.some(member=>member.word==="simplify"));
  assert.ok(byId.apology.members.some(member=>member.word==="apologize"));
  assert.ok(byId.apology.members.some(member=>member.word==="apologise"));
  assert.ok(byId.charge.members.some(member=>member.word==="discharge"));

  assert.ok(byId.intention.members.some(member=>member.word==="intentional"));
  assert.ok(byId.juxtapose.members.some(member=>member.word==="juxtaposition"));
  assert.ok(byId.quantity.members.some(member=>member.word==="quantitative"));
  assert.ok(byId.sediment.members.some(member=>member.word==="sedimentology"));
  assert.ok(byId.type.members.some(member=>member.word==="typical"));
  assert.ok(byId.bake.members.some(member=>member.word==="bakery"));
  assert.ok(byId.finance.members.some(member=>member.word==="financial"));
  assert.ok(byId.capable.members.some(member=>member.word==="capability"));
  assert.ok(byId.vulnerable.members.some(member=>member.word==="vulnerability"));
  assert.ok(byId.account.members.some(member=>member.word==="accountant"));
  assert.ok(byId.account.members.some(member=>member.word==="accountability"));
  assert.ok(byId.attend.members.some(member=>member.word==="attendee"));
  assert.ok(byId.coast.members.some(member=>member.word==="coastal"));
  assert.ok(byId.editor.members.some(member=>member.word==="editorial"));
  assert.ok(byId.eligible.members.some(member=>member.word==="eligibility"));
  assert.ok(byId.press.members.some(member=>member.word==="pressure"));
  assert.ok(byId.history.members.some(member=>member.word==="historiography"));
  assert.ok(byId.method.members.some(member=>member.word==="methodology"));
  assert.ok(byId.unify.members.some(member=>member.word==="unification"));
  assert.ok(byId.autonomy.members.some(member=>member.word==="autonomous"));
  assert.ok(byId.demography.members.some(member=>member.word==="demographic"));
  assert.ok(byId.supplement.members.some(member=>member.word==="supplementary"));
  assert.ok(byId.flexible.members.some(member=>member.word==="flexibly"));
  assert.ok(byId.gentle.members.some(member=>member.word==="gently"));
  assert.ok(byId.custom.members.some(member=>member.word==="customer"));
  assert.ok(byId.object.members.some(member=>member.word==="objective"));
  assert.ok(byId.define.members.some(member=>member.word==="definition"));
  assert.ok(byId.face.members.some(member=>member.word==="interface"));
  assert.ok(byId.town.members.some(member=>member.word==="downtown"));
  assert.ok(byId.study.members.some(member=>member.word==="student"));
  assert.ok(byId.class.members.some(member=>member.word==="classification"));
  assert.ok(byId.create.members.some(member=>member.word==="creature"));
  assert.ok(byId.success.members.some(member=>member.word==="successive"));
  assert.ok(byId.come.members.some(member=>member.word==="overcome"));
  assert.ok(byId.come.members.some(member=>member.word==="income"));
  assert.ok(byId.solve.members.some(member=>member.word==="resolve"));
  assert.equal(byId.solve.members.find(member=>member.word==="resolve").morpheme,"historical derivation from the same Latin root");
  assert.equal(byId.solve.members.find(member=>member.word==="resolution").morpheme,"derived noun from resolve (stem change)");
  assert.equal(byId.strange.members.find(member=>member.word==="stranger").morpheme,"-er suffix (person noun)");
  assert.ok(!byId.understand.members.some(member=>member.word==="misunderstood"),"inflectional past forms belong in Word Forms, not Word Family");
  assert.equal(byId.come.members.find(member=>member.word==="overcome").morpheme,"over + come compound");
  assert.equal(byId.come.members.find(member=>member.word==="income").morpheme,"in + come compound");
  assert.equal(byId.water.members.find(member=>member.word==="waterproof").morpheme,"water + -proof suffix");
  assert.equal(byId.face.members.find(member=>member.word==="interface").morpheme,"inter- prefix + face root");
  assert.ok(byId.solve.members.some(member=>member.word==="resolution"));
  assert.ok(byId.depend.members.some(member=>member.word==="dependency"));
  assert.ok(byId.regulate.members.some(member=>member.word==="regulatory"));
  const familyOwners=new Map();
  for(const family of families)for(const member of family.members){
    const word=member.word.toLowerCase();
    assert.ok(!familyOwners.has(word),word+" appears in multiple families");
    familyOwners.set(word,family.id);
  }
});


test("plural-only and compound noun headwords display correct singular and plural forms",()=>{
  assert.deepEqual(Array.from(detail.nounForms("algae"),row=>Array.from(row)),[["Singular","alga"],["Plural","algae"]]);
  assert.deepEqual(Array.from(detail.nounForms("quanta"),row=>Array.from(row)),[["Singular","quantum"],["Plural","quanta"]]);
  assert.equal(detail.nounForms("axis")[1][1],"axes");
  assert.equal(detail.nounForms("x-axis")[1][1],"x-axes");
  assert.equal(detail.nounForms("y-axis")[1][1],"y-axes");
  assert.equal(detail.nounForms("social media"),null);
});
