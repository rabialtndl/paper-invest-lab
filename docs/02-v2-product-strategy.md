# Product Strategy V2 — Skill-Based Historical Market Replay Game

Nov 25, 2026 · @raltunda

## Executive summary

**Verdict: a conditional yes. The replay-and-fair-scoring idea is the strongest part of the concept. The weakest part is the assumption that universities will pay. The research points to a different buyer: brokers and sponsors who already fund student investing competitions in Turkey and rank them badly.**

The most important finding of this round:

- **Turkey already has a student competition market, paid for by brokers.** Bulls Yatırım's 2026 student competition had \~2,000 participants, a ₺700,000 prize pool, 15 hours of training and internships for the top 10 ([Endeks24](https://www.endeks24.com/bulls-yatirim-yarismasinda-40-genc-odul-kazandi)). Boğaziçi's Investimate (10th edition, sponsored by Yatırım Finansman, technology by ForInvest) and İTÜ's SanalBorsam (9th edition) are club-run ([Dünya](https://www.dunya.com/kose-yazisi/telegram-mi-graham-mi/773556), [Webtekno](https://www.webtekno.com/itu-sanalborsam-yarismasi-3-ocak-basliyor-h119021.html)).
- **These competitions show the problem the product solves.** Bulls ranked by final portfolio value; the winner turned ₺100K into ₺825K after falling from \~₺700K to \~₺420K along the way. Investimate already adds a jury to the top 50 because returns alone are not enough. Organizers are compensating by hand for a scoring problem software could solve.

**What changes from V1:**

| Topic | V1 assumption | V2 recommendation |
| --- | --- | --- |
| First paying customer | Universities and course licences | **Broker/fintech sponsors running student competitions, with clubs as the channel**; universities only as free users at first |
| Core format | Weekly replay | **"Duplicate" weekly replay**: everyone plays the same scenario (variants shuffled per player), like duplicate bridge, so luck of the market is shared |
| Rating | Elo-style with K-factor | **Multiplayer Bayesian rating (OpenSkill, Plackett–Luce)** with visible uncertainty |
| AI review | LLM debrief per game | **Rules engine computes the judgement; templates (and later an LLM) only phrase it.** Near-zero AI cost in the MVP |
| First dataset | Undecided | **Commercially licensed US daily data first, BIST added once Borsa İstanbul quotes a price.** Players don't see which market it is during play anyway |
| Validation | Retention first | **Willingness to pay first:** a paid concierge pilot before building the app |

**Top three risks:** sponsors keep using the free broker tech they have; replays feel like a quiz rather than "the market"; and short scenarios carry too much noise to rate skill credibly.

## 1. Product feasibility

**Answer: compelling as a competition format, weak as a standalone habit app. It is closest to a mind sport (duplicate bridge, poker tournaments, chess puzzles) with a learning layer, not a learning app with a game layer.** Judgements here are \[Hypothesis\] unless linked.

### Strongest and weakest points

