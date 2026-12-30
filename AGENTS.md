# Agent contract · DeepGame Resources

- This is a resource library, not a duplicate skill library or game engine.
- Read registry.json and docs/integration.md before selecting reusable material. The game project’s AGENTS.md, engine and explicit user request take precedence.
- Run `python3 tools/resources.py verify`. Route only the relevant category and actual runtime. Inspect the selected entry and dependency closure. Ready is required for offline export; reference requires independent adoption review. Do not force a new engine.
- Apply user limits (no changes to unrelated systems, no paid services, no cloud image generation by default). Read-only references do not authorize editing the referenced modules.
- Never run remote install scripts, clone entire repositories, or mass-download assets/data by default. No remote music acquisition. Use user-owned music only for the mixer. Never write local user tracks into source control.
- Keep copyright notices and asset-level permissions. Do not relax license gates to satisfy a request. Store exact upstream commit / blob / SHA-256 and origin notices before adding ready content.
- Do not add duplicate Skills here, edit DeepGame-Skills, or mix the original skill router with the resource selector.
- Preserve one render loop, one audio owner, cleanup on teardown and visibility changes, explicit user audio gesture, bounded particles and voices. No global Howler unload.
- Test only changed paths plus registry integrity. Re-run actual demo tests for affected code. Record real measured results and NOT RUN items, no invented FPS/token savings.
- Work on a separate feature branch. No auto-merge, release, deployment or visibility changes.
