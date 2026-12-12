import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const read=file=>fs.readFileSync(file,"utf8");
const context={window:{}};
vm.createContext(context);
vm.runInContext(read("data/languages/malay-dictionary.js"),context);
const baseCount=context.window.SWIFT_MALAY_DICTIONARY.length;
vm.runInContext(read("data/malay-word-families-u3-7.js"),context);
const entries=context.window.SWIFT_MALAY_DICTIONARY;
const families=context.window.SWIFT_MALAY_WORD_FAMILIES_U37.families;

test("U3.7 adds new Malay derivational headwords as independent Dictionary entries",()=>{
  assert.equal(baseCount,650);
  assert.equal(entries.length,3848);
  const expected=["perniagaan","mempengerusikan","pembaca","pembacaan","pengajar","pengajaran","pelajaran","pembelajaran","penulis","penulisan","tulisan","penggunaan","kegunaan","penilaian","bernilai","penerima","penerimaan","carian","pencarian","pencari","percakapan","kecantikan","kecukupan","kehidupan","keibuan","kekeluargaan","permintaan","penamaan","pembayar","pembayaran","pembeli","pembelian","kebenaran","kebencian","keberanian","kebersihan","pembetulan","pengambilan","peralatan","keamanan","perbandaran","penghantar","keburukan","kedalaman","kegelapan","pemakanan","peminum","persekolahan","perumahan","penolong","pertolongan","kebolehan","kedatangan","pendatang","pemergian","berkawan","berair","pengairan","mengairi","bacaan","membolehkan","tertidur","mencantikkan","mempercepat","mencukupi","harian","seharian","menghidupkan","mengecil","membenarkan","membenci","memberatkan","membersihkan","membetulkan","mendalami","berdekatan","kedekatan","menghargai","kehijauan","menghijau","kekecilan","keberatan","berharga","berada","mengadakan","bercakap","berumah","berkeluarga","bekerja","mengerjakan","peminta","bernama","menamakan","perorangan","perseorangan","bersatu","menyatukan","kesatuan","tinggalan","membangunkan","berbaring","membasahkan","berbuah","berbunga","bercermin","bergaji","bergambar","menggambarkan","menggelapkan","bergigi","pergunungan","berbahasa","kebahasaan","bantuan","pembantu","pembesaran","makanan","minuman","bersekolah","menyekolahkan","menidurkan","menolong","secukupnya","sehari","berdua","kedua","beradik","mengamalkan","berangin","berapi","mengarahkan","terbangun","mempelajari","berbesi","kebiruan","bulanan","membulat","kebulatan","memburukkan","berdaun","mendekat","berdepan","sedunia","keempat","keenam","kebaikan","terbaik","membesar","mendatang","serumah","tercantik","tercepat","kedua-dua","berjalan","menjalankan","terkecil","meninggalkan","tertinggal","pembelajar","mendudukkan","duduk-duduk","berterima kasih","mengucapkan terima kasih","terbesar","beranak","anak-anak","keanak-anakan","jalan-jalan","hari-hari","pagi-pagi","satu-satu","rumah-rumah","buku-buku","orang-orang","ibu-ibu","mengajar","membaca","membantu","memakan","meminum","mencari","meminta","membayar","membeli","mengambil","menghantar","termakan","sebaik","menggaram","empat-empat","enam-enam","secepat"];
  for(const word of expected){
    const matches=entries.filter(entry=>entry.word===word);
    assert.equal(matches.length,1,word+" should be one searchable headword");
    assert.ok(matches[0].definition&&matches[0].definitionEn&&matches[0].definitionZh,word+" should include ms/en/zh definitions");
    assert.ok(matches[0].examples?.length,word+" should include contextual examples");
    assert.equal(matches[0].morphology?.type,"kata terbitan");
    assert.equal(matches[0].morphology?.derivedFrom.length>0,true);
    assert.equal(matches[0].provenance?.editorialStatus,"draft");
  }
});


