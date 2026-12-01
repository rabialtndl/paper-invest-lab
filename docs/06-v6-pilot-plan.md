# V6 — Pilot Experiment Plan & Execution Kit

Nov 25, 2026 · @raltunda

## Summary

**Hypothesis under test:** beginners make better investment decisions when they record a short reason before each virtual purchase and later receive educational feedback about *that* decision.

**The revised experiment in one screen:**

|  | V5 plan | V6 plan (what to run) |
| --- | --- | --- |
| People | 18 | **Recruit 22, expect \~18 to finish** |
| Assignment | Random | **Matched pairs, then a coin flip inside each pair**; friends kept in the same group |
| Group B | Weekly portfolio updates only | **Fair comparison:** same number of messages, same concepts taught as **generic lessons** (what a "simulator + lessons" app already offers), plus weekly updates |
| Main learning measure | "Did they apply the lesson in the next purchase?" (self-report) | **A short decision exercise on fictional companies at the start and end, scored blind** by someone who doesn't know the groups; next-purchase checks kept as a second measure |
| Length | 14 days | **14 active days + a 7-day silent week** (no messages) to see who keeps going on their own |
| Feedback triggers | ±8% moves, earnings | **±5% from purchase price, next-day question, day 7 and 14 reviews, every sale.** Earnings dropped: few companies report inside a December window |
| Reminders | Not defined | **Identical, minimal schedule for both groups**; actions that happen without a reminder are counted separately |

**What this pilot can and cannot tell you.** It can show whether beginners *do* the behaviour (record reasons, read feedback, come back), whether feedback changes a later decision, and what it costs you to produce. With 9 people per group it **cannot prove** that A learns more than B. A difference is a signal worth building on only if it is large, shows up in most pairs, and matches what people did, not just what they said.

**Effort:** about 77 hours for one person over \~6 weeks (Section 6), or \~60 with the safe shortcuts listed.

**Constraints respected:** no code or app, free tools only (Google Forms, Sheets, WhatsApp Business), no real money, no personalised advice; all lessons are general education applied to the participant's own virtual decision.

## 1. Challenging the V5 design

| Question | Honest answer | Change made |
| --- | --- | --- |
| **Is 18 enough?** | Enough to see whether people *do* the behaviour and to hear why. Qualitative studies often reach repeating themes after 10–15 interviews. **Not enough** to show that A learns more than B, unless the difference is very large | Treat it as a **pilot with a directional comparison**. Recruit 22 because 15–20% usually drop out of unpaid studies \[Assumption\] |
| **Is random assignment right?** | Yes in principle, but with 9 per group, pure chance can put most of the stronger people in one group | **Matched pairs:** rank everyone by baseline score and experience, pair neighbours, flip a coin inside each pair. Every A person has a similar B person to compare with |
| **Are the groups comparable?** | Not in V5. A got personal messages; B got a weekly summary. Any difference could come from **more attention**, not better feedback | B gets **the same number of messages on the same days**, teaching the same concepts in general form. Now the comparison is "own-decision feedback" vs "what existing sim + lesson apps do" (V4) |
| **Contamination?** | Friends from the same school will compare messages | Ask "Who else in the study do you know?" and put friend clusters **in the same group** (keep pairs balanced around them). Use 1-to-1 chats only, never a group chat |
| **Is two weeks enough?** | Enough for 2–4 purchases and 3–6 reviews per person: one learning cycle. **Not enough** for habits, retention or earnings seasons | Keep 14 active days. Add a **silent week (days 15–21)**: the form stays open, no messages. Who still trades on their own is the most honest return signal you can get cheaply |
| **Is "applied the lesson in the next purchase" reliable?** | Weak on its own: few purchases per person; the next company may not need the concept; self-report invites people to tell you what you want to hear | **Primary measure: a decision exercise** on 2 fictional company cards at day 0 and day 14 (different but equal versions), scored with a fixed rubric by **someone who doesn't know the groups**. The next-purchase question ("What did you look at before buying?") stays as a second measure, asked of both groups |
| **Will reviews actually fire?** | ±8% moves may not happen for every stock in two weeks | Lower the trigger to ±5% from purchase price; add guaranteed moments (next day, day 7, day 14, every sale); include a few more volatile stocks in the list |

&#91;embedded content: revised experiment design\]

### What could make the results misleading

| Risk | Why it misleads | Protection |
| --- | --- | --- |
| **Your enthusiasm** | You wrote the idea and the reviews; you'll want A to win, and it can leak into tone and scoring | Same tone rules for both groups; blind scoring by a helper; pre-decide go/stop thresholds (Section 5) before day 0 |
| **Human reviews beat future AI** | A thoughtful person writes better feedback than the product will | Use a fixed template; draft with AI, edit lightly; record minutes per review. If good reviews need heavy human judgement, that's a finding |
| **Polite friends** | People you know will say it's useful | Weight behaviour over opinion; recruit at least half outside your direct circle; ask about specific moments, not general liking |
| **Market direction** | A falling market makes everyone unhappy; a rising one makes everyone feel smart | Both groups face the same market; always compare A vs B, never A against expectations |
| **Reminder effects** | Daily nudges create activity that won't exist in an app | Identical, minimal reminders; count actions not within 3 hours after a message separately |
| **Finance students** | Some "beginners" already know the concepts | Screen out anyone who has traded real stocks for more than a year; check baseline scores |
| **Uneven drop-out** | If bored A people quit, the remaining A people look better | Report results for everyone who started, and note who left and why |

### Measure more than learning

