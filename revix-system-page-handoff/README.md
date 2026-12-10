# Revix system page — seven sections

The approved mockups for the Revix system page (system.revixmobility.com), section by section, in Arabic and English at three widths, with the copy, the layout, the tokens, the states, the motion and the responsive rules.

Read the sections in order: the page is a sequence, and each section changes shape on purpose. The copy below is the approved wording, quoted from the stills. Change the layout to fit the build, not the words.

Checked 10 Dec 2026.

## What is in this folder

```
01-hero/            section 01, ar and en at 1440, 768, 390
02-problem/         section 02, ar and en at 1440, 768, 390
03-branches/        section 03, ar and en at 1440, 768, 390
04-comparison/      section 04, ar and en at 1440, collapsed and open, plus the spine motion clip
05-vehicle-file/    section 05, ar and en at 1440, 768, 390
06-network/         section 06, ar and en at 1440, 768, 390
07-close/           section 07, ar and en at 1440, 768, 390
README.md           this file
```

Every still is named `NN-name-LANG-WIDTH.png`. Section 04 is desktop only: it was designed and approved at 1440, and the widths below that are specified here but were not drawn. Its two states are `-1440.png` (all rows open) and `-1440-collapsed.png` (as the visitor first sees it).

## Before you build

- **Canvas:** 1440, 768 and 390. One column at every width; each section sets its own grid inside it.
- **Typefaces:** Plus Jakarta Sans for English, IBM Plex Sans Arabic for Arabic. Both are the faces the live site loads.
- **Direction:** Arabic is the source. English is the same layout mirrored to left to right, not a separate design.
- **Out of scope:** prices, plans and packaging. The owner is planning those himself. Nothing in these stills prices anything.
- **What is not in the stills:** hover, focus, pressed and disabled states, and any motion not listed under Motion. Do not invent either.
- **No product screenshots inside a section**, except the workspace preview in section 01, which the owner approved.

## Colour

Greens carry the page: one deep green for headlines, a five-step green spine in section 04, and a tint only in the hero. Ink and two greys do the rest, and hairlines do all the structure.

| Token | Value | Where it is used |
| --- | --- | --- |
| Green 900 | `#0E3B20` | Every section headline |
| Green 800 | `#12351F` | Row and item names, sections 05 and 07 |
| Green 700 | `#14532D` | Middle of the section 04 spine, second hero headline line |
| Green 600 | `#175B31` | Group titles, small green links |
| Green 500 | `#1B6B3C` | Top of the section 04 spine |
| Green 450 | `#0F4527` | Foot of the section 04 spine |
| Accent | `#2E9E63` | The dot before each eyebrow |
| Accent text | `#2E7D52` | Eyebrow letters |
| Tint | `#7FC79C` | Hero aura behind the section 01 headline |
| Ink | `#3A463F` | Body copy, section 04 row labels |
| Secondary | `#5A6A61` | Leads, captions, the secondary lane label |
| Hairline 1 | `#EDF1EE` | Row dividers |
| Hairline 2 | `#E1E8E3` | Group header rules |
| Hairline 3 | `#DCE4DF` | Figure edges, section 06 boxes |
| Hairline 4 | `#CBD7CF` | The strongest rule, section 05 lanes |
| Surface | `#FFFFFF` | Every section sits on white |

## Type scale

Sizes are the mockups' own CSS, so they are the numbers to build to. A row that names the page shell means the size comes from the shell around the section rather than the section itself.

| Role | At 1440 | At 768 | At 390 |
| --- | --- | --- | --- |
| Section 02 headline | 45px | 36px | 27px |
| Section 03 headline | page shell | 30px | 25px |
| Section 04 headline | 44px | 44px | see note |
| Section 05 headline | 62px | 44px | 33px |
| Section 06 headline | 44px | 44px | 29px |
| Section 07 headline | 56px | 44px | 32px |
| Section 07 CTA headline | 64px | 44px | 31px |
| Section 05 event names | 25px | 23px | 21px |
| Section 07 answers | 25px | 22px | 19px |
| Lead paragraphs | 17 to 17.5px | 16 to 17.5px | 14.5 to 15.5px |
| Row copy | 15.5px | 15.5px | 14.5px |
| Eyebrow | 11px / 700 | 11px / 700 | 11px / 700 |