test("U3.7 tranche 14 adds new household, kitchen, clothing and technology headwords",()=>{
  const expected=["cermin","lantai","bumbung","siling","tangga","pagar","tingkap","langsir","bantal","tilam","selimut","almari","laci","pinggan","mangkuk","sudu","garpu","pisau","periuk","kuali","baldi","sabun","tuala","berus","sikat","syampu","kasut","selipar","topi","jaket","stoking","beg","dompet","kunci","telefon","komputer","papan kekunci","tetikus","skrin","pencetak","pengecas"];
  for(const word of expected){
    const matches=entries.filter(entry=>entry.word===word);
    assert.equal(matches.length,1,word+" should be one searchable headword");
    assert.ok(matches[0].definition&&matches[0].definitionEn&&matches[0].definitionZh,word+" should include ms/en/zh definitions");
    assert.ok(matches[0].examples?.length,word+" should include a Malay usage example");
    assert.equal(matches[0].provenance?.editorialStatus,"draft");
  }
});


test("U3.7 adds standalone Malay roots for newly catalogued derived forms",()=>{
  const expected=["tanam","ternak","tani","sunting","terjemah","reka","lukis","nyanyi","tari","selidik","tugas","ramu","saji","segar","labur","simpan","pinjam","ansur","janji","ancam","tumpat","getar","campur","larut","cerna","biak","tumbuh","sesuai","cambah","senyawa","perhati","cipta","selenggara","bekal","mula","sambung","maju","jaya","gagal","selesai","timbang","cadang","kritik","percaya","yakin","ragu","harap","impi","bebas","sama","padu","tenteram","sejahtera","miskin","kaya","makmur","nyata","rujuk","petik","ringkas","ulas","imbuh","awal","apit","sisip","tafsir","waris","jemput","hubung","sahabat","kahwin","tunang","lahir","mati","adil","wajib","hukum","kirim","terang"];
  for(const word of expected){
    const matches=entries.filter(entry=>entry.word===word);
    assert.equal(matches.length,1,word+" should have one standalone root entry");
    assert.equal(matches[0].morphology?.type,"kata dasar");
    assert.ok(matches[0].definition&&matches[0].definitionEn&&matches[0].definitionZh);
  }
  for(const [derived,root] of [["tanaman","tanam"],["kesihatan","sihat"],["penyakit","sakit"],["pencernaan","cerna"],["pembiakan","biak"],["penyunting","sunting"],["perniagaan","niaga"]]){
    const entry=entries.find(item=>item.word===derived);
    assert.equal(entry?.morphology?.derivedFrom,root,derived+" should link to its base word");
    assert.ok(families.some(family=>family.id===root&&family.members.some(member=>member[0]===derived)),derived+" should appear in its family");
  }
});


test("U3.7 derived entries have matching root entries and family membership",()=>{
  const derived=entries.filter(entry=>entry.morphology?.type==="kata terbitan"&&entry.morphology.derivedFrom);
  assert.equal(derived.length,445);
  for(const entry of derived){
    const root=entries.find(candidate=>candidate.word===entry.morphology.derivedFrom);
    assert.ok(root,entry.word+" should have a searchable root");
    assert.ok(families.some(family=>family.id===root.word&&family.members.some(member=>member[0]===entry.word)),entry.word+" should be present in its root family");
  }
  for(const [word,affix] of [["kesihatan","ke-...-an"],["penyakit","peN-"],["pembelajaran","peN-...-an"],["tanaman","-an"],["pencernaan","peN-...-an"]]){
    assert.equal(entries.find(entry=>entry.word===word)?.morphology?.morpheme,affix,word+" should retain its specific affix label");
  }
});

test("U3.7 multilingual glosses keep Malay, English and Chinese in their correct fields",()=>{
  for(const word of ["pakar oftalmologi","pakar psikologi klinikal","ahli terapi cara kerja","jurutera perisian","pustakawan","kurator"]){
    const entry=entries.find(item=>item.word===word);
    assert.ok(entry,word+" should exist");
    assert.ok(!/[\u3400-\u9fff]/.test(entry.definition),"Malay definition should not contain Chinese text: "+word);
    assert.ok(!/[\u3400-\u9fff]/.test(entry.definitionEn),"English definition should not contain Chinese text: "+word);
    assert.ok(/[\u3400-\u9fff]/.test(entry.definitionZh),"Chinese definition should contain Chinese text: "+word);
  }
});