- **Effort:** seconds per purchase form; did people pick reasons just to get past the question?
- **Emotion:** did any review feel judgmental, preachy or repetitive?
- **Honesty:** were reasons real ("a friend told me") or polished?
- **Your cost:** minutes per review, reviews per day, what was hard to write. This decides whether an AI can do it.
- **Possible harm:** did anyone become overconfident or want to trade real money right away? A learning product should not push that.
- **What people asked:** unprompted questions show what the product should answer.
- **Willingness to continue:** sign-up for the beta and referrals, counted as behaviour.

## 2. The participant experience

**What the participant uses:** a WhatsApp chat with you, one **Trade form** (Google Form, bookmarked on their phone), one **view-only portfolio sheet** updated every evening, and a **Company booklet** (one page per company). Nothing to install.

### The game rules (same for everyone)

| Rule | Value | Why |
| --- | --- | --- |
| Starting money | 100,000 virtual TL | Round, easy to reason about |
| What you can buy | 12 real Borsa İstanbul companies from different sectors | Enough choice; small enough to prepare cards for |
| How to trade | Submit the Trade form any time | No app needed |
| Price you get | **The day's closing price.** Forms sent after 18:00 or on non-trading days use the next close | One price per day = one manual update per day |
| Minimum trade | 5,000 TL; whole shares only | Prevents dozens of tiny trades |
| Cost | 0.2% of each trade | Makes trading feel real; teaches that churn costs |
| Cash | Earns nothing; the sheet shows what a deposit would have earned | The Turkish benchmark every investment must beat |
| Limits | None on concentration | Putting 60% in one stock is a decision worth reviewing, not something to block |

### Step by step

| Moment | What the participant experiences | Group A only | Group B only |
| --- | --- | --- | --- |
| **Before (days −10 to −1)** | Sees the recruitment message → 2-minute sign-up form (screening + consent) → WhatsApp welcome from your study number; saves the number → **baseline (15 min):** 8-question quiz + one decision exercise on 2 fictional companies | — | — |
| **Day 1, 09:00** | Onboarding message: rules in 6 lines, three links (Trade form, my portfolio, Company booklet), "make your first investment by tomorrow evening" | Told: "Each time you buy, you'll tap a few reasons. It takes \~20 seconds." | Told: "Each week you'll get short lessons and a portfolio update." |
| **First investment** | Opens the booklet, reads 1–3 companies, opens the form: participant code, company, buy/sell, amount, and "What did you look at before deciding?" (checkboxes) | **Reason screen:** why (pick 1–2), what you expect, how long, optional one sentence, confidence 1–5 | No reason questions |
| **That evening, 19:00** | Confirmation: "Bought 50 shares of X at 120.40 TL (6,020 TL). Cost 12 TL. Cash left 93,968 TL." | — | — |
| **Next day, 19:00** | One message | **One question:** "What would make you change your mind about X?" | **One generic tip** on the same topic ("How investors decide when to change their mind") |
| **Feedback moments** | Messages arrive at 19:00, at most one per day | **Review of their own decision** when a holding moves ±5% from purchase, on day 7, on day 14 and after each sale: what happened → one question → explanation tied to their reason → one concept | **Generic lesson** on the same days, same concept, using a fictional example; plus portfolio update on days 7 and 14 |
| **Later investments** | Same form; the booklet and daily sheet are always available | Same reason screen. Reviews quote earlier reasons and saved rules | Same form without reasons |
| **Day 14** | "Last active day." Links to **final quiz + decision exercise + questionnaire** (20 min) | Questionnaire includes questions about reviews | Questionnaire includes questions about lessons |
| **Days 15–21 (silent)** | No messages from you. Form and sheet stay open; trades still execute | — | — |
| **Days 22–25** | 20-minute exit interview (call or in person), then a thank-you and a personal summary of their decisions | — | Shown one example review and asked to compare |

**Beginner-friendliness rules:** no jargon without a plain explanation; every message under \~120 words; one action per message; nothing required outside the 19:00 message except trading when they want to; a participant can always reply "?" and get a plain answer within a day.

**Incentive \[Recommendation\]:** a small, equal thank-you (e.g. a coffee voucher) for completing the day-14 tasks and the interview, not tied to trading activity or results. Paying for activity would fake the return-rate signal.

## 3. Copy-ready materials

Written in English; translate to Turkish before use and keep the wording identical across groups wherever possible. Text in \[brackets\] is filled in per person.

### M1. Recruitment message

> **Want to learn investing without risking a single lira?**
>
> I'm running a 2-week study on how beginners learn to invest. You get **100,000 virtual TL** to invest in real Borsa İstanbul companies, short explanations about the companies, and messages that help you learn as you go.
>
> • For: anyone 18+ who has never invested, or only a little • Time: \~5 minutes on most days, plus 15 min at the start, 20 min at the end and a 20-min chat afterwards • Everything happens on WhatsApp and Google Forms; no app, no real money • Dates: \[start date\] – \[end date\] • Thank-you: \[coffee voucher\] for completing the study
>
> Sign up in 2 minutes: \[sign-up form link\]. Spots are limited to 22.
>
> This is a learning study, not investment advice, and nobody will ask you for money.

**Sign-up form (8 questions):** name; WhatsApp number; age (18+ check); student/working; "Have you ever bought shares, funds or crypto with real money?" (never / under 1 year / more than 1 year: exclude); "How would you rate your investing knowledge?" (1–5); "Who do you know who might join?" (names, optional); consent checkbox linking to M2.

### M2. Participant introduction and consent

