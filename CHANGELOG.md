# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

## [0.2.0] - 2026-12-01

### Added

- Show llama-swap model loading status in pi's working indicator, including
  backend-reported percentages and stage messages when available. Inference
  continues if the event endpoint is unavailable.

### Changed

- Show prompt-prefill progress in pi's existing working indicator instead of
  adding and removing a separate widget below the editor.

### Fixed

- Expose the extension through a root entry point so pi displays the package
  without a `:src` suffix.
- Handle older pi versions that return no result from model refresh after
  login, and report refresh failures without unhandled rejections.

## [0.1.1] - 2026-09-21

### Fixed

- Load the OpenAI Responses adapter through pi's supported compatibility export
  so Git-installed packages work without their own pi-ai dependency.
- Verify extension loading from the packed artifact without development
  dependencies.

## [0.1.0] - 2026-09-21

### Added

- Initial package scaffolding.
- URL normalization, credential resolution, and model discovery foundations.
- Responses event normalization and prompt-progress calculation.
- Opt-in live transport tests.
- Automatic model refresh after interactive login.

### Changed

- Preload environment-configured catalogues during extension initialization so
  first-run `pi --list-models` works with pi 0.86.
