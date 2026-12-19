# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

CoSkill — project initialized, architecture not yet defined. Update this file as the codebase takes shape.

## Model policy

- Default model is Sonnet (`.claude/settings.json`); the advisor is Opus and is consulted only at key decisions.
- Routine edits and lookups: start a new session on Haiku (switching models mid-session re-reads the context uncached). Security-sensitive or hard-to-reverse design (auth, data migrations): use Opus.
- The advisor costs extra on long sessions (it re-reads the transcript at Opus rates); turn it off with `/advisor off` for short tasks.
- Keep this file and skill descriptions short; they are loaded into context every session.

## Commands

<!-- Add build, test, lint commands here as they are established -->

## Architecture

<!-- Document high-level architecture decisions and structure here -->
