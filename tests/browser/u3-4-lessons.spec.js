const { test, expect } = require("@playwright/test");

async function chooseDictionaryOption(page,id,label){
  const trigger=page.locator(`[data-control-for="${id}"] .sd-language-trigger`);
  await expect(trigger).toBeVisible();
  await trigger.click();
  const listbox=page.locator(`#${id}Options`);
  await expect(listbox).toBeVisible();
  await listbox.getByRole("option",{name:label,exact:true}).click();
  const expected=await page.locator(`#${id}`).evaluate(select=>select.value==="all"&&select.dataset.placeholder?select.dataset.placeholder:select.selectedOptions[0]?.textContent?.trim());
  await expect(trigger.locator(".sd-language-value")).toHaveText(expected);
}

async function prepareLessonsShell(page) {
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about = document.getElementById("swiftAboutBackdrop");
      if (about && !about.hidden) document.getElementById("swiftAboutAcknowledge")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => { observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]}); dismiss(); };
    if (document.documentElement) start(); else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js",route=>route.fulfill({status:200,contentType:"application/javascript",body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'}));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",route=>route.fulfill({status:200,contentType:"application/javascript",body:"window.supabase = { createClient: function(){ return { auth: { getSession: async function(){ return { data: { session: null }, error: null }; }, onAuthStateChange: function(){ return { data: { subscription: { unsubscribe: function(){} } } }; }, signOut: async function(){ return { error: null }; } } }; } };"}));
  await page.route("https://*.supabase.co/**",route=>route.abort());
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible({timeout:10000});
  await page.locator("#swiftMockPanel").evaluate(panel=>{panel.style.pointerEvents="none";});
  await page.locator('[data-page="lessons"]').click();
  await expect(page.locator("#lessonsPage")).toBeVisible();
  if(await page.locator("#learningIntroBackdrop").isVisible().catch(()=>false)) await page.locator("#learningIntroDismiss").click();
}

test("Lessons restores the banner introduction and original question-mark Help & tips control",async({page})=>{
  await prepareLessonsShell(page);
  const banner=page.locator("#lessonsPage .lessons-banner");
  const help=banner.locator('[data-learning-help="lessons"]');
  await expect(banner).toBeVisible();
  await expect(page.locator("#lessonsBannerDescription")).toContainText(/Build language skills|通过引导式讲解/);
  await expect(help).toBeVisible();
  await expect(help).toHaveText("?");
  await expect(page.locator("#lessonsPage .lessons-help-row")).toHaveCount(0);
  if(await page.locator("#learningIntroBackdrop").isVisible().catch(()=>false)) await page.locator("#learningIntroDismiss").click();
  await help.click();
  await expect(page.locator("#learningIntroBackdrop")).toBeVisible();
  await expect(page.locator("#learningIntroTitle")).toHaveText(/Welcome to Lessons|欢迎使用课程学习|Selamat Datang ke Pelajaran/);
  await expect(page.locator("#learningIntroBackdrop .learning-intro-actions button")).toHaveCount(1);
  await expect(page.locator("#learningIntroDismiss")).toBeVisible();
  await expect(page.locator("#learningIntroDismiss")).not.toBeEmpty();
  const introActions=await page.locator("#learningIntroBackdrop .learning-intro-actions").evaluate(node=>({background:getComputedStyle(node).backgroundImage,position:getComputedStyle(node).position,padding:getComputedStyle(node).padding}));
  expect(introActions.background).toBe("none");
  expect(introActions.position).toBe("static");
  expect(introActions.padding).toBe("0px");
});

