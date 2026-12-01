# V4 — Product Direction Reset: Virtual Stock Market & Investment Learning App

2026-11-25 · @raltunda

## Summary

**The product is a personal practice account for investing: real companies, delayed real prices, virtual money, and an AI coach that helps you understand why each decision worked or failed. Competition is out of the core.**

The honest market picture is harder than in V1. "Simulator + lessons + AI coach" is now a crowded pattern:

- Turkish brokers such as QNB Invest already offer free demo accounts with real market data ([App Store](https://apps.apple.com/app/id1565042541)).

- Finelo, Finademy, UseFinLit, Finio, Nevlin and Financebro (which ships in Turkish) all combine lessons, simulated trading and an AI assistant.

A new app cannot win on features. It has to win on **one sharp idea done better than anyone else**.

**Recommended sharp idea: "learn from your own decisions".** Every virtual investment starts with a short thesis ("why I'm buying"). The app checks that thesis against what actually happened, weeks later, and turns the gap into a lesson. Returns are always shown against inflation and the deposit rate, which is the comparison Turkish savers actually face.

| From earlier versions                                   | Status in V4                                                                 |
|---------------------------------------------------------|------------------------------------------------------------------------------|
| Competitions, leagues, ratings, sponsored cups (V2, V3) | **Optional, later.** Not part of identity or MVP                             |
| Historical replay (V2, V3)                              | **Kept as a learning tool** ("try this decision in 2018"), not the main mode |
| Decision Score and the process-vs-luck idea (V2, V3)    | **Kept and reused** as the personal decision review                          |
| Fair-scoring and anti-gambling rules                    | **Kept:** no leverage, no confetti for profits, no paid boosts               |
| Live or delayed real prices (V3 Mode B)                 | **Now required**, which brings data licensing back as the main cost          |
| Education vs advice boundary (V1, SPK rules)            | **Even more important**, because the AI talks about real companies           |

Labels used: **\[Fact\]** with a source link, **\[Assumption\]** to be tested, **\[Recommendation\]** our proposal.

## 1. Product vision

**In one sentence:** a practice investing account where you invest virtual money in real companies at real (delayed) prices, and an AI coach helps you understand your decisions, so you build real experience before risking your savings.

**What a user does:** gets 100,000 virtual TL; explores companies in plain language; writes a one-line reason before each investment; watches the portfolio move with the real market; gets a short review when something important happens (big move, earnings, a month passes); learns the concept behind each outcome; slowly builds a track record and a journal of their own reasoning.

### Value proposition and target user

|                     | Definition                                                                                                                                                                                                                                                  |
|---------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Primary target user | Turkish adults aged ~19–30 who want to start investing or started recently. They have small or no real portfolios, learned from social media or friends, and want to stop guessing. \[Assumption; V1 shows 59% of Turkish equity investors hold ≤ ₺10,000\] |
| Secondary           | Students of finance/economics who want practice; people who lost money and want to understand why                                                                                                                                                           |
| Not the target      | Active day traders (served by TradingView and broker platforms); people who want stock tips                                                                                                                                                                 |
| Job to be done      | "Help me become a competent investor without paying for my lessons with real money"                                                                                                                                                                         |
| Value proposition   | **Practice with real companies, understand every decision, and know when you're ready**: an investing gym with a coach, not a game and not a tip service                                                                                                    |

### Why use this instead of…

| Alternative                               | What it gives                       | What it lacks that this product provides                                                                                     |
|-------------------------------------------|-------------------------------------|------------------------------------------------------------------------------------------------------------------------------|
| YouTube / social media                    | Free, entertaining, huge variety    | No practice; no feedback on *your* decisions; tips mixed with education; often hype                                          |
| A broker's demo account (e.g. QNB Invest) | Real data, real interface, free     | Built to convert you to real trading; no teaching; no review of your reasoning                                               |
| ChatGPT or similar                        | Explains anything                   | Doesn't know your portfolio or history; no practice environment; no structure                                                |
| Course apps (Finelo, Finademy, Borsagram) | Structured lessons, some simulation | Lessons and practice are separate; AI answers questions but rarely holds you to your own thesis \[Assumption from listings\] |
| Investopedia / MarketWatch simulators     | Free practice                       | Dated, web-only, English, no coaching                                                                                        |

**The honest weakness:** virtual money removes fear and greed. Experts widely agree paper trading cannot replicate the psychology of real money ([Audacity Capital](https://audacity.capital/trading-guides/best-paper-trading-simulators/), [Alpaca](https://alpaca.markets/learn/paper-trading-vs-live-trading-a-data-backed-guide-on-when-to-start-trading-real-money)). The product should not pretend otherwise. It should teach the *thinking* and make emotional moments visible: "your portfolio fell 8% this week; what would you have done with real money?"

## 2. Market research

**Finding: every individual piece of the vision already exists, and the "simulator + lessons + AI" bundle is being launched by many small apps in 2025–2026. What is rare is a product where the practice and the teaching are the same thing: lessons triggered by your own decisions, and reviews that check your own reasoning.** Facts are from linked pages; strengths and weaknesses marked \[Assumption\] are our reading of listings.

### Competitor landscape

| Category                          | Examples                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Strengths                                                                                                                                                       | Weaknesses and complaints                                                                                                                                                                                                                                                                            |
|-----------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Classic stock simulators**      | [Investopedia, MarketWatch](https://wtop.com/news/2026/08/5-of-the-best-sites-for-paper-trading-stocks/), [Wall Street Survivor](https://www.wallstreetsurvivor.com/)                                                                                                                                                                                                                                                                                                                                        | Free; real US data; huge article libraries                                                                                                                      | Web-first, dated; MarketWatch lacks options and has a reverse-split glitch that can inflate portfolios; little coaching                                                                                                                                                                              |
| **Broker paper trading (global)** | Webull, Schwab thinkorswim, Interactive Brokers, Moomoo                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Realistic, free, real-time data. NerdWallet rates Webull best for paper trading ([NerdWallet](https://www.nerdwallet.com/investing/best/brokers-paper-trading)) | Built for traders; beginners can find them overwhelming ([Mitrade](https://www.mitrade.com/insights/share/share-trading/best-paper-trading-platform)); instant fills can be optimistic ([TradeLocker](https://tradelocker.com/forex-trading/best-paper-trading-platform/)); no teaching of reasoning |
| **Broker demo accounts (Turkey)** | [QNB Invest](https://apps.apple.com/app/id1565042541) (BIST stocks and VİOP with real market data), [Garanti BBVA i-Trader](https://apps.apple.com/ar/app/garanti-bbva-i-trader/id1550761462) (international demo)                                                                                                                                                                                                                                                                                           | Free, Turkish, real data, real interface                                                                                                                        | A funnel to real trading; no learning path or reflection \[Assumption\]                                                                                                                                                                                                                              |
| **Charting with paper trading**   | [TradingView](https://www.tradingview.com/pricing/)                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Best charts; replay; huge community                                                                                                                             | Trader-oriented; overwhelming for beginners \[Assumption\]                                                                                                                                                                                                                                           |
| **Gamified literacy apps**        | [Zogo](https://zogo.com/brand) (bank-distributed; 40M+ lessons completed per its site), Duolingo-style apps                                                                                                                                                                                                                                                                                                                                                                                                  | Habit-forming; short lessons                                                                                                                                    | Mostly personal finance; no real investing practice                                                                                                                                                                                                                                                  |
| **Course + simulator + AI coach** | [Finelo](https://apps.apple.com/us/app/-/id6670422243) (required subscription), [Finademy](https://mwm.ai/apps/finademy-learn-stock-basics/1452928156) (4.8 from 7.1K ratings; simulator + AI coach + course challenges), [UseFinLit](https://hunted.space/product/usefinlit) ("AI feedback on every trade"), [Finio](https://apps.apple.com/app/id6778564977), [Kinfora](https://www.producthunt.com/posts/1055868), [Borsagram](https://apps.apple.com/jp/app/borsagram-stock-crypto/id6771329801?l=en-US) | Polished; growing fast. Finelo is estimated at millions of installs (V1)                                                                                        | Trading-skewed; hard paywalls; complaint about an unexpected ~\$89 charge at Finelo (V1); simulator and lessons often run side by side rather than as one loop \[Assumption\]                                                                                                                        |
| **AI tutors without trading**     | [Financebro](https://apps.apple.com/app/id6769393561) (in Turkish too), [Nevlin](https://techcrunch.com/contributor-content/nevlin-wants-to-help-financial-beginners-practice-decisions-before-putting-real-money-at-risk/), IBKR InvestMentor                                                                                                                                                                                                                                                               | Clear education-only stance: no buy/sell advice                                                                                                                 | No real practice, or only light simulation                                                                                                                                                                                                                                                           |
| **AI research tools**             | [Insight Helix](https://www.producthunt.com/products/insight-helix) (\$4.99/mo), various "AI investing" apps (\$2.99–\$6.99/mo)                                                                                                                                                                                                                                                                                                                                                                              | Plain-language company research                                                                                                                                 | Aimed at people with real portfolios; some drift into "AI picks"                                                                                                                                                                                                                                     |
| **Turkish simulators**            | Kapalıçarşı, Borsa Simülatörü, Spot212 (V1)                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Turkish, BIST, gold                                                                                                                                             | No visible traction; some add leverage and meme coins                                                                                                                                                                                                                                                |

### What users value (from reviews, guides and positioning)

- Zero risk, real prices, a modern mobile app.

- Plain-language explanations; many builders say their reason for building was that finance tools speak to professionals (e.g. Insight Helix).

- An AI that **explains instead of telling them what to buy**: several 2026 entrants make this their headline (Nevlin, Financebro).

### Recurring complaints and limits

- **No emotions, so the lessons don't transfer.** A strategy that works on paper fails under real fear. Paper trading "tests your strategy, not you" ([Trade Ideas](https://www.trade-ideas.com/2026/10/18/what-traders-get-wrong-about-paper-trading/)).

- **Unrealistic execution:** instant fills, no costs, giant balances (\$100K–\$1M or unlimited) that teach nothing about sizing.

- **Overwhelming interfaces** for beginners in broker platforms.

- **Paywalls and billing surprises** in subscription learning apps.

- **Broken mechanics** such as wrong split handling (MarketWatch, Finviz).

### Market gaps (where this product can stand out)

| Gap                                                          | Evidence                                                                            | Opportunity                                                   |
|--------------------------------------------------------------|-------------------------------------------------------------------------------------|---------------------------------------------------------------|
| Practice and teaching are separate                           | Most apps list "lessons" and "simulator" as separate features                       | Lessons triggered by the user's own portfolio events          |
| Nobody holds beginners to their own reasoning                | Simulators record trades, not reasons                                               | Thesis before every trade; later "thesis check"               |
| Results shown in nominal terms only                          | Turkish savers compare against inflation, deposits, gold and dollars \[Assumption\] | Always show real return vs inflation, deposit rate and USD    |
| Unrealistic balances and frictionless trading                | \$100K–unlimited virtual cash in most apps                                          | Realistic starting amount, costs, Turkish taxes and fees      |
| Turkish-language investing education is thin outside brokers | Mostly English apps; Turkish simulators lack teaching                               | Turkish-first, BIST + US companies explained in plain Turkish |

## 3. Core user experience

**Design goal: within 5 minutes of opening the app, a beginner owns their first virtual investment and knows why they bought it. Within the first week, they receive their first personal review.** \[Recommendation\]

<figure data-embed="node/e2835ce3-9851">

<figcaption>user journey · first session (top) and weekly loop (bottom)</figcaption>
</figure>

### Step by step

| Step                               | What the user sees                                                                                                                                                                              | What the user does                                              | Design rules                                                      |
|------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------|-------------------------------------------------------------------|
| 1\. First opening                  | One screen: "Practise investing with real companies. No real money. A coach explains every move." Example card of a company in plain Turkish                                                    | Tap "Start"                                                     | No paywall before value; no account needed to look around         |
| 2\. Creating an account            | Google, Apple or e-mail; language (TR/EN)                                                                                                                                                       | 30 seconds                                                      | Ask nothing financial yet                                         |
| 3\. Choosing a level               | 3 questions: ever invested? What do you want (learn basics / test ideas / prepare to invest real money)? How much would you realistically invest?                                               | Answer or skip                                                  | Answers set the learning path and suggested starting balance      |
| 4\. Receiving virtual money        | "Your practice account: 100,000 TL" with an option for 10,000 / 50,000 / custom, recommending the amount closest to what they'd really invest                                                   | Confirm                                                         | Realistic amounts teach sizing; giant balances don't              |
| 5\. Learning how the account works | 3-card tour: cash vs investments; prices are 15 minutes delayed; trades have costs, like real ones                                                                                              | Swipe                                                           | Under 60 seconds                                                  |
| 6\. Discovering companies          | Lists by theme in plain words ("companies you use every day", "banks", "exporters", "US tech") plus search; each company with a one-line description                                            | Browse, follow companies                                        | Start with ~50 well-known BIST and ~50 US companies               |
| 7\. Analysing a stock              | Company card: what it does, how it makes money, 4 key numbers each with a plain explanation (sales growth, profit margin, debt, price vs profits), price chart, recent news headlines           | Tap any number for an AI explanation; ask the coach a question  | Every number has a "what does this mean?" link                    |
| 8\. First investment               | Buy screen: amount in TL, resulting % of portfolio, costs. **Required one-line thesis**: "I'm buying because…" with 3 starter templates; optional "I'd sell if…"                                | Write thesis, confirm                                           | Thesis is short and required; it powers all later reviews         |
| 9\. Tracking performance           | Portfolio: value, gain/loss, and **comparisons that matter: vs inflation, vs deposit interest, vs USD, vs the index**; holdings, history                                                        | Check, add notes                                                | Real return is always shown next to nominal return                |
| 10\. Learning from a decision      | **Decision review** triggered by events: price ±10% since purchase, earnings, 30 days held, or a sale. Shows the thesis, what happened, what was luck vs reasoning, and one linked micro-lesson | Read, answer one reflection question, update the thesis or sell | The review never says "you should buy/sell"; it asks and explains |
| 11\. Returning                     | Weekly check-in (Sunday): "Your week in 60 seconds", plus event alerts on followed companies (earnings day, big moves)                                                                          | Open, read, act                                                 | Notifications only when something happened to *their* portfolio   |

## 4. The AI investment coach

**Recommendation: the coach is a tutor that knows your practice portfolio and your theses. It explains, questions and reviews; it never tells you what to buy, sell or hold.** It behaves more like a good teacher asking "why?" than an analyst giving answers.

### Features

| Feature                    | What it does                                                                                     | Example                                                                                                                                          | MVP?                          |
|----------------------------|--------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------|
| Explain concepts           | Plain-language answers, with examples from companies the user follows                            | "What does a debt-to-equity ratio of 2 mean for this bank?"                                                                                      | **MVP**                       |
| Explain company financials | Turns the 4 key numbers and the last results into a short story                                  | "Sales grew 40% but profit fell; here is why that can happen"                                                                                    | **MVP**                       |
| Ask for the thesis         | Before a buy, helps the user write a one-line reason; flags vague ones ("it will go up")         | "What would have to be true for this to work?"                                                                                                   | **MVP** (light)               |
| Review decisions           | Event-triggered review: thesis vs what happened; separates reasoning from luck; links a lesson   | "You bought for strong sales. Sales were strong, but the price fell with the whole market, so your thesis wasn't wrong. The timing was unlucky." | **MVP**                       |
| Explain portfolio risk     | Concentration, sector exposure, currency exposure, how a 10% market fall would hit the portfolio | "62% of your money is in two banks"                                                                                                              | **MVP** (rules-based)         |
| Personalized learning path | Picks the next lesson from the user's mistakes and questions                                     | After two chasing-type buys: lesson on momentum and fear of missing out                                                                          | V2                            |
| Readiness check            | Summarizes the user's habits over months, as preparation, not permission                         | "You've held through two 10% drops without panic selling"                                                                                        | V2                            |
| Weekly 60-second summary   | The week, in plain words, for this portfolio                                                     | —                                                                                                                                                | **MVP** (template + light AI) |

### Education vs personalised advice

In Turkey, investment advisory is a licensed activity under Capital Markets Law 6362. It means person-specific recommendations; general commentary, analysis and education are not advice ([law-firm guide](https://bilalalyar.av.tr/yatirim-danismanligi-izni/)). Because this coach talks about **real companies** and **the user's own portfolio**, it sits close to that line, and the design must keep it on the education side. \[Fact for the rule; the boundary design is our Recommendation; confirm with a capital-markets lawyer\]

| The coach can                                                                   | The coach must not                                                                                     |
|---------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------|
| Explain what a company does and what its numbers mean                           | Say "buy X", "sell X", "X is a good investment", or rank stocks to buy                                 |
| Describe the risks of the user's *practice* portfolio ("concentrated in banks") | Recommend a specific real portfolio or allocation for the user's real money                            |
| Ask questions about the user's reasoning                                        | Predict prices or give targets                                                                         |
| Compare the user's decision with reference strategies (index, equal weight)     | Suggest when to enter or exit a real position                                                          |
| Explain what happened and why, after the fact                                   | Answer "what should I do with my real savings?" (redirect to licensed advisers and general principles) |

**How to enforce it:**

- **Fixed role and refusal rules** in the system design: every answer is explanatory; requests for picks get a standard redirect.

- **Grounding:** answers use only the company data, news and portfolio data the app provides, not open-web guesses about prices.

- **Output filter** for buy/sell/target language before anything is shown.

- **Review templates for the important moments** (decision reviews), with the model filling in explanations, not verdicts.

- **Visible disclaimer** and a log of AI conversations for audit.

**Cost control:** company explanations are generated once per company per results period and cached for all users; only portfolio-specific reviews and chat cost per user. Chat volume is the main cost driver, which is why it is the natural premium feature (Section 7).

## 5. Differentiation without competition

**Recommendation: build the product around one loop, "decide with a reason → see what happened → understand why → decide better", and make three things better than anyone: the thesis-and-review loop, Turkish real-return context, and beginner-friendly company understanding.** Everything else is table stakes.

<figure data-embed="node/dbd511e4-6bff">

<figcaption>decision learning loop · 5 steps</figcaption>
</figure>

The review step is the product's centre: it is what a broker demo account, a YouTube channel or a general chatbot cannot do, because none of them know why you made the decision.

### Differentiation options evaluated

| Idea                                                                                 | Value to a beginner                                             | How common among competitors                                                                                                                               | Effort                        | Verdict                                                               |
|--------------------------------------------------------------------------------------|-----------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------|-----------------------------------------------------------------------|
| **Thesis before every trade + later thesis check**                                   | High: turns every trade into a lesson; makes reasoning visible  | Rare; most simulators record trades, not reasons; UseFinLit gives "AI feedback on every trade" but not against a stated thesis \[Assumption from listing\] | Medium                        | **Core**                                                              |
| **Reasoning vs luck in reviews** (from V2/V3)                                        | High: stops beginners learning the wrong lesson from lucky wins | Rare                                                                                                                                                       | Medium                        | **Core**                                                              |
| **Real-return view: vs inflation, deposit rate, USD, gold, index**                   | High in Turkey, where nominal gains mislead                     | Rare in simulators \[Assumption\]                                                                                                                          | Low                           | **Core**                                                              |
| **Lessons triggered by portfolio events**                                            | High: the right lesson at the moment it matters                 | Uncommon; most apps have separate course tabs                                                                                                              | Medium                        | **Core**                                                              |
| **Beginner company cards** (plain Turkish, 4 numbers explained)                      | High                                                            | Common in English AI tools; thin in Turkish                                                                                                                | Medium (content + AI)         | **Core**                                                              |
| **Investment journal**                                                               | Medium: valuable to committed users                             | Exists in trader tools (thinkorswim journal)                                                                                                               | Low (thesis already feeds it) | MVP-light: the thesis history *is* the journal                        |
| **Realistic mechanics**: delayed prices, costs, dividends, splits, realistic balance | Medium: builds trust, teaches sizing                            | Partial in most apps; bugs common                                                                                                                          | Medium                        | MVP: costs + realistic balance; dividends/splits correct from day one |
| **"What if" history lessons** (replay a decision in 2018 or 2020)                    | Medium: teaches crashes without waiting for one                 | Rare                                                                                                                                                       | Medium (V2/V3 engine)         | V2                                                                    |
| **Emotion moments**: "your portfolio fell 8%; what would you do with real money?"    | Medium: partly addresses the emotion gap                        | Rare                                                                                                                                                       | Low                           | MVP                                                                   |
| **Readiness report before real investing**                                           | Medium–high                                                     | Rare                                                                                                                                                       | Medium                        | V2                                                                    |
| Leaderboards, competitions                                                           | Low for this vision                                             | Common                                                                                                                                                     | —                             | **Optional later**, never central                                     |

**Why this beats a crowded field:** the competitors that look closest (Finelo, Finademy, UseFinLit) sell courses with a simulator attached. This product sells **a practice account where the coaching comes from your own decisions**, in Turkish, with Turkish money reality built in. That is a narrower, clearer promise. Whether it is enough to switch users is the main thing to validate. \[Assumption\]

## 6. A realistic MVP

**Recommendation: a mobile-friendly web app with ~100 companies, delayed or end-of-day real prices, virtual TL, required theses, event-triggered decision reviews, real-return comparisons, and an AI coach for explanations. Before building it, run a 2-week hand-made test of the review loop.**

### The data decision comes first

Real companies at real prices make data licensing the MVP's biggest cost and dependency (V1, V2). Practical path:

| Option                                                                                 | Cost                                                                                                          | Fit                                                                |
|----------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------|
| BIST delayed or end-of-day data via a licensed distributor (sub-distributor agreement) | Not public; must be quoted (V1)                                                                               | Best for Turkish users; **request quotes in week 1**               |
| US data via a commercial API plan with display rights                                  | e.g. Twelve Data business plans from \$499/mo; Massive business plans from \$2,000/mo plus exchange fees (V1) | Fast to start; a Turkish-language app on US stocks is still useful |
| End-of-day prices only (orders fill at the next close)                                 | Likely cheaper than intraday \[Assumption; confirm in quotes\]                                                | Fits **investing, not trading**; reduces gambling-style behaviour  |
| Free sources (Yahoo/yfinance)                                                          | Free                                                                                                          | **Not allowed** for a commercial app (V2)                          |

**Lean:** end-of-day or 15-minute delayed data, starting with whichever market is licensed first. One honest product note: daily prices make the app calmer and more educational. They also make it less exciting, which is acceptable for this vision.

### Essential (MVP)

| Feature                                              | Notes                                                                                                          | Size               |
|------------------------------------------------------|----------------------------------------------------------------------------------------------------------------|--------------------|
| Sign-up, level questions, virtual balance choice     | 3 questions; 100,000 TL default                                                                                | S                  |
| Company list and company cards                       | ~50 BIST + ~50 US (or one market first); plain-language description; 4 key numbers explained; chart; headlines | M (content + data) |
| Buy/sell with costs and **required one-line thesis** | Amount in TL; fractional shares; realistic costs; fills at delayed/next close price                            | M                  |
| Portfolio and history                                | Value, gain/loss, **vs inflation, deposit rate, USD, index**; holdings; transactions with theses               | M                  |
| Event-triggered decision reviews                     | ±10% move, earnings, 30 days, sale. Thesis vs outcome; reasoning vs luck; one lesson                           | M–L                |
| AI coach (explain concepts and company numbers)      | Grounded on app data; strict no-advice rules; daily usage cap                                                  | M                  |
| 20 micro-lessons                                     | Linked from reviews: diversification, sizing, valuation basics, reading results, panic and FOMO, inflation     | M (content)        |
| Weekly 60-second summary                             | E-mail or in-app                                                                                               | S                  |
| Correct corporate actions                            | Dividends and splits (incl. BIST bonus issues)                                                                 | M                  |

**Size estimate:** 10–14 weeks for 2 people (one developer, one product/content person) \[Estimate\].

### Can wait (V2)

Personalized learning paths, readiness report, "what if" history lessons (V2/V3 replay engine), limit orders, watchlist alerts, deeper financial statements, native apps, more companies, social sharing, friend groups.

### Should not be built yet

| Feature                                                 | Why not                                                        |
|---------------------------------------------------------|----------------------------------------------------------------|
| Competitions, leaderboards, ratings                     | Not the product's identity; revisit only if users ask for them |
| Real-money trading or broker links                      | Regulated; changes the product's incentives                    |
| AI stock picks, scores like "buy rating", price targets | Investment-advice risk; contradicts the vision                 |
| Options, leverage, crypto                               | Pull towards gambling; not beginner investing                  |
| Social feed of picks                                    | SPK concerns about stock promotion; moderation                 |
| Real-time data                                          | Cost; not needed to learn investing                            |

### Is a mobile-friendly web app enough?

**Yes, for the MVP.** It's one codebase, has no store review, and can be shared by link. The limits:

- **Notifications on iPhone:** web push only works if the user adds the app to the home screen, so use e-mail for the weekly summary and review alerts.

- **Store presence:** no App Store discovery.

- **Native feel:** somewhat weaker.

Move to native apps when retention justifies it.

### Validation before and during the build

| Step                             | What                                                                                                                | Who              | Success signal                                                                                          |
|----------------------------------|---------------------------------------------------------------------------------------------------------------------|------------------|---------------------------------------------------------------------------------------------------------|
| 1\. Concierge test (weeks 1–2)   | Users "invest" in a shared sheet with a thesis per trade; we send hand-written reviews by WhatsApp when prices move | 15–20 beginners  | ≥ 60% say the reviews taught them something specific; ≥ 50% add a second trade with a thesis unprompted |
| 2\. Fake-door Pro (during build) | Landing page with Free vs Pro (unlimited coach, deep reviews) and a price                                           | Waitlist traffic | ≥ 5% of sign-ups tap "Pro" at the shown price                                                           |
| 3\. Web MVP beta (weeks 10–14)   | Full loop live                                                                                                      | 100–200 users    | Week-4 retention ≥ 20%; ≥ 70% of trades have a thesis; ≥ 50% of reviews opened                          |

## 7. Business model

**Recommendation: consumer freemium with a Pro subscription built around the AI coach and deep decision reviews. Keep two secondary options open: white-label for banks and education institutions, and paid courses. No ads, no broker referral fees.** (Your message was cut off after "and other"; this section covers the main alternatives.)

### Options compared

| Model                                          | What users or customers pay for                                                                                     | Price signals                                                                                                                                                                                                   | Fit                                                       | Risk                                                                                                                   |
|------------------------------------------------|---------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------|
| **Freemium + Pro subscription (main)**         | Pro: unlimited AI coach, full decision reviews, personal learning path, readiness report, "what if" history lessons | Comparable apps: Invstr Pro \$3.99/mo; Insight Helix \$4.99/mo or \$49.99/yr; AI investing apps \$2.99–\$6.99/mo; Finelo from \$9.99 (V1 + listings above). **TR test prices: ₺149/mo, ₺999/yr** \[Hypothesis\] | **High**: the AI is what costs money and what users value | Freemium apps convert a median 2.1% of downloads by day 35 vs 10.7% for hard paywalls (RevenueCat, V1); low TRY prices |
| Hard paywall with free trial                   | Everything after a 7-day trial                                                                                      | Finelo uses a required subscription                                                                                                                                                                             | Medium                                                    | Converts better, but hostile to students and to trust                                                                  |
| One-off paid courses or certificates           | "Financial statements in 10 lessons", certificate of completion                                                     | ₺299–₺799 per course \[Hypothesis\]                                                                                                                                                                             | Medium                                                    | Content production; certificates only matter if recognized                                                             |
| **White-label for banks and fintechs (B2B2C)** | A co-branded learning and practice app for their customers                                                          | Zogo sells financial literacy to financial institutions and claims a 41% increase in product adoption ([Zogo](https://zogo.com/brand), vendor claim)                                                            | **Medium–high later**: Turkish banks want young customers | Long sales cycles; risk of becoming a sales funnel; SPK rules on promotion                                             |
| Universities and schools                       | Class access, instructor view                                                                                       | StockTrak \$19.99–\$31.95 per student abroad (V1)                                                                                                                                                               | Low–medium                                                | WTP unproven in Turkey (V2)                                                                                            |
| Broker referrals / affiliate                   | Fee per account opened                                                                                              | —                                                                                                                                                                                                               | **Not recommended**                                       | Conflicts with "no advice" trust; regulatory exposure                                                                  |
| Advertising                                    | Impressions                                                                                                         | —                                                                                                                                                                                                               | **No**                                                    | Finance ads erode trust                                                                                                |

### Free vs Pro (proposed)

| Free                                                          | Pro                                                                        |
|---------------------------------------------------------------|----------------------------------------------------------------------------|
| Full practice account, all companies, costs, real-return view | Everything in Free                                                         |
| Thesis on every trade + short review (3 lines)                | **Full decision reviews** with reasoning-vs-luck analysis and alternatives |
| AI coach: 10 questions per day                                | **Unlimited coach**, portfolio risk deep-dives                             |
| 20 core lessons                                               | Personal learning path, all lessons, "what if" history lessons             |
| Weekly summary                                                | Readiness report; export of journal                                        |

### The economics to watch

- **Data is a fixed cost that doesn't scale down.** Illustration \[Estimate\]: if a US data plan costs \$499/month and Pro nets ~\$3 per paying user per month at Turkish prices after store fees, ~170 paying users cover data alone. At a 2% conversion rate that means ~8,500 monthly active users before data is paid for.

- **AI cost scales with chat,** which is why unlimited chat sits in Pro and company explanations are cached for everyone.

- **Implication:** a Turkish consumer-only business needs either a cheap data deal (ask distributors early) or a B2B2C partner (bank or fintech) within the first year.

## Open questions and next steps

| \#  | Question                                                                             | Why it matters                                                | How to answer it                                                                                 |
|-----|--------------------------------------------------------------------------------------|---------------------------------------------------------------|--------------------------------------------------------------------------------------------------|
| 1   | BIST, US, or both at launch?                                                         | Drives data cost and appeal                                   | Quotes from 2–3 BIST distributors + one US API in week 1                                         |
| 2   | End-of-day or 15-minute delayed prices?                                              | Cost, realism, excitement                                     | Quotes; ask concierge testers which they'd prefer                                                |
| 3   | Is a required thesis annoying?                                                       | It powers the whole product, but adds friction to every trade | Concierge test: thesis completion and drop-off                                                   |
| 4   | Do reviews feel useful or preachy?                                                   | The core value                                                | Concierge test interviews                                                                        |
| 5   | Default balance: 100,000 TL or the user's realistic amount?                          | Realism vs fun                                                | A/B test in beta                                                                                 |
| 6   | Where exactly is the advice line for an AI that discusses real companies?            | Legal risk                                                    | One-hour capital-markets lawyer review of the coach rules and sample answers                     |
| 7   | Would a bank or fintech co-brand it?                                                 | Second revenue leg                                            | 5 exploratory conversations after the beta has data                                              |
| 8   | How does this differ, in one sentence, from Finelo or Finademy to a Turkish student? | Positioning                                                   | Test landing-page messages: "learn from your own decisions" vs "investing course with simulator" |

**Next three steps:**

1.  Send data quote requests and book the lawyer call.

2.  Run the 2-week concierge test of the thesis-and-review loop with 15–20 beginners.

3.  Write 20 company cards and 20 micro-lessons in Turkish while waiting for quotes.

## Sources

Researched 25 November 2026. Earlier sources (MKK data, SPK rules, data pricing, competitor pricing, RevenueCat benchmarks) are in the [V1](https://claude.ai/artifact/7gxkq1dJpe5zZ53CsHbRPV) and [V2](https://claude.ai/artifact/RXzSyHHZY3M2qGG1e6bD9g) reports.

- [NerdWallet: best paper trading platforms 2026](https://www.nerdwallet.com/investing/best/brokers-paper-trading)

- [Mitrade: best paper trading platforms 2026](https://www.mitrade.com/insights/share/share-trading/best-paper-trading-platform) · [TradeLocker: best paper trading platform 2026](https://tradelocker.com/forex-trading/best-paper-trading-platform/)

- [Audacity Capital: limits of simulators](https://audacity.capital/trading-guides/best-paper-trading-simulators/) · [Alpaca: paper vs live trading](https://alpaca.markets/learn/paper-trading-vs-live-trading-a-data-backed-guide-on-when-to-start-trading-real-money) · [Trade Ideas: what traders get wrong about paper trading](https://www.trade-ideas.com/2026/10/18/what-traders-get-wrong-about-paper-trading/)

- [QNB Invest (App Store)](https://apps.apple.com/app/id1565042541) · [Garanti BBVA i-Trader (App Store)](https://apps.apple.com/ar/app/garanti-bbva-i-trader/id1550761462)

- [Finademy listing (MWM)](https://mwm.ai/apps/finademy-learn-stock-basics/1452928156) · [Financebro (App Store)](https://apps.apple.com/app/id6769393561) · [Finio (App Store)](https://apps.apple.com/app/id6778564977) · [Nevlin (TechCrunch contributor content)](https://techcrunch.com/contributor-content/nevlin-wants-to-help-financial-beginners-practice-decisions-before-putting-real-money-at-risk/) · [Insight Helix (Product Hunt)](https://www.producthunt.com/products/insight-helix) · [Kinfora (Product Hunt)](https://www.producthunt.com/posts/1055868)

- [Zogo for financial institutions](https://zogo.com/brand)

- [Investment advisory licence guide (Turkey)](https://bilalalyar.av.tr/yatirim-danismanligi-izni/)