test("missing Malay roots are added as independent searchable headwords",()=>{
  for(const word of ["tulis","guna","nilai","terima","huni","sewa","niaga","padam","baris","tapis","sepit","sangkut","sidai","buka","tutup","balut","timbang","khidmat","periksa","malang","cemas","atur","bincang","sah","amal"]){
    const matches=entries.filter(entry=>entry.word===word);
    assert.equal(matches.length,1,word+" should be one searchable root headword");
    assert.equal(matches[0].morphology?.type,"kata dasar");
    assert.equal(matches[0].morphology?.morpheme,"kata dasar");
  }
});


test("U3.7 tranche 18 adds searchable Malay base vocabulary with complete multilingual entries",()=>{
  const expected=["rakyat","kerajaan","negara","negeri","desa","pekan","laut","bukit","rimba","dusun","tanah","batu","lumpur","batang","benih","rumput","pokok","haiwan","mamalia","reptilia","amfibia","serangga","burung","ikan","siput","kerang","kancil","monyet","ayam","itik","angsa","lembu","kuda","biri-biri","arnab","kucing","anjing","tikus","ular","semut","lalat","cacing","matahari","bintang","angkasa","langit","petir","kabus","wap","udara","musim","bayang","merah","kuning","hitam","putih","kelabu","ungu","jingga","bujur","lurus","bengkok","tajam","tumpul","licin","kasar","lembut","keras","rapuh","ringan","tinggi","rendah","lebar","sempit","tebal","nipis","panjang","pendek","cetek","jauh","lambat","pantas","perlahan","kuat","lemah","senyap","bising","sunyi","ramai","sibuk","tenang","selesa","selamat","bahaya","sihat","sakit","letih","lapar","dahaga","kenyang","mengantuk","sedar","cergas","rajin","malas","tekun","sabar","jujur","ikhlas","sopan","mesra","ramah","sombong","angkuh","takut","gentar","pasti","bimbang","risau","gembira","sedih","marah","kecewa","bangga","malu","hairan","kagum","terkejut","gelisah","damai","zalim","palsu","tepat","salah","silap","mudah","sukar","rumit","penting","utama","perlu","harus","patut","layak","mampu","cekap","mahir","bijak","pandai","cerdas","pintar","kreatif","inovatif","kritis","rasional","munasabah"];
  for(const word of expected){
    const matches=entries.filter(entry=>entry.word===word);
    assert.equal(matches.length,1,word+" should be one searchable headword");
    assert.ok(matches[0].definition&&matches[0].definitionEn&&matches[0].definitionZh,word+" should have ms/en/zh definitions");
    assert.ok(matches[0].examples?.length,word+" should have a Malay example");
    assert.ok(["kata dasar","kata dasar atau frasa leksikal"].includes(matches[0].morphology?.type),word+" should be classified as a base lexical form");
    assert.equal(matches[0].provenance?.editorialStatus,"draft");
  }
});

test("U3.7 tranche 19 links new affixed forms to their base words and family panels",()=>{
  for(const [derived,root,affix] of [["kerakyatan","rakyat","ke-...-an"],["kenegaraan","negara","ke-...-an"],["pelaut","laut","peN-"],["perikanan","ikan","peR-...-an"],["pengudaraan","udara","peN-...-an"],["bayangan","bayang","-an"],["kemerahan","merah","ke-...-an"],["kekuningan","kuning","ke-...-an"],["ketajaman","tajam","ke-...-an"],["kelembutan","lembut","ke-...-an"],["kekuatan","kuat","ke-...-an"],["kelemahan","lemah","ke-...-an"],["keselamatan","selamat","ke-...-an"],["kesedaran","sedar","ke-...-an"],["kesabaran","sabar","ke-...-an"],["kebijaksanaan","bijak","ke-...-an"],["kemudahan","mudah","ke-...-an"],["kesukaran","sukar","ke-...-an"],["kepentingan","penting","ke-...-an"],["keutamaan","utama","ke-...-an"],["keperluan","perlu","ke-...-an"],["kemahiran","mahir","ke-...-an"]]){
    const entry=entries.find(item=>item.word===derived);
    assert.ok(entry,derived+" should be searchable");
    assert.equal(entry.morphology?.derivedFrom,root,derived+" should point to its base word");
    assert.equal(entry.morphology?.morpheme,affix,derived+" should retain its affix label");
    assert.ok(families.some(family=>family.id===root&&family.members.some(member=>member[0]===derived)),derived+" should appear in the root family");
  }
});