test("Daily activity sections collapse and expand accessibly without losing keyboard focus",async({page})=>{
  await prepareLessonsShell(page);
  await expect(page.locator("#dailyTab-daily_topic")).toBeAttached({timeout:15000});
  await expect(page.locator('link[data-swift-feature-style="lessons-ui.css?v=3.4.0-p25"]')).toHaveCount(1);
  await expect(page.locator('script[data-swift-feature-script="daily-learning.js?v=3.4.0-p14"]')).toHaveCount(1);
  await page.locator("#lessonsPage").evaluate(node=>node.classList.remove("learning-signed-out"));
  const tabs=page.locator("#dailyActivityGrid .daily-activity-tabs"),panel=page.locator("#dailyActivityPanel");
  const topic=page.locator("#dailyTab-daily_topic"),application=page.locator("#dailyTab-daily_application");
  await expect(tabs).toHaveAttribute("role","group");
  await expect(tabs.locator("[data-daily-tab]")).toHaveCount(4);
  const tabRow=await tabs.evaluate(node=>({display:getComputedStyle(node).display,direction:getComputedStyle(node).flexDirection,wrap:getComputedStyle(node).flexWrap,scrollWidth:node.scrollWidth,clientWidth:node.clientWidth}));
  expect(tabRow.display).toBe("flex");
  expect(tabRow.direction).toBe("row");
  expect(tabRow.wrap).toBe("wrap");
  await expect(topic).toHaveAttribute("aria-expanded","false");
  await expect(topic).toHaveAttribute("aria-controls","dailyActivityPanel");
  await expect(panel).toBeHidden();
  await topic.focus();
  await expect.poll(()=>topic.evaluate(el=>document.activeElement===el)).toBe(true);
  await page.keyboard.press("Enter");
  const focusDiagnostic=await page.evaluate(()=>({activeId:document.activeElement?.id,activeTag:document.activeElement?.tagName,topicConnected:!!document.querySelector("#dailyTab-daily_topic"),topicExpanded:document.querySelector("#dailyTab-daily_topic")?.getAttribute("aria-expanded"),panelHidden:document.querySelector("#dailyActivityPanel")?.hidden}));
  expect(focusDiagnostic.activeId).toBe("dailyTab-daily_topic");
  await expect(topic).toHaveAttribute("aria-expanded","true");
  await expect(panel).toBeVisible();
  await expect(panel.locator(".daily-activity-allowance-track,[role=progressbar],progress,meter")).toHaveCount(0);
  const allowance=panel.locator('[data-allowance-display="numeric-only"]');
  await expect(allowance).toBeVisible();
  const allowanceStyle=await allowance.evaluate(node=>({border:getComputedStyle(node).borderTopWidth,background:getComputedStyle(node).backgroundImage,shadow:getComputedStyle(node).boxShadow,padding:getComputedStyle(node).padding,layout:getComputedStyle(node).flexDirection,number:node.querySelector("strong")?.textContent?.trim(),label:getComputedStyle(node.querySelector(".daily-activity-allowance-label")).display,detail:getComputedStyle(node.querySelector("small")).display}));
  expect(allowanceStyle.border,"Daily allowance must not be rendered as a gauge/card").toBe("0px");
  expect(allowanceStyle.background).toBe("none");
  expect(allowanceStyle.shadow).toBe("none");
  expect(allowanceStyle.padding).toBe("0px");
  expect(allowanceStyle.layout).toBe("row");
  expect(allowanceStyle.number).toMatch(/^[0-9]+ \/ [0-9]+$/);
  expect(allowanceStyle.label).not.toBe("none");
  expect(allowanceStyle.detail).toBe("none");
  await expect(topic.locator(".daily-activity-tab-indicator,.daily-activity-tab-toggle-icon")).toHaveCount(0);
  expect(await topic.innerText()).not.toMatch(/[+−]/);
  const tabPseudo=await topic.evaluate(node=>({before:getComputedStyle(node,"::before").content,after:getComputedStyle(node,"::after").content}));
  expect(tabPseudo.before).toBe("none");
  expect(tabPseudo.after).toBe("none");
  const activitySizing=await panel.evaluate(node=>{
    const heading=node.querySelector(".daily-activity-heading"),cards=node.querySelector(".daily-activity-cards"),tab=document.querySelector("#dailyTab-daily_topic");
    const panelStyle=getComputedStyle(node),headingStyle=getComputedStyle(heading);
    return {panelPadding:panelStyle.paddingTop,panelWidth:node.getBoundingClientRect().width,gridWidth:node.parentElement.getBoundingClientRect().width,panelRadii:[panelStyle.borderTopLeftRadius,panelStyle.borderTopRightRadius,panelStyle.borderBottomRightRadius,panelStyle.borderBottomLeftRadius],headingPadding:headingStyle.padding,headingBorder:headingStyle.borderTopWidth,headingMargin:headingStyle.margin,headingBackground:headingStyle.backgroundImage,cardColumns:getComputedStyle(cards).gridTemplateColumns.split(" ").length,cardGap:getComputedStyle(cards).rowGap,cardPadding:cards.firstElementChild?getComputedStyle(cards.firstElementChild).padding:null,tabHeight:tab.getBoundingClientRect().height};
  });
  expect(activitySizing.cardColumns,"Daily activity cards must return to the original single-column layout").toBe(1);
  expect(Math.abs(activitySizing.panelWidth-activitySizing.gridWidth)).toBeLessThan(2);
  expect(activitySizing.headingPadding,"Daily activity heading must not add a second framed panel").toBe("0px");
  expect(activitySizing.headingBorder).toBe("0px");
  expect(activitySizing.headingBackground).toBe("none");
  expect(activitySizing.panelPadding).toBe("25px");
  expect(activitySizing.panelRadii).toEqual(["18px","18px","18px","18px"]);
  expect(activitySizing.headingMargin).toBe("0px 0px 17px");
  expect(await panel.locator(".daily-activity-heading h3").evaluate(node=>getComputedStyle(node).textShadow)).not.toBe("none");
  expect(activitySizing.cardGap).toBe("12px");
  if(activitySizing.cardPadding)expect(activitySizing.cardPadding).toBe("16px");
  expect(activitySizing.tabHeight).toBeLessThanOrEqual(50);
  expect(await topic.evaluate(node=>getComputedStyle(node).borderRadius)).toBe("999px");
  expect(await page.locator("#lessonCards").evaluate(node=>({display:getComputedStyle(node).display,direction:getComputedStyle(node).flexDirection}))).toEqual({display:"flex",direction:"column"});
  const lessonTextShadows=await page.locator("#lessonCards .lesson-card").first().evaluate(node=>({
    title:getComputedStyle(node.querySelector("h3")).textShadow,
    description:getComputedStyle(node.querySelector("p")).textShadow,
    category:getComputedStyle(node.querySelector(".lesson-chip")).textShadow
  }));
  for(const [part,shadow] of Object.entries(lessonTextShadows)){
    expect(shadow,"Permanent lesson "+part+" must have a visible drop shadow").not.toBe("none");
  }
  await page.setViewportSize({width:390,height:844});
  const mobileActivitySizing=await panel.evaluate(node=>{
    const heading=node.querySelector(".daily-activity-heading"),tab=document.querySelector("#dailyTab-daily_topic");
    const style=getComputedStyle(node);
    const card=node.querySelector(".daily-activity-card");
    const copy=card?.querySelector(".daily-activity-card-copy");
    const action=card?.querySelector(".daily-activity-card-action");
    const actionButton=action?.querySelector("button");
    return {
      padding:style.paddingTop,
      radii:[style.borderTopLeftRadius,style.borderTopRightRadius,style.borderBottomRightRadius,style.borderBottomLeftRadius],
      headingDirection:getComputedStyle(heading).flexDirection,
      tabHeight:tab.getBoundingClientRect().height,
      actionLayout:card&&copy&&action&&actionButton?{
        cardDirection:getComputedStyle(card).flexDirection,
        copyBottom:copy.getBoundingClientRect().bottom,
        actionTop:action.getBoundingClientRect().top,
        actionWidth:action.getBoundingClientRect().width,
        buttonWidth:actionButton.getBoundingClientRect().width
      }:null
    };
  });
  expect(mobileActivitySizing.padding).toBe("15px");
  expect(mobileActivitySizing.radii).toEqual(["16px","16px","16px","16px"]);
  expect(mobileActivitySizing.headingDirection).toBe("row");
  expect(mobileActivitySizing.tabHeight).toBeLessThanOrEqual(46);
  expect(await topic.evaluate(node=>getComputedStyle(node).borderRadius)).toBe("999px");
  expect(mobileActivitySizing.actionLayout,"Daily Learning must render a Start/Review action for mobile placement checks").not.toBeNull();
  expect(mobileActivitySizing.actionLayout.cardDirection).toBe("column");
  expect(mobileActivitySizing.actionLayout.actionTop).toBeGreaterThanOrEqual(mobileActivitySizing.actionLayout.copyBottom-2);
  expect(Math.abs(mobileActivitySizing.actionLayout.actionWidth-mobileActivitySizing.actionLayout.buttonWidth)).toBeLessThan(2);
  await page.setViewportSize({width:1280,height:800});
  await page.keyboard.press("Enter");
  await expect(topic).toHaveAttribute("aria-expanded","false");
  await expect(panel).toBeHidden();
  await application.focus();
  await expect.poll(()=>application.evaluate(el=>document.activeElement===el)).toBe(true);
  await page.keyboard.press("Enter");
  await expect.poll(()=>application.evaluate(el=>document.activeElement===el)).toBe(true);
  await expect(application).toHaveAttribute("aria-expanded","true");
  await expect(panel).toBeVisible();
  await expect(panel.locator(".daily-activity-heading h3")).toContainText(/Daily Application|每日应用|Aplikasi Harian/);
  await application.click();
  await expect(application).toHaveAttribute("aria-expanded","false");
  await expect(panel).toBeHidden();

  await page.locator("#translationSelect").selectOption("zh");
  await page.locator("#translationSelect").selectOption("en");
  await application.click();
  await expect(panel.locator(".daily-activity-heading h3")).toHaveText("Daily Application");
});

