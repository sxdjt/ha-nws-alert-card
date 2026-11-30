# Changelog

All notable changes to the NWS Alert Card will be documented in this file.

## [Unreleased]

## [2026.11.30] - 2026-11-30

### Fixed

- With rows set in a sections view's Layout tab (`grid_options.rows`), alerts that needed more room than those rows drew below the card's border and over the card below (at 2 rows, even "No active alerts"). The card now fills its rows and its alerts scroll inside it. While it scrolls, the card is a keyboard stop (a region named after the card's title), so the alert text can be scrolled without a mouse; a card that fits adds no stop. Without set rows the card is as tall as its alerts and never scrolls, as before.

## [2026.11.28] - 2026-11-28

Stable release of the 2026.11.26-beta.1 and 2026.11.26-beta.2 pre-releases (details in their entries below). The README option tables now list required options first, then the rest A-Z.

## [2026.11.26-beta.2] - 2026-11-28 (pre-release)

### Fixed
- An unknown zone (HTTP 404) or another rejected request shows its error at once, naming the zone and the HTTP status. The card retried every failed request 3 times, so it showed "Loading..." for 35 seconds and then a general error. Timeouts (408), rate limits (429) and server errors are still retried.
- The zone name is looked up once per zone. Each time the card came back on screen (a view switch) it asked NWS again, and for a zone NWS does not know it logged a new 404 every time.
- A card that had used up its 3 retries got none after it came back on screen, so one short NWS outage showed the error at once. A failed poll during a retry wait also started a second retry timer that could no longer be cancelled.

## [2026.11.26-beta.1] - 2026-11-26 (pre-release)

### Fixed
- Visual editor: clearing a number field (Update Interval, the font sizes, Cooldown Period) removes the setting. Home Assistant reports a cleared field as empty, which the editor saved as `NaN` (`.nan` in the YAML).
- An alert update that arrived late, after the card had moved to another zone (location from an entity, or a new config) or after it had been removed, still redrew the card, ran severity actions and set the alert entity for the old zone. Only the newest update of a card on screen is used now.
- An alert without a `properties` object renders as Unknown Event instead of breaking the update, which then retried and showed "Unable to fetch weather alerts".
- The `email` is validated and normalized before it goes into the User-Agent header, as intended. The raw value overwrote the sanitized one, so spaces or an invalid address were sent as typed, and a line break made every request fail.
- Visual editor: after a YAML edit, the fields show the new config. The editor only drew its fields once, so it kept showing the old values.
- Visual editor: font size fields are limited to 8-48 (the card ignored other values), Update Interval to at least 60 seconds and Cooldown Period to at least 0.
- A saved edit takes effect on the dashboard without a page reload. Home Assistant reuses the card, which kept its old zone, and only redrew the title and display options when the alerts themselves changed.
- Severity actions no longer run when one of several alerts expires. Any change to the set of alerts triggered the action; now only a new alert or a severity increase does, as documented.
- `nws_zone` is trimmed and upper-cased (`waz558` works). A value that is not a zone code shows an error instead of failing quietly after three retries, or is ignored when latitude/longitude are set.
- When the coordinate-to-zone lookup fails (for example the NWS Points API is down), the card falls back to `nws_zone` as documented. It showed "Unable to determine NWS zone" instead.
- An `update_interval` of 0, a negative number or text no longer polls the NWS API continuously; it uses the 300-second default. Values below 60 seconds use 60.
- Coordinates typed into the visual editor work. The Latitude and Longitude fields save text, and the card treated every text value as an entity ID, so `47.6062` never resolved to a zone. A value that is a plain number is now used as a number.
- Sections view: the card was a fixed 3 rows tall (about 184px), so one expanded alert ran over the card below. The card is now exactly as tall as its alerts (it can no longer be given a fixed height in the layout tab).
- A long URL or unbroken word in an alert description wraps inside the card; it ran past the card's edge.

### Security
- Values from the NWS API are escaped in every attribute. The escape helper did not encode `"`, and the alert ID and severity were inserted without escaping, so a crafted value could add attributes (including event handlers) to the card. Unrecognized severities now render as Unknown.

## [2026.11.12] - 2026-11-12

Accessibility improvements (screen reader).

### Fixed
- Visual editor: switches are announced by name in current Home Assistant.

## [2026.11.11] - 2026-11-11

### Changed
- Versioning is CalVer (`YYYY.M.D`) again. This release sorts above the earlier 2026.7.19 release, so HACS installs pinned there see updates again.

### Fixed
- Keyboard: "Show more" is a button (Enter or Space), focus stays on it after the alert list updates, and each toggle and link names its alert.
- Text contrast: the toggle, link and error messages now meet 4.5:1.
- Visual editor: helper text is shown, the location requirement is stated, no false required markers, labeled switches, and errors for invalid colors.

## [2.8.0] - 2026-07-19

### Changed
- Show the "Show more/Show less" toggle only for descriptions longer than 200 characters; short alerts now display in full with no toggle.
- Pause alert polling while the browser tab is hidden and refresh once when it returns to the foreground, reducing needless calls to the NWS API.

### Fixed
- Cancel any pending fetch-retry timer on disconnect so a fetch can no longer fire on a detached card.
- Validate alert link URLs to only allow `http(s)` schemes, preventing `javascript:` URIs in the "Read full alert" link.
- Escape the card title in loading and error views (previously only escaped in the alert list).
- Return quietly from the alert fetch when the zone is not yet resolved, avoiding a brief "No active zone" error flash on initial load.

## [2.7.4] - 2026-05-13

### Fixed
- Replace deprecated `ha-textfield` with `ha-selector` in visual editor for compatibility with HA 2026.5.1+
- Add `getGridOptions()` and `height: 100%` for correct card sizing in HA sections view

## [2.7.3] - 2026-03-11

### Changed
- Update GitHub Actions workflow to use checkout@v6 and action-gh-release@v2

## [2.7.2] - 2026-03-10

### Fixed
- `getStubConfig()` no longer includes placeholder `latitude`/`longitude` values (47, -122) that caused HA's card picker preview to resolve real NWS zones, fetch live alerts, and fire action scripts unintentionally. The stub now uses the simpler `nws_zone` field instead.

## [2.7.1] - 2026-03-09

### Added
- Console info banner on load matching standard card color scheme

### Fixed
- Eliminated repeated "Using legacy nws_zone configuration" console log spam on desktop
- `handleHassUpdate` now skips zone re-resolution when the active coordinate path does not use entity-based coordinates (e.g., desktop with only `mobile_latitude`/`mobile_longitude` configured as entity IDs falls back to static `nws_zone` without re-querying on every hass state change)

## [2.7.0] - 2026-03-03

### Changed
- Internal code reorganization for improved readability and maintainability
  - Extracted named constants (`MAX_RETRIES`, `BASE_RETRY_DELAY`, `ZONE_CACHE_TTL`, etc.)
  - Added explicit section headers and documentation comments throughout
  - Extracted helper functions (`sanitizeEmail`, `formatTime`, `escapeHtml`, `normalizeDescription`,
    `createStyleElement`, `applyFontSizeStyles`, `applyColorStyles`, `setsEqual`)
  - Grouped related logic into clearly labeled sections
- Removed build system dependency - card remains a single deployable file with no build step required
- No functional changes - identical behavior to v2.6.0

## [2.6.0] - 2026-01-27

### Added
- Customizable text colors for card elements (closes #9)
  - `title_color` - Card title color (default: inherit)
  - `zone_color` - Zone subtitle color (default: secondary text)
  - `times_color` - Alert time range color (default: secondary text)
  - `meta_color` - Severity/urgency/certainty color (default: secondary text)
  - `description_color` - Alert description color (default: primary text)
  - Accepts any valid CSS color value (hex, named, rgb, etc.)
  - Visual editor includes new "Text Colors" section
  - Alert header (event name) remains severity-colored and is not affected

## [2.5.2] - 2026-01-25

### Fixed
- Metadata (Severity/Urgency/Certainty) and time range now wrap properly on mobile displays (fixes #8, thanks @tmcb82)

## [2.5.1] - 2026-01-25

### Fixed
- Alert display order now matches official NWS priority (fixes #7, thanks @tmcb82)
  - Previously alerts were displayed in API response order rather than NWS priority
  - Now uses the same priority sorting as the alert entity integration

## [2.5.0] - 2026-01-24

### Added
- Customizable font sizes for card elements (closes #6)
  - `title_font_size` - Card title font size in pixels (default: 20)
  - `alert_title_font_size` - Alert event name font size in pixels (default: 16)
  - `meta_font_size` - Alert metadata (time range, severity/urgency) font size in pixels (default: 14)
  - `description_font_size` - Alert description font size in pixels (default: 14)
  - All font sizes accept values 8-48 pixels
  - Visual editor includes new "Font Sizes" section

## [2.4.0] - 2026-01-24

### Added
- **Alert entity integration** for automations and conditional cards (closes #2)
  - `alert_entity` configuration option to store alerts in an input_text helper
  - Alerts sorted by official NWS priority order (111 alert types, Tsunami Warning highest)
  - Data format: comma-separated `EventType:Severity` pairs
  - New [Alerts.md](Alerts.md) documentation with setup instructions and automation examples
- **Visual configuration editor** for the Home Assistant UI
  - Editor organized into 5 collapsible sections: Basic Settings, Display Options, Location, Alert Entity Integration, and Action Triggers
  - Entity pickers with domain filtering (input_text for alert entity, script/automation for actions)
  - Helper text for all configuration fields

## [2.3.1] - 2026-01-22

### Fixed
- Alert end times now display correctly using the `ends` field instead of `expires` field from NWS API. The `expires` field indicates when the alert message expires, while `ends` indicates when the weather event ends (matching NWS website display). Falls back to `expires` if `ends` is not available. Closes issue #4.

## [2.3.0] - 2026-01-07

### Added
- Severity-based action triggers to execute scripts/automations on alerts
- `minor_action`, `moderate_action`, `severe_action`, `extreme_action` configuration options
- Actions trigger when new alerts appear or severity increases
- Only highest severity action triggers (not all levels)
- `alert_trigger_cooldown` configuration option (default: 60 minutes)
- Cooldown protection prevents repeated triggers on page reload
- localStorage-based cooldown tracking persists across browser sessions
- Per-zone cooldown tracking for multi-card support
- Queue management prevents concurrent action execution
- Comprehensive logging for trigger decisions and cooldown status
- Closes issue #3

## [2.2.0] - 2026-01-06

### Added
- `show_expanded` configuration option to display alert descriptions expanded by default (thanks to @christopherdopp for the idea)
- Support for individual alert toggling regardless of default expanded state
- `_collapsedAlerts` state tracking for expanded-by-default mode

## [2.1.0] - 2026-01-06

### Added
- Dynamic location support with automatic geolocation for mobile devices
- `latitude` and `longitude` configuration options (number or entity ID)
- `mobile_latitude` and `mobile_longitude` configuration options for mobile-specific locations
- Automatic coordinate-to-zone conversion using NWS Points API
- Entity-based location tracking (device_tracker support)
- Mobile device detection (Home Assistant Companion app, mobile user agents, screen width)
- 24-hour coordinate-to-zone caching with LRU eviction (10 entry limit)
- Debounced zone re-resolution (5-second delay) for entity state changes
- Configuration precedence system: mobile lat/lon > base lat/lon > nws_zone fallback

### Changed
- `nws_zone` is now optional if lat/lon coordinates are provided
- `nws_zone` now acts as a fallback when coordinate resolution fails
- Improved configuration validation for mixed zone/coordinate configurations

## [2.0.1] - 2025-12-22

### Fixed
- Alert description text wrapping for natural flow - NWS API returns descriptions with hard line breaks every 67-69 characters; updated text normalization to convert single line breaks to spaces while preserving paragraph separators (double line breaks), allowing text to wrap naturally at card width

### Changed
- Updated CSS white-space property from pre-wrap to pre-line to support natural text wrapping

## [2.0.0] - 2024-11-24

### Added
- Initial HACS support with `hacs.json`, `info.md`, and validation workflow
- RELEASE.md documentation for the release process

### Added
- Zone name display under card title for better context
- Alert description normalization for consistent formatting
- Alert caching mechanism to preserve toggle states across updates
- Comprehensive CLAUDE.md documentation for AI-assisted development
- Set-based alert comparison for efficient change detection
- Event delegation pattern for memory-efficient event handling
- Exponential backoff retry logic (max 3 attempts, 5s base delay)
- 10-second fetch timeout via AbortSignal
- "Show more/less" toggle for long descriptions (>200 chars)
- ARIA labels and keyboard navigation support
- Configuration constants (MAX_RETRIES, BASE_RETRY_DELAY, DESCRIPTION_THRESHOLD)

### Changed
- Improved security with email sanitization and XSS protection
- Enhanced rendering to preserve expanded/collapsed state during updates
- Better date formatting with shorter month names
- Improved error handling and validation
- Optimized re-rendering to only update when alerts change
- Updated README with comprehensive documentation

### Fixed
- Toggle state persistence across updates
- Memory leaks from repeated event listener creation
- Proper handling of "no alerts" state
- Zone format validation

### Security
- Added HTML escaping for all user-facing text (XSS protection)
- Email input sanitization prevents header injection
- External links use `rel="noopener noreferrer"`

## [1.0.0] - Initial Release

### Added
- Initial implementation of NWS Alert Card
- Real-time weather alerts from NWS API
- Severity-based color coding
- Expandable alert descriptions
- Configurable update interval
- Manual and HACS installation support

---

## Release Types

- **Added** for new features
- **Changed** for changes in existing functionality
- **Deprecated** for soon-to-be removed features
- **Removed** for now removed features
- **Fixed** for any bug fixes
- **Security** in case of vulnerabilities

## Links

[Unreleased]: https://github.com/sxdjt/ha-nws-alert-card/compare/v2.7.0...HEAD
[2.7.0]: https://github.com/sxdjt/ha-nws-alert-card/compare/v2.6.0...v2.7.0
[2.6.0]: https://github.com/sxdjt/ha-nws-alert-card/compare/v2.5.2...v2.6.0
[2.5.2]: https://github.com/sxdjt/ha-nws-alert-card/compare/v2.5.1...v2.5.2
[2.5.1]: https://github.com/sxdjt/ha-nws-alert-card/compare/v2.5.0...v2.5.1
[2.5.0]: https://github.com/sxdjt/ha-nws-alert-card/compare/v2.4.0...v2.5.0
[2.4.0]: https://github.com/sxdjt/ha-nws-alert-card/compare/v2.3.1...v2.4.0
[2.3.1]: https://github.com/sxdjt/ha-nws-alert-card/compare/v2.3.0...v2.3.1
[2.3.0]: https://github.com/sxdjt/ha-nws-alert-card/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/sxdjt/ha-nws-alert-card/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/sxdjt/ha-nws-alert-card/compare/v2.0.1...v2.1.0
[2.0.1]: https://github.com/sxdjt/ha-nws-alert-card/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/sxdjt/ha-nws-alert-card/releases/tag/v2.0.0
[1.0.0]: https://github.com/sxdjt/ha-nws-alert-card/releases/tag/v1.0.0