Line height 1.65 on leads, 1.1 to 1.16 on headlines, 1.25 to 1.35 on row names.

- **Weights:** 600 headlines and row names, 650 where a name has to hold at small size, 700 eyebrows, 350 to 400 body.
- **Letter-spacing:** English headlines `-0.03em`, English row names `-0.005em`, English leads `-0.015em`. Arabic is 0 everywhere except the eyebrow.
- **Eyebrow case and spacing:** uppercase in English, letter-spacing `.18em` in English and `.04em` in Arabic.

## Spacing, radius and borders

| Item | Value |
| --- | --- |
| Section padding | 84px top and 104px bottom at 1440 (section 04). 70/74 at 768 and 52/58 at 390 (section 02). 54/64 at 390 (section 07) |
| Inner margin | 64px at 1440, 44px at 768, 24px at 390 in sections 05 to 07. Section 02 uses 16px at 390 |
| Radius | Section 04 spine 14px, section 06 figure panel 14px, section 05 money blocks 12px |
| Borders | 1px hairline between rows; no border on the surface itself and no shadow inside a section |
| Section 04 grid | Copy lane `1fr`, spine 232px, mark lane 200px, spine inset 200px from the inline end. Group headers use the same three columns |
| Section 05 grid | Event lane `1fr`, spine 64px, money lane 280px at 768 and below, 320px at 1440 |

## States

Only two controls are drawn in the whole page, and both are toggles. Everything else is a button the mockups show at rest.

- **Section 04 show all:** Green 600 text with a chevron, rest state as drawn. Open rotates the chevron 180 degrees in 180ms ease and reveals the hidden rows.
- **Section 07 FAQ row:** A green plus at the inline end. The still shows the row closed; the open state uses the answer already written under it.
- **Hero buttons:** A filled green primary and an underlined text link. Rest only.
- **Hover, focus, pressed, disabled:** Not drawn in any mockup. Use the design system defaults, and keep the focus ring visible against the green spine and the dark green section 07 block.

## Motion

| What | Trigger and timing | Reduced motion |
| --- | --- | --- |
| Section 04 spine | Grows from 0 to full height once when the section enters view. 1.15s, `cubic-bezier(.22,.72,.2,1)` | No animation, full height immediately |
| Hero aura | The tint behind the section 01 headline drifts, 26s, `ease-in-out`, alternating, infinite | Holds still |
| Section 04 show all | The chevron turns 180 degrees in 180ms `ease`. The rows appear without a transition | No change needed |
| Sections 02, 03, 05, 06, 07 | No motion drawn. If one is added, keep it to a single property, under 1.2s, and honour reduced motion the same way | - |

Both animations are decoration: with reduced motion on, the spine is simply full height and the aura is still, with no layout change.

## Responsive and Arabic

- **Breakpoints in the mockups:** section 02 at 980px and 620px; section 03 at 1199px and 699px; sections 05, 06 and 07 at 1099px and 699px. The 768 and 390 stills fall inside those bands.
- **Section 03:** at 768 the branch cards go to two columns and the calendar panel scales inside its frame; at 390 the cards go to one column and the panels scale to the card width.
- **Section 05:** at 768 the headline block goes above the record and the money lane narrows to 280px; at 390 the lanes stack, each event followed by its money line, the spine removed and the lane labels hidden.
- **Section 06:** at 768 the headline and lead stack above the figure; at 390 the three local company boxes go to one column and the endpoint line runs down instead of across.
- **Section 07:** at 768 the complaint and answer stack and the CTA block goes to one column; at 390 the plus goes, the answers drop to 19px and the CTA headline to 31px.
- **Section 04:** at 768 the three columns hold, the spine narrows to 64px and the mark lane to 280px, and the labels drop to 23px. At 390 the spine and the lane labels go and every row stacks: event name, event line, then the money line under a hairline. These two widths are specified here, not drawn.
- **Arabic mirroring:** every grid is written in start and end, never left and right. The Arabic still is the source: the spine sits on the money side, the eyebrow dot and the plus move to the other edge, and numerals stay Latin. Arabic takes no letter-spacing except the eyebrow.