| Strongest | Weakest |
| --- | --- |
| Fixes a visible flaw: return-only rankings crown lucky gamblers (Bulls' winner rode a \~40% drawdown to +725%) | Hiding names and dates removes what students enjoy most about markets: real companies, today's news, talking about it with friends |
| Fast feedback: years of market history in 15 minutes | A replay can feel like a quiz with a known answer, not a market |
| Fair: everyone faces the same data | Short scenarios are noisy; one game says little about skill, so the rating needs many games before it means anything |
| Cheap to run: no live data licence | Scenario authoring is ongoing editorial work in two languages |
| Sponsor-friendly: a credible "best decision-maker" is better PR and a better hiring signal than "best gambler" | Competes for attention with free broker competitions that offer real prizes and internships |

### Will students return regularly?

Probably **during an organized season, not on their own.** Evidence: student competitions in Turkey run as time-boxed events (6 weeks for Investimate, 3 months for Bulls) tied to prizes, internships and clubs. Investimate's participation fell from 1,864 (2023) to about 900 (2025) ([Dünya](https://www.dunya.com/kose-yazisi/telegram-mi-graham-mi/773556)), a warning that even a well-known format can fatigue. Duolingo-style weekly leagues of \~30 matched users do create multi-week engagement ([Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/leagues)), but Duolingo has a daily learning goal behind them; this product would have to earn that.

**Design consequence:** plan for seasonal, community-driven usage (8–12 week seasons aligned with semesters), and treat solo daily retention as a bonus.

### Why users might abandon it

| Reason | Mitigation |
| --- | --- |
| "It's homework" (too much reading, slow turns) | Max 15 minutes per game; charts first, text second; 8–12 turns |
| "I can't tell if I'm improving" | Rating with visible uncertainty, skill breakdown by component, "luck meter" |
| "The scoring feels unfair" (I made money and ranked low) | Explain the score in one screen; show what each component rewarded |
| "I already knew this was 2008" | Rated pool excludes the most famous episodes; famous ones go to unrated Story Mode |
| "No prize, no point" | Sponsored seasons with internships and certificates; club leagues for social stakes |
| Season ends, nothing to do | Off-season practice archive; next season announced at the finale |
| Friends leak answers in group chats | Per-player shuffled variants, reveal only after the weekly window closes (Section 2) |

## 2. Historical market replay mechanics

**Recommendation: Format A, the "Weekly Duplicate". One 10–15 minute scenario per week that everyone plays, with 10 turns of anonymized history, 8 stocks plus an index fund and a deposit account, target-weight trading, and a reveal only after the week closes.** All rule values are proposed starting points \[Hypothesis\], to be tuned in playtests.

### Gameplay formats compared

|  | A. Weekly Duplicate (recommended) | B. Blitz Puzzles | C. Season Campaign | D. Live Duel |
| --- | --- | --- | --- | --- |
| What it is | Same scenario for all players each week; 10 turns; rated | 60–90 second single-decision puzzles ("market fell 25%: sell, hold, add?") | One multi-year period in 4–6 weekly chapters; portfolio carries over | Two players, same scenario, real time, turn timer |
| Session length | 10–15 min | 1–2 min | 15 min per chapter | 8–10 min |
| Skill signal | Medium per game; good over a season | Low per puzzle, high volume | Highest (long horizon) | Low (single game) |
| Fun | Good: suspense + reveal | Snackable | Story-like; slow | Highest excitement |
| Fairness | High (shared scenario) | High | High | High, but small sample |
| Leak risk | Medium (async week) | High (answers shareable) | Medium | Low |
| Build cost | M | S | M | L (real-time infra) |
| Role | **MVP core, rated** | V2 daily warm-up, unrated or separate rating | V2 club/sponsor seasons | Later, if demand appears |

### How one session works

&#91;embedded content: one Weekly Duplicate session · 7 steps, 10-turn loop\]

The plan step records a loss limit before any data appears, so the debrief can judge decisions against the player's own intent rather than the outcome.

### Rules (Format A)

| Question | Recommendation | Why |
| --- | --- | --- |
| Game length | 10 turns, 10–15 minutes | Long enough for a drawdown and recovery; short enough for a phone |
| Data frequency | Daily bars shown on the chart; **decisions once per turn**. Crisis scenarios: 1 turn = 1 week. Cycle scenarios: 1 turn = 1 month | Daily bars give realistic volatility; weekly/monthly decisions stop day-trading reflexes |
| Number of stocks | 8 anonymized stocks across 4+ sectors, + 1 index fund, + deposit account | Enough to diversify; few enough to analyse in 15 minutes |
| Cash | Yes, as a **deposit account earning the historical interest rate** of that market and period | Teaches opportunity cost; essential for Turkish periods with high deposit rates |
| Short selling | No in MVP; maybe an "inverse index" in advanced tiers | Beginners; complicates scoring; BIST short-selling rules changed over time |
| Order type | **Target weights** (sliders: "Company C: 15%"), executed at next turn's open | Teaches portfolio thinking rather than ticket entry; avoids limit-order complexity |
| Transaction costs | 0.10% commission + spread by liquidity tier (0.05% large / 0.20% mid / 0.50% small) | Penalizes churning; realistic order of magnitude \[Estimate\] |
| Price limits | Apply the market's historical daily limits (e.g. BIST) | Credibility |
| Events and volatility | Between turns, 0–2 **news cards** written from what was public at that date, neutral and anonymized ("Country's central bank raises rates by 6 points") | Adds tension and teaches reading news without hindsight |
| Benchmark | Market index of the scenario, shown during play | Makes up- and down-markets equally winnable |

### Scenario selection and balancing

- **A balanced pool by type:** crash, recovery, bull run, sideways chop, sector rotation, rate shock, currency/inflation shock. Each season mixes types so no single style wins all season.
- **Bot calibration before release:** run 1,000 bots per scenario (buy-and-hold index, equal weight, momentum, random). **Target: buy-and-hold index scores \~50/100.** If a simple bot scores above 70, the scenario is too easy to game and is reworked.
- **Difficulty tags** (stock count, volatility, news density) feed the Platinum-tier pool.

### Stopping recognition and leaks

| Threat | Countermeasure |
| --- | --- |
| Recognizing the price shape (2008, March 2020, August 2018 lira crisis) | Famous episodes go to **unrated Story Mode**; rated pool uses less famous periods and sector-specific events |
| Looking up the company | Prices rebased to 100; generic names ("Company C — retail, large cap"); random 1–5 day start offset; no exact dates or currencies shown |
| A friend who finished tells others "C crashes in turn 5" | **Per-player shuffle** of which stock is A–H; **3 parallel variants** of equal difficulty per week; identity reveal only after the week closes; club events can run as a live 20:00 session |
| Multi-accounts to see the scenario first | One rated attempt per verified account; device and phone checks |
| Perfect-foresight play | Flag accounts whose timing beats 99% of bots repeatedly; manual review |

## 3. Skill-based scoring system

**Recommendation: a 0–100 "Decision Score" with five components. 60% is outcome-based but luck-adjusted, and 40% is judged only from what the player knew at the time.** Weights are a starting hypothesis to be calibrated (see below).

### The core difficulty: good outcomes are not good decisions

A single scenario cannot prove skill: a reckless bet can win and a sound plan can lose. People also judge decisions by their outcomes. In Baron and Hershey's experiments, subjects rated the same decision as better thinking when its outcome happened to be favourable ([Baron & Hershey 1988](https://www.sas.upenn.edu/%7Ebaron/papers.htm/judg.html)), and a 2023 pre-registered replication with 692 participants confirmed the effect ([IRSP](https://reference-global.com/article/10.5334/irsp.751)). The scoring therefore separates three questions:

1. **How good was the result after adjusting for risk and luck?** (outcome, luck-adjusted)
2. **How much risk did you take relative to the market?** (drawdown, concentration)
3. **Did your decisions follow a sound process given what you knew then?** (ex-ante, outcome-blind)

Two tools make outcome-based parts fairer:

- **Duplicate play:** everyone faces the same scenario, so the "luck of the market" is shared. Only the luck of choices differs.
- **Luck baseline:** each player's result is compared to **1,000 random portfolios built under the same constraints** (same number of holdings, same turnover). Beating 85% of random portfolios with similar concentration means more than a high return that any concentrated random portfolio could have produced.

### Components and formula

| # | Component | Weight | How it is measured (MVP) | Timing |
| --- | --- | --- | --- | --- |
| C1 | Luck-adjusted risk-adjusted return | 35% | RAR = (portfolio return − benchmark return) ÷ max(annualized volatility of daily returns, 10%). Score = percentile of RAR against the 1,000 constrained random portfolios | Outcome |
| C2 | Drawdown control | 15% | Score = 104 − 36 × (portfolio max drawdown ÷ benchmark max drawdown), capped 0–100. Equal to the benchmark ≈ 68; twice the benchmark ≈ 32 | Outcome |
| C3 | Diversification and sizing | 15% | Effective holdings N = 1 ÷ sum of squared weights (risky assets). Score = 100 × min(1, (N − 1) ÷ 5). **Capped at 30 if average cash > 50%** | Ex-ante |
| C4 | Consistency | 10% | Share of turns where return vs benchmark was better than −2% | Outcome |
| C5 | Decision process | 25% | Rubric: plan and loss limit set before turn 1 (20 pts); stayed within own loss limit, or changed plan with a stated reason (25); position size scaled to volatility (20); changes made after new information, not last-turn window dressing (15); turnover and costs reasonable (20) | Ex-ante |

```latex
\text{Decision Score} = 0.35\,C_1 + 0.15\,C_2 + 0.15\,C_3 + 0.10\,C_4 + 0.25\,C_5
```

**Why these and not others:** Sharpe ratio is the familiar idea behind C1, but computed from 10 turn returns it is too noisy, so volatility comes from daily returns and the comparison is to random portfolios. Sortino (downside volatility) is a V2 option. Benchmark-relative return is built into C1, so up- and down-markets are equally winnable.

### Testing it on five player profiles

Illustrative scenario: benchmark return +4%, benchmark max drawdown 15%. Inputs below are invented to test the formula, not data.

| Profile | Return | Volatility | Max drawdown | Effective holdings | Avg. cash | RAR | C1 pct | C2 | C3 | C4 | C5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P1 High return, extreme risk | +30% | 70% | 35% | 2 | 5% | 0.37 | 75 | 20 | 20 | 50 | 30 |
| P2 Moderate return, low risk | +9% | 18% | 9% | 6 | 15% | 0.28 | 65 | 82 | 100 | 80 | 75 |
| P3 Low return, mostly cash | +1.5% | 6% (floored 10%) | 3% | 4 | 80% | −0.25 | 25 | 97 | 30 (cap) | 70 | 50 |
| P4 Diversified, consistent | +12% | 20% | 10% | 8 | 10% | 0.40 | 78 | 80 | 100 | 90 | 85 |
| P5 One lucky all-in bet | +60% | 95% | 30% | 1.5 | 0% | 0.59 | 85 | 32 | 10 | 40 | 20 |

&#91;embedded content: illustrative profiles from the table above · weights 35/15/15/10/25\]

**Reading:** the diversified, consistent player wins and the low-risk player is second. The three weak styles land together in the mid-40s, so **no flawed strategy wins**. The lucky bettor still collects the most C1 points, which is honest: some luck always leaks through. Its total is held down by the process and risk components.

### Calibrating the weights (before launch)

- **Bots:** buy-and-hold index should score \~50, random portfolios \~35–45, a disciplined rules-based bot 65–75 \[targets\].
- **Expert agreement:** 3–5 finance instructors rank 30 anonymized playthroughs; adjust weights until the formula agrees with their ranking at least 70% of the time on pairwise comparisons.
- **Stability:** the same player profile played on 5 different scenarios should land within ±10 points.

### How players could exploit the score

| Exploit | Effect | Fix |
| --- | --- | --- |
| Closet indexing (copy the index fund) | Guaranteed \~50 | Acceptable: 50 is "average" by design; to rank you must beat it |
| Fake diversification (8 stocks, same sector) | Inflates C3 | V2: correlation-adjusted effective holdings |
| Sit in cash, buy at the end | Low volatility, tiny drawdown | 10% volatility floor; cash cap in C3; C5 penalizes last-turn changes |
| Set a huge loss limit to never "break" it | Free C5 points | Loss limits above 2× benchmark drawdown earn no plan points |
| Spam reasons for every change | Free C5 points | Reasons are optional notes; C5 uses timing and sizing data, not text, in the MVP |
| Answer-sharing across friends | Inflates everything | Per-player shuffle, parallel variants, delayed reveal (Section 2) |
| Many accounts, keep the best | Inflates rating | One rated attempt per verified account; rating uses all games |

## 4. Chess-style rating system

**Recommendation: use OpenSkill (Weng–Lin, Plackett–Luce model) to update ratings from each weekly scenario's ranking by Decision Score; show a conservative rating (skill minus 2× uncertainty); keep weekly leagues separate from the rating.** Plain Elo is not a good fit.

### Is Elo suitable?

**No, not in its classic form.** Elo was built for two-player games and struggles with multiplayer settings ([Joshy, arXiv 2024](https://arxiv.org/abs/2401.05451)). Here a "match" is hundreds of people playing the same scenario. Elo could be forced to work by treating every pair as a mini-match, but it has no notion of uncertainty, so new players and returning players are rated with false confidence. Two further facts matter:

- **Glicko-2** adds a rating deviation (uncertainty) and a volatility ([Wikipedia](https://en.wikipedia.org/wiki/Glicko_rating_system)), but it is still a two-player model and works best with an average of at least 10–15 games per player per rating period ([Glickman via Lichess](https://lichess.org/forum/redirect/post/oNsuU6uW)). With one rated game a week, that would mean months-long rating periods.
- **TrueSkill** handles free-for-all matches natively: Microsoft reports it needs about 3 games per player to identify skill in 16-player free-for-all ([Microsoft Research](https://www.microsoft.com/en-us/research/project/trueskill-ranking-system)). It is Microsoft's system; an open alternative exists.

### Options compared

| System | Multiplayer? | Uncertainty? | Games to settle | Licence / effort | Fit |
| --- | --- | --- | --- | --- | --- |
| Elo | Pairwise only | No | Many | Free, trivial | Poor |
| Glicko-2 | Pairwise only | Yes (RD + volatility) | 10–15 per period recommended | Public domain | Medium |
| TrueSkill | Yes (ranks of many players) | Yes (μ, σ) | \~3 in 16-player free-for-all (Microsoft) | Microsoft's system | Good |
| **OpenSkill (Weng–Lin)** | **Yes** | **Yes (μ, σ)** | Comparable to TrueSkill | **Open licence; Python/JS/Go/Java libraries ([PyPI](https://pypi.org/project/openskill))** | **Best for MVP** |
| No rating, just percentile per game | — | — | — | Trivial | Fine as fallback |

**Caution:** game-industry evidence comes from games with low noise per match. One investing scenario is much noisier, so expect to need **10–20 rated games** before a rating is meaningful \[Estimate\]. That is why the uncertainty must be shown, not hidden.

### How it works in the MVP

| Element | Rule |
| --- | --- |
| Match | All players of the same scenario **variant** that week; ranked by Decision Score (ties allowed) |
| Update | OpenSkill Plackett–Luce update after the weekly window closes (batch job) |
| New players | 5 placement games (archive scenarios, rated); rating hidden until σ drops below a threshold |
| Display | Conservative rating = μ − 2σ, rescaled so a new player starts near 1,000; show a ± band |
| Inactivity | σ grows slowly when a player skips weeks, so returning players move faster |
| Season reset | Don't reset μ; **inflate σ** at season start so everyone can move again |
| Leaderboards | Require ≥ 8 rated games in the season to appear |

### Weekly leagues (separate from rating)

- **Matching:** cohorts of \~30 players with similar rating, the Duolingo pattern ([Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/leagues)).
- **Ranking inside the league:** that week's Decision Score, not rating. Promotion top 5, relegation bottom 5.
- **Tiers:** Bronze, Silver, Gold, Platinum (scenario difficulty rises with tier).
- **Private leagues** (clubs, classes, sponsors) sit outside the ladder and can use any scenario set.

### Preventing manipulation

| Tactic | Defence |
| --- | --- |
| Smurfing (new account to farm low leagues) | Phone verification; placement puts strong players high fast; σ-based matching |
| Sandbagging (play badly to drop a league) | Leagues by rating band, not last week's result alone; rating changes slowly |
| Rating protection (stop playing when high) | Leaderboard needs minimum games; σ inflation on inactivity |
| Cherry-picking easy scenarios | Rated scenario is fixed per week; no choice |
| Answer sharing | Variants + shuffle + delayed reveal; anomaly detection |

## 5. AI decision review

**Recommendation: the judgement is made by deterministic rules that only see what the player saw at each turn; the language model, if used at all, only phrases those findings. In the MVP, the debrief can be 100% templates in Turkish and English with zero per-game AI cost.** Asking a language model "was this a good trade?" after showing it the outcome invites exactly the outcome bias the product is meant to fight.

### What the player sees (one screen, under 60 seconds to read)

| Block | Example (Turkish and English versions) | Source of the judgement |
| --- | --- | --- |
| What you did well | "You kept every position under 20% and stayed within your 12% loss limit." | Rules on weights and plan |
| What you did poorly | "In turn 6 you moved 40% into Company C after a +18% week. Chasing a single strong week raised your risk without new information." | Rule: big buy after outsized move, no news card |
| Risk management | "Your worst drop was 1.6× the market's. Most of it came from one stock." | Drawdown attribution |
| Diversification | "8 stocks, but 3 were in the same sector, so you were less diversified than it looked." | Sector/correlation check |
| Alternatives to consider | "Three reference plans on the same data: hold the index (score 50), equal weight (61), equal weight with a 10% loss rule (66)." | Pre-computed reference strategies, never "you should have bought C" |
| Luck meter | "Your result beat 72% of random portfolios with the same concentration. About half of your edge over the index came from one stock." | Random-portfolio baseline |
| Learn this | One 3-minute lesson linked to the biggest weakness | Mapping weakness → lesson |

### How to judge decisions without judging by money

1. **Ex-ante only.** Each rule is evaluated at the moment of the decision, using the data and news visible then. Example: "bought after a +15% week with no news" is judged the same whether the stock then rose or fell.
2. **Against the player's own plan.** The loss limit and initial weights set before turn 1 are the yardstick for discipline.
3. **Against reference strategies on identical data,** not against perfect hindsight.
4. **Separate skill and luck explicitly** with the random-portfolio percentile.
5. **Ban hindsight language** in templates: no "you should have sold before the crash".

### MVP rule set (about 15 rules)

| Category | Example rules |
| --- | --- |
| Sizing | Any position > 25%; position size not reduced as volatility doubled |
| Diversification | Effective holdings < 4; > 50% in one sector |
| Discipline | Loss limit breached without plan change; plan changed with no new information |
| Behaviour | Bought after a large up-week (chasing); sold everything after a large down-week (panic); heavy last-turn changes |
| Costs | Turnover > 200% over the game |
| Cash | Average cash > 50% without a stated reason |

### Cost-efficient architecture

| Stage | MVP | V2 |
| --- | --- | --- |
| Compute findings | Rules engine (deterministic, cheap) | + correlation checks, sector exposure |
| Phrase findings | **Templates with variables**, written once per rule in TR and EN | Small LLM rewrites 3 bullets from the structured findings (no raw price data, no outcomes beyond what the rules pass) |
| Scenario explanation ("what really happened") | Written by the scenario author once, shown to everyone at reveal | Same |
| Follow-up Q&A ("why is chasing bad?") | Linked lesson | LLM chat limited to the lesson topic, with a block on real-security advice |
| Cost per debrief | \~0 | Roughly 2,000 input + 300 output tokens with a small model; well under one US cent per debrief at current small-model price levels \[Estimate; check provider pricing\] |

The safety benefit matters as much as the cost: templates cannot drift into personalised advice on real securities, which keeps the product clearly on the education side of Turkish rules on investment advice (covered in V1, Phase 7).

## 6. Historical data and scenario production

**Recommendation: build the engine and first 12 scenarios on commercially licensed US daily data, and request a written Borsa İstanbul Datastore quote in week 1 to add BIST scenarios. Never use Yahoo/yfinance data in the product.** Because companies and dates are hidden during play, the market of origin matters to players mainly at the reveal.

### Data sources and licensing

| Source | What it offers | Price (public) | Licence issue for this product |
| --- | --- | --- | --- |
| **Yahoo Finance / yfinance** | Free daily prices | Free | Yahoo's API terms bar commercial use without written permission; yfinance says its data is for personal use only ([Massive comparison](https://massive.com/compare/massive-vs-yfinance), [yfinance](https://github.com/uakbr/yfinance)). **Do not use** |
| **Massive (ex-Polygon) Stocks Business** | US data back 20+ years; flat files included in paid plans ([Massive](https://massive.com/blog/flat-files)) | Self-serve Stocks Business listed at $2,499/mo on Massive's comparison page | Licensed for commercial use; flat files are **unadjusted**, so splits/dividends must be applied ([docs](https://massive.com/docs/flat-files/stocks/overview)) |
| **Norgate Data** | Survivorship-bias-free US EOD incl. delisted stocks and historical index members, back to 1950 on the top package ([Norgate](https://norgatedata.com/stockmarketpackages.php)) | Top US package USD 787.50 / 12 months | Built for individual backtesting; data rights end with the subscription ([Norgate](https://norgatedata.com/subscribe/subscribe.php)). **Commercial display needs written permission** \[ask\] |
| **CRSP (via WRDS)** | Gold standard; 32,000+ active and inactive US securities ([VU library](https://libguides.vu.nl/finding-data/crsp)) | Institutional | University licences are typically for research, not a commercial app \[Hypothesis; confirm\] |
| **Twelve Data** | Covers BIST and US | Business plans from $499/mo (V1) | Price data outside the US needs approval for commercial use; redistribution needs a separate agreement ([Twelve Data](https://support.twelvedata.com/en/articles/5332349-commercial-and-personal-usage)) |
| **Borsa İstanbul Datastore** | Official historical data incl. intraday and end-of-day prices, index values, past financial statements ([BIST](https://borsaistanbul.com/duyuru/12171/tarihsel-verilere-ek-olarak-yatirimcilar-ve-kurumlar-artik-gecmise-donuk-islemlerinin-ve-emirlerinin-bilgisini-alabileceklerdir), [datastore](https://borsaistanbul.com/veriler/pay-piyasasi-verileri)) | **Not public**; quote needed | Has an academic application route ([BIST](https://www.borsaistanbul.com/sayfa/2816)), likely not valid for a commercial app \[Hypothesis\]. Display in an app likely falls under BIST's data/derived-data rules |
| **Turkish vendors (Matriks, Foreks, etc.)** | BIST data | Not public | Typical notices say BIST data "may not be redistributed" ([Fibabanka notice](https://www.fibabanka.com.tr/en/information-society-services/legal-notice)) |

**Partnership shortcut:** brokers that sponsor competitions are already BIST data customers and use vendors like Matriks or ForInvest. A sponsor-run event could use the sponsor's licensed data. Ask about this in sponsor interviews.

### Biases a credible simulation must handle

| Problem | What goes wrong | Fix |
| --- | --- | --- |
| Survivorship bias | Using only today's listed companies hides firms that went bankrupt or were acquired, making history look rosier. A QuantConnect forum post cites studies putting the backtest inflation at 1.5–2% a year ([QuantConnect](https://www.quantconnect.com/forum/discussion/21226/would-you-pay-for-cheap-point-in-time-s-amp-p-500-data-survivorship-bias-free/)) | Choose stocks from the universe **as it was at scenario start**, including later-delisted ones |
| Delisted stocks | Delisting returns are often missing, and failures are usually surprises; Shumway found the omitted returns are large ([Shumway 1997](https://ideas.repec.org/a/bla/jfinan/v52y1997i1p327-40.html)) | Needs a dataset with delisted securities; apply a delisting return when the stock disappears mid-scenario |
| Look-ahead bias | Showing information that wasn't known yet (restated financials, later news) | Point-in-time data only; news cards dated and sourced; fundamentals shown with their real publication lag |
| Corporate actions | Splits, dividends and (on BIST) frequent bonus share issues distort raw prices | Total-return adjustment before rebasing; verify each scenario's adjusted series |
| Currency and inflation | Turkish nominal returns in high-inflation periods look huge | Benchmark-relative scoring; deposit rate as cash return; option to show real (inflation-adjusted) return at reveal |

### Anonymization

- Rebase all series to 100 at turn 0; hide currency and exact dates.
- Names as "Company C — consumer retail, large cap", with a 1–2 line neutral profile.
- Shuffle letter assignment per player; random 1–5 day start offset.
- Rewrite news cards to remove names, places and unique numbers that identify the event.
- **Do not distort the returns themselves**; credibility depends on them being real.

### Scenario production pipeline

1. **Ingest** licensed daily data and corporate actions.
2. **Clean:** gaps, halts, limit-up/down days, bad ticks; adjust for corporate actions.
3. **Select** a window and 8 stocks from the point-in-time universe, mixing sectors and sizes.
4. **Write** briefing and 5–10 news cards from dated sources; anonymize; translate TR/EN.
5. **Calibrate** with 1,000 bots; check the index scores \~50; tag difficulty.
6. **Review** by a second person for leaks and look-ahead.
7. **Publish** with 2 shuffled variants.

Effort: about **1–1.5 person-days per scenario** once tooling exists \[Estimate\]. A 12-week season needs 12–15 scenarios.

### What data is essential

Daily adjusted OHLC prices; corporate actions; point-in-time universe including delisted stocks; index level for the benchmark; historical deposit or short-term interest rate; sector classification; dated news for event cards. Fundamentals and intraday data can wait.

### BIST vs US to start

| Factor | US first | BIST first |
| --- | --- | --- |
| Data access | Self-serve, published prices | Quote only; timeline unknown |
| Licence clarity | Clear commercial tiers | Must negotiate; vendors restrict redistribution |
| Survivorship coverage | Available (Norgate-type, CRSP-type sources) | Must confirm Datastore includes delisted firms |
| Corporate-action complexity | Moderate | Higher (frequent bonus issues, inflation periods) |
| Appeal to Turkish students | Lower at reveal; English-market stories | **Higher**: local stories (2018 lira crisis, inflation era) |
| Expansion beyond Turkey | Easy | Harder |
| Recommendation | **Validation phase and MVP engine** | **Add 3–5 scenarios once licensed**; make them the "local season" for sponsors |

## 7. Game economy and retention

**Recommendation: build retention on a weekly ritual and a semester season, not on daily streaks. Keep four systems strictly separate: virtual money, Decision Score/rating, XP, and achievements.**

### Four separate systems

| System | What it measures | Earned by | Never affected by |
| --- | --- | --- | --- |
| Virtual money | The state of one scenario's portfolio (always starts at 100) | Nothing; reset every scenario | Missions, XP, purchases |
| Decision Score → rating | Decision skill vs other players | Rated weekly scenarios only | XP, time spent, purchases |
| XP and levels | Effort and learning | Lessons, debriefs read, practice scenarios (daily cap) | Returns |
| Achievements | Specific good behaviours | One-off events, mostly process-based | Raw returns |

### Retention mechanics

| Mechanic | Design | Release | Gambling risk and guard |
| --- | --- | --- | --- |
| Weekly competition | One rated scenario per week (Monday to Sunday), results Sunday night | **MVP** | Low |
| Seasonal leagues | 10–12 week seasons matched to the semester; finals week; certificates | **MVP** (as club/sponsor seasons) | Low |
| Skill rating | OpenSkill, uncertainty shown | **MVP** | Low |
| XP | Lessons 10, debrief read 5, practice game 15; daily cap 100 | **MVP** (simple) | Low |
| Learning paths | 3 tracks: Risk & sizing, Diversification, Behaviour (panic, chasing). Each debrief points into a track | MVP: 15 lessons; V2: full tracks | None |
| Achievements | e.g. "Held a plan through a 15% drop", "5 games with no position over 20%", "Beat the index risk-adjusted 3 weeks running" | V2 | Low if process-based |
| Unlockable scenarios | Story Mode episodes (2008, 2020, 2018 lira crisis) unlock by completing a track, not by paying | V2 | None |
| Daily challenges | Blitz puzzles (Format B), unrated or separate rating | V2, only if weekly retention works | Medium: keep short, no rewards beyond XP |
| Streaks | **Weekly** streak ("played 6 weeks in a row"); freeze for exam weeks | V2 | Daily streaks push compulsive checking; avoid |

### Rules that keep it from feeling like gambling

- No real-money prizes inside the app; sponsor prizes are awarded off-app under the sponsor's own terms (and Turkish draw/permit rules where applicable).
- No purchases that change outcomes: no extra lives, undos, power-ups or resets for money (the Invstr "undo" model is the anti-pattern).
- Celebrate good process, not big wins: animations and badges fire for discipline, not for +50% returns.
- No leverage, options or crypto in rated play.
- Show the luck meter after every game, so a lucky win is visibly labelled as luck.

## 8. Business model and customer validation

**Finding: the most likely payer is a broker, bank or fintech that already funds student investing competitions for marketing and recruiting. Clubs are the channel, not the payer. Universities are unproven and should be treated as free users until one of them pays.**

### Who would actually pay?

| Customer | Evidence | Budget exists? | What they'd pay for | Likelihood \[Hypothesis\] |
| --- | --- | --- | --- | --- |
| **Brokers / fintechs sponsoring student competitions** | Bulls: \~2,000 students, ₺700K prizes, internships, Matriks infrastructure ([Endeks24](https://www.endeks24.com/bulls-yatirim-yarismasinda-40-genc-odul-kazandi)). Yatırım Finansman sponsors Investimate; sponsors value observing analysis and decision skills ([Dünya](https://www.dunya.com/kose-yazisi/telegram-mi-graham-mi/773556)) | **Yes** (marketing, HR, CSR) | A fair, branded competition; a credible shortlist of top decision-makers; ready content; reporting | **High** |
| Student investment clubs | Run competitions for years (İTÜ SanalBorsam 9 editions, Investimate 10); free for students ([Webtekno](https://www.webtekno.com/itu-sanalborsam-yarismasi-3-ocak-basliyor-h119021.html)) | No; they raise sponsorship | Free platform that makes their event easier and more credible, so they can sell it to sponsors | Low as payer, **high as channel** |
| Universities / instructors | Abroad, StockTrak charges $19.99–$31.95 per student, often paid by students (V1) | Unproven in Turkey | Graded assignments, class dashboard | Low–medium; test, don't assume |
| Financial education providers / academies | Not researched in depth | Some | White-label scenarios for their courses | Medium |
| Corporate employers (consulting, banks) for talent | Internships offered as prizes (Bulls top 10) | HR / employer-brand budgets | Opt-in access to top-rated students | Medium |
| Public bodies (SPK, Borsa İstanbul) | Run financial-literacy competitions for students, e.g. SPK's poster contest ([SPK](https://spk.gov.tr/duyurular/basin-duyurulari/2025/afis-tasarim-yarismasi-duyurusu)) | Small, slow procurement | Credibility partnership more than revenue | Low (revenue), high (credibility) |

### Features institutions would need

| Feature | Who needs it | MVP? |
| --- | --- | --- |
| Private competitions (invite code, dates, scenario set, eligibility) | Clubs, sponsors, instructors | **Yes** |
| Organizer dashboard: participants, completion, standings, export | All | **Yes (basic)** |
| Branding (logo, sponsor page, prize text) | Sponsors | **Yes (light)** |
| Aggregate learning progress (component scores by cohort, before/after) | Instructors, sponsors' CSR reports | V2; aggregate only, no individual data without consent |
| Finalist shortlist with score breakdown, for a jury round | Clubs (Investimate already uses a jury), sponsors | V2 |
| Opt-in talent export (CV link, consent under KVKK) | Sponsors, employers | V2, only after legal review |
| Custom / local scenario packs | Sponsors, academies | V2 |

**Monitoring students:** yes for aggregates; individual-level monitoring only with explicit consent and a clear purpose. Turkish personal-data law (KVKK) applies.

### Pricing hypotheses to test (not facts)

| Offer | Test price points |
| --- | --- |
| Sponsored season (platform, scenarios, branding, report, shortlist) | ₺100K / ₺250K / ₺500K per season. Reference point: Bulls spent ₺700K on prizes alone |
| Club-run competition without sponsor | Free (as a channel), with "Powered by" credit |
| Instructor class licence | Free in year 1; test ₺0 vs ₺150 per student vs ₺15K per course |

### Customer discovery plan

**Targets (weeks 1–3):** 10 sponsor-side people (marketing, HR, CSR at brokers, banks, fintechs; start with past sponsors of Investimate, SanalBorsam, Bulls-type programs), 8 club presidents or event leads, 5 instructors, 15 students who joined a competition.

**Interview questions** (about past behaviour, not opinions of the idea):

*Sponsors / brokers*

1. Tell me about the last student competition you funded. What was the goal, and how did you decide it worked?
2. What did it cost in total (prizes, platform, staff, events)? Which budget line paid?
3. Who chose the platform or data provider, and what did it cost?
4. How did you use the winners afterwards (internships, hiring, PR)? Were you happy with who won?
5. Has a winner ever embarrassed the program, e.g. by winning through an obviously reckless bet?
6. What would you need to see to move part of that budget to a new format next semester?
7. *(End of interview)* Would you sign a paid pilot at ₺X for the spring season if we deliver Y? Who else must approve?

*Clubs*

1. Walk me through organizing your last competition: tools, sponsors, problems.
2. How many registered vs. stayed active until the end?
3. How do you pick winners today, and do you get complaints about it?
4. What do sponsors ask you for in return?
5. If a platform made your event easier to sell to sponsors, what would it have to do?

*Instructors*

1. How do you teach portfolio risk today? What do students struggle with?
2. Have you used a simulator in class? Who paid, how much?
3. What would you need to grade with it?

*Students*

1. Tell me about the last competition you joined. Why did you join, and when did you stop checking it?
2. How did the winner win? Did that feel fair?
3. What would make a weekly 15-minute game worth opening?

### Measurable validation criteria

| Signal | Pass |
| --- | --- |
| Sponsors who confirm a current budget line for student programs | ≥ 4 of 10 |
| Sponsors who agree to a paid pilot (signed LOI or invoice) | **≥ 1 by day 60; ≥ 2 by day 90** |
| Clubs committing to run a season on the platform | ≥ 3 of 8 |
| Instructors who will use it in a course next semester | ≥ 2 of 5 (free) |
| Students who say the winner of their last competition got lucky | ≥ 50% (confirms the pain) |
| Concierge pilot: players active in week 3 of 4 | ≥ 40% |
| Pilot organizer would run it again | Yes, and asks for dates |

### 90-day validation roadmap (willingness to pay first)

&#91;embedded content: 90-day validation roadmap · 3 phases, 3 gates\]

If Gate 2 fails (no one pays for a pilot that players enjoyed), the product is a free club tool or a portfolio project, not a business; stop building and keep the scoring engine for the AD49F course work.

## 9. MVP definition

**The genuinely small MVP is a mobile-friendly web app (not native apps yet) that runs one rated weekly scenario, scores it, shows a template debrief, and lets an organizer run a private competition.** Before even that, the concierge pilot (Section 8) tests the format with a web form and a scoring script. Complexity: S = days, M = 1–3 weeks, L = 1–2 months for one developer \[Estimate\].

### Essential (build only after Gate 1)

| Feature | Complexity | Note |
| --- | --- | --- |
| Scenario player: briefing, 10 turns, chart, target-weight sliders, news cards | L | Responsive web; TR/EN strings |
| Execution engine: next-open fills, costs, deposit interest, price limits | M | Deterministic, testable |
| Decision Score (5 components) + random-portfolio baseline | M | Batch job per scenario |
| Template debrief (\~15 rules, TR/EN) + reveal screen | M | No LLM |
| Private competitions + organizer dashboard (standings, CSV export, branding text) | M | The paid feature |
| Accounts with phone or e-mail verification | S | One rated attempt per account |
| Scenario pipeline tools: import, adjust, anonymize, bot calibration | M | Internal tools, not polished |
| 12 scenarios (US data), 2 variants each | L (content) | \~1–1.5 days each |
| 15 micro-lessons linked to debrief rules | M (content) | Text + 1 chart each |

**Total: roughly 3–4 months for 1–2 developers plus one content person** \[Estimate\]. A 2-person student team should cut to 6 scenarios and no variants for the first pilot.

### Can wait (build after a paying pilot)

| Feature | Complexity | Trigger to build |
| --- | --- | --- |
| OpenSkill rating + public weekly leagues | M | > 300 weekly players outside private competitions |
| Native iOS/Android apps, push notifications | L | Web retention proven |
| LLM-phrased debriefs | S–M | Templates feel repetitive in feedback |
| BIST scenarios | M (+ licence) | Datastore quote accepted |
| Aggregate learning analytics for institutions | M | An instructor or sponsor asks for it in writing |
| Finalist shortlist / jury tools | S | Club pilot asks for it |
| Blitz puzzles, achievements, Story Mode, weekly streaks | S–M each | Weekly ritual works |
| Season Campaign format | M | Sponsor wants a longer event |

### Do not build unless validated

| Feature | Why not |
| --- | --- |
| Live-market trading | Data licences and cost; brokers already provide it free; not the differentiator |
| Real-money prizes inside the app | Turkish draw-permit and gambling-law exposure; pulls the product towards betting |
| Social feed, chat, copy-trading | Moderation load; SPK concerns about stock promotion on social platforms |
| Open AI chat assistant | Cost; risk of drifting into personalised advice |
| Talent marketplace / CV export | KVKK consent design and legal review first |
| Consumer subscription paywall | Low TRY willingness to pay (V1); test only after B2B works |
| Leverage, options, crypto, short selling in rated play | Gambling dynamics; scoring complexity |

## 10. Final recommendation

**Position the product as fair competition infrastructure for student investing contests in Turkey: sponsors pay, clubs bring players, and the replay game with skill-based scoring is what makes the contests credible. Prove that someone pays before building the app.**

| Element | Recommendation |
| --- | --- |
| Game format | **Weekly Duplicate:** one 10–15 minute, 10-turn anonymized scenario per week; 8 stocks + index fund + deposit account; target-weight trading; per-player shuffle, 2–3 variants, reveal after the week closes |
| Scoring | **Decision Score 0–100** = 35% luck-adjusted risk-adjusted return + 15% drawdown control + 15% diversification and sizing + 10% consistency + 25% decision process; calibrated with bots (index ≈ 50) and instructor rankings |
| Rating | Per-game score and season standings in the MVP; **OpenSkill (Plackett–Luce) with visible uncertainty** once there are enough players; σ inflation at season start; leagues ranked by weekly score |
| Initial dataset | Commercially licensed **US daily data** with delisted stocks and corporate actions; **BIST** added after a Datastore quote; never Yahoo/yfinance |
| Initial audience | Players: Turkish university students in investment and finance clubs. **Buyers: brokers, banks and fintechs that sponsor student programs** |
| MVP scope | Web app: scenario player, scoring, template debrief, private competitions with organizer dashboard, 12 scenarios, 15 lessons, TR/EN |
| Business model | Sponsored seasons (₺100K–500K per season to test), clubs free as the channel, instructors free in year 1; consumer subscription only later |
| 90-day plan | Discover (38 interviews, data quotes) → concierge pilot with one club → sponsor-paid pilot while building the MVP core; gates on days 21, 60, 90 (Section 8) |

### Main risks, challenged directly

1. **"Sponsors already get this for free."** Brokers use their own apps and vendors (Matriks, ForInvest). The pitch must be outcomes they can't get today: a credible winner list, ready-made learning content, a jury shortlist, a CSR report. If sponsors say "returns are fine", the core premise fails.
2. **"Replays aren't the real market."** Students may prefer live trading of real companies. Test it head-on in the concierge pilot: run one live-market week and one replay week, and ask which they'd repeat.
3. **"The rating is noise."** With 10 turns per game, ratings need 10–20 games to mean much. A season may barely be long enough. Show uncertainty and lean on the process score.
4. **"Scoring disputes."** A player who made +60% and ranked 40th will complain loudly, possibly in public. The score explanation must be one screen and defensible.
5. **Content treadmill.** Two languages, 12–15 scenarios a season, leak-proofing; this is a recurring cost a small team underestimates.
6. **Data and law.** BIST licensing is unknown in price and timing; prizes and talent sharing touch draw-permit and KVKK rules. Budget a lawyer consult before the first paid season.
7. **Market size.** Turkish student competitions involve thousands, not millions, of players per program (Bulls \~2,000; Investimate \~900–1,900). This may be a solid niche business or an agency-like service, not a venture-scale startup, unless it expands to other countries' clubs.

**Bottom line:** the concept is worth 90 days of disciplined testing because both the pain (luck-crowned winners) and the budget (sponsor-funded competitions) are visible in Turkey today. Build nothing beyond a scoring script and a web form until a sponsor signs.

## Sources

Researched 25 November 2026. Items marked \[Estimate\] or \[Hypothesis\] in the text are my judgements, not sourced facts.

**Turkish student competitions**

- [Endeks24: Bulls Yatırım "Yatırımın Geleceği" results (Sept 2026)](https://www.endeks24.com/bulls-yatirim-yarismasinda-40-genc-odul-kazandi) · [Bulls Yatırım announcement](https://bullsyatirim.com/yarisma-egitim-staj-bir-arada-bulls-yatirimdan-universiteliler-buyuk-cagri-yatirimin-gelecegi-sanal-portfoy-yarismasi-basvurulari-basladi)
- [Dünya: "Telegram mı, Graham mı?" on Investimate](https://www.dunya.com/kose-yazisi/telegram-mi-graham-mi/773556)
- [Webtekno: İTÜ SanalBorsam](https://www.webtekno.com/itu-sanalborsam-yarismasi-3-ocak-basliyor-h119021.html)
- [SPK poster competition for university students](https://spk.gov.tr/duyurular/basin-duyurulari/2025/afis-tasarim-yarismasi-duyurusu)

**Decision science and engagement**

- [Baron & Hershey (1988), Outcome bias in decision evaluation](https://www.sas.upenn.edu/%7Ebaron/papers.htm/judg.html) · [2023 replication (IRSP)](https://reference-global.com/article/10.5334/irsp.751)
- [Deconstructor of Fun: Duolingo leagues](https://duolingo.deconstructoroffun.com/mechanics/leagues)

**Rating systems**

- [Glicko rating system (Wikipedia)](https://en.wikipedia.org/wiki/Glicko_rating_system) · [Glickman's rating-period guidance (Lichess forum)](https://lichess.org/forum/redirect/post/oNsuU6uW)
- [Microsoft Research: TrueSkill](https://www.microsoft.com/en-us/research/project/trueskill-ranking-system)
- [OpenSkill paper (arXiv 2401.05451)](https://arxiv.org/abs/2401.05451) · [openskill on PyPI](https://pypi.org/project/openskill)

**Data and licensing**

- [Massive vs yfinance (Yahoo terms)](https://massive.com/compare/massive-vs-yfinance) · [Massive flat files](https://massive.com/blog/flat-files) · [Massive flat-file docs](https://massive.com/docs/flat-files/stocks/overview)
- [Norgate Data packages](https://norgatedata.com/stockmarketpackages.php) · [Norgate subscription terms](https://norgatedata.com/subscribe/subscribe.php)
- [CRSP via WRDS (VU library guide)](https://libguides.vu.nl/finding-data/crsp) · [Shumway (1997), delisting bias](https://ideas.repec.org/a/bla/jfinan/v52y1997i1p327-40.html) · [QuantConnect forum on survivorship bias](https://www.quantconnect.com/forum/discussion/21226/would-you-pay-for-cheap-point-in-time-s-amp-p-500-data-survivorship-bias-free/)
- [Twelve Data commercial vs personal use](https://support.twelvedata.com/en/articles/5332349-commercial-and-personal-usage)
- [Borsa İstanbul historical data announcement](https://borsaistanbul.com/duyuru/12171/tarihsel-verilere-ek-olarak-yatirimcilar-ve-kurumlar-artik-gecmise-donuk-islemlerinin-ve-emirlerinin-bilgisini-alabileceklerdir) · [BIST equity data page (Datastore)](https://borsaistanbul.com/veriler/pay-piyasasi-verileri) · [Datastore academic application](https://www.borsaistanbul.com/sayfa/2816) · [Fibabanka data notice (Matriks)](https://www.fibabanka.com.tr/en/information-society-services/legal-notice)

V1 sources (competitors, pricing, MKK data, SPK rules) are in the [V1 report](https://claude.ai/artifact/7gxkq1dJpe5zZ53CsHbRPV).