test("Lessons help and collapsible activity controls fit narrow mobile screens",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await prepareLessonsShell(page);
  await expect(page.locator("#dailyTab-daily_topic")).toBeAttached({timeout:15000});
  await page.locator("#lessonsPage").evaluate(node=>node.classList.remove("learning-signed-out"));
  const layout=await page.evaluate(()=>{
    const help=document.querySelector('#lessonsPage .lessons-banner [data-learning-help="lessons"]').getBoundingClientRect();
    const tabs=document.querySelector("#dailyActivityGrid .daily-activity-tabs").getBoundingClientRect();
    const first=document.querySelector("#dailyTab-daily_topic").getBoundingClientRect();
    return {viewport:innerWidth,document:document.documentElement.scrollWidth,helpLeft:help.left,helpRight:help.right,tabsWidth:tabs.width,tabWidth:first.width};
  });
  expect(layout.document).toBeLessThanOrEqual(layout.viewport);
  expect(layout.helpLeft).toBeGreaterThanOrEqual(0);
  expect(layout.helpRight).toBeLessThanOrEqual(layout.viewport);
  expect(layout.tabsWidth).toBeGreaterThan(layout.tabWidth*1.8);
});

test("Dictionary banner uses a general heading and description",async({page})=>{
  await prepareLessonsShell(page);
  await page.locator('[data-page="dictionary"]').click();
  await expect(page.locator("#dictionaryPage .hero-banner h1")).toHaveText("Dictionary");
  await expect(page.locator("#dictionaryPage .hero-banner .eyebrow")).toHaveText("WORD EXPLORER");
  await expect(page.locator("#dictionaryPage .hero-banner p")).toHaveText("Explore words, discover meanings and examples, and build your vocabulary.");
});