> **About the study**
>
> **What it is:** a 2-week study on how beginners learn investing with virtual money. It is run by \[your name\], \[university/team\], as part of a student product project.
>
> **What you'll do:** a 15-minute start-up task, invest virtual money whenever you like for 14 days, read short messages at 19:00, a 20-minute final task, a week where you can keep going if you want, and a 20-minute chat.
>
> **What it is not:** it is not investment advice. Nothing you receive is a recommendation to buy or sell anything with real money. Past or virtual results say nothing about future returns.
>
> **Your data:** we collect your name, WhatsApp number, your virtual trades, your answers and interview notes. They're stored in a private Google Drive, analysed under a code (P01, P02…), used only for this study, and deleted within \[3 months\]. Quotes may be used anonymously. You can leave at any time and ask us to delete your data by messaging "delete".
>
> **Groups:** participants receive slightly different types of messages. You'll learn the details at the end.
>
> ☐ I am 18 or older, I've read this, and I agree to take part.

### M3. Onboarding message (Day 1, 09:00)

> Hi \[name\], welcome! Your code is **\[P07\]**. Here's everything you need:
>
> 1️⃣ **Company booklet:** \[link\]: 12 real companies explained in plain words 2️⃣ **Trade form:** \[link\]: use it to buy or sell. Bookmark it 3️⃣ **My portfolio:** \[link\]: updated every evening
>
> **Your first task:** read a few companies and make your first investment **by tomorrow 18:00**. There's no right answer.
>
> &#91;Group A\] Each time you buy, the form asks why in a few taps (about 20 seconds). Be honest: "a friend told me" is a perfectly good answer. \[Group B\] Over the next two weeks you'll get short lessons and portfolio updates.
>
> I'll message you around 19:00 on most days. Reply "?" anytime if something is unclear.

### M4. Portfolio instructions (pinned message + top of booklet)

> **How the game works** • You start with **100,000 virtual TL**. • Buy or sell with the Trade form. Minimum 5,000 TL per trade, whole shares. • You get **that day's closing price**. Forms after 18:00 or on weekends use the next closing price. • Each trade costs 0.2% (like a real broker). • Cash earns nothing. Your sheet shows what a bank deposit would have earned, to compare. • Your portfolio sheet updates every evening by 20:00: holdings, value, gain/loss, vs the BIST 100 and vs a deposit. • To sell, use the same form and choose "Sell". • Made a mistake? Message me within the same day and I'll cancel it.

### M5. Decision recording template (the Trade form)

**Section 1, both groups:**

| # | Question | Type / options |
| --- | --- | --- |
| 1 | Your code | Short text (P01…P22) |
| 2 | Buy or sell? | Buy / Sell |
| 3 | Company | Dropdown of the 12 companies |
| 4 | Amount | Buy: TL amount (min 5,000). Sell: "all" or number of shares |
| 5 | What did you look at before deciding? | Checkboxes: what the company does · sales growth · profit/margin · debt · price compared to similar companies · price chart · news · someone's opinion · nothing in particular |

**Section 2, Group A only** (a separate copy of the form for group A):

| # | Question | Type / options |
| --- | --- | --- |
| 6 | Why are you buying? (pick 1–2) | I use/know their products · They're growing fast · Looks cheap compared to similar companies · Pays dividends · News or event · Price fell, may bounce back · Price is rising · Someone recommended it · Other |
| 7 | What do you expect to happen? | Sales/profits grow · Price recovers · Steady dividends · I'm not sure |
| 8 | For how long? | Weeks · Months · About a year · Several years |
| 9 | In your own words (optional) | Short text, placeholder: "e.g. Their stores are always crowded" |
| 10 | How confident are you? | 1–5 |
| 11 | If selling: why? | Thesis played out · Thesis broken · Need cash for another idea · Price fell and I'm worried · Took profit · Other |

Use Forms' section logic so Buy shows Q6–10 and Sell shows Q11. Group B's form is identical without Section 2; its Sell path asks only Q1–5.

### M6. Group A feedback templates

Every review follows the same five parts: **what happened (numbers) → one question → wait for the reply (or 24h) → explanation tied to their reason → one concept + neutral close.** Send the question first; send the explanation after they answer, or the next evening if they don't.

**A1. Next-day question** (day after each first purchase of a company)

> Quick one about yesterday (30 sec): you bought **\[company\]** because "\[their reason\]". **What would make you change your mind about it?** Any answer is fine, even "not sure".

**A2. Price-move review** (holding moves ±5% from purchase price)

> **\[Company\] is \[up/down\] \[x\]%** since you bought it on \[date\]. In the same period the BIST 100 moved \[y\]%. Before I explain: **what do you think caused it?**

After the reply:

> Here's what happened: \[one or two sentences: market-wide move or company news\]. You bought it because "\[reason\]". \[Does the move say anything about that reason? Yes/no and why, in one sentence.\]
>
> 📘 **One idea worth knowing: \[concept\].** \[3–4 lines explaining it with this company's own numbers from the booklet.\]
>
> Nothing to do here. Whether to keep, sell or buy more is your call.

**A3. Day 7 and day 14 review**

> **Your week \[1/2\]:** portfolio \[+/−x\]%, BIST 100 \[y\]%, bank deposit \[z\]%. Your decisions so far: \[Company 1: reason → what happened in one line\] · \[Company 2: …\] **One question:** which of your decisions are you most confident in, and why: because of the price, or because of your reason?

After the reply: one paragraph that separates price from reasoning (e.g. "it's up mostly because the whole market rose").

**A4. Sale review**

> You sold **\[company\]** at \[+/−x\]% (\[+/−TL\]). You bought it because "\[reason\]"; you sold because "\[sale reason\]". Three separate things: **Result:** \[gain/loss\]. **Your reason:** \[came true / didn't / not tested yet\]. **Your process:** \[what you checked or skipped, e.g. "debt wasn't checked" or "you wrote down what would change your mind"\]. **Would you buy it again today, knowing what you know now?** If you want, write one rule for yourself and I'll keep it on your sheet.

**Compliance check before sending any A or B message** (tick mentally): no "buy/sell/hold/add" advice · no price prediction · no "good/bad stock" · numbers taken from the booklet or the sheet · under \~120 words per message · one concept only.

### M7. Group B templates (same days as their A partner; see Section 4)

**B1. Next-day tip** (paired with A1)

> Tip of the day (30 sec): **experienced investors often decide in advance what would make them change their mind about a company.** For example, "if sales grow slower than inflation, I'll reconsider." It helps avoid reacting to every price move.

**B2. Generic lesson** (paired with A2, same concept)

> 📘 **Today's idea: \[concept\].** \[3–4 lines with a fictional example company, same length as A's lesson.\] Have a look at your companies in the booklet with this in mind.

**B3. Weekly portfolio update** (days 7 and 14)

> **Your week \[1/2\]:** portfolio \[+/−x\]%, BIST 100 \[y\]%, bank deposit \[z\]%. Holdings: \[Company 1 +x%\], \[Company 2 −y%\]. Your full portfolio: \[sheet link\].

**B4. After a sale** (paired with A4)

> Sale recorded: \[company\], \[+/−x\]% (\[+/−TL\]). Cash now \[TL\]. 📘 **Idea:** a result is not the same as a good decision. Investors look at whether their original reason came true, not only at the profit.

### M8. Reminder messages

**There are no daily reminders.** The 19:00 messages already keep contact, and daily nudges would create activity that an app could not count on. Both groups get the same reminders:

| When | Who | Message |
| --- | --- | --- |
| Day 2, 12:00 | Only people with no trade yet | "Your 100,000 TL is still waiting 🙂 Pick any company from the booklet; there's no wrong first choice. Form: \[link\]. Closing price today if you submit before 18:00." |
| Day 5, 19:00 | Everyone (attach to that day's message if there is one) | "Your portfolio is updated: \[link\]. Trading is open whenever you like." |
| Day 10, 19:00 | Everyone | Same as day 5 |
| Day 13, 19:00 | Everyone | "Tomorrow is the last active day. If there's anything you want to buy or sell, now's the time. Tomorrow I'll send the final 20-minute task." |
| Day 14, 10:00 | Everyone | "Last day! Final task (20 min): \[link\]. Please complete by day 16. Your thank-you is sent after this and the interview." |
| Day 15 | Everyone | "The active part is over. The form stays open for another week if you want to keep playing. I won't send messages until our interview." |
| Day 16, 12:00 | Only those who haven't finished | "A gentle reminder: the final task (\[link\]) helps the study the most. 20 minutes." |
| Day 21 | Everyone | Interview booking: "Pick a 20-minute slot: \[calendar link\]" |

### M9. Final questionnaire (day 14, Google Form, \~8 minutes; sent with the final test)

| # | Question | Scale |
| --- | --- | --- |
| 1 | How easy was it to take part? | 1 very hard – 5 very easy |
| 2 | How useful were the messages you received for understanding investing? | 1–5 |
| 3 | Which message do you remember best? What did it say? | Text |
| 4 | Did any message change what you did or checked afterwards? If yes, describe it | No / Yes + text |
| 5 | Did any message feel repetitive, judgmental or confusing? | Never / once / several times + text |
| 6 | (A) Answering "why are you buying?" was: | Quick and useful · Quick but pointless · Annoying · Made me think twice |
| 7 | (A) Did you ever pick a reason just to get past the question? | Never / sometimes / often |
| 8 | What do you now check before choosing a company that you didn't check before? | Text |
| 9 | How would you feel if you could no longer receive these messages? | Very disappointed · Somewhat disappointed · Not disappointed |
| 10 | If this became an app, how likely are you to use it in the next month? | 0–10 |
| 11 | Would you pay for it? | No · Only if free · Up to 50 TL/month · 50–100 TL · More |
| 12 | Has this made you want to invest real money soon? | No · Maybe later · Yes, soon |
| 13 | **Leave your email for the beta** (optional) | Email |
| 14 | **Who else would you invite?** Share this link with a friend (optional) | Referral link |

Q13–14 are the closest thing to behaviour in a survey: count them separately from Q9–11.

### M10. Exit interview (20 minutes, days 22–25)

Open with: "There are no right answers. Negative feedback is the most useful thing you can give me."

1. Walk me through your first investment. How did you choose? *(look for: reasons, what they read)*
2. Show me your portfolio sheet. Tell me the story of one decision that went well and one that didn't.
3. Which message do you remember? What did you do after reading it?
4. Was there a moment you thought "oh, I didn't know that"? What triggered it?
5. *(A)* When the form asked why you were buying, what went through your head? *(B)* Did you think about why you were buying? Did anything help you?
6. Did you trade during the silent week? Why or why not?
7. Did anything feel annoying, repetitive or like being graded?
8. If you could keep one thing from these two weeks, what would it be?
9. If this were an app, when would you open it? What would make you stop?
10. *(B, at the end)* Show one anonymised A review. "Would this have been more or less useful to you than what you got? Why?"

Take notes in the interview tab (Section 4) under: moments of learning, friction, emotions, requests, quotes.

### M11. Baseline and final test (15 minutes, both groups)

**Part 1: 8-question quiz** (same at day 0 and day 14; answer key in bold)

1. A company's sales grew 40% in a year when inflation was 45%. Its sales in real terms: **fell** / grew / stayed the same
2. Two similar companies earn the same profit. A has a lot of debt, B has almost none. Interest rates rise. Which profit is more at risk? **A** / B / same
3. A stock trades at 6 times its yearly profit; similar companies at 12. The most careful conclusion: it's a bargain / **it may be cheap, or investors may see a risk** / it will rise
4. Profit margin of 3% means: **the company keeps 3 TL of every 100 TL of sales** / the stock rose 3% / the company grows 3%
5. You put 70% of your money in one stock and it falls 20%. Your portfolio falls about: 20% / **14%** / 7%
6. The whole market fell 4% today and your stock fell 4%. Most likely cause: **market-wide** / company news / nobody knows
7. A stock rose 30% last month. This tells you: it will keep rising / **nothing reliable about next month** / it will fall
8. Your investment made money. That shows your reasoning was right: yes / **not necessarily**

**Part 2: decision exercise.** Version X at day 0 and Y at day 14 for half of each group; the other half gets Y first. Each version has 2 fictional companies on one page (same format as the booklet).

| Version X | Version Y |
| --- | --- |
| **Boğaz Kahve**: coffee chain; sales +60% (inflation 35%); margin 8%; low debt; price 25× profit, similar companies 18× | **Trakya Gıda**: packaged food; sales +55% (inflation 35%); margin 7%; low debt; price 22× profit, similar 16× |
| **Ege Çimento**: cement; sales +30%; margin 15%; debt 5× yearly profit, half in dollars; price 6× profit, similar 10× | **Marmara Lojistik**: shipping and trucks; sales +28%; margin 14%; debt 5× yearly profit, mostly in euros; price 5× profit, similar 9× |

> **Task:** You have 100,000 TL of virtual money. Would you invest in either company? How much in each, and why? What would make you change your mind? (Write 3–6 sentences.)

### M12. Scoring rubric for the decision exercise (0–10)

| Element | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Understands the business | No mention | Says what the company does | — (max 1) |
| Growth vs inflation | Ignores | Mentions growth | Compares growth with inflation |
| Debt / risk | Ignores | Mentions debt | Explains why debt matters (rates, currency) |
| Valuation | Ignores or "cheap = good" | Asks why it is cheap or expensive | — (max 1) |
| Amount and spread | All in one, no reason | Splits, no reason | Explains the amount or keeps some aside |
| Change-my-mind condition | None | Vague ("if it falls") | Concrete, tied to the reason ("if growth falls below inflation") |

**Blind scoring:** copy all answers (day 0 and day 14, both groups) into one shuffled list with random IDs. A helper who doesn't know the groups or which answer is from which day scores them. Score 5 answers yourself as well to check you agree within 1 point.

### M13. Company card template (booklet page) and AI drafting prompt

**Card (one page per company, same layout for all 12):** what the company does (2 sentences) · where the money comes from (1 line) · 4 numbers with one-line meanings: sales growth vs inflation, profit margin, debt compared to yearly profit, price compared to similar companies · one "things to know" line (e.g. "much of its debt is in dollars") · date and source of the numbers (company reports on KAP). No opinions, no "strong/weak" labels.

**Drafting prompt for reviews** (paste into any AI chat with the participant's data):

> You help a beginner learn investing from their own virtual decision. Write in Turkish, under 120 words, friendly and plain. Use only these facts: \[company card\], \[their reason and words\], \[what happened: % move, index move, dates\]. Structure: what happened in numbers → how it relates to their stated reason → one concept explained with this company's numbers. Never recommend buying, selling, holding or adding; never predict prices; never call a stock good or bad. End with: "Ne yapacağın tamamen senin kararın."

Always read and edit the draft; log how many minutes the edit took.

## 4. The manual operating system

### Tools (all free)

| Tool | Used for |
| --- | --- |
| **Google Forms (5)** | Sign-up · Baseline test · Trade form A · Trade form B · Final test + questionnaire |
| **One private master spreadsheet** | All data, calculations, logs |
| **22 view-only participant sheets** | Each person's portfolio; made from one template; each pulls only their own tab from the master with IMPORTRANGE (a built-in formula, no coding) |
| **Google Docs / PDF** | Company booklet (12 cards), lesson library |
| **WhatsApp Business app** on a separate study number | 1-to-1 chats, labels, saved templates. The free app offers labels and quick replies, and broadcast lists only reach contacts who saved your number |
| **Any AI chat** | Drafting reviews with the M13 prompt; always edited by you |
| **Google Calendar booking page** | Interview slots |

**Prices:** Google Sheets' GOOGLEFINANCE formula needs the exchange prefix and ticker together; Google Finance lists BIST shares under "IST" (e.g. TTKOM:IST), and quotes can be delayed by up to 20 minutes. **Test it for your 12 stocks and the BIST 100 one week before launch.** If any return errors, copy the 12 closing prices by hand from a public quote page each evening (about 10 minutes). One closing price per day is all the game needs. This is fine for an internal study; it is not a data source for a product (V1).

### Master spreadsheet: tabs and what goes in them

| Tab | One row per | Columns |
| --- | --- | --- |
| **1 Participants** | Person | Code, name, phone, group, pair no., friend cluster, experience, sign-up date, status (active / dropped + reason) |
| **2 Pairs** | Pair | Pair no., A code, B code, baseline scores, version order (X→Y or Y→X) |
| **3 Prices** | Trading day | Date, 12 closing prices, BIST 100, deposit index (starts at 100; adds the daily share of a fixed annual rate you choose on day 0) |
| **4 Trades** | Form submission | Timestamp, code, buy/sell, company, amount, checked items; A only: reasons, expectation, horizon, own words, confidence, sale reason. **You add:** execution date, price, shares, fee, valid (Y/N) |
| **5 Positions** | Person × company | Shares held, average cost, today's value, % since purchase, **trigger flag (conditional format if ≥ ±5%)**, last review date |
| **6 Daily values** | Person × day | Cash, holdings value, total, % since start, BIST 100 %, deposit % |
| **7 Messages** | Message sent | Date, code, group, type (A1–A4, B1–B4, reminder), concept, paired with, minutes to write, sent at, replied (Y/N), reply time, reply text (summary) |
| **8 Concepts** | Person × concept | Concept, date taught, check answer correct?, **used later?** (next purchase checked it / mentioned in interview / in day-14 exercise) |
| **9 Tests** | Person × time | Quiz score (0–8), decision exercise blind ID, rubric score (0–10) |
| **10 Questionnaire** | Person | Form responses (linked automatically) |
| **11 Interviews** | Person | Notes by heading: learning moments, friction, emotions, requests, best quotes |
| **12 Metrics** | Metric | The Section 5 table, filled from the other tabs |

### The daily loop

&#91;embedded content: daily operating loop · times are estimates\]

### Rules that keep it fair and manageable

1. **Yoking:** whenever an A person gets a message, their B partner gets the matching B message the same evening, on the same concept. Message counts stay equal by design.
2. **Max one feedback message per person per day.** If two triggers hit, send the larger move first and the other the next day.
3. **Same send time (19:00–19:30)** for both groups. Note sending time in tab 7.
4. **Answer questions the same way for both groups:** factual, short, no advice. Log every question in tab 7; they are product research.
5. **Mistakes:** if you enter a wrong price, fix it and tell the person in the next message. Never change results quietly.
6. **Privacy:** names and phone numbers only in tab 1. Everywhere else use codes. Share participant sheets as view-only to their email only.
7. **Labels in WhatsApp:** "A", "B", "Needs reply", "Dropped". Save the M6–M8 templates as quick replies so you only fill the brackets.

### What to prepare once

- **12 company cards** (M13), with numbers from the latest reports on KAP. Choose companies from different sectors and include at least 3 with high debt, 2 with large foreign-currency exposure, 2 with low margins and 2 that tend to move a lot. This way the main concepts can actually come up.
- **A lesson library:** 8 concepts (debt and interest, real vs nominal growth, why cheap can be cheap, concentration, market vs company moves, chasing price, tips and sources, result vs decision). For each, write a base explanation once; for A you add the company's numbers, for B you add a fictional example.

## 5. What success looks like

**Write these thresholds down and share them with your team before day 0.** Changing them after seeing the data is the easiest way to fool yourself. Thresholds are written as "x of 9" because each group has about 9 people; adjust them if drop-outs leave fewer.

### Behaviour: what people did

| Metric | How measured (tab) | Go | Revise | Stop |
| --- | --- | --- | --- | --- |
| **Activation** | First trade within 48h of onboarding (4) | ≥ 16 of 18 | 12–15 | < 12: set-up too hard; fix before judging anything else |
| **First investment completion** | Valid first trade submitted at all (4) | ≥ 17 of 18 | 14–16 | < 14 |
| **Later investments** | Trades after the first, days 1–14; compare A vs B (4) | Median ≥ 2 in A, and A at least 2/3 of B's median | A less than half of B (reasons may be scaring people off trading) | Median 0 in A |
| **Return rate** | Days in week 2 with a trade or reply (4, 7) | ≥ 6 of 9 A people active ≥ 4 days, and A ≥ B | 3–5 of 9 | ≤ 2 of 9 |
| **Unprompted return** | Trades not within 3h after any message, plus **any trade in the silent week** (4) | ≥ 3 of 9 A trade in silent week, and more than B | A = B | No A trades in silent week |
| **Completion** | Final test + interview done (9, 11) | ≥ 16 of 18, and drop-outs balanced between groups | 13–15, or 2+ more drop-outs in A | < 13 |
| **Willingness to record reasoning** | Chips are required, so measure quality: own-words sentence rate; "picked just to pass" (Q7) (4, 10) | Own words on ≥ 40% of A purchases; ≤ 2 of 9 say "often" | 15–39%, or 3 say "often" | < 15% and ≥ 4 say "often" |
| **Reading feedback** | A reviews answered within 24h (7). WhatsApp ticks are unreliable, so replies are the measure | ≥ 70% | 40–69% | < 40% |
| **Applying a learned concept** | (a) Decision exercise gain, scored blind, A vs B partner (9). (b) Taught concepts that later show up in a purchase checkbox, the day-14 exercise or a verified interview story (8) | (a) A gains more in ≥ 7 of 9 pairs **and** (b) ≥ 40% of taught concepts used later | (a) 5–6 pairs, or (b) 20–39% | (a) ≤ 4 pairs **and** (b) < 20% |
| **Beta sign-up** | Email left in Q13; referral used (10) | ≥ 6 of 9 A | 3–5 | ≤ 2 |

### Statements: what people said

| Metric | Source | Go | Weak signal |
| --- | --- | --- | --- |
| Usefulness | Q2 average | A ≥ 4.0 and above B | A ≤ B |
| Specific change story | Q4 + interview, **only counted if it matches their trades** | ≥ 5 of 9 A | ≤ 1 of 9 A |
| Disappointment if gone | Q9 "very disappointed" | ≥ 4 of 9 A | ≤ 1 of 9 A |
| Likely to use the app | Q10 | Median ≥ 7 | Median ≤ 5 |
| Would pay | Q11 | Treat as context only; stated payment intent is unreliable | — |

### Guardrails (things that must not go wrong)

| Check | Warning level |
| --- | --- |
| Felt judged or lectured (Q5, interview) | ≥ 3 of 9 A people → rework tone before building |
| Wants to invest real money "soon" (Q12) much more in A than B | Investigate: the product may be creating overconfidence |
| Your effort per A review | Median > 15 min, or most drafts need rewriting → an AI version will be hard; budget for that |

### Decision rules

| Decision | When |
| --- | --- |
| **Go: build the MVP around this** | Activation and completion pass; reading feedback ≥ 70%; applying concepts passes (a) **or** shows 6 of 9 pairs plus ≥ 5 verified change stories; A ≥ B on unprompted return; no stop flags; no guardrail warnings |
| **Revise and rerun (cheaper second round)** | Engagement passes but learning doesn't → the reviews entertain but don't teach; rewrite the lessons. Learning passes but effort or annoyance is high → keep only the next-day question and the price-move review. Mixed results (5–6 pairs) → rerun with 30 people and the fixes |
| **Stop: don't make this the core experience** | Reading feedback < 40% **and** A no better than B on the exercise (≤ 4 pairs) **and** ≤ 1 verified change story. Learning from your own decisions then becomes a feature, not the product; return to the other V4 differentiators |

**Why this isn't proof.** If decision feedback had no effect at all, A would still beat its partner in 7 or more of 9 pairs about **9% of the time** by pure chance (8 or more: about 2%). With different people and a different market week, results could change. A pass means "strong enough to invest in an MVP and keep measuring", nothing more.

## 6. Workload estimate (one organiser)

All figures are estimates \[Assumption\], based on 22 recruited, 18 finishing, 10 trading days in the 14 active days, and about 8 feedback messages per A person.

&#91;embedded content: estimated hours by task · assumptions in the tables below\]

### Preparation (about 32 hours, spread over 2 weeks)

| Task | Hours |
| --- | --- |
| Company booklet: 12 cards × \~40 min (find numbers on KAP, write, check) | 8 |
| Lesson library: 8 concepts × \~20 min | 2.5 |
| 5 Google Forms with section logic | 2.5 |
| Master spreadsheet + participant template + 22 linked copies | 5 |
| Translate and finalise all materials (M1–M13), decision exercise cards | 4 |
| Recruitment: posts, answering questions, screening, consent follow-up | 5 |
| Baseline test follow-up and pairing | 2 |
| Dry run: 2 friends for 3 days, then fixes | 3 |

### Running (about 28 hours over 14 days: \~2.5 h on trading days, \~20 min on weekends)

| Task | Calculation | Hours |
| --- | --- | --- |
| Fixed daily routine (prices, trades, triggers, sending, sheet check, logging) | 55 min × 10 trading days | 9 |
| **Group A feedback writing** | \~72 messages × \~10 min | **12** |
| Group B matched messages | \~72 × \~2 min | 2.5 |
| Answering participant questions | \~20 min per trading day | 3 |
| Weekends: replies and logging | 4 days × 20 min | 1.5 |

### After (about 17 hours)

| Task | Hours |
| --- | --- |
| Silent-week check (trades still recorded) | 1 |
| 18 interviews × (20 min + 10 min notes) | 9 |
| Blind scoring: prepare the shuffled list (helper scores \~36 answers in \~2 h) | 2 |
| Fill the metrics table, compare pairs, write a 2-page result | 5 |

**Total: about 77 hours of your time across \~6 weeks** (about 2 weeks preparing, 3 weeks running including the silent week, 1 week interviewing and analysing).

### Ways to cut the work without weakening the test

| Shortcut | Saves | Why it's safe |
| --- | --- | --- |
| Use GOOGLEFINANCE for prices if it works for all 12 stocks | \~1.5 h | Same closing prices, less copying |
| Draft company cards with AI from the annual report, then verify every number | \~3 h | Verification keeps accuracy |
| Save all templates as WhatsApp quick replies | \~1.5 h | Same messages, fewer keystrokes |
| Cap A feedback at 6 messages per person (drop the weakest price moves) | \~3 h | Yoking keeps B equal; 6 reviews still give several learning moments |
| Recruit through 2–3 existing communities (a club, a class, a 42 cohort) instead of one by one | \~2 h | Use friend-cluster assignment so contamination stays controlled |
| Shorten interviews to 15 min and drop note-writing by recording (with permission) and skimming | \~3 h | You'll still get the key stories |
| A teammate runs the day-0 tests and pairing, and is the blind scorer | \~4 h off you | Also makes scoring more independent |
| **Don't cut:** the blind scoring, the matched B messages, the silent week, the dry run | — | These protect the result from looking better than it is |

With the safe shortcuts: **about 55–60 hours**.

## 7. Execution checklist

**Start on a Wednesday.** Then the 14 active days hold exactly 10 trading days, and both weekly reviews (days 7 and 14) fall on trading days. Check the dates against exam weeks and the New Year holiday; for example, a start on Wednesday 9 or 16 December 2026 would work if the interviews don't collide with finals.

### Preparation checklist (chronological)

| When | Task | Done |
| --- | --- | --- |
| Day −21 | Write the go/revise/stop thresholds (Section 5) and share them with the team | ☐ |
| Day −21 | Get a study phone number; install WhatsApp Business; set the profile (name, "learning study, no advice") | ☐ |
| Day −20 | Pick 12 companies (sector mix, Section 4 rule); test GOOGLEFINANCE for all 12 and the BIST 100 | ☐ |
| Day −19 to −15 | Write the 12 company cards and the 8-concept lesson library | ☐ |
| Day −16 | Translate M1–M13; build the 5 Forms; build the master sheet and participant template | ☐ |
| Day −15 | Find the blind scorer (a teammate or friend not involved in running the study) | ☐ |
| Day −14 | **Publish recruitment** (M1) in 2–3 communities; answer questions | ☐ |
| Day −12 to −10 | **Dry run** with 2 friends (not participants): one A, one B, 3 days. Time every step; fix the forms | ☐ |
| Day −8 | Close sign-up; screen; send welcome + consent (M2); ask everyone to save the number | ☐ |
| Day −7 to −3 | Baseline test (M11): half get version X, half Y. Chase anyone missing | ☐ |
| Day −2 | Make pairs (similar score and experience), place friend clusters, flip coins; fill tab 2 | ☐ |
| Day −2 | Create 22 participant sheets; share view-only; test each link | ☐ |
| Day −1 | Load quick replies; label chats A/B; check the deposit rate you'll use; final read of every template for advice wording | ☐ |

### Day-by-day schedule

| Day | Weekday | Trading? | What happens | Your extra work |
| --- | --- | --- | --- | --- |
| 1 | Wed | ✓ | 09:00 onboarding (M3 + M4); first trades | Answer setup questions; execute first trades |
| 2 | Thu | ✓ | 12:00 reminder to non-starters; 19:00 A1 next-day questions / B1 tips | First real feedback evening |
| 3 | Fri | ✓ | Normal loop | Check activation: who still hasn't traded? |
| 4 | Sat | — | Replies only | Log; prepare lesson snippets |
| 5 | Sun | — | 19:00 portfolio reminder (everyone) | Short |
| 6 | Mon | ✓ | Normal loop; first ±5% triggers likely | — |
| 7 | Tue | ✓ | **Week-1 review (A3) / update (B3)** to everyone | Busiest evening: \~18 messages |
| 8 | Wed | ✓ | Normal loop | Mid-point check of metrics tab; note problems, don't change the design |
| 9 | Thu | ✓ | Normal loop | — |
| 10 | Fri | ✓ | Normal loop; 19:00 portfolio reminder | — |
| 11 | Sat | — | Replies only | Prepare final-task forms |
| 12 | Sun | — | Replies only | — |
| 13 | Mon | ✓ | 19:00 "tomorrow is the last active day" | — |
| 14 | Tue | ✓ | 10:00 final task (M9 + M11); 19:00 **week-2 review / update** | Busiest day |
| 15 | Wed | ✓ | "Active part over, form stays open"; silent week begins | Keep executing any trades; no messages |
| 16 | Thu | ✓ | Reminder to those without final tasks | Send blind-scoring list to the helper once all are in |
| 17–20 | — | — | Silent | Execute trades only; fill tabs 8–10 |
| 21 | Tue | ✓ | Interview booking | — |
| 22–25 | — | — | Interviews (M10); B people see an A review at the end | \~2.5 h per day |
| 26–28 | — | — | Thank-you + personal decision summary to everyone; metrics; 2-page result | Analysis |

### Everything that must exist before day 1

- [ ] Thresholds document, shared with the team
- [ ] Study WhatsApp number with quick replies for M3, M4, M6, M7, M8
- [ ] Company booklet (12 cards) + lesson library (8 concepts)
- [ ] Sign-up form, Baseline test form, Trade form A, Trade form B, Final form
- [ ] Master spreadsheet (12 tabs) + 22 participant sheets, links tested
- [ ] Pairs table with group, pair, test version order
- [ ] AI drafting prompt (M13) tested on 3 dry-run cases
- [ ] Consent recorded for every participant
- [ ] Blind scorer confirmed
- [ ] Interview calendar booking page

### The biggest risks

| Risk | Likelihood | Effect | What to do |
| --- | --- | --- | --- |
| **Your own bias** (you want A to win) | High | Results look better than they are | Fixed thresholds, matched B messages, blind scoring, report every drop-out |
| **Low activation** (people sign up but don't trade) | Medium | Nothing to review; test fails for the wrong reason | Day-2 reminder; 15-min baseline signals commitment; easy first step |
| **Too few feedback moments** (calm market) | Medium | A gets little feedback; nothing to learn from | Guaranteed moments (next day, days 7/14, sales); volatile stocks in the list |
| **You burn out** around day 7 | Medium | Late, sloppy feedback | Cap at 6 A reviews per person; templates; a teammate covers 2 evenings |
| **Contamination** between friends | Medium | B learns A's approach | Friend clusters in one group; ask in the interview |
| **Advice-like wording** slips in | Low–medium | Legal and ethical problem (V4: SPK rules) | Compliance check on every message; the second reader on A messages in week 1 |
| **Wrong price or calculation** | Medium | Lost trust | Daily sheet check; correct openly |

### The evidence to look for before building an MVP

Build only if, at the end, you can point to all of these **in the data, not in your impression**:

1. **People do it without being chased:** ≥ 16 of 18 made a first trade within 48h, and ≥ 3 of 9 A people traded during the silent week.
2. **People read and respond to feedback:** ≥ 70% of A reviews got a reply within 24h.
3. **Reasons are real, not box-ticking:** own words on ≥ 40% of A purchases; few say they picked reasons just to get past the form.
4. **Feedback changed later decisions:** A gained more than their B partner on the blind-scored exercise in ≥ 7 of 9 pairs, **and** ≥ 40% of taught concepts show up in later choices.
5. **People can tell you a specific moment** where a review changed what they checked, and their trade records confirm it (≥ 5 of 9 A).
6. **It beats the existing alternative:** A ≥ B on usefulness, return and learning. If B (simulator + generic lessons) does as well, the market already offers your product.
7. **It can be produced by an AI:** median ≤ 12 minutes per review, most AI drafts needed only light edits, and you can write down the rules you used to pick concepts.
8. **No harm signals:** few felt judged; A doesn't show more "invest real money soon" overconfidence than B.

If 1–3 pass but 4–6 don't, you have an engaging journaling feature, not a learning product. If 4–6 pass but 1–3 don't, it works but asks too much. Either way, revise and rerun before building.
