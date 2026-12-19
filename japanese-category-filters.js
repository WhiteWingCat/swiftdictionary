/* SwiftDictionary U4.0 — Japanese Dictionary filters.
 * Dormant until the Japanese source Dictionary is activated and its exported
 * records are loaded. Topic, word-class, JLPT and writing-system filters are
 * intentionally data-driven; this file does not change translation overlays.
 */
(() => {
  "use strict";
  const categories = [
    {id:"daily-life",label:"日常生活"},
    {id:"food",label:"食べ物・飲み物"},
    {id:"home",label:"住まい・生活用品"},
    {id:"objects",label:"道具・素材・身の回りの品"},
    {id:"people",label:"人・家族・関係"},
    {id:"time",label:"時間・日付・数量"},
    {id:"places",label:"場所・施設"},
    {id:"nature",label:"自然・天気・動植物"},
    {id:"health",label:"身体・健康"},
    {id:"education",label:"教育・学習"},
    {id:"communication",label:"会話・コミュニケーション"},
    {id:"work",label:"仕事・職業"},
    {id:"culture",label:"文化・芸術・娯楽"},
    {id:"technology",label:"技術・デジタル"},
    {id:"travel",label:"旅行・交通"},
    {id:"finance",label:"お金・買い物"},
    {id:"sports",label:"スポーツ・運動"},
    {id:"grammar",label:"文法・接続表現"},
    {id:"qualities",label:"性質・感情・様子"},
    {id:"actions",label:"動作・行動"},
    {id:"verbs",label:"動作・行動（動詞）"},
    {id:"onomatopoeia",label:"擬音語・擬態語"},
    {id:"interjections",label:"あいさつ・感動詞"}
  ];
  const wordClasses = [
    {id:"all",label:"すべての品詞"},
    {id:"noun",label:"名詞"},
    {id:"verb",label:"動詞"},
    {id:"i-adjective",label:"い形容詞"},
    {id:"na-adjective",label:"な形容詞"},
    {id:"adverb",label:"副詞"},
    {id:"conjunction",label:"接続詞"},
    {id:"interjection",label:"感動詞"}
  ];
  const jlptBands = ["all","N5","N4","N3","N2","N1"];
  const writingSystems = [
    {id:"all",label:"すべての表記"},
    {id:"kanji",label:"漢字を含む"},
    {id:"kana",label:"ひらがな"},
    {id:"katakana",label:"カタカナ"}
  ];
  function categoryIds(item) {
    return new Set(Array.isArray(item?.categories) ? item.categories : []);
  }
  function partsOfSpeech(item) {
    if (Array.isArray(item?.partOfSpeech)) return item.partOfSpeech;
    const part = String(item?.part || "").toLowerCase();
    const result = [];
    if (part.includes("noun") || part.includes("名詞")) result.push("noun");
    if (part.includes("verb") || part.includes("動詞")) result.push("verb");
    if (part.includes("adverb") || part.includes("副詞")) result.push("adverb");
    if (part.includes("i-adjective") || part.includes("い形容詞")) result.push("i-adjective");
    if (part.includes("na-adjective") || part.includes("な形容詞")) result.push("na-adjective");
    return result;
  }
  function scriptMatches(item, selected) {
    if (!selected || selected === "all") return true;
    const text = String(item?.writtenForm || item?.word || "");
    if (selected === "kanji") return /\p{Script=Han}/u.test(text);
    if (selected === "katakana") return /\p{Script=Katakana}/u.test(text);
    if (selected === "kana") return !/\p{Script=Han}|\p{Script=Katakana}/u.test(text) && /\p{Script=Hiragana}/u.test(text);
    return true;
  }
  function matches(item, selected = {}) {
    const topic = selected.topic || "all";
    const part = selected.part || "all";
    const jlpt = selected.jlpt || "all";
    const writing = selected.writing || "all";
    return (topic === "all" || categoryIds(item).has(topic)) &&
      (part === "all" || partsOfSpeech(item).includes(part)) &&
      (jlpt === "all" || item?.jlpt?.band === jlpt || item?.jlptBand === jlpt) &&
      scriptMatches(item, writing);
  }
  const api = {categories,wordClasses,jlptBands,writingSystems,categoryIds,partsOfSpeech,scriptMatches,matches};
  window.SWIFT_JAPANESE_DICTIONARY_FILTERS = api;

  // The UI hook is intentionally guarded: U4.0 source records are not runtime
  // content yet. It activates only when the Japanese Dictionary is registered.
  if (typeof document === "undefined" || typeof filteredWords !== "function" ||
      typeof render !== "function" || typeof course === "undefined") return;
  const panel = document.getElementById("dictionaryFiltersContent");
  if (!panel) return;
  const state = {topic:"all",part:"all",jlpt:"all",writing:"all"};
  const rows = [];
  function addRow(id,title,key,items) {
    const row = document.createElement("div");
    row.id = id;
    row.className = "category-row";
    row.setAttribute("aria-label",title);
    const heading = document.createElement("div");
    heading.className = "filter-group-label";
    heading.textContent = title;
    row.appendChild(heading);
    const buttons = [];
    for (const item of items) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "category-button";
      button.textContent = item.label;
      button.setAttribute("aria-pressed",String(state[key] === item.id));
      button.addEventListener("click",() => {
        state[key] = item.id;
        currentPage = 1;
        buttons.forEach(entry => {
          const active = entry.dataset.filterValue === state[key];
          entry.classList.toggle("active",active);
          entry.setAttribute("aria-pressed",String(active));
        });
        render();
      });
      button.dataset.filterValue = item.id;
      button.classList.toggle("active",state[key] === item.id);
      buttons.push(button);
      row.appendChild(button);
    }
    panel.appendChild(row);
    rows.push({row,key,buttons});
  }
  addRow("japaneseTopicFilterRow","トピック","topic",[{id:"all",label:"すべて"},...categories]);
  addRow("japanesePartFilterRow","品詞","part",wordClasses);
  addRow("japaneseJlptFilterRow","JLPT目安","jlpt",jlptBands.map(id=>({id,label:id==="all"?"すべて":id})));
  addRow("japaneseWritingFilterRow","表記","writing",writingSystems);
  const originalFilteredWords = filteredWords;
  filteredWords = function() {
    const result = originalFilteredWords();
    if (course !== "ja") return result;
    return result.filter(item=>matches(item,state));
  };
  const originalRender = render;
  render = function() {
    rows.forEach(({row})=>{row.hidden = course !== "ja";});
    originalRender();
  };
  function reset() {
    Object.keys(state).forEach(key=>state[key]="all");
    rows.forEach(({buttons,key})=>buttons.forEach(button=>{
      const active = button.dataset.filterValue === state[key];
      button.classList.toggle("active",active);
      button.setAttribute("aria-pressed",String(active));
    }));
    currentPage = 1;
    render();
  }
  api.reset = reset;
  window.addEventListener("swiftdictionary:course-changed",reset);
  render();
})();