Build the Arabic layout first and mirror it. Every mockup was approved in Arabic before English, and the Arabic still is the reference when the two disagree.

---

## 01 — The hero

**Idea.** Say what the product is in one line and show the workspace once, at scale. Nothing else competes with it.

**How it is built.** Nav on a hairline, then two headline lines, one lead paragraph capped at 620px, two actions, and three capability chips. The workspace panel sits below at full bleed, in its own chrome, and runs to the page edge.

**Responsive.** At 768 the nav collapses to the wordmark, the headline and lead take the full width, and the panel runs full width under the text. At 390 the actions stack and the chips wrap to two rows.

**Motion.** The aura behind the headline drifts, 26s, alternating. Nothing else moves.

**Note.** The nav carries a Plans item in both languages. Pricing is parked, so this slot is the one thing in the still that is not decided: keep the nav rhythm, but no pricing page is built from this mockup.

**Arabic.** أسطولك وفروعك، في منصة واحدة لإدارة التأجير.

اجمع الحجوزات وتشغيل الأسطول والمتابعة المالية في مساحة عمل واحدة، سواء كنت تدير شركة تأجير مستقلة أو تنسّق العمل مع شبكة من الشركات المحلية.

- Actions: إنشاء حساب، شاهد كيف يعمل
- Chips: المبيعات والتشغيل والمالية، الفروع وشبكات الشركات، واجهة عربية وإنجليزية
- Nav: المنصة، شبكات الشركات، التكاملات، الباقات، الأسئلة الشائعة، تسجيل الدخول، إنشاء حساب

**English.** Your fleet. Your branches. One connected rental platform.

Bring bookings, fleet operations, and financial tracking into one workspace, whether you run an independent rental company or coordinate a network of local partners.

- Actions: Create account, See how it works
- Chips: Sales, operations & finance, Branches & company networks, English & Arabic interface
- Nav: Platform, Company networks, Integrations, Plans, FAQ, Log in, Create account

**Stills.** `01-hero/01-hero-ar-1440.png`, `-768`, `-390`; `01-hero/01-hero-en-1440.png`, `-768`, `-390`.

## 02 — The problem

**Idea.** Show the three places a rental company keeps its truth today, then name the four things that break because of it.

**How it is built.** Eyebrow, headline, one lead, then three overlapping artefacts (a spreadsheet, a WhatsApp thread, a paper contract) fanned across the width, a single caption line, then four problem points on a two-column grid divided by hairlines. The artefacts are drawn, not screenshots of the product.

**Responsive.** At 768 the artefacts stop rotating and wrap, the points go to two columns with the outer padding removed. At 390 the artefacts stack in one column and the points go to one column.

**Motion.** None.

**Arabic.** جداول الإكسل والواتساب والعقود الورقية لا تدير شركة تأجير.

تعاني أغلب شركات تأجير السيارات من تشتت البيانات بين جداول الإكسل ورسائل الواتساب ودفاتر الحسابات، فتُسجَّل المعلومة أكثر من مرة ولا تتفق الأماكن مع بعضها.

- Caption: نفس السيارة، وعدان، وثلاثة أماكن لا تعرف بعضها.
- تضارب في الحجوزات: تُؤجَّر السيارة في وقت غير متاح، ولا يظهر التعارض إلا عند وصول العميل.
- لا أحد يعرف حالة السيارة الحقيقية: متاحة، مؤجَّرة، محجوزة، في الصيانة، أو منقولة لفرع آخر: الإجابة في رأس شخص واحد.
- تأخير في إصدار العقود والفواتير: إصدار العقد والفاتورة ثم متابعة المستحقات والدفعات يتوقف على الأوراق.
- غياب الرؤية لأرباح كل فرع: مصروفات وأرباح كل فرع غير واضحة، خاصة مع أكثر من دولة وعملة.

**English.** Excel, WhatsApp and paper contracts do not run a rental company.

