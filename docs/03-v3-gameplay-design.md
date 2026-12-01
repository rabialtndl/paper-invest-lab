# V3 — Gameplay Design & Competition Mechanics

Nov 25, 2026 · @raltunda

## The game in one paragraph

Players join a competition, get 100,000 virtual TL each, and invest it in a small market of companies whose names and dates are hidden. The market is a real past period replayed **one trading day per evening**: every evening at 21:00 the "closing bell" rings, everyone's orders are executed at the same time, and the day's prices and news are revealed. After 10 days the competition ends and players are ranked by a **Decision Score** that rewards sensible risk-taking, spreading money across companies and sticking to a plan, not just the biggest profit. Then the real companies and dates are revealed, and each player gets a short review of what they did well and badly.

**Key design decision in V3 (changes V2):** V2 proposed a self-paced 15-minute scenario. For competitions, V3 recommends a **synchronized "one game-day per real evening" format** instead. Everyone moves through the same day at the same time, so:

- nobody can leak what happens next (nobody knows yet),
- there is a real reason to open the app every evening,
- results can be compared and discussed day by day, like fantasy football.

The self-paced version stays as **Practice Mode** (unrated, 10 minutes). Labels used below: **\[Fact\]** from a source, **\[Assumption\]** to be tested, **\[Recommendation\]** our proposal. All example numbers come from a simulation script built for this document; they are illustrative, not market data.

## 1. The game in simple terms

**Imagine 10 university friends who have never invested.** Their investment club announces "Boğaziçi Replay Cup #1: 10 days, starts Sunday". Each of them signs up on a website with their e-mail.

**What is a competition?** A group of players who all play **the same market, with the same companies and the same price movements, at the same time**, under the same rules. Ours has 10 players, 100,000 virtual TL each, and 5 companies.

**The market** is a real past period, but disguised. Players see companies called "Anadolu Gıda" or "Kuzey Teknoloji" with a one-line description ("software company, fast-growing, prices swing a lot"). They do not know which real company it was, which year it was, or what happens next. (For this document the companies are fictional to keep the example simple.)

**When does it start and end?** Sunday 20:00 the market opens and players can place their first orders. Every weekday at 21:00 is the "closing bell": one market day passes. Ten weekdays later (two weeks), the final bell rings and the competition ends.

**Are they playing simultaneously?** Yes, in the sense that everyone is on the same day. No, in the sense that they don't need to be online together. Each player can open the app any time during the day, look at the market and adjust their investments before 21:00.

**How do they make decisions?** Each day a player looks at:

- how each company's price moved so far,
- the day's news ("Central bank raised interest rates"),
- tomorrow's agenda ("Kuzey Teknoloji announces results tomorrow"),
- their own portfolio (what they own).

Then they decide how much money to put in each company, for example "20,000 TL in Anadolu Gıda". Anything not invested stays as cash and earns a small interest. If they do nothing, they simply keep what they own.

**What happens at 21:00?** All orders from all players are executed at the same price. Then the app reveals how that day ended: new prices, news, everyone's new portfolio value, and the day's ranking.

**How do they win?** Not by making the most money, but by making **the best decisions**. The final ranking uses a Decision Score out of 100. It rewards:

- beating the market without taking crazy risks,
- not losing too much on bad days,
- spreading money across companies,
- sticking to a plan.

One lucky bet on one company can make a lot of money but will not win.

**What happens after it ends?** The real companies and dates are revealed ("Kuzey Teknoloji was a real Turkish software firm in 2018"). Each player gets a score breakdown and a short review: what they did well, what to improve, and one short lesson. Winners get a certificate, and in sponsored competitions a prize such as an internship interview.

## 2. Three game modes compared

**Recommendation: Mode A (Historical Replay), played as a synchronized 10-evening competition, for the MVP. But do not assume it beats live markets: the pilot must run one Mode B week to compare (Section 8).**

