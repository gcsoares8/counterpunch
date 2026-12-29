# The model

All values live in [`src/scenario.js`](../src/scenario.js). They are **design assumptions**, chosen to make trade-offs visible in a five-minute game. They were not calibrated against real incidents and should not be quoted as statistics or used to size a real budget.

## The campaign

Six rounds, always in the same order.

| Round | Type | What the attacker gains |
|---|---|---|
| Gathering the voice | persuasion | 15% credibility |
| The supplier's email | persuasion | 20% credibility |
| The CFO calls | persuasion | 35% credibility |
| The video meeting | persuasion | 30% credibility |
| The bank details | gate | the payment points to the attacker |
| The payment | gate | the money leaves |

Losing a persuasion round does not end the campaign: a real attacker tries another channel. It only makes the story less believable. **Only the two gates can stop the money.**

## The chance of stopping a round

Each round has a small base chance, for the company with no program. Every control and hire that covers the round reduces the attacker's odds independently:

```
miss = (1 - base) × Π (1 - effect × adherence × exception)
```

- **Adherence** depends on the launch month: 95%, 80% or 60%. Some hires raise it, up to 98%.
- **Exception** applies only to process controls (callback, dual approval, hold) and only at the gates: 1 if you refuse, 0.8 if you escalate, 0.35 if you allow it.

At the gates, a weak story also helps the defense:

```
miss at the gate = miss × (0.55 + 0.45 × credibility)
```

## Alarm, detection and recovery

Stopping the email, the call or the video also raises the alarm. Only then do you get to decide about the payment run. Without an alarm, a successful fraud surfaces 72 hours after the payment, when the real supplier asks for the money, or after 24 hours with a detection engineer.

The share recovered falls with time since the payment:

```
recovered = 80% × e^(-hours / 36)
```

With an alarm, those hours depend on your decision: 30 if you wait, 6 if you hold the supplier, 3 if you freeze the run.

## Friction

A simple sum: each control and each decision adds points. Below 20 is low, below 45 is medium, the rest is high. It stands for delays, extra calls and annoyed suppliers.

## A fair comparison

A campaign is six random draws from a seed. Both companies face **the same draws**. For this reason, adding a control can never make the same campaign more expensive, and a test checks it.

New campaigns are picked among those that **would succeed against a company with no program**. Otherwise some games would end with nothing at stake. The odds in the report are not filtered this way: they use 4,000 unfiltered campaigns.

If your game never reached a payment decision, the report's odds assume you would hold only the suspicious supplier. With an empty plan, they assume nobody acts on the alarm.

"What each choice was worth" is the average loss without that item minus the average loss with it. The values do not add up to the total, because controls overlap.

## Known limits

- One type of fraud, one company size and one attacker who never adapts to your plan.
- Controls are treated as independent. In practice, a tired team fails at several at once.
- Friction does not reduce adherence yet. It should: people work around rules that slow them down.