Most rental companies keep the truth of the fleet in spreadsheets, chat threads and paper ledgers. The same information is entered more than once, and no two places agree.

- Caption: Same car, two promises, three places that never talk to each other.
- Bookings collide: A car is rented for a time it is not available, and nobody notices until the customer is at the counter.
- Nobody knows a car's status: Available, rented, reserved, in maintenance, or moved to another branch: the answer sits in one person's head.
- Contracts and invoices come late: Issuing the contract and the invoice, then chasing payments and dues, waits on paper.
- No clear profit per branch: Expenses and profit per branch stay unclear, especially with more than one country and currency.

**Stills.** `02-problem/02-problem-ar-1440.png`, `-768`, `-390`; `02-problem/02-problem-en-1440.png`, `-768`, `-390`.

## 03 — Branches

**Idea.** Show that a branch is a record of its own: its calendar, its currency, its cars, its people.

**How it is built.** Eyebrow, headline, three branch cards with car and rental counts, then a branch calendar panel at full width, then two more panels: a vehicle record and a fleet movement list, each with its own caption line.

**Responsive.** At 768 the branch cards go to two columns and the calendar panel scales down inside its frame. At 390 the cards go to one column and the panels scale to the card width.

**Motion.** None.

**Note.** The two languages carry different copy here: Arabic runs the headline and six one-line facts, English runs the headline, a lead and the branch cards. Both are approved; keep each language as written.

**Arabic.** لكل فرع تقويمه الخاص.

- كل فرع في دولته وعملته.
- كل فرع يسعّر بعملته.
- الصلاحيات على مستوى الشركة أو الفرع.
- كل سيارة مسجّلة على فرعها.
- التأمين والفحص والصيانة على سجل السيارة.
- السيارات تُرسل وتُستلم بين الفروع.

**English.** Pick a branch, and the system follows it.

Each branch is its own record: its currency, its working hours, its cars, its people and its calendar. Choose one and the screen below becomes that branch.

- Eyebrow: Branches & vehicles

**Stills.** `03-branches/03-branches-ar-1440.png`, `-768`, `-390`; `03-branches/03-branches-en-1440.png`, `-768`, `-390`.

## 04 — The comparison

**Idea.** Put what a rental system covers next to what the company needs, on one spine, and mark the difference honestly.

**How it is built.** Eyebrow, two-line headline, a legend with two marks, then a table: four groups of rows in the copy lane, a 232px green spine running the full height between them, and a 200px mark lane carrying a white tick for Revix and a grey tick or a cross for other systems. Rows that are the same on both sides are hidden behind a show-all control at the end.

**Responsive.** At 768 the spine narrows to 64px and the marks to 280px. At 390 the spine and the lane labels go and every row stacks with its mark. Not drawn; see the note.

**Motion.** The spine grows once from the top in 1.15s. The show-all chevron turns in 180ms.

**Note.** Group 05, Only here, has nine rows and carries the integration work in full: the per-company key and endpoint, the booking API, and the published car. Groups 01 to 04 keep only rows that are genuinely shared. This section was approved at 1440 only: the folder holds the open state and the collapsed state at 1440 and the spine motion clip. The two narrower widths are specified above and were not drawn.

**Arabic.** أنظمة التأجير تغطي التأجير. هذا النظام يغطي الشركة.

