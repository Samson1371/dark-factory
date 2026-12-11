# Dark Factory

Entry for the Dark Factory Hackathon (Starfield Labs × BAND, Dec 14–21, 2026).

Four AI coding agents in one BAND Desktop room take a single job message and deliver a working
service with no human-written product code:

- **Planner** breaks the job into stages and numbered acceptance criteria, and runs the gate.
- **Builder** writes the code, the tests and the container.
- **Reviewer** reads every change for correctness, safety and maintainability.
- **Verifier** rebuilds every handoff from a clean clone and runs it with no network.

A stage passes only when the Reviewer and the Verifier both approve the same commit.

- How the factory works: [FACTORY.md](FACTORY.md)
- Seat instructions: [mandates/](mandates/)
- Offline check: [verify/checks/offline_check.sh](verify/checks/offline_check.sh)
- How to run the service: `RUN.md` (written by the Builder during the run)
