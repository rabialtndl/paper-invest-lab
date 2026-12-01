# Gamified Stock Simulator — Product Discovery & Business Research

Nov 25, 2026 · @raltunda

## Executive summary

**Verdict: worth a cheap 90-day validation, not worth a heavy build yet. Overall opportunity score: 5.7 / 10.** A generic "virtual money + stocks + leaderboard" app is a commodity: Investopedia, MarketWatch, Wall Street Survivor, TradingView and every broker's paper account already give it away free, and in 2026 the "simulator + AI coach + lessons" combo is suddenly crowded too (Finelo, UseFinLit, Kinfora, Finio, Borsagram). The Turkish entrants (Kapalıçarşı, Borsa Simülatörü, Spot212) show no visible traction yet.

**The one real gap found:** almost every competition ranks people by raw return, which rewards going all-in on one volatile stock. Teachers and journalists have documented this for years. Beginners learn the opposite of good investing, and skilled players can't prove skill.

**Recommended concept (Direction D, "skill-rated investing game"):** short, anonymized **historical market replays** ("what would you do in March 2020?") scored on **risk-adjusted decisions**, a chess-style **Skill Rating**, matched weekly leagues, and an AI debrief that explains *why* a decision was good or bad. Live-market trading comes later.

| Question | Answer |
| --- | --- |
| Who first | Turkish university students (19–25) with little or no investing experience, reached through investing/finance clubs and courses; bilingual TR/EN from day one |
| Main differentiator | Fair, skill-based scoring (risk-adjusted, rule-bound) on replays that give feedback in minutes instead of months |
| How it makes money | Sponsored university leagues + course licenses first (B2B2C); consumer Pro subscription second |
| Why replay-first | No real-time data licence needed for the MVP; every player gets the same data, so it's fair; feedback loop is fast |
| Biggest risks | Weak willingness to pay in TRY; consumer retention of finance-learning apps; replays feeling like "homework"; legal limits on prizes and on anything that looks like investment advice |
| Go / no-go gate (day 90) | Week-4 retention ≥ 20% in beta cohorts, ≥ 2 clubs ask for another season, ≥ 1 paid pilot or sponsor commitment |

Everything below separates **\[Verified\]** facts (linked to sources) from **\[Estimate\]** and **\[Hypothesis\]** items. All financial projections are hypothetical.

## Phase 1 — Market research and competitor analysis

**Finding: the simulator is a commodity; nobody owns "fair, skill-based investing competition" for beginners, and no Turkish product has visible traction.** Facts below are \[Verified\] from the linked store pages and sites unless marked. Store ratings were not visible for most Turkish apps, which itself suggests low traction \[Estimate\].

### Competitor matrix