test("Dictionary filters render as a horizontal pill row across English, Malay and Chinese",async({page})=>{
  await prepareLessonsShell(page);
  await page.locator('[data-page="dictionary"]').click();
  await expect(page.locator("#wordGrid .word-card").first()).toBeVisible({timeout:15000});
  const column=page.locator("#dictionaryFilterColumn");
  await expect(column).toBeVisible();
  await expect(column.locator("#savedFilter")).toBeVisible();
  const filterLayout=await column.evaluate(node=>{
    const visible=[...node.children].filter(child=>!child.hidden);
    const trigger=node.querySelector(".sd-language-trigger");
    const saved=node.querySelector("#savedFilter");
    return {
      display:getComputedStyle(node).display,
      flexWrap:getComputedStyle(node).flexWrap,
      items:visible.map(child=>{const rect=child.getBoundingClientRect();return {top:rect.top,left:rect.left,width:rect.width};}),
      triggerRadius:trigger&&getComputedStyle(trigger).borderRadius,
      savedRadius:saved&&getComputedStyle(saved).borderRadius,
      labels:[...node.querySelectorAll(".sd-language-value")].map(el=>el.textContent.trim())
    };
  });
  expect(filterLayout.display,"Dictionary filters must be rendered as a horizontal pill row").toBe("flex");
  expect(filterLayout.flexWrap,"Dictionary filter pills must remain on one row").toBe("nowrap");
  expect(filterLayout.items,"Topic, All Categories, Alphabet and Saved Words must be four pills").toHaveLength(4);
  for(const item of filterLayout.items)expect(Math.abs(item.top-filterLayout.items[0].top)).toBeLessThan(2);
  for(let index=1;index<filterLayout.items.length;index++)expect(filterLayout.items[index].left).toBeGreaterThan(filterLayout.items[index-1].left);
  expect(filterLayout.triggerRadius).toBe("999px");
  expect(filterLayout.savedRadius).toBe("999px");
  expect(filterLayout.labels).toEqual(["Topic","All Categories","Alphabet"]);
  await expect(column.locator('[data-control-for="dictionaryTopicSelect"] .sd-language-value')).toHaveText("Topic");
  await expect(column.locator('[data-control-for="dictionaryCategorySelect"] .sd-language-value')).toHaveText("All Categories");
  await expect(column.locator('[data-control-for="dictionaryAlphabetSelect"] .sd-language-value')).toHaveText("Alphabet");
  await expect(column.locator("#savedFilter")).toHaveText("Saved Words");
  await expect(page.locator("#openDictionaryFilters")).toBeHidden();
  await page.setViewportSize({width:390,height:844});
  await expect(page.locator("#dictionaryFiltersPanel")).toBeHidden();
  await page.locator("#openDictionaryFilters").click();
  await expect(page.locator("#dictionaryFiltersPanel")).toBeVisible();
  const mobilePillLayout=await column.evaluate(node=>({
    flexWrap:getComputedStyle(node).flexWrap,
    tops:[...node.children].filter(child=>!child.hidden).map(child=>child.getBoundingClientRect().top),
    scrollWidth:node.scrollWidth,clientWidth:node.clientWidth
  }));
  expect(mobilePillLayout.flexWrap).toBe("wrap");
  expect(new Set(mobilePillLayout.tops.map(top=>Math.round(top))).size).toBeGreaterThan(1);
  expect(mobilePillLayout.scrollWidth).toBeLessThanOrEqual(mobilePillLayout.clientWidth+1);
  await page.setViewportSize({width:1280,height:800});
  await expect.poll(()=>page.locator("#dictionaryTopicSelect option").count()).toBe(11);
  await expect(page.locator("#dictionaryCategorySelect option")).toHaveCount(6);
  await chooseDictionaryOption(page,"dictionaryTopicSelect","Actions");
  await expect(page.locator('#englishTopicCategoryRow [data-english-category="Actions"]')).toHaveAttribute("aria-pressed","true");
  await chooseDictionaryOption(page,"dictionaryCategorySelect","Nouns");
  await expect(page.locator('#categoryRow [data-category="noun"]')).toHaveAttribute("aria-pressed","true");
  await chooseDictionaryOption(page,"dictionaryAlphabetSelect","A");
  await expect(page.locator('#alphabet [data-letter="A"]')).toHaveAttribute("aria-pressed","true");
  await page.locator("#clearDictionaryFilters").click();
  await expect(page.locator("#dictionaryTopicSelect")).toHaveValue("all");
  await expect(page.locator("#dictionaryCategorySelect")).toHaveValue("all");
  await expect(page.locator("#dictionaryAlphabetSelect")).toHaveValue("all");

  await page.locator('[data-control-for="courseSelect"] .sd-language-trigger').click();
  await page.locator("#courseSelectOptions [data-value='ms']").click();
  await expect(page.locator("#dictionaryTopicSelectLabel")).toHaveText("Topik");
  await expect(page.locator("#dictionaryCategorySelectLabel")).toHaveText("Golongan kata");
  await expect.poll(()=>page.locator("#dictionaryTopicSelect option").count()).toBe(17);
  await chooseDictionaryOption(page,"dictionaryTopicSelect","Kehidupan harian");
  await expect(page.locator('#malayTopicRow [data-malay-category="daily-life"]')).toHaveAttribute("aria-pressed","true");
  await chooseDictionaryOption(page,"dictionaryCategorySelect","Kata nama");
  await expect(page.locator('#malayPartRow [data-malay-part="noun"]')).toHaveAttribute("aria-pressed","true");
  await page.locator("#clearDictionaryFilters").click();
  await expect(page.locator("#dictionaryTopicSelect")).toHaveValue("all");
  await expect(page.locator("#dictionaryCategorySelect")).toHaveValue("all");

  await page.locator('[data-control-for="courseSelect"] .sd-language-trigger').click();
  await page.locator("#courseSelectOptions [data-value='zh']").click();
  await expect(page.locator("#dictionaryTopicSelectWrap")).toBeHidden();
  await expect(page.locator("#dictionaryCategorySelectLabel")).toHaveText("Character category");
  await expect(page.locator("#dictionaryAlphabetSelectLabel")).toHaveText("Pinyin initial");
  await expect(page.locator("#dictionaryCategorySelect option")).toHaveCount(12);
  const chinesePills=await column.evaluate(node=>({display:getComputedStyle(node).display,flexWrap:getComputedStyle(node).flexWrap,items:[...node.children].filter(child=>!child.hidden).map(child=>child.getBoundingClientRect())}));
  expect(chinesePills.display).toBe("flex");
  expect(chinesePills.flexWrap).toBe("nowrap");
  expect(chinesePills.items).toHaveLength(3);
  for(const rect of chinesePills.items)expect(Math.abs(rect.top-chinesePills.items[0].top)).toBeLessThan(2);
  await chooseDictionaryOption(page,"dictionaryCategorySelect","Actions");
  await expect(page.locator('#chineseCategoryRow [data-chinese-category="actions"]')).toHaveAttribute("aria-pressed","true");
});

