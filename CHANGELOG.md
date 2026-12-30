# Changelog

All notable changes to WerkhofUI are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- React dialogs now focus the Button or Input marked with autoFocus after opening. An explicit onOpened callback still controls focus.
- The color picker keeps the hue of transparent colors that aren't written as hex.
- A split panel starts at the edge with position-in-pixels="0".
- Arrow Up on the trigger of an open menu moves to the last item.

### Added

- Native controls, opt-in CSS and a local example.
- Svelte 5 and React 18/19 bindings, menus, dialogs, icon mapping, colour input and split panels.
- Static rendering tests and three-engine browser checks.