test("U3.7 distinguishes established international loan terms from productive Malay affix families",()=>{
  for(const word of ["kreativiti","inovasi","rasionalisasi"]){
    const entry=entries.find(item=>item.word===word);
    assert.ok(entry,word+" should remain searchable");
    assert.notEqual(entry.morphology?.type,"kata terbitan");
    assert.equal(entry.morphology?.derivedFrom,undefined);
    assert.ok(!families.some(family=>family.members.some(member=>member[0]===word)),word+" should not be presented as a native Malay affix formation");
  }
});


test("U3.7 Dictionary entry and sense identifiers satisfy the shared translation identity contract",()=>{
  const stableId=/^[a-z0-9][a-z0-9._:-]{1,119}$/;
  for(const entry of entries){
    assert.match(String(entry.id||""),stableId,"invalid Dictionary identity for "+entry.word+": "+entry.id);
    for(const sense of entry.senses||[])assert.match(String(sense.id||""),stableId,"invalid sense identity for "+entry.word+": "+sense.id);
  }
});

test("new headwords are removed from former base-word aliases to prevent search collisions",()=>{
  const owner=new Map();
  for(const entry of entries){
    for(const form of [entry.word,...(entry.searchForms||[]),...(entry.morphology?.forms||[])]){
      const key=String(form).normalize("NFKC").toLocaleLowerCase("ms-MY");
      const previous=owner.get(key);
      assert.ok(!previous||previous===entry.id,form+" collides between "+previous+" and "+entry.id);
      owner.set(key,entry.id);
    }
  }
});

