# GridGuardian Architecture

## Product Overview

GridGuardian is a full-stack operator control room for AI-assisted grid operation. The MVP uses realistic mock data and modular adapters so deeper simulation, optimization, and foundation-model integrations can be added later without changing the product surface.

## Challenge A Architecture

Challenge A is solved by the GridGuardian N-1 Guardian workflow:

1. Command Center monitors regional agents and current stress.
2. N-1 Guardian ranks dangerous single-line contingencies.
3. Corrective Engine tests operator actions.
4. Physics Engine validates the result.
5. Operator Copilot explains what happened and what still needs approval.

## Challenge B Architecture

Challenge B is solved by the GridGuardian GridFM Guardian workflow:

1. Foundation Engine screens high-volume what-if scenarios quickly.
2. It predicts overloaded assets and risk level.
3. High-risk cases are routed to N-1 Guardian.
4. Physics Engine validates critical cases before recommendations are trusted.

## Combined Workflow

```text
Telemetry and scenario context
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
