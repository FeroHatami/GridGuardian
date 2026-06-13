# GridGuardian Pitch

## 30-Second Pitch

GridGuardian is an AI-native control room for grid operators. For E.ON's grid operation challenge, it monitors regional agents, screens N-1 contingencies, recommends corrective actions, and validates those actions before an operator acts. For the foundation model challenge, it uses fast screening to identify risky scenarios, then routes critical cases into solver-backed validation. It is explainable, safety-constrained, and operator-first.

Demo boundary: GridGuardian is demonstrated through a fictional Munich AI Factory Grid Stress Case inspired by real AI infrastructure expansion in Munich. It does not claim any real customer deployment. This is a fictional but realistic grid-planning case for hackathon demonstration.

## 2-Minute Pitch

Modern power grids are under pressure from renewable volatility, electrification, EV charging, large flexible industrial loads, and tighter operating margins. Operators need fast help, but grid decisions cannot rely on black-box AI.

GridGuardian uses a layered architecture. GridFM Guardian rapidly screens what-if scenarios and predicts where risk is likely to appear. N-1 Guardian then ranks dangerous contingencies and identifies the worst overloads. Corrective Engine proposes actions, Physics Engine validates whether those actions actually improve the grid, and Operator Copilot explains the result in human language.

The demo scenario is the Munich AI Factory Grid Stress Case for fictional operator IsarGrid Operations GmbH. A 42 MW AI Factory baseload in Munich Tucherpark overlaps with a 10,000-charger Munich South EV rollout, creating 113.5 MW of new stress during low solar output after 19:00. The foundation layer predicts high overload risk and routes the case to N-1 Guardian. N-1 Guardian identifies a line_17 outage during the AI Factory + EV evening peak as the top contingency. Stage 1 switching reduces loading from 1.86x to 1.41x, but the case becomes safe only after staged mitigation: smart EV charging, 10 MW AI workload deferral, and local storage support reduce loading to 0.94x.

That is the core product promise: fast prediction where speed matters, physics validation where safety matters, human explanation where trust matters, and operator approval where responsibility matters.

## Demo Script

1. Start at GridGuardian Command Center.
2. Show the active Munich AI Factory Grid Stress Case, grid health, 49.92 Hz frequency, AI Factory baseload, EV peak load, combined new stress, regional agents, and line risks.
3. Move to GridFM Guardian.
4. Show the AI Factory baseload + EV evening peak + low solar output scenario.
5. Show fast prediction, confidence, and solver validation comparison.
6. Move to N-1 Guardian.
7. Show line_17, line_10, transformer_T3, the staged recommendation, and after-loading.
8. Emphasize that Stage 1 reduces risk but Stage 2 is required for safe conditional approval.
9. Open Operator Copilot and ask: "Can IsarGrid approve the AI Factory connection?"
10. Open Night Shift and show the overnight handoff.
11. Close with Agent Benchmark Lab to show evaluation against baseline strategies.

## What To Show First

Show Command Center first. It immediately communicates that GridGuardian is an operator product, not a chatbot.

## How It Solves Challenge A

- multi-agent monitoring
- N-1 contingency screening
- corrective action recommendation
- physics validation
- operator explanation
- human-in-the-loop decision support

## How It Solves Challenge B

- foundation-model assisted screening
- rapid what-if risk prediction
- scenario ranking
- critical-case routing
- solver validation

## Honest Limitation Statement

This MVP uses realistic mock data and adapter skeletons. It demonstrates the full product workflow and API boundaries. The next step is connecting the adapters to live simulation, real contingency scanning, and production-grade model inference.