test("Dictionary and Lessons apply their full page-specific gradient surface systems",async({page})=>{
  await prepareLessonsShell(page);
  await page.locator('[data-page="dictionary"]').click();
  await expect(page.locator("#dictionaryPage")).toBeVisible();
  const wordCard=page.locator("#wordGrid .word-card").first();
  await expect(wordCard).toBeVisible({timeout:15000});
  const dictionaryStyles=await page.evaluate(()=>{
    const read=selector=>getComputedStyle(document.querySelector(selector)).backgroundImage;
    return {
      globalBackdrop:read("body"),
      banner:getComputedStyle(document.querySelector("#dictionaryPage .hero-banner"),"::before").backgroundImage,
      search:read("#dictionaryPage .search-box"),
      filters:read("#dictionaryFiltersPanel"),
      filterPill:read('[data-control-for="dictionaryTopicSelect"] .sd-language-trigger'),
      savedPill:read("#savedFilter"),
      grid:read("#wordGrid"),
      card:getComputedStyle(document.querySelector("#wordGrid .word-card")).backgroundImage,
      detail:read("#modalBackdrop .modal"),
      detailSection:read("#modalBackdrop .detail-section")
    };
  });
  for(const [surface,background] of Object.entries(dictionaryStyles)){
    expect(background, "Dictionary "+surface+" must use its blue-to-purple gradient").toContain("linear-gradient");
  }
  expect(dictionaryStyles.filterPill).toContain("rgb(122, 91, 156)");
  expect(dictionaryStyles.savedPill).toContain("rgb(122, 91, 156)");

  await page.locator('[data-page="lessons"]').click();
  await expect(page.locator("#lessonsPage")).toBeVisible();
  const autoHelp=page.locator("#learningIntroBackdrop");
  if(await autoHelp.isVisible().catch(()=>false))await page.locator("#learningIntroDismiss").click();
  const lessonsStylesheet=page.locator('link[data-swift-feature-style="lessons-ui.css?v=3.4.0-p25"]');
  await expect(lessonsStylesheet,"Lessons must load the cache-busted redesigned stylesheet").toHaveCount(1);
  await page.locator("#lessonsPage").evaluate(node=>node.classList.remove("learning-signed-out"));
  await expect(page.locator("#dailyTab-daily_topic")).toBeAttached({timeout:15000});
  const lessonTopicWrapper=page.locator('[data-control-for="lessonTopicFilter"]');
  await expect(lessonTopicWrapper,"Lessons topic selector must be enhanced into the custom website dropdown").toHaveCount(1);
  const lessonTopicTrigger=lessonTopicWrapper.locator(".sd-language-trigger");
  await expect(lessonTopicTrigger).toHaveCount(1);
  const lessonTopicTriggerBackground=await lessonTopicTrigger.evaluate(node=>getComputedStyle(node).backgroundImage);
  expect(lessonTopicTriggerBackground).toContain("rgb(27, 54, 93)");
  const visibleLessonButtons=await page.locator("#lessonsPage button:visible").evaluateAll(nodes=>nodes.map(node=>({label:node.textContent.trim(),background:getComputedStyle(node).backgroundImage})));
  expect(visibleLessonButtons.length).toBeGreaterThan(0);
  for(const button of visibleLessonButtons){
    expect(button.background,"Every visible Lessons button must use the section gradient: "+button.label).toContain("linear-gradient");
    expect(button.background,"Every visible Lessons button must end in dark blue: "+button.label).toMatch(/rgb\((20, 40, 70|27, 54, 93|23, 47, 81|16, 35, 63)\)/);
  }
  await lessonTopicTrigger.click();
  const lessonTopicListbox=page.locator("#lessonTopicFilterOptions");
  await expect(lessonTopicListbox).toBeVisible();
  const lessonTopicOption=lessonTopicListbox.locator("[role=option]").first();
  await expect(lessonTopicOption).toHaveCount(1);
  const lessonTopicOptionBackground=await lessonTopicOption.evaluate(node=>getComputedStyle(node).backgroundImage);
  expect(lessonTopicOptionBackground).toContain("rgb(27, 54, 93)");
  await page.keyboard.press("Escape");
  await expect(lessonTopicListbox).toBeHidden();
  const lessonsStyles=await page.evaluate(()=>{
    const read=selector=>getComputedStyle(document.querySelector(selector)).backgroundImage;
    return {
      hero:read("#lessonsPage .lessons-banner"),
      permanent:read("#permanentLessonsPanel"),
      difficulty:read("#permanentLessonsPanel .difficulty-tab"),
      library:read("#lessonLibrary"),
      lessonCard:read("#lessonCards .lesson-card"),
      dailyTab:read("#dailyActivityGrid .daily-activity-tab"),
      daily:read("#dailyLearningPage"),
      dailyPanel:read("#dailyActivityPanel"),
      reader:read("#lessonReader"),
      helpButton:read("#lessonsPage .lessons-help-tip-button"),
      allowance:read("#lessonsPage #lessonAllowance")
    };
  });
  expect(await page.locator("#lessonsPage .lessons-content-stack").evaluate(node=>getComputedStyle(node).display)).toBe("grid");
  for(const [surface,background] of Object.entries(lessonsStyles)){
    expect(background, "Lessons "+surface+" must use its blue-to-dark-blue gradient").toContain("linear-gradient");
    expect(background, "Lessons "+surface+" must end in a dark-blue stop, not purple or magenta").toMatch(/rgb\((20, 40, 70|27, 54, 93|23, 47, 81|16, 35, 63)\)/);
  }
  const allDailyTabGradients=await page.locator("#dailyActivityGrid .daily-activity-tab").evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).backgroundImage));
  expect(allDailyTabGradients).toHaveLength(4);
  for(const [index,background] of allDailyTabGradients.entries()){
    expect(background,"Daily Learning tab "+index+" must use a blue-to-dark-blue gradient").toContain("rgb(27, 54, 93)");
    expect(background).not.toContain("rgb(122, 91, 156)");
  }
  await page.locator('#lessonsPage [data-learning-help="lessons"]').click();
  const helpDialog=page.locator("#learningIntroBackdrop");
  await expect(helpDialog).toBeVisible();
  await expect(helpDialog).toHaveAttribute("data-learning-intro-page","lessons");
  const promptBackground=await helpDialog.locator(".learning-intro-dialog").evaluate(node=>getComputedStyle(node).backgroundImage);
  expect(promptBackground).toContain("rgb(20, 40, 70)");
  const promptButtonBackground=await helpDialog.locator("#learningIntroDismiss").evaluate(node=>getComputedStyle(node).backgroundImage);
  expect(promptButtonBackground).toContain("rgb(27, 54, 93)");
  const drawerActionStyles=await page.evaluate(()=>{
    const reader=document.getElementById("dailyActivityReader"),old=reader.innerHTML;
    reader.innerHTML='<article class="modal daily-activity-modal"><div class="daily-drawer-actions"><button>Back to lessons</button><button>×</button></div><div class="daily-drawer-footer-actions"><button>Mark activity complete</button><button>Abandon session</button></div></article>';
    const header=getComputedStyle(reader.querySelector(".daily-drawer-actions"));
    const footer=getComputedStyle(reader.querySelector(".daily-drawer-footer-actions"));
    const result={headerBackground:header.backgroundImage,headerPosition:header.position,footerColumnGap:footer.columnGap,footerDisplay:footer.display};
    reader.innerHTML=old;return result;
  });
  expect(drawerActionStyles.headerBackground).toBe("none");
  expect(drawerActionStyles.headerPosition).toBe("static");
  expect(drawerActionStyles.footerDisplay).toBe("flex");
  expect(drawerActionStyles.footerColumnGap).toBe("16px");
  const drawerGradients=await page.evaluate(()=>{
    const reader=document.getElementById("dailyActivityReader");
    const old=reader.innerHTML;
    reader.innerHTML='<section class="daily-activity-modal"><div class="daily-discovery-modal"><button type="button">Close</button></div></section>';
    const modal=getComputedStyle(reader.querySelector(".daily-activity-modal")).backgroundImage;
    const discovery=getComputedStyle(reader.querySelector(".daily-discovery-modal")).backgroundImage;
    const button=getComputedStyle(reader.querySelector("button")).backgroundImage;
    reader.innerHTML=old;
    return {modal,discovery,button};
  });
  expect(drawerGradients.modal).toContain("rgb(20, 40, 70)");
  expect(drawerGradients.discovery).toContain("rgb(20, 40, 70)");
  expect(drawerGradients.button).toContain("rgb(27, 54, 93)");
  const readerProbe=await page.evaluate(()=>{
    const host=document.querySelector("#lessonReaderContent");
    const button=document.createElement("button");button.type="button";button.textContent="Reader action";button.dataset.uiStyleProbe="reader-button";
    const question=document.createElement("div");question.className="lesson-question";question.dataset.uiStyleProbe="reader-question";
    host.append(button,question);
    const result={button:getComputedStyle(button).backgroundImage,question:getComputedStyle(question).backgroundImage};
    button.remove();question.remove();return result;
  });
  expect(readerProbe.button).toContain("rgb(27, 54, 93)");
  expect(readerProbe.question).toContain("rgb(20, 40, 70)");
  await page.locator("#learningIntroDismiss").click();
  await page.evaluate(()=>{void window.showLearningAllowanceConfirmation("Test lesson confirmation");});
  const confirmation=page.locator(".lesson-start-confirm-dialog");
  await expect(confirmation).toBeVisible();
  const confirmationBackground=await confirmation.evaluate(node=>getComputedStyle(node).backgroundImage);
  expect(confirmationBackground).toContain("rgb(20, 40, 70)");
  const confirmationButton=await confirmation.locator('[data-confirm="yes"]').evaluate(node=>getComputedStyle(node).backgroundImage);
  expect(confirmationButton).toContain("rgb(27, 54, 93)");
  await confirmation.locator('[data-confirm="no"]').click();
  console.log("LESSONS_PROMPT: confirmation closed");
});