- Eyebrow: المال
- Legend: ريفكس، أنظمة أخرى
- Show all: عرض الكل، عرض أقل
- 01 العقود والتوقيع: عقد يُفتح على سيارة وعميل / توقيع العميل على الشاشة / تمديد العقد بالأيام وإعادة التسعير
- 02 المال: فاتورة بتاريخ استحقاق ورصيد متبقٍ ومتأخرة / سندات قبض ودفع ومرتجع / دليل حسابات ودفتر يومية / حسابات بنكية وبطاقات / طرق الدفع تُسجَّل على الفاتورة والسند
- 03 الفروع والتسعير والأسطول: تقويم لكل فرع / قائمة أسعار لكل فرع / صيانة وفحص وتأمين على سجل السيارة / فروع في أكثر من دولة، كل فرع بعمله
- 04 الصلاحيات وأين يعمل: صلاحيات موظف على مستوى الشركة أو الفرع / يعمل على المتصفح دون تثبيت
- عندنا فقط: موقع إلكتروني لكل شركة أم. / واجهة برمجية للحجز تتيح للمواقع الشريكة البيع من الإتاحة الحقيقية. / لكل شركة مفتاح واند بوينت خاص بها، فتظهر عربياتها على مواقع الحجز العالمية. / السيارة تظهر على المواقع بصورها وسعرها وإضافاتها والواتساب، مع التسليم والاستلام. / بيانات الموديل تُدخل مرة واحدة، فتُطبق تلقائيًا على كل سيارة من نفس الموديل والفئة. / الحجز يصل من أي قناة، ويُحوّل إلى عقد إيجار يوم التسليم. / أمر الشراء يُستلم كسيارة في الأسطول، سيارة سيارة. / شركة أم تحتها شركات محلية، لكل منها فروعها وموظفوها وصلاحياتها، وكلها تعمل كشركة واحدة. / السيارة المنقولة إلى فرع آخر تصل بسجل كل حركة مرّت بها.

**English.** Rental software covers the rental. This covers the company.

- Eyebrow: Money
- Legend: Revix, Other systems
- Show all: Show all, Show less
- 01 Contracts and signing: A contract opened on a vehicle and a customer / The customer signs on the screen / Extension by days with repricing
- 02 The money: An invoice with due date, remaining balance and overdue / Receipts, payments and refund vouchers / Chart of accounts and general ledger / Bank accounts and cards / Payment methods recorded on the invoice and the voucher
- 03 Branches, pricing and the fleet: A calendar per branch / A price list per branch / Maintenance, inspection and insurance on the vehicle record / Branches in more than one country, each pricing in its own currency
- 04 Access and where it runs: Staff permissions company-wide or per branch / Runs in the browser with nothing to install
- Only here: A website for each parent company. / A booking API that lets partner sites sell from live availability. / Each company gets its own API key and endpoint, so its cars appear on the global booking sites. / The car is published with its photos, price, extras and WhatsApp contact, delivery and collection included. / Model data is entered once and applies automatically to every car of the same model and variant. / A booking arrives from any channel and becomes a rental contract on the delivery day. / A purchase order received into the fleet vehicle by vehicle. / A parent company with local companies under it, each with its own branches, employees and roles, all working as one company. / A car moved to another branch arriving with every movement it has made.

**Stills.** `04-comparison/04-comparison-ar-1440.png` (open), `04-comparison-ar-1440-collapsed.png`, `04-comparison-ar-spine-motion.mp4`; `04-comparison-en-1440.png` (open), `04-comparison-en-1440-collapsed.png`.

## 05 — The vehicle file and the money

**Idea.** Make one idea carry the section: everything that happens to a car is written on its file, and the money it produces is posted beside it.

**How it is built.** A narrow weighted headline block on the far inline start, then one vertical record. Two lanes: the event lane and the money lane, with a single spine between them that thickens where money is posted. Eight rows from the purchase order to the car moved to another branch, then the file itself, then one green ledger block under the record. No band, no legend of stops.

**Responsive.** At 768 the headline block goes above the record and the money lane narrows to 280px. At 390 the lanes stack: each event, then its money line, with the spine removed and the lane labels hidden.

**Motion.** None.

**Note.** No amounts and no prices appear in this section. The money lane names what is posted, never a figure.

**Arabic.** ملف السيارة هو الملف المالي.

من أمر الشراء إلى آخر فاتورة: كل ما يحدث للسيارة يُكتب على الملف، وكل ما يدفعه المال يُقيَّد عليه.

