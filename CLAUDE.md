# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

CoSkill — project initialized, architecture not yet defined. Update this file as the codebase takes shape.

## Model policy

- Default model is Sonnet (`.claude/settings.json`); the advisor is Opus and is consulted only at key decisions.
- Routine edits and lookups: use Haiku. Security-sensitive or hard-to-reverse design (auth, data migrations): `/model opus`.
- Keep this file and skill descriptions short; they are loaded into context every session.

## Commands

<!-- Add build, test, lint commands here as they are established -->

## Architecture

<!-- Document high-level architecture decisions and structure here -->
