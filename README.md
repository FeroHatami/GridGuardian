# GridGuardian

GridGuardian is an AI-native grid operation control room for the E.ON Energy / AI Hackathon.

It is a modular, explainable, safety-constrained operator system. It is not a chatbot and it is not autonomous grid control. The product helps a human operator detect, simulate, validate, recommend, and explain.

## Hackathon Story

GridGuardian supports both E.ON challenge directions.

### Challenge A: Grid Operation Agents

GridGuardian helps operators monitor stressed grid states, coordinate regional agents, detect overloads, screen N-1 contingencies, recommend corrective actions, validate actions, and explain the result before an operator acts.

### Challenge B: Grid Foundation Models

GridGuardian adds a foundation-model assisted workflow for fast what-if screening, rapid risk prediction, scenario ranking, and solver validation. Fast predictions route high-risk cases into physics-backed validation.

## Product Modules

- GridGuardian Command Center
- GridGuardian N-1 Guardian
- GridGuardian Corrective Engine
- GridGuardian GridFM Guardian
- GridGuardian EV Scenario Simulator
- GridGuardian Night Shift
- GridGuardian Data Import Center
- GridGuardian Operator Copilot
- GridGuardian Agent Benchmark Lab
- GridGuardian Physics Engine
- GridGuardian Safety Layer
- GridGuardian Scenario Lab
- GridGuardian Foundation Engine

## Architecture

```text
GridFM Guardian rapidly screens many possible scenarios.
N-1 Guardian identifies dangerous contingencies.
Corrective Engine proposes operator actions.
Physics Engine validates critical results.
Operator Copilot explains the result.
Human operator remains in control.
```

Core principle:

```text
Fast prediction where speed matters.
Physics validation where safety matters.
Human explanation where trust matters.
Operator approval where responsibility matters.
```

## Run Backend

```bash
cd gridguardian/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend URL:

```text
http://localhost:8000
```

## Run Frontend

```bash
cd gridguardian/frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

The frontend reads:

```text
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Demo Script

1. Open GridGuardian Command Center.
2. Show high evening load, low solar output, elevated overload risk, and active regional agents.
3. Open GridGuardian GridFM Guardian and show the fast scenario screen.
4. Show that high-risk foundation predictions are routed to GridGuardian N-1 Guardian.
5. Open GridGuardian N-1 Guardian and show the Line 17 outage, Line 10 overload, corrective action, and solver validation.
6. Point out the honest warning: risk is reduced, but the grid is not fully safe.
7. Open GridGuardian Operator Copilot and ask: "Is the grid safe after the action?"
8. Open EV Scenario Simulator and run a high-charger what-if case.
9. Open Night Shift and start the overnight autonomous supervision simulation.
10. Open Data Import Center and show that CSV/JSON scenarios can be validated and registered.
11. Finish with Agent Benchmark Lab to show evaluation before trust.

## Screenshots

Add final screenshots after the local demo is running:

- Command Center
- N-1 Guardian
- GridFM Guardian
- EV Scenario Simulator
- Night Shift
- Data Import Center
- Operator Copilot
- Agent Benchmark Lab
- Architecture

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/PITCH.md](docs/PITCH.md)
- [docs/ROADMAP.md](docs/ROADMAP.md)
- [docs/CREDITS.md](docs/CREDITS.md)
- [docs/LICENSES.md](docs/LICENSES.md)