- Eyebrow: السيارة والمال. Link: كيف يشتغل الملف
- Lane labels: ما يحدث للسيارة، المال على الملف
- 01 أمر الشراء: يُستلم في الأسطول سيارة سيارة. / فاتورة شراء: بحالات موافقة.
- 02 ملف السيارة: يُفتح بمستنداته وفرعه.
- 03 التأمين والفحص: مواعيدهما على السجل.
- 04 الصيانة: كل عملية تُكتب على السجل نفسه.
- 05 عقد الإيجار: السيارة تخرج بعقد وترجع إلى الملف. / فاتورة إيجار: بتاريخ استحقاق ورصيد متبقٍ ومتأخرة.
- 06 السداد: قبض أو مرتجع على الفاتورة. / سند قبض: أو سند مرتجع على الفاتورة نفسها.
- 07 فرع آخر: السيارة تنتقل، والسجل ينتقل معها.
- الملف نفسه: كل قيد يُكتب على الملف مرة واحدة، ويظهر في الفواتير وفي الحسابات.
- البنوك والنقدية: حسابات وخزائن، ودليل حسابات ودفتر يومية خلف كل قيد.

**English.** The car's file is the money file.

From the purchase order to the last invoice: everything that happens to the car is written on the file, and everything the money pays is posted to it.

- Eyebrow: The car and the money. Link: How the file works
- Lane labels: What happens to the car, The money on the file
- 01 Purchase order: Received into the fleet one car at a time. / Purchase invoice: With its approval states.
- 02 The car's file: Opened with its documents and its branch.
- 03 Insurance and inspection: Their dates sit on the record.
- 04 Maintenance: Every job written on the same record.
- 05 Rental contract: The car leaves on a contract and comes back to the file. / Rent invoice: With a due date, a remaining balance and overdue.
- 06 Settlement: A receipt or a refund against the invoice. / Receipt: Or a refund voucher on the same invoice.
- 07 Another branch: The car moves and the record moves with it.
- The file itself: Every entry is written once and shows in the invoices and in the accounts.
- Banks and cash: Bank accounts and cash boxes, and the chart of accounts and ledger behind every entry.

**Stills.** `05-vehicle-file/05-vehicle-file-ar-1440.png`, `-768`, `-390`; `05-vehicle-file/05-vehicle-file-en-1440.png`, `-768`, `-390`.

## 06 — The network and access

**Idea.** Show the company structure as one figure: a parent, its local companies, and one endpoint that puts every company's cars on the global site.

**How it is built.** Eyebrow, two-line headline, one lead, then one figure: a parent bar at the top, a stem down to three local company boxes, each listing its branches, staff and permissions, a dashed line labelled with the per-company endpoint running to a global site box, and two facts underneath the figure.

**Responsive.** At 768 the headline and lead stack above the figure and the two facts stack. At 390 the local company boxes go to one column and the endpoint line runs down instead of across.

**Motion.** None.

**Arabic.** شركة أم تحتها شركات محلية. كلها شركة واحدة.

كل شركة محلية لها فروعها وموظفوها وصلاحياتها، وتعمل تحت الشركة الأم.

- Eyebrow: الشبكة والصلاحيات
- الشركة الأم: الشركات المحلية تحتها، وعلى نظام واحد.
- كل شركة محلية: فروعها، موظفوها، صلاحياتها.
- اندبوينت لكل شركة ← الموقع العالمي: سيارات كل شركة تظهر عليه وتُحجز منه.
- الشركة الشريكة بالطريقة نفسها: موقعها وعملاؤها على النظام نفسه.
- الصلاحيات تُضبط على مستوى الشركة أو الفرع.

**English.** A parent company with local companies under it. One company.

Each local company keeps its own branches, its own staff and its own permissions, under the parent.

- Eyebrow: The network and access
- The parent company: The local companies sit under it, on one system.
- Each local company: Its branches, its staff, its permissions.
- An endpoint for every company, to the global site: Each company's cars appear on it and are booked from it.
- A partner company works the same way: its own website, its own customers, the same system.
- Permissions are set company-wide or per branch.

**Stills.** `06-network/06-network-ar-1440.png`, `-768`, `-390`; `06-network/06-network-en-1440.png`, `-768`, `-390`.

## 07 — The close

**Idea.** Answer the five complaints from section 02 one by one, take the four questions a buyer actually asks, and end on one action.