test("Mobile shell keeps title and account aligned, fits four navigation items and nests Premium in the account menu",async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await prepareLessonsShell(page);
  const layout=await page.evaluate(()=>{
    const rect=selector=>{const r=document.querySelector(selector).getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width};};
    const nav=document.querySelector(".primary-nav");
    return {
      brand:rect(".brand"),account:rect("#accountButton"),nav:rect(".primary-nav"),
      navClientWidth:nav.clientWidth,navScrollWidth:nav.scrollWidth,
      buttons:[...nav.querySelectorAll("button")].map(button=>{const r=button.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width};}),
      documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth
    };
  });
  expect(Math.abs(layout.brand.top-layout.account.top)).toBeLessThan(8);
  expect(layout.buttons).toHaveLength(4);
  expect(layout.navScrollWidth).toBeLessThanOrEqual(layout.navClientWidth);
  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
  for(const button of layout.buttons){
    expect(button.left).toBeGreaterThanOrEqual(layout.nav.left);
    expect(button.right).toBeLessThanOrEqual(layout.nav.right+1);
  }
  await page.locator("#accountButton").click();
  await expect(page.locator("#menuPremiumPlanOpen")).toBeVisible();
  await expect(page.locator("#premiumPlanOpen")).toBeHidden();
});

test("Dictionary detail navigation is at the top and the mobile detail panel meets the right edge",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await prepareLessonsShell(page);
  await page.locator('[data-page="dictionary"]').click();
  const word=page.locator("#wordGrid .word-card").first();
  await expect(word).toBeVisible({timeout:15000});
  await word.click();
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await expect(page.locator("#modalBackdrop .modal-head #previousButton")).toBeVisible();
  await expect(page.locator("#modalBackdrop .modal-head #nextButton")).toBeVisible();
  await page.waitForTimeout(250);
  const geometry=await page.evaluate(()=>{
    const element=document.querySelector("#modalBackdrop .modal");
    const style=getComputedStyle(element),backdrop=document.querySelector("#modalBackdrop"),backdropStyle=getComputedStyle(backdrop);
    const modal=element.getBoundingClientRect(),previous=document.querySelector("#previousButton").getBoundingClientRect(),next=document.querySelector("#nextButton").getBoundingClientRect();
    return {modalLeft:modal.left,modalRight:modal.right,modalWidth:modal.width,modalPosition:style.position,modalRightCss:style.right,modalLeftCss:style.left,modalTransform:style.transform,modalAnimation:style.animationName,backdropLeft:backdrop.getBoundingClientRect().left,backdropRight:backdrop.getBoundingClientRect().right,backdropPosition:backdropStyle.position,backdropJustify:backdropStyle.justifyContent,previousTop:previous.top,nextTop:next.top,headBottom:document.querySelector("#modalBackdrop .modal-head").getBoundingClientRect().bottom,media:matchMedia("(max-width:650px)").matches};
  });
  expect(geometry.modalRight,JSON.stringify(geometry)).toBeCloseTo(geometry.backdropRight,0);
  expect(geometry.previousTop).toBeLessThan(geometry.headBottom);
  expect(geometry.nextTop).toBeLessThan(geometry.headBottom);
});