test("Malay word-family groups distinguish roots, derivation and semantic functions",()=>{
  assert.equal(families.length,301);
  assert.equal(new Set(families.map(family=>family.id)).size,families.length,"family ids must be unique");
  const byId=new Map(families.map(family=>[family.id,family]));
  assert.ok(byId.get("baca").members.some(member=>member[0]==="pembaca"&&member[2]==="pem-"));
  assert.ok(byId.get("ajar").members.some(member=>member[0]==="pelajar"&&member[2]==="pel-"));
  assert.ok(byId.get("ajar").members.some(member=>member[0]==="pelajaran"&&member[2]==="pel-...-an"));
  assert.ok(byId.get("tulis").members.some(member=>member[0]==="penulis"&&member[2]==="pen-"));
  assert.ok(byId.get("guna").members.some(member=>member[0]==="kegunaan"&&member[2]==="ke-...-an"));
  assert.ok(byId.get("terima").members.some(member=>member[0]==="penerimaan"));
  for (const id of ["kerja","bayar","jalan","bulat","debu","arah","hantar","simpang","lembap","duduk","satu"]) assert.ok(byId.has(id),"existing derived headwords should be categorized: "+id);
  for (const id of ["huni","sewa","niaga","padam","baris","tapis","sepit","sangkut","sidai","buka","tutup","balut","timbang","khidmat","periksa","malang","cemas","atur","bincang","sah"]) assert.ok(byId.has(id),"missing-root family should be categorized: "+id);
  for (const id of ["air","tidur","cepat","hari","kecil","berat","dekat","harga","hijau"]) assert.ok(byId.has(id),"additional derivational family should be categorized: "+id);
  for (const id of ["ada","bangun","baring","basah","buah","bunga","cermin","gaji","gambar","gigi","gunung","orang","tinggal"]) assert.ok(byId.has(id),"new derived family should be categorized: "+id);
  for (const id of ["bahasa","bantu","besar","dua","adik","amal","angin","api","besi","biru","bulan","daun","depan","dunia","empat","enam"]) assert.ok(byId.has(id),"new family should be categorized: "+id);
  for (const id of ["baik","terima kasih"]) assert.ok(byId.has(id),"new word-family group should be categorized: "+id);
  for (const id of ["anak","pagi","buku","ibu"]) assert.ok(byId.has(id),"reduplication family should be categorized: "+id);
  assert.ok(byId.has("garam"),"garam family should be categorized");
  for (const word of ["pekerjaan","bayaran","perjalanan","bulatan","berdebu","arahan","penghantaran","persimpangan","kelembapan","penduduk","persatuan","barisan","pengerusi","mempengerusikan"]) assert.ok(families.some(family=>family.members.some(member=>member[0]===word)),"missing family member "+word);
  for (const word of ["berair","pengairan","mengairi","bacaan","membolehkan","tertidur","mencantikkan","mempercepat","mencukupi","harian","seharian","menghidupkan","mengecil","membenarkan","membenci","memberatkan","membersihkan","membetulkan","mendalami","berdekatan","kedekatan","menghargai","kehijauan","menghijau","kekecilan","keberatan","berharga"]) assert.ok(families.some(family=>family.members.some(member=>member[0]===word)),"missing family member "+word);
  for (const word of ["berada","mengadakan","bercakap","berumah","berkeluarga","bekerja","mengerjakan","peminta","bernama","menamakan","perorangan","perseorangan","bersatu","menyatukan","kesatuan","tinggalan","membangunkan","berbaring","membasahkan","berbuah","berbunga","bercermin","bergaji","bergambar","menggambarkan","menggelapkan","bergigi","pergunungan"]) assert.ok(families.some(family=>family.members.some(member=>member[0]===word)),"missing family member "+word);
  for (const word of ["berbahasa","kebahasaan","bantuan","pembantu","pembesaran","makanan","minuman","bersekolah","menyekolahkan","menidurkan","menolong","secukupnya","sehari","berdua","kedua","beradik","mengamalkan","berangin","berapi","mengarahkan","terbangun","mempelajari","berbesi","kebiruan","bulanan","membulat","kebulatan","memburukkan","berdaun","mendekat","berdepan","sedunia","keempat","keenam"]) assert.ok(families.some(family=>family.members.some(member=>member[0]===word)),"missing family member "+word);
  for (const word of ["kebaikan","terbaik","membesar","mendatang","serumah","tercantik","tercepat","kedua-dua","berjalan","menjalankan","terkecil","meninggalkan","tertinggal","pembelajar","mendudukkan","duduk-duduk","berterima kasih","mengucapkan terima kasih"]) assert.ok(families.some(family=>family.members.some(member=>member[0]===word)),"missing family member "+word);
  for (const word of ["terbesar","beranak","anak-anak","keanak-anakan","jalan-jalan","hari-hari","pagi-pagi","satu-satu","rumah-rumah","buku-buku","orang-orang","ibu-ibu"]) assert.ok(families.some(family=>family.members.some(member=>member[0]===word)),"missing family member "+word);
  for (const word of ["mengajar","membaca","membantu","memakan","meminum","mencari","meminta","membayar","membeli","mengambil","menghantar","termakan","sebaik","menggaram","empat-empat","enam-enam"]) assert.ok(families.some(family=>family.members.some(member=>member[0]===word)),"missing family member "+word);
  assert.ok(families.some(family=>family.members.some(member=>member[0]==="secepat")),"missing family member secepat");
  for(const family of families){
    for(const [word] of family.members)assert.ok(entries.some(entry=>entry.word===word),family.id+" missing member "+word);
  }
});

test("U3.7 family source is loaded only with the Malay Dictionary package",()=>{
  const loader=read("js/core/content-loader.js");
  assert.match(loader,/data\/malay-word-families-u3-7\.js\?v=3\.7\.0-wf3/);
  assert.match(loader,/js\/languages\/malay-dictionary-detail\.js\?v=3\.7\.0-wf2/);
});

test("Malay word-family detail metadata is localized for English and Simplified Chinese",()=>{
  const detail=read("js/languages/malay-dictionary-detail.js");
  assert.match(detail,/function relationLabel/);
  assert.match(detail,/Related forms built from the base word/);
  assert.match(detail,/由词根/);
  assert.match(detail,/relationLabel\(relation,language,labels\)/);
  assert.match(detail,/morphemeLabel\(morpheme,language\)/);
});
