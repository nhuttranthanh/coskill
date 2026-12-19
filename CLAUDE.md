# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

CoSkill — project initialized, architecture not yet defined. Update this file as the codebase takes shape.

## Model policy

Default model is Sonnet and the advisor is Opus (`.claude/settings.json`). The user does not choose the model: Claude triages every request and escalates when needed.

1. **Triage first.** Rate the request as simple or complex in one line before working. Complex means any of: auth, payments, user data, migrations, deleting data, security, hard-to-reverse changes, several components at once, or a request to compare approaches or design architecture.
2. **Simple:** do it directly on the current model. Do not call the advisor.
3. **Complex:** call `advisor` before committing to an approach and once before declaring done. If the advisor is unavailable, delegate the analysis to a subagent with `model: opus` and give it a short context summary. This is the standing authorization to use a costlier model.
4. **Escalate on trouble:** conflicting results, a recurring error, or an unconvincing design also warrant an advisor call.
5. **Say so:** tell the user in one line when you escalated and why.

Cost notes: each advisor call re-reads the whole transcript uncached at Opus rates, so keep sessions short and calls few. `/advisor off` disables it for quick tasks. Keep this file and skill descriptions short; they load every session.

## Commands

<!-- Add build, test, lint commands here as they are established -->

## Architecture

<!-- Document high-level architecture decisions and structure here -->