|  | Mode A — Historical Replay | Mode B — Current Market Competition | Mode C — Hybrid |
| --- | --- | --- | --- |
| Exact gameplay | Hidden companies; one past trading day revealed each evening at 21:00; orders fill at the day's starting price | Real, named companies (BIST or US); orders fill at current or 15-minute-delayed prices during market hours | Both: replay cups plus an ongoing live-market league |
| Competition structure | Fixed cohort, same scenario, same start and end | Fixed cohort, real calendar dates | Separate leaderboards per mode; one profile |
| Duration | 10 evenings (2 weeks); Practice Mode in 10 minutes | Typically 4–12 weeks (Investimate 6 weeks, Bulls 3 months) \[Fact, V2 sources\] | Both |
| User motivation | Suspense each evening; fair contest; history "reveal" at the end | Real companies, real news, talk with friends; feels "real" | Variety |
| Retention potential | Daily during a cup; drops between cups \[Assumption\] | Daily during market hours for keen players; long runs fade \[Assumption\] | Highest in theory; splits a small user base |
| Technical needs | Scenario engine, nightly clock, scoring | Live price feed, market hours, corporate actions in real time, order matching during the day | Both stacks |
| Data needs | Licensed historical daily data, anonymized | Licensed live or delayed display data with redistribution rights | Both |
| Costs | Low: one-off historical licence | High: e.g. US display plans from $499/mo (Twelve Data business) to $2,000+/mo plus exchange fees (Massive); BIST via a distributor, price not public \[Fact, V1 sources\] | Highest |
| Advantages | Fair (identical conditions); no leaks if synchronized; cheap; fast feedback; any period (crashes, inflation) on demand | Most engaging for many students \[Assumption\]; no content production; brokers already know it | Covers both tastes |
| Disadvantages | Fake names feel less real; scenarios must be produced; skill signal per cup is small | Raw-return contests reward gambling; must wait months for a crash; brokers already run free ones (Bulls, Investimate) | Complexity before product-market fit |

**Why A for the MVP:** it is the only mode where the product is clearly different from what brokers already give students for free, it can be built without a live-data licence, and every player gets identical conditions, which the Decision Score needs.

**Why not dismiss B:** live markets have something replays lack: real names and real news that students talk about. If the pilot shows students prefer it, the scoring system and the competition tools still work on live data. A sponsoring broker that already licenses BIST data could supply prices (V2, Section 6).

## 3. One complete competition, start to finish

**"Replay Cup #1": 10 players, 100,000 virtual TL each, 5 companies, 10 market days, played over two weeks.** All numbers below come from the simulation; prices are fictional.

### Rules card (shown on the competition page)

| Rule | Value |
| --- | --- |
| Starting money | 100,000 TL virtual, everyone the same |
| Companies | 5 (names and real identity hidden until the end) |
| Length | 10 market days; one day passes every weekday at 21:00 |
| Max in one company | 40% of your portfolio |
| Max cash | 30% (you must keep at least 70% invested when you place orders) |
| Cash interest | 0.1% per day (illustrative; real scenarios use that period's deposit rate) |
| Trading cost | 0.1% of each buy or sell |
| Shares | Fractional shares allowed, so you invest exact TL amounts |
| When orders fill | At 21:00, at that day's starting price (= previous day's closing price) |
| Not allowed | Borrowing, short selling (betting on a fall), multiple accounts |
| Ranking | Decision Score 0–100 (Section 5); return shown too, but does not decide the winner |

### Stage by stage

**1. Discovery.** The club posts a link on Instagram and WhatsApp: "Replay Cup #1 — 10 days, 100K virtual TL, top 3 get certificates and a mentoring call with a sponsor analyst." Players can also see it under "Competitions" in the app if it is public.

**2. Registration (2 minutes).** E-mail + one-time code, name, university, Turkish/English. Accept rules. Answer one question: "Have you invested real money before?" (used for beginner/experienced labels, not for scoring). The player lands in the **waiting room**, which shows a countdown, the rules card and a 3-minute "How scoring works" explainer.

**3. Start (Sunday 20:00).** The market opens on "Day 0". Players see 30 days of price history before the game starts, the company cards and the opening news. They have until **Monday 21:00** to place their first orders. **Before their first order, the app asks them to write a plan** (two fields): "My maximum acceptable loss: \_\_%" and "My approach in one sentence". Skipping is allowed but costs process points.

**4. What players see: the five companies.**

| Code | Company | Description shown | Start price | Character (not shown as a label) |
| --- | --- | --- | --- | --- |
| AG | Anadolu Gıda | Food producer, large, steady sales | 40.00 TL | Calm |
| BE | Boğaz Enerji | Electricity and gas distributor | 120.00 TL | Medium swings |
| KT | Kuzey Teknoloji | Software, fast-growing, no dividend | 250.00 TL | Big swings |
| ET | Ege Tekstil | Textile exporter, small | 25.00 TL | Sensitive to currency |
| MB | Marmara Bank | Mid-size bank | 60.00 TL | Sensitive to interest rates |

Each company card also shows four simple numbers with one-line explanations: sales growth last year, profit margin, debt level (low/medium/high), and price relative to profits ("cheap / average / expensive vs. its sector").