test("Dictionary pagination returns the user to the search section",async({page})=>{
  await prepareLessonsShell(page);
  await page.locator('[data-page="dictionary"]').click();
  await expect(page.locator("#wordGrid .word-card").first()).toBeVisible({timeout:15000});
  const next=page.locator("#nextPage");
  await expect(next).toBeVisible();
  await expect(next).toBeEnabled();
  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
  await next.click();
  await expect.poll(()=>page.evaluate(()=>{
    const search=document.querySelector("#dictionaryPage .search-box").getBoundingClientRect();
    return search.top>=0&&search.top<innerHeight;
  })).toBe(true);
});

test("U3.4 visual correction keeps the diagonal shell, section navigation and English/Malay Dictionary cards visibly graded",async({page})=>{
  await prepareLessonsShell(page);
  const shell=await page.evaluate(()=>{
    const body=getComputedStyle(document.body).backgroundImage;
    const header=getComputedStyle(document.querySelector("header")).backgroundImage;
    const nav=[...document.querySelectorAll(".primary-nav button")].map(button=>({
      page:button.dataset.page,
      background:getComputedStyle(button).backgroundImage
    }));
    return {body,header,nav};
  });
  expect(shell.body).toContain("linear-gradient(135deg");
  expect(shell.header).toContain("linear-gradient(135deg");
  expect(shell.nav).toHaveLength(4);
  for(const item of shell.nav){
    expect(item.background, item.page+" navigation needs its own section gradient").toContain("linear-gradient");
  }

  await page.locator('[data-page="dictionary"]').click();
  await expect(page.locator("#wordGrid .word-card").first()).toBeVisible({timeout:15000});
  for(const course of ["en","ms"]){
    await page.locator("#courseSelect").selectOption(course);
    await expect(page.locator("#wordGrid .word-card").first()).toBeVisible({timeout:15000});
    const styles=await page.evaluate(()=>{
      const grid=document.querySelector("#wordGrid"),card=grid.querySelector(".word-card");
      return {grid:getComputedStyle(grid).backgroundImage,card:getComputedStyle(card).backgroundImage};
    });
    expect(styles.grid).toContain("linear-gradient");
    expect(styles.card).toContain("linear-gradient");
    expect(styles.card).not.toContain("none");
  }

  await page.locator('[data-page="lessons"]').click();
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await page.locator("#lessonsPage").evaluate(node=>node.classList.remove("learning-signed-out"));
  await expect(page.locator("#dailyTab-daily_topic")).toBeAttached({timeout:15000});
  const lessonBackgrounds=await page.evaluate(()=>{
    const selectors=["#lessonsPage .learning-banner","#permanentLessonsPanel","#lessonLibrary"];
    return selectors.map(selector=>getComputedStyle(document.querySelector(selector)).backgroundImage);
  });
  for(const background of lessonBackgrounds) expect(background).toContain("linear-gradient");
});


