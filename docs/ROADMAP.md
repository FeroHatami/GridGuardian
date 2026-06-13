# GridGuardian Roadmap

## MVP

- FastAPI backend with stable endpoints.
- Next.js control-room frontend.
- Mock data with one coherent grid-stress story.
- Command Center, N-1 Guardian, GridFM Guardian, Operator Copilot, Agent Benchmark Lab, and Architecture pages.
- Adapter skeletons for future engine integration.
- Credits and license documentation.

## Next Integration

- Replace static N-1 report with a real contingency scanning job.
- Replace static corrective result with action search and scoring.
- Add scenario selection.
- Add operator approval state.
- Add persistent event logs.

## Full Production Version

- Live telemetry ingestion.
- Streaming grid state updates.
- Real-time alerting.
- Authenticated operator sessions.
- Audit trail for every recommendation.
- Approval workflow for every simulated or proposed action.
- Role-based access.

## Data Integrations

- grid topology
- line limits
- load forecasts
- renewable forecasts
- market signals
- outage plans
- weather data
- flexible demand data

## Live Grid Integrations

- read-only operational telemetry first
- simulation-only recommendation testing
- operator approval for any candidate action
- offline validation and replay
- safety case review before control integration

## Future Model Integrations

- foundation model inference for fast screening
- graph neural network loading predictors
- uncertainty estimates
- solver warm-starts
- multi-agent benchmarking
- tool-calling operator copilot

