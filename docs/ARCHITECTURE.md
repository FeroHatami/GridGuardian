# GridGuardian Architecture

## Product Overview

GridGuardian is a full-stack operator control room for AI-assisted grid operation. The MVP uses realistic mock data and modular adapters so deeper simulation, optimization, and foundation-model integrations can be added later without changing the product surface.

The MVP is demonstrated through a fictional Munich AI Factory Grid Stress Case inspired by real AI infrastructure expansion in Munich. The fictional operator is IsarGrid Operations GmbH, evaluating a 42 MW AI Factory baseload in Munich Tucherpark plus a 10,000-charger EV rollout in the Munich South corridor. It does not claim any real customer deployment.

Disclaimer: This is a fictional but realistic grid-planning case for hackathon demonstration.

## Challenge A Architecture

Challenge A is solved by the GridGuardian N-1 Guardian workflow:

1. Command Center monitors AI Factory load, EV charging, renewable balancing, and Munich South corridor agents.
2. N-1 Guardian ranks dangerous single-line contingencies, led by line_17.
3. Corrective Engine tests staged operator actions.
4. Physics Engine validates the loading result.
5. Operator Copilot explains what happened and what still needs approval.

## Challenge B Architecture

Challenge B is solved by the GridGuardian GridFM Guardian workflow:

1. Foundation Engine screens the AI Factory baseload + EV evening peak + low solar case quickly.
2. It predicts high risk, line_17, line_10, and transformer_T3 overload exposure.
3. The high-risk case is routed to N-1 Guardian.
4. Physics Engine validates critical cases before recommendations are trusted.

## Combined Workflow

```text
Fictional Munich AI Factory case files
  -> Telemetry and scenario context
  -> GridFM Guardian fast screening
  -> N-1 Guardian contingency ranking
  -> Corrective Engine action planning
  -> Physics Engine validation
  -> Operator Copilot explanation
  -> Human operator decision
```

## Modules

- GridGuardian Command Center: control-room dashboard and regional agent monitoring.
- GridGuardian N-1 Guardian: contingency ranking and corrective action story.
- GridGuardian Corrective Engine: before/after action comparison.
- GridGuardian GridFM Guardian: fast scenario screening and validation comparison.
- GridGuardian EV Scenario Simulator: charger adoption what-if simulation and N-1 handoff.
- GridGuardian Night Shift: autonomous overnight supervision simulation and morning handoff.
- GridGuardian Data Import Center: CSV/JSON validation and normalized scenario registration.
- GridGuardian Operator Copilot: grounded operator explanations.
- GridGuardian Agent Benchmark Lab: agent evaluation and baseline comparison.
- GridGuardian Physics Engine: loading classification and validation boundary.
- GridGuardian Safety Layer: blocks unsafe or unvalidated recommendations from being treated as accepted.

## Case Assumptions

- AI Factory initial baseload: 42 MW.
- AI Factory expansion case: 65 MW.
- Flexible AI training workload: 8-12 MW can be deferred.
- EV chargers: 10,000 at 11 kW with 65% utilization.
- EV charging window: 18:00-23:00.
- EV added peak load: 71.5 MW.
- Combined new stress: 113.5 MW.
- Low solar after 19:00, moderate wind output, and industrial load active until 22:00.
- Target grid frequency: 50 Hz.

## API Map

- `GET /api/health`
- `GET /api/command-center`
- `GET /api/n1-guardian`
- `GET /api/gridfm-guardian`
- `POST /api/ev-simulator/run`
- `GET /api/ev-simulator/scenarios`
- `GET /api/ev-simulator/result/{result_id}`
- `POST /api/night-shift/start`
- `GET /api/night-shift/status`
- `GET /api/night-shift/events`
- `GET /api/night-shift/report`
- `POST /api/data/import`
- `GET /api/data/imports`
- `GET /api/data/imports/{import_id}`
- `POST /api/data/validate`
- `GET /api/copilot/examples`
- `POST /api/copilot/ask`
- `GET /api/benchmarks`
- `GET /api/architecture`
- `GET /api/sources`

## Current Architecture

The MVP is presentation-ready:

- Next.js frontend
- FastAPI backend
- JSON mock data fallback
- Pydantic request models
- modular backend adapters
- local development ports 3000 and 8000

## Future Architecture

Future versions should replace mock adapters with:

- live grid telemetry
- real N-1 contingency scanning
- corrective action optimization
- foundation model inference
- solver-backed validation jobs
- audit logs and operator approval workflows