test("permanent lesson category pills provide readable bilingual spacing", async ({ page }) => {
  await prepareLessonsShell(page);
  await page.locator('[data-page="lessons"]').click();
  await page.locator("#lessonsPage").evaluate(node=>node.classList.remove("learning-signed-out"));
  const chip = page.locator("#lessonCards .lesson-chip").first();
  await expect(chip).toBeVisible({timeout:15000});
  const box = await chip.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(180);
  const styles = await chip.evaluate(el => ({padding:getComputedStyle(el).paddingTop, gap:getComputedStyle(el).rowGap, lineHeight:getComputedStyle(el).lineHeight}));
  expect(parseFloat(styles.padding)).toBeGreaterThanOrEqual(8);
  expect(parseFloat(styles.gap)).toBeGreaterThanOrEqual(3);
});


test("Malay Lessons keep native Malay titles and explanations in the Malay–Malay pair",async({page})=>{
  await prepareLessonsShell(page);
  await page.locator("#courseSelect").selectOption("ms");
  await page.locator("#translationSelect").selectOption("ms");
  await page.locator('[data-page="lessons"]').click();
  const card=page.locator('#lessonCards [data-lesson-id="ms-b-greetings"]');
  await expect(card).toBeVisible({timeout:15000});
  await expect(page.locator("#courseSelect")).toHaveValue("ms");
  await expect(page.locator("#translationSelect")).toHaveValue("ms");
  await expect(card.locator("h3")).toContainText("Memberi salam dan menyapa");
  await expect(card.locator("p")).toContainText("Pelajari sapaan biasa");
  await expect(card.locator(".lesson-chip")).toContainText("Salam dan sapaan");
});

test("Chinese Lessons refresh English, Chinese and Malay translations without stale content",async({page})=>{
  await prepareLessonsShell(page);
  await page.locator("#courseSelect").selectOption("zh");
  await page.locator("#translationSelect").selectOption("en");
  await expect(page.locator("#courseSelect")).toHaveValue("zh");
  await expect(page.locator("#translationSelect")).toHaveValue("en");
  const card=page.locator('#lessonCards [data-lesson-id="zh-b-family-relationships"]');
  await expect(card).toBeVisible({timeout:15000});
  await expect(card.locator("h3")).toContainText("Family members and kinship terms");
  await page.locator("#translationSelect").selectOption("zh");
  await expect(card.locator("h3")).toContainText("家庭成员与亲属称呼");
  await expect(page.locator("#lessonsBannerDescription")).toContainText("通过讲解");
  await page.locator("#translationSelect").selectOption("ms");
  await expect(card.locator("h3")).toHaveText("Ahli keluarga dan panggilan saudara-mara");
  await page.locator("#translationSelect").selectOption("en");
  await expect(card.locator("h3")).toContainText("Family members and kinship terms");
  await page.locator("#translationSelect").selectOption("zh");
  await expect(card.locator("h3")).toContainText("家庭成员与亲属称呼");
  await expect(page.locator("#lessonCards [data-lesson-id]")).toHaveCount(24);
});

test("Japanese target translation is visible in an English Lessons card",async({page})=>{
  await prepareLessonsShell(page);
  await page.locator("#translationSelect").selectOption("ja");
  await expect.poll(()=>page.evaluate(()=>window.SWIFT_ACTIVE_TRANSLATION)).toBe("ja");
  await page.waitForFunction(()=>window.SWIFT_LESSON_TRANSLATIONS_JA?.en?.["b-sentence"]?.title==="わかりやすい基本文を作る",{timeout:30000});
  const card=page.locator('#lessonCards .lesson-card[data-lesson-id="b-sentence"]');
  await expect(card).toBeVisible();
  await expect(card.locator("h3")).toHaveText("わかりやすい基本文を作る");
  await expect(card.locator("p")).toContainText("英語の基本的な文");
});

test("Japanese target translation is visible in Daily Learning cards",async({page})=>{
  await prepareLessonsShell(page);
  await page.locator("#lessonsPage").evaluate(node=>node.classList.remove("learning-signed-out"));
  await page.locator("#translationSelect").selectOption("ja");
  await expect.poll(()=>page.evaluate(()=>window.SWIFT_ACTIVE_TRANSLATION)).toBe("ja");
  await page.locator("#dailyTab-daily_topic").click();
  const heading=page.locator("#dailyActivityPanel .daily-activity-card h3").first();
  await expect(heading).toBeVisible();
  await expect.poll(()=>heading.textContent()).toMatch(/[\u3040-\u30ff\u3400-\u9fff]/);
});