**5. How players analyse.** In the MVP, analysis means: the price chart (line, 1 day per point), the daily % change, the company card, the daily news and **tomorrow's agenda**. The agenda lists scheduled events whose outcome is unknown, e.g. "Day 4: central bank decision". Unscheduled shocks are never announced in advance.

**6. How players buy and sell.** On the trading screen a player taps a company, chooses Buy or Sell, and types an amount in TL or moves a slider. The app shows: estimated shares, the 0.1% cost, and the new % of the portfolio, and blocks the order if it breaks a rule (over 40% in one company, over 30% cash). Orders can be changed or cancelled until 21:00. Example: Elif's first order is 20,000 TL in each company. At 40.00 TL that buys 500 shares of Anadolu Gıda; at 250.00 TL, 80 shares of Kuzey Teknoloji. Total cost: 5 × 20 TL = 100 TL.

**7. How prices change.** Prices are not random and do not react to players' orders: they follow the real historical path. At 21:00 orders fill at the day's starting price, then the day's closing prices are revealed. No player can move the market, so 10 players or 10,000 face the same prices.

&#91;embedded content: simulated scenario for this document · 5 fictional companies + equal-weight index · 10 market days\]

**8. Can players see others' portfolios?** **During the competition: no.** They see everyone's rank, Decision Score so far and return so far, but not holdings, to stop copying. **After the end: yes.** Every portfolio and every decision becomes visible on the results page, so players learn from each other.

**9. End of each day (21:00).** Players get a notification: "Day 4 closed. You: +0.0% today, rank 3 of 10." The **daily results** screen shows:

- what moved and why (the day's news),
- the player's day: value, change, best and worst holding,
- a one-line tip ("Your biggest position fell 6% today; it is 20% of your money"),
- the updated leaderboard,
- tomorrow's agenda.

Then trading for the next day opens.

### The 10 days, with two players

Elif writes a plan ("spread evenly, max loss 6%, keep tech small around big events"). Can skips the plan and puts 40% in Kuzey Teknoloji, 40% in Boğaz Enerji, 20% in Marmara Bank. The index is the average of the five companies, scaled to 100,000 TL for comparison.

| Day | What happened (news revealed at 21:00) | Index (TL) | Elif: action → value (TL) | Can: action → value (TL) |
| --- | --- | --- | --- | --- |
| 0 | Market opens; agenda quiet | 100,000 | Buys 20% of each company → 100,000 | 40% KT, 40% BE, 20% MB → 100,000 |
| 1 | Calm day; KT +2% | 100,800 | Holds → 100,699 | Holds → 101,398 |
| 2 | Analysts upgrade tech; KT +3% | 101,364 | Holds → 101,262 | Holds → 102,270 |
| 3 | Quiet. **Agenda: central bank decides tomorrow** | 101,608 | Cuts KT to 10% (sells \~10,500 TL), keeps 10% cash → 101,504 | Holds → 102,575 |
| 4 | Central bank raises rates 5 points: MB +5%, KT −6%, BE −2% | 100,998 | Flat on the day → 101,504 | Hit by KT and BE → 100,317 |
| 5 | Calm. **Agenda: KT reports results tomorrow** | 101,442 | Holds → 101,857 | Holds → 101,417 |
| 6 | KT beats expectations: KT +9% | 103,329 | Small gain (KT only 10%) → 102,844 | Big gain → 105,373 (rank 2) |
| 7 | **Unannounced currency shock overnight: everything falls**; KT −10%, ET −7%, BE −6%, MB −6%, AG −2%; index −6.2% | 96,923 | Falls → 97,505. Sticks to plan: rebalances to 18% each + 10% cash (buys what fell) | Falls → 97,360 (from 105,373: a 7.6% drop) |
| 8 | Partial recovery | 98,590 | → 99,008 | → 99,792 |
| 9 | Recovery continues; KT +4% | 100,424 | → 100,675 | → 102,387 |
| 10 | **Final bell** | 101,448 (+1.45%) | **101,608 (+1.61%)** | **103,921 (+3.92%)** |

**10. How the competition ends.** Day 10 closes on the second Friday at 21:00. Results are provisional overnight while we run fairness checks (duplicate accounts, unusual timing), and become final **Saturday 12:00**. At that moment the **reveal** happens: real company names, the real dates, and a 2-minute story of what really happened in that period.

**11. How scores are calculated.** Each player's Decision Score is computed from the five components in Section 5. Elif scores **80.4**; Can scores **60.2** (full calculation in Section 5).

**12. The final leaderboard.**

| Rank | Player | What they did | Return | Decision Score | Rank by return only |
| --- | --- | --- | --- | --- | --- |
| 1 | Elif | Spread evenly, reduced tech before the rate decision, rebalanced after the crash | +1.61% | **80.4** | 7 |
| 2 | Selin | Spread evenly, tilted toward the bank before the rate decision | +1.61% | 79.2 | 6 |
| 3 | Ayşe | Spread evenly with 20% cash, never traded | +2.02% | 77.8 | 5 |
| 4 | Mert | Only 2 companies (food, bank) + 30% cash | +2.96% | 77.3 | 3 |
| 5 | Zeynep | Exactly 20% in each, never changed (copied the index) | +1.33% | 70.9 | 8 |
| 6 | Ahmet | Chased winners: bought the bank after it jumped, then tech after it jumped | +2.23% | 70.1 | 4 |
| 7 | Burak | Bet 40% on tech the day of its results, sold right after the jump, before the crash | **+7.02%** | 66.2 | **1** |
| 8 | Can | 40% tech, 40% energy, no plan, never changed | +3.92% | 60.2 | 2 |
| 9 | Deniz | Spread evenly, panic-sold everything after the crash, missed the recovery | −2.99% | 39.0 | 10 |
| 10 | Emre | Changed almost everything every day | −2.55% | 29.3 | 9 |

Both columns are shown, with a clear label: **the cup is won on Decision Score**. Burak gets a "Highest return" badge, and the app tells him his result was mostly luck (Section 5).

**13. What happens to winners.**

- **Top 3:** digital certificate with score breakdown (shareable on LinkedIn), Skill Rating points, profile badge.
- **Sponsored cups:** the sponsor's prize (e.g. internship interview, mentoring call), awarded off-app under the sponsor's own terms.
- **Club cups:** the club's season table.
- **Everyone:** the reveal, a personal review, an invitation to the next cup.

## 4. Competition structure

**Recommendation: every format is the same building block, a "Cup" (one scenario, one cohort, one start and end), with different settings. The MVP ships only two: private club cups and unrated practice.**

### One building block, different settings

| Setting | Options |
| --- | --- |
| Who can join | Invite code only (private) / anyone (public) / eligibility list (e.g. university e-mail) |
| Organizer | Club, instructor, sponsor, or us |
| Length | 10 market days (standard); 5-day "sprint cup" later |
| Rated? | Counts toward Skill Rating or not |
| Branding | None / club logo / sponsor page and prize text |
| Team scoring | Off / average of each university's top 5 players |

### Formats compared

| Format | What it is | Who it serves | Release |
| --- | --- | --- | --- |
| **Private club cup** | Club creates a cup, shares a code; the club picks dates | Clubs, classes; the channel to students and sponsors | **MVP** (we set them up by hand at first) |
| **Practice Mode** | Same scenarios, self-paced in \~10 minutes, unrated, alone | Onboarding, learning between cups | **MVP** |
| Sponsored cup | Private or public cup with sponsor branding, prizes awarded off-app, results report | Sponsors (the paying customer, V2) | First paid pilot |
| Public weekly cup | Open to all; a new cup starts every Monday; players in groups of \~30 by rating | Solo players, retention between club cups | After > 300 regular players |
| Seasonal league | 4–6 cups over a semester; points per cup by Decision Score rank; season champion | Clubs, sponsors | V2 |
| University vs university | Each university's score = average Decision Score of its top 5 players in the same cup | Club pride, sponsor PR | V2, once 3+ clubs are active |
| Monthly tournament | Bigger public cup, finals for top players | Competitive players | Later |
| Individual vs team | Individual always; team score is an extra table, never replaces individual | Everyone | — |

### How they coexist without confusion

- **A player only ever sees "Cups"**: my cups, open cups, practice. Every cup page states its type in one line.
- **One Skill Rating per player**, fed only by rated cups. Club, sponsored and public cups can all be rated, so club players build a rating while playing with friends.
- **Season and team tables are summaries** of cup results, not separate games.
- **Never two simultaneous rated cups per player** in the MVP, to keep evenings simple.

## 5. Scoring system

**The Decision Score (0–100) keeps V2's five parts and weights, with two fixes found while simulating this cup: a 30% cash limit, and drawdown judged relative to how much you invested.** Without the fixes, a player holding 80% cash in two "safe" companies came **second** in the simulation, because cash makes every risk measure look good.

### The words, in plain language

| Term | Plain meaning | Example from the cup |
| --- | --- | --- |
| Return | How much your money grew, in % | Can: 100,000 → 103,921 TL = +3.92% |
| Index (benchmark) | What you'd have got by putting 20% in each company and doing nothing | +1.45% |
| Maximum drawdown | Your worst fall from a high point to a later low point | Can: 105,373 → 97,360 = −7.6% |
| Volatility (risk) | How much your portfolio jumps up and down day to day, in yearly terms | Can 51.6%, Elif 31.1% |
| Risk-adjusted return | Beating the index, divided by how bumpy the ride was. Like fuel efficiency: distance per litre, not just distance | Can: (3.92 − 1.45) ÷ 51.6 = 0.048 |
| Diversification | How many companies your money is really spread over. 20% in each of 5 = 5 "effective" companies; 50/50 in two = 2 | Elif 4.9, Can 2.8 |
| Position sizing | How big each bet is. Large bets on bumpy companies = high risk | Can: 40% in the bumpiest company |
| Consistency | On how many days you didn't fall more than 1 point behind the index | Elif 10 of 10 days, Can 8 of 10 |
| Decision quality | Did you decide sensibly **with what you knew at the time**: a plan, a loss limit, sensible sizes, no panic, no frantic trading | Elif followed her written plan |
| Luck adjustment | We create 1,000 random portfolios with the same number of companies and compare. Beating 95% of random players means more than a high number | Burak beat 100% of random portfolios, but his process score was 15/100 |

### The formula

| Part | Weight | How points are given (0–100) |
| --- | --- | --- |
| C1 Luck-adjusted risk-adjusted return | 35% | % of the 1,000 random portfolios your risk-adjusted return beat (volatility floored at 10%) |
| C2 Drawdown control | 15% | 104 − 36 × (your drawdown ÷ expected drawdown). Expected drawdown = index drawdown (6.2%) × the share you kept invested (min 70%) |
| C3 Diversification and sizing | 15% | 100 × (effective companies − 1) ÷ 3, max 100 |
| C4 Consistency | 10% | % of days you did not trail the index by more than 1 point |
| C5 Decision process | 25% | Plan written before day 1: 20 · stayed within your own loss limit: 25 · no position above 30%: 20 · no chasing or panic selling: 15 · total trading under 200% of the portfolio: 20 |

```latex
\text{Decision Score} = 0.35\,C_1 + 0.15\,C_2 + 0.15\,C_3 + 0.10\,C_4 + 0.25\,C_5
```

"Chasing" means raising a company by 15+ points of your portfolio the day after it rose 4%+. "Panic selling" means selling more than half your investments the day after the index fell 3%+.

### Full calculation: Elif vs Can

| Part | Elif (spread out, plan, rebalanced) | Can (40% tech, 40% energy, no plan) |
| --- | --- | --- |
| Return | +1.61% | +3.92% |
| Risk-adjusted return | (1.61 − 1.45) ÷ 31.1 = 0.005 | (3.92 − 1.45) ÷ 51.6 = 0.048 |
| **C1** (beat x% of random portfolios) | 56 → 0.35 × 56 = **19.6** | 73 → 0.35 × 73 = **25.6** |
| Drawdown vs expected | 5.19% vs 6.2% × 0.93 = 5.77% | 7.60% vs 6.2% × 1.00 = 6.20% |
| **C2** | 104 − 36 × 0.90 = 72 → **10.8** | 104 − 36 × 1.23 = 60 → **9.0** |
| Effective companies | 4.9 | 2.8 |
| **C3** | 100 → **15.0** | 59 → **8.9** |
| Days not trailing the index by > 1 point | 10 of 10 | 8 of 10 |
| **C4** | 100 → **10.0** | 80 → **8.0** |
| Process: plan / loss limit / sizing / no chase-panic / trading | 20 + 25 + 20 + 15 + 20 = 100 | 0 + 0 + 0 + 15 + 20 = 35 |
| **C5** | 100 → **25.0** | 35 → **8.8** |
| **Decision Score** | **80.4** | **60.2** |

Can earned more money and more C1 points. He lost on everything that measures risk and process. **Can's result was good; his decisions were risky.** With the same choices and a different order of events (a crash before the tech rebound), his result could easily have been near the bottom.

### Skill vs outcome: the luck map

&#91;embedded content: simulated Replay Cup #1 · 10 players · labels show Decision Score\]

The final results screen places every player on this map, so a lucky win is labelled as luck and an unlucky sound player is told so.

### How we prevent abuse

| Problem | How the rules and score handle it |
| --- | --- |
| Lucky gambling (one big bet) | Max 40% in one company; luck adjustment compares you with random portfolios of the same concentration; process points lost for no plan and big bets. Burak: highest return, 7th place |
| Excessive risk | Volatility divides the return; drawdown part; sizing points require ≤ 30% positions |
| Holding all cash | Max 30% cash (orders blocked beyond it); drawdown judged against the share you invested, so cash gives no free credit |
| Gaming the score | Loss limits above 2× the index drawdown earn no plan points; process measured from actions, not text; last-day trades flagged; 1 account per person |
| Exploiting history | Names and dates hidden; one day revealed per evening, so nobody knows the future, not even players who finished earlier; reveal only after the cup |

### What still needs deciding (from this simulation)

- **Zeynep, who simply copied the index, scored 70.9 and came 5th.** V2 aimed for index-copiers at about 50. Should doing nothing sensible be rewarded this much? Lowering it means weighting C1 higher, which lets luck back in.
- **10 days is a small sample.** Differences of 1–2 points (Elif 80.4 vs Selin 79.2) are within noise. Ties under 1 point could share a rank.

## 6. Screens: what users see and do

**13 screens; the MVP needs 12 of them (marked MVP), most in a simple form.** Every screen in a running cup shows the same top bar: cup name, "Day 4 of 10", and a countdown to the 21:00 closing bell.

| Screen | What the user sees | What the user can do | MVP? |
| --- | --- | --- | --- |
| **Home** | Active cup card (day, countdown, my value and rank today); "orders due in 2h 14m" if nothing submitted; next cup; practice suggestion | Open the cup; start a practice game | MVP |
| **Competition discovery** | Open cups and my invitations: name, organizer, start date, length, players joined, prize, rated or not | Filter; enter an invite code | MVP (list only) |
| **Competition details** | Rules card, schedule, prize, organizer, scoring explainer (3 slides), number registered | Join; share link | MVP |
| **Waiting room** | Countdown to start, list of players (names only), "How scoring works", one practice game prompt | Play practice; write the plan early | MVP |
| **Trading screen** | The 5 companies with price, today's %, small chart; my holding % for each; cash %; rule meter ("max 40%", "cash 12% of max 30%"); today's news; tomorrow's agenda | Buy/sell by TL amount or slider; review orders; submit; edit until 21:00 | MVP |
| **Stock details** | Company card: description, sector, size, 4 simple numbers explained; full price chart since day −30; today's news about it | Buy/sell from here; add a journal note | MVP |
| **Portfolio** | Value, return vs index, chart of my value vs index, holdings table, cash, my plan and loss limit with "distance to limit" | Edit plan (logged with time); go to trading | MVP |
| **Investment journal** | My plan; a timeline of every order with optional one-line reasons; daily notes | Add a note to any order; edit plan (with reason) | MVP (plan + notes), V2 (prompts) |
| **Daily results (21:00)** | Day summary: what moved and why; my change, best/worst holding; one tip; rank change; tomorrow's agenda | Go to trading for the next day; share my day card | MVP |
| **Final results** | Decision Score with the five parts; return; rank; luck map position; the reveal (real names, dates, story); all players' portfolios now visible | Read the review; share certificate; replay as practice | MVP |
| **Leaderboard** | Rank, name, Decision Score so far, return so far; my row pinned. No holdings during the cup | Tap a player after the cup to see their decisions | MVP |
| **Player profile** | Skill Rating with ± band, cups played, best results, badges, five-part skill profile (e.g. "strong at risk control, weak at diversification") | Share; compare with a friend | V2 (MVP: list of past cups) |
| **Learning & AI feedback** | After each cup: 3 points on what went well, 3 to improve, the reference strategies, one 3-minute lesson; library of lessons | Read; take a 3-question quiz; play the matching practice scenario | MVP (templates), V2 (more) |

### Trading screen in detail

&#91;embedded content: wireframe · trading screen, day 4 of 10 · not a visual design\]

**Order rules on this screen:** amounts in TL; the app converts to shares (fractional), shows the 0.1% cost and the new portfolio %, and greys out the Submit button with the reason if a rule is broken. Submitted orders are "pending until 21:00"; nothing is final until the bell.

## 7. Retention system

**Honest answer to "why open it every day?": during a cup, because a market day closes every evening and your decisions matter. Between cups, most players won't open it daily, and the design should accept that rather than invent artificial reasons.** \[Assumption, to be measured in the pilot\]

| Mechanic | How it works | Why it helps learning or play (not just engagement) | Release |
| --- | --- | --- | --- |
| **The closing bell** | One market day per evening during a cup; results at 21:00 | The core loop: decide, see the outcome, adjust | MVP |
| Daily results card | 30-second summary with one tip about *my* portfolio | Connects each day's outcome to a concept | MVP |
| Notifications | Max 2 per day in a cup: "orders close in 2 hours" (only if I haven't reviewed today) and "Day 4 results are in". Outside cups: "new cup opens" only | Prevent missed days; no fake urgency | MVP |
| Daily challenge | Between cups: one 2-minute "market moment" (e.g. "index fell 6%: what do you do?") with explanation | Practises one decision type | V2 |
| Weekly leagues | Public cups every week, groups of \~30 by rating, promotion and relegation | Fair opponents; a reason to play the next cup | After > 300 regular players |
| Seasonal competitions | 4–6 cups per semester for clubs and sponsors; season table; finals cup | Matches the academic calendar students live by | V2 |
| Rating progression | Skill Rating with an uncertainty band; changes only after rated cups | Long-term measure of improvement | V2 (needs volume) |
| Achievements | Process-based only: "Wrote a plan and stayed within it", "No position over 25% for a whole cup", "Held on through a 5% index fall". None for returns | Reinforces good habits | V2 |
| Learning progression | Each review links to one lesson; 3 tracks (risk, diversification, behaviour); a track unlocks a Story Mode scenario (e.g. 2008) | Turns mistakes into the next lesson | MVP: 10 lessons; V2: tracks |
| Social | Club leaderboard; after a cup, browse others' decisions; share a day card or certificate; challenge a friend to the same practice scenario | Learning from peers; social pull through clubs | MVP: post-cup browse + share; V2: friend challenge |

**Not included on purpose:** daily login streaks, loot boxes, spin-the-wheel rewards, paid boosts, confetti for big profits, notifications that exist only to bring people back. They raise usage without improving decisions, and gamified trading apps have drawn regulator action (Robinhood, Massachusetts; see V1).

## 8. MVP: the smallest playable version

**Yes, build it as a simple mobile-friendly web app.** Students open a link from WhatsApp; no app store review, no install, one codebase. Native apps wait until people return without being asked. \[Recommendation\]

### What must be built

| Part | What it does | Size |
| --- | --- | --- |
| Sign-up and login | E-mail + one-time code; name, university, language | S |
| Cup page + waiting room | Rules, schedule, join with code, countdown | S |
| Trading screen + stock details | Prices, chart, news, agenda, TL/slider orders, rule checks, edit until deadline | M–L |
| Daily clock | At 21:00: lock orders, fill at the day's starting price, apply the day's prices, store values | M |
| Portfolio + journal | Holdings, value vs index, plan and loss limit, notes on orders | M |
| Daily results + leaderboard | Day summary, tip, ranks by score so far | M |
| Final results + reveal | Score breakdown, luck map, reveal text, all portfolios, template review | M |
| Bilingual text | Turkish and English for every screen | S–M |

Rough total: **8–12 weeks for 2 people** (one full-stack developer, one product/content person) \[Estimate\].

### What can be done by hand (concierge) in the first pilots

| Task | Manual version |
| --- | --- |
| Creating scenarios | Pick periods, clean data, write news and company cards in a spreadsheet; import as a file |
| Setting up cups | We create each cup for the club; no organizer dashboard |
| Scoring | A script runs each night and after the final bell; we check the results before publishing |
| Daily tips and final reviews | Templates filled by the script; we read them before sending |
| Fairness checks | Look at the timing data by hand for anything odd |
| Prizes and certificates | Certificates as PDFs from a template; prizes handled by the club or sponsor |

### What can wait

Skill Rating and public weekly leagues, organizer dashboard, achievements, daily challenges, friend challenges, season tables, university-vs-university, native apps, LLM-written feedback, live market mode, BIST data (if the licence isn't ready), limit orders.

### How many scenarios to start

- **2 cup scenarios** (10 days each): one with a shock (like the example), one calmer "stock-picking" period, so the format isn't judged on a single story.
- **3 practice scenarios** (10 days, self-paced) for onboarding and between cups.
- **1 spare** in case a scenario leaks or has a data problem.

**Total: 6 scenarios.**

### How many players should test it

| Round | Who | Players | What we learn |
| --- | --- | --- | --- |
| 0. Paper test | Friends; scenario printed or in a shared sheet, one "day" per evening on WhatsApp | 10 | Do rules make sense? Is 10 evenings too long? |
| 1. Usability cup | Friends and classmates on the web app | 15–20 | Bugs, confusing screens, how long a daily visit takes |
| 2. Club pilot | One investment club | 40–80 | Retention across 10 evenings; reactions to the score |
| 3. Mode comparison | Same club or a second one: one replay cup, then one 10-day live-market cup with the same scoring (prices entered by hand from delayed data) | 40–80 | Is replay actually preferred? |

About **100–150 players in total** is enough to see patterns, not to prove statistics.

### Practical development and validation plan

| Weeks | Build | Validate | Decision point |
| --- | --- | --- | --- |
| 1–2 | Write rules, 2 scenarios in spreadsheets, scoring script | Round 0 paper test with 10 friends | Do players understand the score in 1 minute? |
| 3–6 | Web app core: sign-up, trading, daily clock, results | Show clickable screens to 5 club members | Can a beginner place first orders in < 3 minutes? |
| 7–8 | Final results, reveal, templates, Turkish/English | Round 1 usability cup (20 players) | ≥ 70% submit orders on ≥ 7 of 10 days |
| 9–10 | Fixes | Round 2 club pilot (40–80 players) | ≥ 50% active on day 10; ≥ 60% say the scoring is fair |
| 11–13 | Hand-run live-market cup | Round 3 comparison | Which format would they play again? |

The sponsor validation in V2 (paid pilot by day 60) runs in parallel. A club pilot with real retention data is the best sales material for that conversation.

## 9. Final deliverable

**1. The game in one paragraph:** see the top of this document.

**2. A complete competition:** Section 3 (Replay Cup #1, 10 players, 5 companies, day by day).

**3. Mode comparison:** Section 2. Replay for the MVP; one live-market cup in the pilot to test the assumption that replay is the better game.

**4. Recommended MVP gameplay**

| Element | Decision |
| --- | --- |
| Format | Synchronized replay cup: 10 market days, one per weekday evening, closing bell 21:00 |
| Market | 5 anonymized companies + index + cash with interest; real past data (fictional in the example) |
| Money | 100,000 virtual TL each |
| Orders | TL amount or slider per company; fractional shares; fill at the day's starting price at 21:00; editable until then |
| Rules | Max 40% per company, max 30% cash, 0.1% cost, no borrowing or short selling |
| Information | Price charts, company cards with 4 simple numbers, daily news, tomorrow's agenda (scheduled events only) |
| Visibility | Ranks and scores visible daily; portfolios hidden until the end |
| Winning | Decision Score (5 parts); return shown separately |
| After | Reveal, score breakdown, luck map, template review, one lesson, certificate |
| Plus | Practice Mode: same scenarios, self-paced, unrated |

**5. Required screens (MVP):** Home, Competition discovery, Competition details, Waiting room, Trading, Stock details, Portfolio, Investment journal, Daily results, Final results, Leaderboard, Learning & feedback. Player profile comes in V2 (Section 6).

**6. Sample scoring calculation:** Section 5. Elif 80.4 vs Can 60.2; full 10-player table in Section 3.

**7. Simple user journey**

&#91;embedded content: player journey through one Replay Cup · 10 steps, one 10-evening loop\]

**8. Unresolved product decisions**

| # | Decision | Options | Our lean |
| --- | --- | --- | --- |
| 1 | What does one game day represent? | 1 real trading day (fast, small moves) / 1 real week (bigger moves, longer history in 10 days) | Test both in Round 0 |
| 2 | Closing bell time and weekends | 21:00 weekdays / any fixed time / also weekends (10 days in 10 calendar days) | 21:00 weekdays; ask students |
| 3 | Missed days | Holdings simply carry over / auto-reminder only | Carry over (no penalty beyond the market) |
| 4 | How good should copying the index be? | \~70 now (Zeynep) / tune to \~50 (V2 target) | Decide after instructor ranking test |
| 5 | Cash limit | 30% max (current) / 20% / no limit with a penalty | 30% |
| 6 | Max per company | 40% (current) / 30% with 8+ companies | 40% with 5 companies |
| 7 | Show return on the leaderboard at all? | Yes, labelled / only after the cup | Yes, labelled, so the score's logic is visible |
| 8 | Ties and noise | Exact rank / shared rank within 1 point | Shared rank within 1 point |
| 9 | Fictional vs anonymized real scenarios | Fictional (fully controlled) / real anonymized (credible, reveal) | Real anonymized for cups; fictional only for tutorials |
| 10 | Number of companies | 5 (simple) / 8 (V2, better diversification) | 5 for MVP; 8 in harder tiers |
| 11 | Plan requirement | Optional with points / mandatory | Optional with points |
| 12 | Daily tips during a cup | Neutral facts only / coaching hints | Neutral facts ("your biggest position fell 6%"), never advice on what to do |
| 13 | Prize rules | Off-app sponsor prizes only / in-app | Off-app only (legal) |
| 14 | Replay vs live as the main mode | Replay / live / both | Decide after Round 3 |