**How it is built.** Eyebrow, two-line headline, one lead, then five rows: the complaint in secondary type above, the answer in 25px green at the inline start. Then a four-item FAQ with a green plus. Then one dark green block holding the closing headline, a sub line, a button and the footer inside it.

**Responsive.** At 768 the complaint and answer stack and the CTA block goes to one column. At 390 the plus goes, the answers drop to 19px and the CTA headline to 31px.

**Motion.** None.

**Note.** The FAQ answers are written in Egyptian Arabic in the Arabic still, while the rest of the page is Modern Standard Arabic. That is how the still was approved.

**Arabic.** الشكوى واحدة. والنظام واحد.

خمسة أشياء تتكرر في كل شركة تأجير، وما يفعله النظام في كل واحدة.

- Eyebrow: الخلاصة
- الحجز على واتساب والورق. ← الحجز والعقد والتوقيع على الشاشة، وعقد واحد يفتح على السيارة والعميل.
- الأسطول في ملف إكسل. ← كل سيارة بملفها: مستنداتها، تأمينها وفحصها، صيانتها، وحركاتها بين الفروع.
- الفواتير في دفتر. ← فاتورة وسند وبنك ودليل حسابات، كلها على ملف السيارة نفسه.
- كل فرع بنظامه. ← كل فرع بعملته وتقويمه، وكلها تحت شركة واحدة أو شركة أم.
- التقارير بعد يومين. ← الحجز والفاتورة والرصيد ظاهرين في اللحظة نفسها.
- أسئلة شائعة: النظام بالعربي؟ عربي وإنجليزي، والواجهة كاملة في الاتنين، والفواتير والعقود كذلك. / يشتغل على أكتر من فرع ودولة؟ أيوه. كل فرع بعملته وتقويمه، والشركات المحلية كلها تحت شركة أم واحدة. / فيه ربط بمواقع الحجز؟ أيوه. لكل شركة مفتاح واندبوينت، وعربياتها تظهر على مواقع الحجز العالمية وتُحجز منها. / إيه اللي محتاجينه عشان نبدأ؟ بيانات الفروع والسيارات وقائمة الأسعار، وفريقك. الباقي بيتظبط على النظام.
- CTA: احجز عرض على نظامك. / عرض على النظام، وعلى بيانات شركتك. / احجز عرض
- Footer: © 2026 ريفكس. كل الحقوق محفوظة.

**English.** The complaint is the same. The system is one.

Five things every rental company repeats, and what the system does with each.

- Eyebrow: In short
- Bookings on WhatsApp and paper. ← The booking, the contract and the signature on screen, on one contract opened on a car and a customer.
- The fleet in an Excel file. ← Every car with its file: documents, insurance and inspection, maintenance, and its movements between branches.
- Invoices in a notebook. ← Invoice, voucher, bank and chart of accounts, all on the car's own file.
- Every branch on its own system. ← Every branch in its own currency and its own calendar, under one company or one parent company.
- Reports two days later. ← The booking, the invoice and the balance, in the same moment.
- Questions: Is the system in Arabic? Arabic and English, the whole interface in both, contracts and invoices included. / Does it work across branches and countries? Yes. Every branch in its own currency and calendar, and the local companies under one parent company. / Does it connect to booking sites? Yes. Every company gets its own key and endpoint, and its cars appear on the global booking sites and are booked there. / What do we need to start? Your branches, your cars and your price list, and your team. The rest is set up in the system.
- CTA: Book a demo on your own system. / On the system, on your company's data. / Book a demo
- Footer: © 2026 Revix. All rights reserved.

**Stills.** `07-close/07-close-ar-1440.png`, `-768`, `-390`; `07-close/07-close-en-1440.png`, `-768`, `-390`.

---

## Status

Checked 10 Dec 2026 against the stills the owner approved.

- Sections 01 to 04 are signed off.
- Sections 05, 06 and 07 were sent to him and are waiting on his word, so treat those three as current drafts, not final.
- Section 04 exists at 1440 only, in two states, plus a motion clip of the spine.
- The hero nav still carries a Plans item; pricing is parked and that slot is undecided.
- Nothing in this folder is built. No Revix code was touched.