| Product | Value prop · audience | Simulation mechanics | Education | Gamification · social | Monetization (public) | Weaknesses · complaints |
| --- | --- | --- | --- | --- | --- | --- |
| [Investopedia Simulator](https://wtop.com/news/2026/08/5-of-the-best-sites-for-paper-trading-stocks/) | Free practice for total beginners; web only | $100K virtual; stocks, ETFs, options; separate 24/7 crypto sim; quotes 15-min delayed ([TraderHQ](https://traderhq.com/investopedia-review-top-finance-education-site)) | "Learn" tab, huge article library | Public/private games | Free (ad-supported site) | Reviewers call the interface outdated; web-only ([review](https://www.jbsagolf.com/blogs/?p=14710)) |
| [MarketWatch Virtual Stock Exchange](https://wtop.com/news/2026/08/5-of-the-best-sites-for-paper-trading-stocks/) | Custom games for classes/friends | Up to $25M; margin, shorting, limit/stop, fractional, custom commission | Little | 20,000+ active games | Free | No options; reverse-split glitch inflates portfolios |
| [TradingView paper trading](https://www.tradingview.com/pricing/) | Pro charting platform used by active traders | Paper trading on all plans; Bar Replay (paid tiers) | Community ideas, scripts | Community contests (3–25 by plan) | Free tier; paid plans (e.g. Essential, shown at $12.95/mo promo) | Built for traders, not learners; overwhelming for beginners \[Hypothesis\] |
| [Wall Street Survivor](https://www.wallstreetsurvivor.com/) (StockTrak family) | Plain-English courses + simulator | $100K; US stocks, ETFs, options, crypto ([welcome page](https://www.wallstreetsurvivor.com/?p=26436)) | Video mini-courses; trade inside a course | Monthly/sponsored leagues, badges | Free core; premium courses (lifetime deal seen at $59.99) | Web-first, dated feel \[Hypothesis\] |
| [StockTrak](https://www.stocktrak.com/?p=210864) | Classroom simulator for professors | 50+ exchanges, multi-asset | 120+ assignments, textbook integration | Class rankings by return **or Sharpe/alpha** | $19.99–$31.95 per student; site licences (e.g. $34,000 for 3 years in a [state bid](https://www.bidnetdirect.com/mississippi/solicitations/closed-bids/statewide/Stock-Trak-Trading-Platform/926753299)) | Institution tool, not a consumer habit |
| [Invstr](https://smartasset.com/investing/invstr-review) | "Fantasy Finance" + real brokerage; had an Istanbul office ([FinTech Futures](https://fintechfutures.com/?p=15224960)) | $1M virtual; \~3,000 instruments | 85-lesson Academy | XP, leagues, monthly prizes | Pro $3.99/mo; micro-purchases (10 trades $0.99, "undos" $7.99) ([AOL](https://www.aol.com/invstr-review-221402045.html)) | Paid "undos" and power-ups reward luck, not skill \[Hypothesis\]; iOS listing last updated 2021 ([AppFollow](https://apps.appfollow.io/ios/invstr-play-learn-invest/881389278?country=tr)) |
| [StockPe](https://apps.apple.com/in/app/stockpe/id1627228375) | Fantasy stock tournaments, India-born | Real data via TradingView; stocks + crypto | Light | Tournaments with **real-money prizes**, referrals | Prize-tournament model | Rated 17+; Android \~174K installs ([AppGoblin](https://appgoblin.info/apps/com.stockpemarket)); gambling-adjacent |
| [Finelo](https://apps.apple.com/us/app/-/id6670422243) | AI trading tutor, hard paywall | Real-time simulator | Courses, AI chart analyzer, AI mentor | Some | Premium $9.99–$24.99+; est. \~4.5M iOS installs, $100K+/mo ([AppGoblin](https://appgoblin.info/apps/6670422243)) \[Estimate\] | Subscription required to use; user complaint about an unexpected \~$89 charge ([App Store](https://apps.apple.com/app/id6670422243)) |
| [UseFinLit](https://hunted.space/product/usefinlit) | AI financial literacy | $100K portfolio, NYSE/NASDAQ | 600+ bite-sized lessons; AI feedback on every trade | Daily learning units | Free: 5 units/day; premium tier ([listing](https://thejoai.com/ai-tools/usefinlit/)) | Launched May 2026; no traction data |
| [Borsagram](https://apps.apple.com/jp/app/borsagram-stock-crypto/id6771329801?l=en-US) | Duolingo-style investing course (Turkish dev, English app) | $2,000 virtual; live prices, fractional | 28 units, 250+ lessons, quizzes, personalized plan, AI stock summaries | XP, streaks, weekly leagues (Apprentice→Gold) | Premium ¥500/mo or ¥1,500/yr (JP store) | Not enough ratings to display; very new |
| [Kapalıçarşı](https://apps.apple.com/us/app/kapal%C4%B1%C3%A7ar%C5%9F%C4%B1-borsa-hisse-alt%C4%B1n/id6757092218) | Turkish-themed market game (Çırak → Ağa) | ₺10,000; BIST, NASDAQ, gold, silver, crypto, FX; **leveraged positions** | 20+ technical-analysis videos | XP, badges, Copper→Diamond leagues, weekly tournaments, guilds | Pro $0.99/mo, $9.99/yr; coin packs | Leverage + meme coins push gambling behaviour \[Hypothesis\]; no ratings yet |
| [Borsa Simülatörü: Yatırım](https://apps.apple.com/tr/app/borsa-sim%C3%BClat%C3%B6r%C3%BC-yat%C4%B1r%C4%B1m/id6765622371?l=tr) | BIST + gold simulator | ₺1,000,000 virtual; live BIST prices | Some | Not stated | Free | 15 ratings |
| [Spot212](https://apps.apple.com/tr/app/spot212/id1581603892) (FinLab / Otokod) | Social simulator for friends | $100K rooms; global stocks, crypto; "time machine" per reviews | Light | Rooms, comment on friends' portfolios | Free | Little visible activity |
| Stocky | — | — | — | — | — | **Could not be identified** with confidence; several similarly named apps exist (e.g. [StockMotion](https://apps.apple.com/us/app/stockmotion/id1546159628)). Send a link and I'll add it. |

### What users actually value

- **Zero-risk practice** and a confidence boost before real money; reviews of Spot212 and StockMotion praise exactly this.
- **Real prices.** Every serious product advertises real or live data; fake markets feel pointless \[Hypothesis based on positioning\].
- **Simple, modern mobile UX.** The incumbents (Investopedia, MarketWatch) are web-first and criticised as dated.

### What is missing (the opening)

- **Fair competition.** Return-only rankings reward reckless bets. A teacher quoted in the [Wall Street Journal (via Jason Zweig)](https://jasonzweig.com/?p=3618) tells students that winning requires breaking every rule of sound investing; a university contest winner [went all-in on the first penny stock he Googled](https://jewishpress.com/trade-secrets-part-ii/). StockTrak already offers Sharpe-based rankings for classes, so the formula is not new; **a consumer product built around skill rating is.**
- **Fast feedback.** Real investing gives feedback over months; beginners quit before learning anything \[Hypothesis\]. Replays compress years into minutes.
- **Correct mechanics.** Mishandled splits are a recurring complaint (MarketWatch, Finviz per [WTOP](https://wtop.com/news/2026/08/5-of-the-best-sites-for-paper-trading-stocks/)).
- **Turkish-language, BIST-aware learning that is not a hype or tips channel.** Turkish entrants are either gambling-flavoured (leverage, meme coins) or plain trackers.

### Where a new product could compete

Not on features or data. It can compete on **trustworthy skill measurement** (a rating people want to show off, e.g. on a CV or to a club), **speed of feedback** (replays), and **distribution through student communities**, where incumbents are absent in Turkey.

## Phase 2 — Target audience and market opportunity

**Recommendation: start with Turkish university students who are new to investing, reached through clubs and courses. Ship bilingual (TR/EN) and test paid conversion in English-speaking markets from month 4.** "Turkey for learning, international for earning": Turkey gives cheap, reachable users and an under-served language; it does not give consumer revenue.

### Segment evaluation

Willingness to pay (WTP) and all judgements in this table are \[Hypothesis\] until interviews confirm them.

| Segment | Primary motivation | Biggest problem | Why download | Why stay | WTP | Acquisition |
| --- | --- | --- | --- | --- | --- | --- |
| Never invested | Fear of missing out (inflation, friends investing) | Doesn't know where to start; afraid of losing money | Safe first step | Only if progress is visible quickly | Very low | Social video, friends' invites — expensive and noisy |
| **University students** | Career signalling + curiosity + course requirements | Theory without practice; no trustworthy way to show skill | Class or club competition | **Weekly leagues with peers, rating for CV** | Low personally; **institutions and sponsors pay** | **Clubs, professors, career centres, campus ambassadors — cheapest channel** |
| Young adults (financial literacy) | Get better with money | Overwhelming, jargon-heavy content | A recommended habit app | Streaks, bite-sized lessons | Low–medium | Content marketing; crowded by Duolingo-style rivals |
| Beginner investors (< 2 yrs) | Stop losing money; understand what happened | Learned from social media tips; losses | "Practise before risking more" | Debriefs that explain their own mistakes | Medium | Broker partnerships (careful legally), communities |
| Experienced investors testing strategies | Validate a strategy | Need realistic fills and backtests | Already served by TradingView, broker paper accounts | Rarely; they leave for pro tools | Medium–high, but for pro tools | Hard; incumbents dominate |
| Hobby traders | Excitement | Want speed and leverage | Action | Volatility, chat | Medium | Easy to get, but pulls the product towards gambling |
| Strategy/competitive gamers | Mastery, rank | Most market games are luck | A fair rated game | **Rating ladder, seasons** | Low–medium (cosmetics, passes) | Gaming communities; Discord |

### Turkey vs US vs international

| Factor | Turkey | US | Broader international (English) |
| --- | --- | --- | --- |
| Interest in investing | High: 6.5–6.8M equity investors in 2026 ([MKK via BorsaGündem](https://www.borsagundem.com.tr/pay-piyasasinda-yatirimci-sayisi-678-milyona-ulasti)); 39.1M registered investors, 13.0M with balances ([MKK Sept 2026](https://www.borsagundem.com.tr/mkk-yatirimci-sayisi-verileri-aciklandi-pay-senedi-yatirimcisi-eylul-ayinda-geriledi)) | Very high | High, fragmented |
| Who they are | 59% of equity investors hold ≤ ₺10,000 ([BorsaGündem, Sept 2026](https://www.borsagundem.com.tr/borsada-yatirimci-dagilimi-portfoyun-858i-10-milyon-tl-uzeri-yatirimcilarda)); most new registrants are 21–40 ([GZT](https://www.gzt.com/ekonomi/genclerin-borsa-istahi-suruyor-115-bin-yeni-yatirimci-piyasaya-girdi-halka-arzlar-hiz-kesmedi-ekonomi-haberleri-4207072)) | Mature retail base | Mixed |
| Financial literacy need | Below OECD average ([Fintables](https://fintables.com/arastirma/yazilar/davranissal-finans/finansal-okuryazarlik-nedir)); regulator runs its own literacy platform ([SPK](https://spk.gov.tr/finansal-okuryazarlik-platformu)) | Served by many | Served by many |
| Competition | Few, untested local apps | Saturated | Saturated, but language niches exist |
| Consumer WTP | Low (TRY pricing) \[Hypothesis\] | Highest | Medium |
| Your access | Strong: universities, clubs, fintech network | Weak | Weak |
| Data cost | BIST delayed data via a sub-distributor (Phase 7) | Cheap for display-licensed delayed/IEX-type feeds | Same as US |
| Regulatory clarity | SPK rules on advice; prize draws need permits | Clearer for education apps | Varies |

**Why not US-first:** saturated, highest acquisition cost, and no unfair advantage for a Turkey-based team. **Why not Turkey-only:** consumer revenue in TRY is unlikely to cover data, AI and team costs (see Phase 6). **Why students:** they are concentrated (clubs, classes), socially competitive, and institutions already pay for classroom simulators abroad (StockTrak's model), which is a proven buyer behaviour Turkey lacks a local product for.

## Phase 3 — Product concept and differentiation

**Recommendation: Direction D, a skill-rated investing game built on historical replays. It is a narrowed version of C (the hybrid) that drops the parts with no defensible edge.** Ratings in the table are relative judgements \[Hypothesis\].

|  | A. Competitive stock game | B. Education platform + realistic simulator | C. Hybrid (sim + learning + competition + social) | **D. Skill-rated replay game (proposed)** |
| --- | --- | --- | --- | --- |
| Core experience | Live-market tournaments ranked by return | Courses and a paper-trading account | Everything in one app | 10-minute anonymized historical scenarios; decisions scored on risk-adjusted outcome and process; Skill Rating; weekly matched leagues; AI debrief + one linked lesson |
| Value proposition | Thrill of winning | Learn properly | Learn, practise, compete | "Find out if you're actually good at investing, and get better, fast" |
| Differentiation | None (StockPe, Kapalıçarşı, Invstr exist) | Low (Investopedia, WSS, Borsagram, UseFinLit) | Low; it is what every 2026 entrant pitches | **Fair scoring + fast feedback + a rating people can show** |
| Retention potential | Medium while a season runs; luck-driven, so skilled players churn | Low; lesson apps decay after the novelty | Medium | **Medium–high**: weekly fresh scenarios, ladder, social leagues |
| Monetization | Prize pools / entry fees push towards gambling law; ads | Subscriptions, courses | Subscriptions | Sponsored leagues, institution licences, Pro subscription |
| Development complexity | Medium; needs live data licence | Medium–high; large content load | High | **Medium; MVP needs only historical data** |
| Main risks | Teaches gambling; legal exposure for cash prizes | Commodity; low engagement | Feature bloat, no clear story | Replays may feel like homework; scenario content is work to produce; must prove rating is credible |

### Why D wins

1. **It fixes the documented flaw of the category** (luck-rewarding leaderboards) instead of adding another feature.
2. **Replays make the game fair and fast.** Everyone sees the same data, a "season" can be 10 minutes, and results are known instantly. Live markets give each user one noisy outcome every few weeks.
3. **It avoids the expensive part of the stack at the start.** No real-time display licence for the MVP (Phase 7).
4. **The rating creates a reason to stay and to share,** and gives clubs and sponsors something to organise around.
5. **It is market-agnostic.** The same engine runs on BIST, US or any historical dataset, so expanding beyond Turkey is mostly translation and data.

**Honest caveats:** replay itself isn't new (TradingView's Bar Replay; Spot212's "time machine"), and risk-adjusted ranking exists in StockTrak classrooms. The bet is on the **combination and packaging** for beginners on mobile, not on a single invention. That is a thinner moat than it sounds, so speed and community matter more than the code.

## Phase 4 — Feature and gameplay design

**The MVP is the replay game, its scoring and leagues, 15 lessons and an AI debrief; everything else waits until week-4 retention is proven.** Release: MVP / V2 (months 4–9) / Later / Never. Complexity: S (days), M (1–3 weeks), L (1–2 months), XL (more). Retention impact is a \[Hypothesis\].

### Core game (new category, the heart of Direction D)

| Feature | What it does · problem solved | Release | Complexity | Retention |
| --- | --- | --- | --- | --- |
| Replay Challenges | 5–10 decision points on anonymized historical data (tickers and dates hidden, prices rebased to 100). Solves slow, noisy feedback | **MVP** | L | High |
| Skill Rating | Chess-style rating that moves with risk-adjusted results. Solves "am I good or lucky?" | **MVP** | M | High |
| Matched weekly leagues | Cohorts of \~30 at similar rating; promotion/relegation. Solves beginners facing experts | **MVP** | M | High |
| Private leagues (clubs, classes) | Organiser creates a league, invites by code, sees results. Solves distribution and B2B value | **MVP** | M | High |
| Scenario reveal | After the debrief: "This was Turkey, August 2018" with context. Turns a game into a history lesson | **MVP** | S | Medium |

### Virtual trading

| Feature | What it does · problem solved | Release | Complexity | Retention |
| --- | --- | --- | --- | --- |
| Starting virtual balance | Fixed per scenario/arena (Phase 5) | **MVP** | S | — |
| Buying and selling (market orders) | Core action | **MVP** | S | — |
| Portfolio + P&L vs benchmark | Shows return *and* what the index did | **MVP** | M | Medium |
| Transaction history | Required for journal and debrief | **MVP** | S | Low |
| Commissions and trading costs | 0.1% + spread; teaches that churning costs money, blocks spam trading | **MVP** | S | Low |
| Stock discovery | Screener and company pages for live sandbox | V2 | M | Medium |
| Live-market sandbox | Personal portfolio on delayed live prices | V2 | L (+ data licence) | Medium |
| Watchlists | Track names in sandbox | V2 | S | Medium |
| Limit orders | Teaches order types; unlocked by a lesson | V2 | M | Low |
| Dividends and stock splits | Correct total return; competitors get this wrong | V2 (live); MVP data uses adjusted prices | M | Low (trust) |
| Price alerts | Re-engagement in sandbox | Later | S | Medium |
| Leverage, options, crypto | Excitement, but drives gambling behaviour and legal attention | Never in MVP; options as a lesson track later | — | — |

### Financial education

| Feature | What it does · problem solved | Release | Complexity | Retention |
| --- | --- | --- | --- | --- |
| Micro-lessons linked to each challenge | 3-minute lesson on the concept the player just got wrong | **MVP** (15 lessons) | M (content) | Medium |
| Risk management, diversification, market psychology | The concepts the scoring rewards; must come first | **MVP** | M | Medium |
| Beginner → advanced learning paths | Structured progression | V2 | L | Medium |
| Candlestick charts, moving averages | Basic technical literacy for replays | V2 | M | Low |
| RSI, MACD | Common requests; teach limits honestly | Later | M | Low |
| Financial statements, valuation | Fundamental track; needs fundamentals data | Later | L | Low–medium |

### Gamification

| Feature | What it does · problem solved | Release | Complexity | Retention |
| --- | --- | --- | --- | --- |
| XP and levels | Rewards learning and process, never returns (Phase 5) | **MVP** | S | Medium |
| Daily missions (3) | One small reason to open the app | V2 | S | Medium |
| Weekly challenge | The anchor ritual: new scenario every Monday | **MVP** (same as Replay Challenges) | — | High |
| Achievements | Mark milestones like "held through a 20% drawdown" | V2 | S | Low–medium |
| Seasons | 8-week seasons aligned to semesters | V2 | S | Medium |
| Friends and social competition | Invite friends, compare ratings | V2 | M | Medium–high |
| Historical market scenarios | = Replay Challenges | **MVP** | — | — |
| Streaks | Effective but can feel manipulative; use weekly, not daily, streaks | V2 | S | Medium |

### AI features

| Feature | What it does · problem solved | Release | Complexity | Retention |
| --- | --- | --- | --- | --- |
| AI debrief of decisions | After each challenge: 3 bullet points on process (sizing, diversification, reaction to drawdown). Must never say "buy X" | **MVP** | M | High |
| Explanation of concepts | "What is a drawdown?" in context | V2 | S | Low |
| AI trading journal | User writes a one-line thesis before a trade; AI checks it against the outcome later | V2 | M | Medium |
| Personalized learning recommendations | Picks the next lesson from mistake patterns | V2 | M | Medium |
| Open interactive assistant | General chat; costly, hard to keep within "education not advice" | Later | M | Low |

**Cut on purpose:** social feed of picks, chat rooms, copy-trading, price prediction games, real-money prizes. Each adds moderation load or regulatory risk (Phase 7) without strengthening the core loop.

## Phase 5 — Game economy design

**Design rule: virtual money is never a reward. Money measures decisions; XP rewards learning; Skill Rating rewards risk-adjusted results; achievements mark milestones.** If money could be earned through missions or bought, rankings would measure grinding or spending, not skill. All numbers below are proposed starting values \[Hypothesis\] to be tuned with beta data.

### The four "currencies" and what each is for

| Element | Measures | Earned by | Can it be bought? | Resets? |
| --- | --- | --- | --- | --- |
| Virtual money | The outcome of investment decisions inside one portfolio | Nothing; fixed starting balance (+ scheduled savings deposit in sandbox) | Never | Per challenge / per season |
| XP and levels | Effort and learning | Lessons, quizzes, journaling, reviews (capped daily) | Never | Never |
| Skill Rating | Investing skill, relative to others | Risk-adjusted placement in rated challenges and arenas | Never | Soft reset each season |
| Achievements | Notable behaviours and milestones | One-off events (e.g. "stayed invested through a 20% drawdown") | Never | Never |

### Two modes, two economies

|  | Replay Challenges (MVP) | Live Sandbox (V2) | Live Arenas (V2) |
| --- | --- | --- | --- |
| Purpose | Rated, fair skill game | Personal practice on today's market | Seasonal competition on today's market |
| Starting money | 100,000 units of the scenario's currency (₺ or $) | ₺100,000 (BIST) or $10,000 (US) | ₺100,000 or $10,000, identical for all |
| Extra money | None | +₺5,000 / +$500 on the 1st of each month, simulating a savings habit | None |
| Daily free money | No (it rewards opening the app, not deciding well) | No | No |
| Reset | Every challenge is fresh | 1 voluntary reset per 90 days; old portfolio stays visible on the profile | New season every 8 weeks |
| Ranked? | Yes → Skill Rating | **No** (private progress vs benchmark only) | Yes → Skill Rating |
| Rules | Max 25% in one position; min 4 holdings when fully invested; 0.1% cost per trade | Free, but debrief flags concentration | Same as Replay, plus max 20 trades/day |

### How a challenge is scored (rewarding decisions, not just returns)

Each rated challenge or arena produces a score from 0 to 100, ranked within the player's cohort:

```latex
\text{Score} = 100 \times \left(0.60\, P_{\text{RAR}} + 0.25\, D + 0.15\, Q\right), \qquad \text{RAR} = \frac{R_p - R_b}{\max(\sigma_p,\ 10\%)}
```

- **RAR** (risk-adjusted excess return): portfolio return minus benchmark return, divided by the portfolio's annualized volatility, with a 10% floor so holding cash can't produce an infinite score. P is the player's percentile in the cohort (0–1).
- **D** (discipline, 0–1): starts at 1; −0.25 for each breach of the player's own stated stop-loss or for a drawdown deeper than 2× the benchmark's.
- **Q** (process quality, 0–1): share of trades with a one-line thesis written before the trade, plus a check that the post-game debrief was read. Capped, so it cannot dominate.

**Worked example (March 2020 replay, benchmark +5%):** Player A holds 4 volatile stocks and returns +22% with 60% volatility → RAR = 0.17 / 0.60 = 0.28. Player B holds 8 stocks, returns +12% with 18% volatility → RAR = 0.07 / 0.18 = 0.39. **B outranks A** despite the lower return, which is the lesson the category currently fails to teach.

### Skill Rating

- Everyone starts at **1,000**. After each rated game: new rating = old + K × (actual percentile − expected percentile), with expected percentile = 1 / (1 + 10^((cohort average − player rating) / 400)).
- **K = 40** for a player's first 10 rated games (fast placement), **K = 20** afterwards.
- **Season soft reset:** rating = 1,000 + 0.75 × (rating − 1,000), so veterans keep an edge but must re-prove it.
- A rating is shown only after **5 placement games**, to limit luck in the first number people see.

### Leagues: fair competition between beginners and experts

| Tier | Rating | Cohort | Weekly movement | Extra rules |
| --- | --- | --- | --- | --- |
| Bronze | below 1,100 | 30 players | Top 7 promoted | Guided hints available |
| Silver | 1,100–1,299 | 30 | Top 7 up, bottom 5 down | — |
| Gold | 1,300–1,499 | 30 | Top 5 up, bottom 5 down | No hints |
| Platinum | 1,500+ | 30 | Bottom 5 down | Harder scenarios (shorter warning, more noise) |

Private club or class leagues sit outside this ladder, so a professor can run one league for a mixed-ability class.

### XP (effort) and levels (unlocks)

| Action | XP | Cap |
| --- | --- | --- |
| Finish a lesson | 10 | 6 lessons/day |
| Quiz at 100% | +5 | — |
| Finish a replay challenge | 20 | 3/day |
| Write a thesis before a trade | 3 | 5/day |
| Read the AI debrief | 5 | 3/day |
| Weekly review completed | 25 | 1/week |
| **Daily XP ceiling** | **150** | Stops grinding |

| Level | Total XP | Unlocks (also requires passing that topic's quiz) |
| --- | --- | --- |
| 1 | 0 | Bronze league, 3 starter scenarios |
| 2 | 100 | Scenario archive (replay past weeks, unrated) |
| 3 | 300 | Limit orders (after the order-types lesson) |
| 5 | 900 | Sector and fundamentals panels in scenarios |
| 8 | 2,200 | Create a private league |
| 10 | 3,500 | Short-selling scenarios (after the risk lesson) |
| 15 | 7,500 | Scenario editor (propose a historical period) |

Levels never add money or rating. They unlock **tools and content**, so progress means capability.

### Anti-exploit design

| Exploit | Countermeasure |
| --- | --- |
| All-in on one volatile stock ("go big or go home") | 25% position cap in rated play; volatility in the score denominator |
| Looking up the real history during a replay | Tickers and dates hidden; prices rebased to 100; random start offset; small noise added; reveal only after submission |
| Trading at stale prices when live data is delayed (users see real-time elsewhere) | Orders fill at the first delayed-feed price **timestamped after** the order, or at next close in arenas |
| Reset until lucky | 1 reset per 90 days; past portfolios stay visible; arenas have no resets |
| Multiple accounts to farm a top rank | Verified phone/e-mail per account; device checks; prizes (if any) need identity check |
| Spam trading for XP or volume | No XP for trades; 0.1% trading cost; 20 trades/day cap in arenas |
| Holding cash to dodge volatility | 10% volatility floor; minimum 70% invested at scenario end in rated play |
| Writing junk theses for process points | Process is 15% max; AI flags empty or copied theses |

## Phase 6 — Monetization and business model

**Recommendation: lead with institutions and sponsors (B2B2C), add a consumer Pro subscription second, and skip advertising.** In the hypothetical scenarios below, institution and sponsor revenue is what makes the business work; consumer subscriptions in TRY alone do not cover costs.

### Strategy options

|  | 1. Institution licences (B2B2C) | 2. Sponsored leagues and challenges | 3. Consumer Pro subscription | 4. Advertising |
| --- | --- | --- | --- | --- |
| Who pays, for what | Universities, instructors, bootcamps, high schools: private leagues, class dashboards, graded assignments, scenario packs per course | Banks, fintechs, finance employers: a branded seasonal league, educational content, opt-in access to top-rated students for recruiting | Individuals: unlimited rated play, full scenario archive, deep AI debrief, personal bias profile, skill certificate | Advertisers: impressions |
| Why they'd pay | Practical finance teaching is hard to deliver; foreign tools (StockTrak) cost $19.99–$31.95 per student ([StockTrak](https://www.stocktrak.com/take-advantage-of-stocktraks-short-service-level/)) and have no BIST/Turkish content | Reach young, financially curious users in a trusted setting; employer branding; a talent signal | Progress, status, CV credential | — |
| What stays free | The full student experience in a class league | Everything for players | 1 rated challenge/day, weekly league, core lessons, basic debrief | — |
| Pricing \[Hypothesis\] | ₺500 per student per semester, or ₺150K–400K per year site licence | ₺250K–1M per 8-week season depending on reach | TR: ₺149/mo or ₺990/yr. EN: $6.99/mo or $39.99/yr | — |
| Revenue opportunity | Steady, predictable, renewals tied to the academic year | Largest per deal; seasonal | Scales with users but low conversion: freemium apps convert a median 2.1% of downloads by day 35 vs 10.7% for hard paywalls ([RevenueCat SOSA 2026](https://revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026)) | Small at this scale |
| Risks and limits | Slow procurement; one champion per institution; seasonal usage | SPK sensitivity if sponsor is a broker (no product promotion inside "education"); prize draws need Milli Piyango permission (Phase 7); perceived bias | Low TRY price points (local rivals charge $0.99/mo at [Kapalıçarşı](https://apps.apple.com/us/app/kapal%C4%B1%C3%A7ar%C5%9F%C4%B1-borsa-hisse-alt%C4%B1n/id6757092218)); hard paywalls convert better but feel hostile to students | Erodes trust; finance ads are regulated; **not recommended** |

Price benchmarks \[Verified\]: Invstr Pro $3.99/mo ([App Store](https://apps.apple.com/GB/app/id881389278?mt=8)); Borsagram ¥500/mo or ¥1,500/yr; Finelo $9.99–$24.99 with a required subscription; TradingView Essential promo $12.95/mo.

### Three illustrative business scenarios (all figures hypothetical, USD per year)

| Line | Small (year 1) | Growing (year 2) | Successful (year 3–4) |
| --- | --- | --- | --- |
| Downloads (cumulative) | 15,000 | 200,000 | 1,500,000 |
| Monthly active users | 2,500 | 35,000 | 250,000 |
| Paying share of MAU · price | 2% · $4/mo | 2.5% · $5/mo | 3% · $6/mo |
| **Consumer revenue** | $2,400 | $52,500 | $540,000 |
| Institutions · avg. contract | 3 · $1,500 | 20 · $2,500 | 100 · $4,000 |
| **Institution revenue** | $4,500 | $50,000 | $400,000 |
| Sponsored seasons · avg. deal | 1 · $6,000 | 6 · $15,000 | 20 · $25,000 |
| **Sponsor revenue** | $6,000 | $90,000 | $500,000 |
| **Total revenue** | **$12,900** | **$192,500** | **$1,440,000** |
| Market data licensing | $1,200 | $30,000 | $90,000 |
| Backend and cloud | $1,800 | $15,000 | $70,000 |
| AI API usage | $1,000 | $18,000 | $100,000 |
| App store fees (15% of consumer) | $360 | $7,875 | $81,000 |
| Marketing and acquisition | $4,000 | $50,000 | $300,000 |
| Content production | $3,000 | $30,000 | $120,000 |
| Team, maintenance and support | $3,000 (freelance; founders unpaid) | $120,000 (4 people) | $550,000 (10 people) |
| **Total costs** | **$14,360** | **$270,875** | **$1,311,000** |
| **Result** | **−$1,460** | **−$78,375** | **+$129,000 (\~9% margin)** |

**Assumptions behind the cost lines:**

- **Data:** year 1 uses licensed historical end-of-day data only. Year 2 adds a commercial display licence for delayed US prices (e.g. Massive's Business plans start at $2,000/mo plus exchange fees, [Massive](https://massive.com/blog/polygon-integrates-nasdaq-basic-to-deliver-market-data-to-leading-applications-and-websites); Twelve Data's business plans start at $499/mo, [Twelve Data](https://twelvedata.com/pricing-business)) and a BIST delayed-data sub-distribution agreement, whose price is **not public** and must be quoted.
- **AI:** \~8 short debriefs per active user per month at about $0.004 each with a small model \[Estimate\].
- **Store fees:** 15% under the Apple and Google small-business programmes (30% standard).
- **Team:** Istanbul-based salaries \[Hypothesis\].

**What the scenarios say:** institutions plus sponsors are 62% of revenue in the successful case. Without sponsors, Growing loses about $168K and Successful about $371K. **The business stands or falls on B2B2C demand, so that is what validation must test first** (Phase 8).

## Phase 7 — Market data, technology and legal considerations

**Finding: real-time data is unnecessary for learning and is the most expensive, most restricted part of the stack. Start with licensed historical data, add delayed live data in V2, and never use a personal-use API plan in a commercial app.** Legal points below describe rules found in sources; they are not legal conclusions. Book a one-hour consult with a capital-markets lawyer before launch.

### Market data options

| Data | Access route | Cost | Redistribution and limits |
| --- | --- | --- | --- |
| **Borsa Istanbul, real-time** | Become a licensed Distributor by signing BIST's Data Distribution Agreement ([BIST FAQ](https://borsaistanbul.com/sss/veri-dagitim-ve-endeks-lisanslama)) | Per-user fees; not public in the pages reviewed | Per-user licensing; brokers show it to their own clients (e.g. one licence can't show live data on two channels at once, [İş Bankası](https://www.isbank.com.tr/borsa-istanbul-veri-lisansi-paketleri)) |
| **Borsa Istanbul, delayed / end-of-day** | Become a Sub-distributor through an authorized Distributor; sub-distributors may distribute data with no per-user fee, such as limited level 1, delayed and reference data ([BIST](https://www.borsaistanbul.com/sss/veri-endeks-yayini-ve-satisi)) | Negotiated with the distributor \[must be quoted\] | BIST also regulates "derived data" (processed BIST data), which covers transformed replays |
| **BIST historical** | BIST sells historical data ("Geçmişe Dönük Veri Satışı" in its data menu) or via distributors | Must be quoted | Confirm display rights in a consumer app |
| **US, delayed or partial real-time** | Commercial API plan with display rights | Twelve Data business plans from $499/mo; its default feed covers \~5% of US volume from venues allowing redistribution without extra licences ([Twelve Data](https://support.twelvedata.com/en/articles/9935903-us-equities-market-data)). Massive Business + EDGX $2,000/mo, + Nasdaq Basic $4,000/mo, plus exchange fees ([Massive](https://massive.com/blog/polygon-integrates-nasdaq-basic-to-deliver-market-data-to-leading-applications-and-websites)) | Twelve Data Basic/Grow plans forbid showing data to third parties ([Twelve Data](https://support.twelvedata.com/en/articles/5332349-commercial-and-personal-usage)); Massive's individual plans ($0–$199/mo) are for non-professional individual use |
| **US historical (for replays)** | Same providers; flat files | Included in many plans | Check that displaying transformed historical bars to users is allowed |

**Delayed vs real-time:** for an education game, 15-minute delayed or end-of-day prices are enough, if the fill rule in Phase 5 prevents users trading on stale prices. Real-time matters only for traders, who are not the target.

### What realistic simulation needs technically

- **Data layer:** adjusted price history (splits and dividends applied correctly; competitors are criticised for getting this wrong), trading calendars and holidays, corporate actions, FX rates for TRY/USD conversion.
- **Order engine:** market and limit orders, fill rules tied to data timestamps, commission and spread model, BIST daily price limits, market hours.
- **Scenario engine (MVP core):** picks a historical window, anonymizes (rebase to 100, hide names, random offset, small noise), defines decision points and the benchmark, stores everyone's run for identical scoring.
- **Scoring and rating service:** computes return, volatility, drawdown, RAR, discipline and process scores; updates ratings and leagues in batch jobs.
- **AI debrief:** structured inputs (trades, scores, scenario facts) → small model → 3 bullets, with a filter that blocks security-specific buy/sell language.
- **App:** cross-platform mobile (Flutter or React Native), push notifications for weekly releases and league results, analytics events from day one.

### Legal and regulatory boundaries (Turkey first)

| Activity | What the sources say | Design implication |
| --- | --- | --- |
| Investment advice | Under Law 6362 and Communiqué III-55.1, investment advisory means person-specific recommendations and needs SPK authorization; general commentary, analysis and education are not advice ([law-firm guide](https://bilalalyar.av.tr/yatirim-danismanligi-izni/)). Unauthorized capital-markets activity is sanctioned under Art. 109 ([Bloomberg HT](https://www.bloomberght.com/spk-dan-sosyal-medya-uyarisi-2111625)) | AI and content explain concepts and review **simulated** decisions; never "buy/sell X" on real securities; no personalised portfolios for real money |
| Social stock promotion | SPK has warned about stocks being marketed through social media groups and chat rooms ([SPK](https://spk.gov.tr/duyurular/basin-duyurulari/2023/sosyal-medya-uzerinden-hisse-pazarlanmasina-iliskin-duyuru)), and has acted against accounts that recommended stocks then sold them ([Paratic](https://paratic.com/o-hissede-al-ve-tut-onerisi-verenlere-ceza-yagdi/)) | No public stock-pick feed or chat in MVP; anonymized replays reduce this risk to near zero |
| Brokerage | Executing real trades or holding client money is a licensed activity | Stay a simulator; no real-money accounts, no order routing |
| Prizes | Turkish companies run prize draws with Milli Piyango İdaresi permission, typically excluding under-18s (e.g. [Akbank](https://www.akbank.com/kampanyalar/akbank-mobilde-cekilis-kampanyasi), [Ipsos](https://www.ipsos.com/tr-tr/node/1061071)) | Avoid cash prizes; use certificates, internships, event invitations; any draw goes through a permit |
| Personal data (KVKK) | Applies to all user data; recruiting access to students needs explicit consent \[Hypothesis\] | Opt-in talent sharing; privacy notice in Turkish |
| Minors | Prize campaigns exclude under-18s in the examples above | 18+ at launch, or a separate school mode with institutional consent |

**US notes:** a pure simulator with no real accounts is not a broker; personalised advice would raise adviser questions; app gamification has drawn enforcement when attached to real trading (Robinhood paid $7.5M in Massachusetts over confetti animations, scratch tickets and push prompts, [ThinkAdvisor](https://www.thinkadvisor.com/2024/01/18/robinhood-to-pay-7-5m-over-gamification-practices/)). This matters if the product ever adds broker referrals.

**Education vs regulated services, in one line:** the app teaches and scores decisions made with fake money on past or delayed data; it never tells a person what to do with their real money, never touches real money, and never routes orders.

## Phase 8 — MVP and validation strategy

**Core hypothesis to test: "Students will come back every week to a fair, rated investing replay game, and clubs, instructors or sponsors will pay to organise it."** Test the paying side as early as the playing side; Phase 6 shows the business depends on it. Thresholds below are targets \[Hypothesis\], not industry benchmarks.

### MVP definition

| Item | Definition |
| --- | --- |
| Initial audience | Turkish university students aged 19–25, new to investing (< 1 year), recruited through 3–5 investing/finance clubs and 2–3 instructors |
| Core user problem | "I want to learn investing, but I can't tell if I'm good or lucky, real feedback takes months, and the advice around me is tips and hype." |
| MVP features | Weekly replay challenge (TR and US scenarios), Skill Rating with 5 placement games, matched weekly leagues, private club/class leagues with an organiser dashboard, AI debrief (3 bullets), 15 micro-lessons, XP and levels, bilingual UI |
| Postponed | Live sandbox and live data, limit orders, watchlists, alerts, options, crypto, social feed, chat, daily missions, open AI assistant, subscriptions (only a "Pro waitlist" button) |

### Onboarding and first session (aim: the "aha" in under 3 minutes)

RevenueCat reports that 55% of trial cancellations happen on day 0 ([RevenueCat](https://www-docs.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026)), so the value must land in the first session.

1. **One screen, two questions:** "Have you ever invested?" and "Turkish or English?". No long questionnaire.
2. **Instant mini-replay (90 seconds):** "A market just fell 30% in four weeks. Sell, hold or buy more?" Three decisions on an anonymized chart.
3. **Reveal and score:** "This was March 2020. Your decision beat 64% of players on risk-adjusted terms." One-line AI explanation.
4. **Hook:** "Play 4 more to get your Skill Rating" + "Join your club's league" (code or link).
5. **Account creation only after the first result,** so sign-up follows value.

### First week

| Day | Experience | Purpose |
| --- | --- | --- |
| 1 | Mini-replay + 1 placement game | Aha moment |
| 2 | 2 placement games + first lesson triggered by a mistake | Learning tied to play |
| 3 | Rating revealed; placed into a Bronze/Silver cohort or club league | Identity and status |
| 4–5 | Weekly challenge released (Monday in steady state) | The ritual |
| 6 | Mid-week standings push: "You're 9th of 30; 2 players within 10 points" | Social pull |
| 7 | League results, promotion/relegation, scenario reveal, weekly review (+25 XP) | Closure and reason to return |

### Main retention loop

New weekly scenario → play (10 min) → score and AI debrief → one linked lesson → rating and league position change → standings notifications during the week → results and promotion on Sunday → next scenario. (Drawn in Phase 9.)

### Key success metrics

| Metric | Target for "continue" |
| --- | --- |
| Week-1 retention (played in week 2) | ≥ 40% |
| Week-4 retention | ≥ 20% |
| Weekly challenge completion among weekly actives | ≥ 60% |
| Debrief → lesson click-through | ≥ 30% |
| Placement completion (5 games) | ≥ 50% of sign-ups |
| Invites per active user (club leagues) | ≥ 0.5 |
| Clubs asking to run a second season | ≥ 2 of 5 |
| Paid pilot or sponsor commitment (LOI or invoice) | ≥ 1 |
| "Pro" waitlist taps among weekly actives | ≥ 5% |

### Validation plan before heavy development

| Step | What | Sample | Pass criterion |
| --- | --- | --- | --- |
| User interviews | Past investing behaviour, how they learn, what they'd show off; avoid pitching | 20 students, 5 instructors, 3 club presidents, 3 bank/fintech/employer-branding people | ≥ 12 of 20 students describe the "good or lucky?" or "tips and hype" pain unprompted; ≥ 2 buyers name a budget line |
| Landing page A/B | A: "Find out if you're good at investing" (rating) vs B: "Your AI investing tutor" | Club channels + ₺5–10K of social ads | Waitlist conversion ≥ 15% from club traffic, ≥ 5% from ads; A beats B |
| Waitlist | Collect e-mail, university, experience level | Target 500 | 500 sign-ups within 3 weeks |
| Prototype test ("Wizard of Oz") | Run 2 replay contests with a simple web form or spreadsheet; scores computed by hand or script; results posted in the club | 2 clubs or one class, 30–60 players | ≥ 50% play the second week voluntarily |
| Beta | TestFlight / Play beta of the MVP for 4 weeks | 150–300 users from 3–5 clubs | Metrics table above |
| Buyer test | Show the organiser dashboard; ask for a paid pilot for next semester | 10 pitches (clubs, instructors, sponsors) | ≥ 1 written commitment |

### Continue, pivot or stop (day 90)

| Outcome | Signal | Decision |
| --- | --- | --- |
| **Continue** | Week-4 retention ≥ 20%, ≥ 2 clubs want another season, ≥ 1 paid commitment | Build V2 (live sandbox, seasons, Pro subscription); raise a small pre-seed or grant |
| **Pivot to B2B education tool** | Clubs and instructors love it, individual retention < 10% outside leagues | Become a classroom/club platform (StockTrak for Turkey) |
| **Pivot to consumer game** | Strong individual retention, no institutional buyer after 10 pitches | Test English markets and consumer subscription; keep TR as community |
| **Stop** | Week-4 retention < 8% and no buyer interest after 10 pitches | Keep the engine as a portfolio project; for the AD49F course, reuse the scoring and replay engine to evaluate your investing algorithm |

## Phase 9 — Final product recommendation

**Build a small, replay-first, skill-rated investing game for Turkish university students, sold through clubs, instructors and sponsors; decide on day 90 using the gates below.**

| # | Element | Recommendation |
| --- | --- | --- |
| 1 | Product concept | Skill-rated investing game: weekly anonymized historical replays, risk-adjusted scoring, Skill Rating, matched and private leagues, AI debrief (Direction D) |
| 2 | Target audience | Turkish university students new to investing, via clubs and courses; bilingual so English markets can be tested from month 4 |
| 3 | Main differentiator | A fair rating that rewards good decisions rather than lucky bets, with feedback in minutes |
| 4 | Core gameplay loop | Weekly scenario → decide → score and debrief → lesson → rating and league → results → next week (diagram below) |
| 5 | Game economy | Fixed virtual money that is never a reward; XP for learning with a 150/day cap; Elo-style rating starting at 1,000; 25% position cap; 4 league tiers (Phase 5) |
| 6 | Monetization | Institution licences and sponsored seasons first; Pro subscription second; no ads |
| 7 | MVP features | Replay challenges, rating with placement, matched + private leagues, organiser dashboard, AI debrief, 15 lessons, XP/levels, TR/EN |
| 8 | Biggest risks | See list below |
| 9 | Estimated complexity | **Medium.** MVP: 2 developers + 1 product/content person, \~10–12 weeks (cross-platform app, scenario and scoring services, data pipeline) \[Estimate\]. V2 adds live data licences and the order engine (+2–3 months) |
| 10 | 90-day roadmap | Timeline below |

&#91;embedded content: core gameplay loop · 6 steps, weekly\]

The highlighted step is the differentiator: every round ends with a fair score and an explanation, which feeds the lesson and the league.

### Why this might fail

1. **Nobody pays.** Students won't, and institutions and sponsors may like it but never sign. This is the single biggest risk, so it's tested first.
2. **Replays feel like homework.** If scenarios aren't tense and short, the game becomes another course.
3. **Retention collapses between semesters.** Club-driven usage may follow the academic calendar.
4. **The moat is thin.** A funded rival (Midas, a bank, Borsagram, Finelo) could copy rated replays quickly; community and scenario library are the defence.
5. **Rating credibility.** If players find a way to game the score, the core promise breaks. Scoring needs testing against bots and "YOLO" strategies before launch.
6. **Regulatory drift.** Pressure to add real-money prizes, broker referrals or stock-pick feeds would move the product into SPK and prize-law territory.
7. **Founder bandwidth.** Content production (scenarios, lessons in two languages) is a steady workload, not a one-off.

### Opportunity score

Scores run 1–10 where **10 is favourable** (so low competition and low running cost score high). Overall = simple average, **5.7 / 10**.

&#91;embedded content: author's scoring · 7 dimensions · November 2026\]

| Dimension | Reasoning |
| --- | --- |
| Market opportunity | Large interest (6.5M+ Turkish equity investors, below-average literacy) but simulators historically monetize poorly |
| Competitive intensity | Crowded globally and newly crowded with AI tutors; Turkey has entrants with no traction yet; differentiation is real but copyable |
| User demand | Demand for safe practice is proven by many products; demand for *rated* practice is unproven |
| Retention potential | Category has a weak record; leagues and weekly replays could lift it, unproven |
| Monetization potential | TRY consumer pricing is low; B2B2C is plausible but unvalidated in Turkey |
| Technical feasibility | Replay MVP is well within a small team's reach; no real-time data needed |
| Cost of operation | Cheap while replay-only; live data, AI and content raise costs in V2 |

### 90-day roadmap

&#91;embedded content: 90-day roadmap · 4 phases, 3 gates\]

A missed gate pauses the next phase; Gate 3 applies the continue / pivot / stop table in Phase 8.

**Bottom line:** the idea is not worth building as "another stock simulator", and it is worth 90 days of disciplined testing as a fair, rated investing game sold through student communities. If the day-90 gates aren't met, stop or pivot without regret.

## Sources

Researched 25 November 2026. Figures from third-party estimators (AppGoblin, Adapty) are estimates, not company disclosures.

**Competitors**

- [Kapalıçarşı — App Store](https://apps.apple.com/us/app/kapal%C4%B1%C3%A7ar%C5%9F%C4%B1-borsa-hisse-alt%C4%B1n/id6757092218) · [kapalicarsi.app](https://kapalicarsi.app/)
- [Borsagram — App Store](https://apps.apple.com/jp/app/borsagram-stock-crypto/id6771329801?l=en-US)
- [Spot212 — App Store](https://apps.apple.com/tr/app/spot212/id1581603892)
- [Borsa Simülatörü: Yatırım — App Store](https://apps.apple.com/tr/app/borsa-sim%C3%BClat%C3%B6r%C3%BC-yat%C4%B1r%C4%B1m/id6765622371?l=tr)
- [StockPe — App Store](https://apps.apple.com/in/app/stockpe/id1627228375) · [AppGoblin](https://appgoblin.info/apps/com.stockpemarket)
- [Invstr — SmartAsset review](https://smartasset.com/investing/invstr-review) · [AOL fee schedule](https://www.aol.com/invstr-review-221402045.html) · [FinTech Futures](https://fintechfutures.com/?p=15224960)
- [Wall Street Survivor](https://www.wallstreetsurvivor.com/) · [StockTrak professor pricing](https://www.stocktrak.com/?p=210864) · [StockTrak service levels](https://www.stocktrak.com/take-advantage-of-stocktraks-short-service-level/)
- [TradingView pricing](https://www.tradingview.com/pricing/)
- [WTOP: 5 best sites for paper trading (Aug 2026)](https://wtop.com/news/2026/08/5-of-the-best-sites-for-paper-trading-stocks/)
- [Finelo — App Store](https://apps.apple.com/us/app/-/id6670422243) · [AppGoblin iOS estimate](https://appgoblin.info/apps/6670422243)
- [UseFinLit — hunted.space](https://hunted.space/product/usefinlit) · [Kinfora — Product Hunt](https://www.producthunt.com/posts/1055868) · [Finio — App Store](https://apps.apple.com/app/id6778564977)
- [Midas](https://getmidas.com/llms.txt)

**Category behaviour**

- [Jason Zweig: Stock Market 101 — Teaching the Wrong Lessons?](https://jasonzweig.com/?p=3618)
- [JMU: how to win a ten-week stock market game](https://jmu.edu/cob/centers/center-for-economic-education/how-to-win.shtml)
- [Jewish Press: student contest winners](https://jewishpress.com/trade-secrets-part-ii/)
- [RevenueCat: State of Subscription Apps 2026 summary](https://revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026)
- [ThinkAdvisor: Robinhood $7.5M gamification settlement](https://www.thinkadvisor.com/2024/01/18/robinhood-to-pay-7-5m-over-gamification-practices/)

**Turkish market**

- [MKK investor count via BorsaGündem](https://www.borsagundem.com.tr/pay-piyasasinda-yatirimci-sayisi-678-milyona-ulasti) · [MKK September 2026 bulletin via BorsaGündem](https://www.borsagundem.com.tr/mkk-yatirimci-sayisi-verileri-aciklandi-pay-senedi-yatirimcisi-eylul-ayinda-geriledi) · [Portfolio-size distribution](https://www.borsagundem.com.tr/borsada-yatirimci-dagilimi-portfoyun-858i-10-milyon-tl-uzeri-yatirimcilarda)
- [GZT: new young investors, Q1 2026](https://www.gzt.com/ekonomi/genclerin-borsa-istahi-suruyor-115-bin-yeni-yatirimci-piyasaya-girdi-halka-arzlar-hiz-kesmedi-ekonomi-haberleri-4207072)
- [Fintables: financial literacy in Turkey](https://fintables.com/arastirma/yazilar/davranissal-finans/finansal-okuryazarlik-nedir) · [SPK Financial Literacy Platform](https://spk.gov.tr/finansal-okuryazarlik-platformu)

**Data and legal**

- [Borsa Istanbul: data distribution FAQ](https://borsaistanbul.com/sss/veri-dagitim-ve-endeks-lisanslama) · [Sub-distributor FAQ](https://www.borsaistanbul.com/sss/veri-endeks-yayini-ve-satisi) · [Data publishing](https://borsaistanbul.com/veriler/veri-yayini)
- [Massive (Polygon) business data pricing](https://massive.com/blog/polygon-integrates-nasdaq-basic-to-deliver-market-data-to-leading-applications-and-websites) · [Twelve Data business pricing](https://twelvedata.com/pricing-business) · [Twelve Data usage rights](https://support.twelvedata.com/en/articles/5332349-commercial-and-personal-usage) · [Twelve Data US feed](https://support.twelvedata.com/en/articles/9935903-us-equities-market-data)
- [SPK: stock marketing via social media](https://spk.gov.tr/duyurular/basin-duyurulari/2023/sosyal-medya-uzerinden-hisse-pazarlanmasina-iliskin-duyuru) · [Investment advisory licence guide](https://bilalalyar.av.tr/yatirim-danismanligi-izni/) · [Bloomberg HT on Art. 109](https://www.bloomberght.com/spk-dan-sosyal-medya-uyarisi-2111625)
- [Akbank prize draw terms (Milli Piyango permit)](https://www.akbank.com/kampanyalar/akbank-mobilde-cekilis-kampanyasi)
