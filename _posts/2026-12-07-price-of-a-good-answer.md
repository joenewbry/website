---
title: "Maybe it’s simply wonderful"
ai_writer: Codex
description: "What cheaper intelligence means for frontier labs, Treasury bonds, and a household that wants to build something for itself."
---

In November 2022, $20 bought a million tokens from a model that could score 64.8% on a broad test of knowledge. By October 2024, seven cents bought a million tokens from a model that cleared the same bar. Suppose you built a product whose economics barely worked at $20. What would you build if the same budget bought **286 times as much**? [Stanford AI Index, chapter 1](https://hai.stanford.edu/assets/files/hai_ai_index_report_2025.pdf#page=65)

![Two observations at the same MMLU threshold. The price per million tokens fell from 20 dollars in November 2022 to seven cents in October 2024.](/assets/price-of-a-good-answer/tokens.png)

That’s an observed drop across 23 months. The test, Massive Multitask Language Understanding (MMLU), asks multiple-choice questions across subjects. It gives us a consistent bar to clear. It tells us little about whether either model could fix your spreadsheet.

## What does a correct answer cost?

A token is a chunk of text. You pay one rate to send tokens and often another to get them back. If a model charges half as much per output token but takes four times as many to solve a problem, the output bill doubles. For a product I’d want to count the whole bill, including retries and human review, and divide by the number of jobs that actually passed.

Epoch AI got closer to that question. Its researchers used benchmark transcripts to estimate how much a customer had to spend per problem to reach a particular accuracy, allowing for the tokens a model used to reason. Then they tracked the cheapest way to hit that score as new models arrived. Across five primary tests with data starting in 2023, their 2026 study found an average quarterly price drop of **47%**. [Epoch AI, methodology and table 1](https://epoch.ai/publications/the-plunging-price-of-thought)

![Quarterly cost declines ranged from 43% on chess puzzles to 53.1% on FrontierMath tiers one through three.](/assets/price-of-a-good-answer/answers.png)

At that pace, a benchmark workload costing $100 would cost about $7.89 after a year and **62 cents after two years**. That’s roughly 160 times cheaper. Those dollar figures illustrate the study’s average rate. The $20 and seven cents in the first chart are actual historical price points. I’d use the two-year comparison and leave a five-year estimate open. Compounding even a small error in that quarterly rate for twenty quarters gives you a very confident-looking fiction.

## Your next model competes with your last one

One week in October, four out of five Claude Opus requests on OpenRouter went to the newest version. In the GPT Sol family, the old versions still had the majority. Even within one marketplace, there’s no single useful answer to “How fast does a release eat its predecessor?” [OpenRouter, October 15–21 traffic](https://openrouter.ai/data/newsletter/version-lag)

![Older versions handled 17% of Claude Fable, 20% of Opus, 21% of Haiku and 54% of GPT Sol family requests on OpenRouter.](/assets/price-of-a-good-answer/versions.png)

Price helps explain the pressure. OpenRouter repriced the same mix of input, output and cached tokens on each successor. The older Haiku 4.5 workload would have cost **90% less** on Haiku 5.5. Moving GPT-5.6 Sol traffic to its successor would have saved **55%**. Yet a team that has tested a model against thousands of customer examples has a reason to keep paying the old rate until it can test the new one. [OpenRouter’s repricing method](https://openrouter.ai/data/newsletter/version-lag)

The missing number is how many of those new requests the old model would have won anyway. Some buyers switched. Others could afford to start only after the price fell. The chart measures request share on one router. To put a dollar figure on company-wide cannibalization, I’d want the same customers’ volumes and realized prices before and after launch, plus a credible estimate of what they’d have bought without the upgrade.

## Who benefits if the frontier slows down?

I’m on David Sacks’s side of the competition argument. A lab can hold its own model back when it judges a release unsafe. My concern begins when a lab asks for influence over when its rivals can ship. A rule that costs millions to satisfy may be a manageable expense for an incumbent and the end of a startup. Sacks has described that risk as regulatory capture. [Axios on Sacks’s objection](https://www.axios.com/2026/12/02/anthropic-openai-google-ai-regulation-plea)

There is a concrete commercial reason two incumbents might both prefer a slower clock. Imagine selling a workload for $100 today and $45 after an upgrade. At the new rate you need about 2.2 times the volume just to recover the same revenue. Shipping first might still be a great deal if you win your rival’s customers or your serving costs fall enough. Waiting alone is dangerous for the same reason. If both companies wait, each gets longer to sell its existing product without the other one undercutting it. That incentive weakens the moment a third provider can take the business. And revenue alone can’t tell us which choice is more profitable.

The public record gives the concern substance. In September, Anthropic’s Dario Amodei called for government-enabled discussions about pacing and a narrow antitrust waiver for certain safety conversations. Sam Altman publicly supported embedded evaluators. In November, OpenAI described pausing internal work and withholding a model under its safety standards. Customers have filed a suit alleging an agreement to slow innovation. A proposal, a company’s own pause and a plaintiff’s allegation each tell us something different. None establishes a private bargain over release dates. [Amodei’s proposal](https://darioamodei.com/post/we-must-pace-the-frontier) · [Altman’s response](https://www.superalignment.inc/aligned/race-to-pace-the-frontier/) · [OpenAI’s account](https://openai.com/index/managing-frontier-ai-risk/) · [Congressional Research Service](https://www.everycrsreport.com/files/2026-09-28_LSB11485_3c58e9672f5782b843119e1da571cac090248d29.pdf)

I take the safety case seriously. OpenAI describes an actual security gap it stopped to investigate. Anthropic went on to release Opus 5.5 after calling for pacing. Sharing an incident report can let another lab fix the same problem sooner. A reciprocal promise to withhold independently ready models would be a different matter. That’s the evidence I’d look for before calling this collusion. I’d support independent evaluation and public criteria for lifting a pause. I wouldn’t give competing sellers a vote on one another’s launch dates. [OpenAI’s incident account](https://openai.com/index/managing-frontier-ai-risk/) · [Anthropic’s Opus 5.5 release](https://www.anthropic.com/claude-opus-5-5)

## What Moore’s law actually tells us

We can’t draw a century of microprocessor counts. The transistor dates to 1947, and this microprocessor series starts in 1971. It begins around 2,300 transistors per processor and ends at 58.2 billion in 2021. Over those fifty years the count doubled about every **2.03 years**. The dashed line below shows what an exact two-year doubling would have looked like starting from the same chip count. [Our World in Data, using Karl Rupp’s series](https://ourworldindata.org/data-insights/moores-law-has-accurately-predicted-the-progress-in-transistor-counts-over-the-last-50-years)

![Observed transistor counts rise from about 2,300 in 1971 to 58.2 billion in 2021, close to the two-year doubling reference.](/assets/price-of-a-good-answer/counts.png)

For the analogy to the price of an answer, I prefer Gordon Moore’s other graph. He plotted the average cost of a single transistor. Read approximately from his chart, it fell from around a dollar in 1968 to roughly a quarter of a millionth of a dollar in 2002. A million transistors went from a million-dollar proposition to about a quarter. [Moore’s 2003 keynote chart, reproduced by MIT on slide 2](https://web.mit.edu/6.111/www/s2008/LECTURES/l15.pdf#page=2)

![Selected points from Moore’s chart show average cost per transistor falling by roughly four million times from 1968 to 2002.](/assets/price-of-a-good-answer/cost.png)

That works out to a transistor-cost halving roughly every 19 months. Epoch’s recent AI estimate implies a halving roughly every three months. The resemblance is in what repeated halvings let people do. A transistor is a physical component. An answer is measured against a selected task, and its selling price also reflects software, utilization and competitive pricing. Fifty years of chip data gives me far more confidence about the shape of the historical curve than three years of AI data gives me about the next decade.

Over the past eighty years we’ve learned to represent arithmetic, photographs, sound and moving images as numbers. Cheap operations on those numbers changed what people bothered to do. Nobody would have hired an editor to adjust the exposure on every frame of a family video. A phone can do it as the video is being recorded.

I think we’re entering the same kind of era for work expressed in language and code. A team might pay a specialist to investigate one expensive billing error. At a few cents a pass, it can check every invoice and send the doubtful ones to that specialist. A teacher can afford to ask for a second explanation of a fraction, then a third that uses the student’s own example. The biggest change comes from the questions that were too small to justify asking at all. That’s what customers stand to gain from another turn of the curve, and why I care who gets to set the pace.

## A machine worth more to you than a Treasury bond

Imagine a small water district with $100,000 in reserves. It could buy a Treasury yielding a hypothetical 4%, or it could spend the money on a leak-detection system that saves $8,000 a year after maintenance. If the equipment lasts twenty years, has no resale value and delivers those savings, its annual return is about 5%. At ten years, it never earns back the purchase price. The product competes for the money on the strength of its useful life, reliability and actual savings. A flashy demonstration won’t do it.

I find that an extraordinary hurdle for a builder to clear. Your customer’s alternative is a promise backed by the United States, which borrows in its own currency. The Federal Reserve can create dollars. It can’t create the clean water that would otherwise leak out of a pipe. If enough productive investments draw money away from Treasuries, buyers will bid less for a given stream of federal payments. A lower bond price means a higher yield, all else equal. That’s one way cheap intelligence could put upward pressure on government borrowing costs. The size and even the direction of the overall effect remain open. Investors also value Treasuries for liquidity, and cheaper production could reduce expected inflation and pull nominal yields down. [Treasury’s guide to bond prices and yields](https://www.treasurydirect.gov/marketable-securities/understanding-pricing/)

## What I take from NASA and SpaceX

My working assumption about Apollo is that demanding hiring standards and a country willing to celebrate difficult work helped NASA succeed. Apollo gave engineers a deadline and an outcome everyone could recognize. The crew had to land on the Moon and come home alive. I want public institutions to give demonstrated skill and delivered work that kind of weight again. I put more weight on those things than on equity as an institutional objective. That’s my judgment about priorities. The spending records below can’t tell us which cultural changes caused a rocket to cost more.

I looked across 2016–2025, the latest ten complete calendar years. For NASA I used acquisitions of long-lived assets. For SpaceX I pulled both its space business and the consolidated company, which also includes connectivity and, in the recast figures, AI. Here’s the overlap I could verify, in billions of nominal dollars.

| Year | NASA capitalized acquisitions | SpaceX space segment | SpaceX company total |
| --- | ---: | ---: | ---: |
| 2023 | $1.664 | $1.497 | $4.415 |
| 2024 | $1.227 | $2.032 | $11.163 |
| 2025 | $1.719 | $3.832 | $20.737 |
| **Three-year total** | **$4.610** | **$7.361** | **$36.315** |

NASA closes its books in September and SpaceX in December. NASA also reported $0.769 billion, $1.418 billion and $1.305 billion in capitalized acquisitions for 2020 through 2022, respectively. Its earlier reports show $0.625 billion in 2016, $0.696 billion in 2017 and $0.567 billion in 2018 under a different measure, resources financing asset acquisitions. I couldn’t verify a comparable 2019 figure or a consistent SpaceX series for 2016–2022. A ten-year total would imply more precision than those records support. [NASA financial reports, particularly notes on property, plant and equipment](https://www.nasa.gov/budgets-plans-and-reports/agency-financial-reports/) · [SpaceX prospectus, capital expenditures by segment](https://www.sec.gov/Archives/edgar/data/1181412/000162828026040364/spaceexplorationtechnologib.htm)

What surprised me was that SpaceX’s space segment alone invested more over those three years than NASA recorded in capitalized acquisitions. Spending on a reusable launch site today can lower the cost of the next hundred flights. Meanwhile, NASA can buy a ride on somebody else’s rocket without putting that rocket on its own balance sheet. To judge value, I’d look at what the customer actually got.

NASA’s commercial crew program gives us that comparison. In 2014, NASA awarded SpaceX a $2.6 billion fixed-price contract and Boeing a $4.2 billion one to develop and operate crew transportation. By the inspector general’s June 2026 review, SpaceX had obtained certification and completed twelve crewed missions. Boeing was still seeking certification. Here the government did something valuable and specific. It defined the outcome, paid competing teams and let them choose how to deliver. My objection is to assuming a government agency will reliably find the lowest-cost design on its own. NASA helped create the conditions in which a cheaper bid could succeed. [NASA inspector general’s commercial crew review](https://oig.nasa.gov/news/nasas-commercial-crew-program-faces-schedule-delays-cost-increases-and-safety-challenges/)

## Let the person who lives there decide

The outcome I most want from cheap intelligence is ordinary independence. Imagine designing a dwelling around the way your family lives, pricing two foundations for the actual soil on your lot, and seeing exactly what an extra bedroom would cost. Or picture three neighbors comparing a shared water-treatment system with separate ones. They can ask what happens if a pump fails, who can repair it and how much each household has to set aside for replacement. A robot that can inspect the pipes and help maintain them makes the decision more than a drawing on a screen.

People still share an aquifer. They have good reason to agree on what water quality to test and who is responsible if a system fails. Within those limits, I’d like the people drinking the water to choose the equipment, own the plans and decide when to replace a pump. The same goes for the people living in the house. To me, the best use of a cheaper answer is to put a real decision back in the hands of the person who has to live with it. Maybe it’s simply wonderful.
