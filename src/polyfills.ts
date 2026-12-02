// `dragula` (via `custom-event`), pulled in by @cinetixx/cinetixx-ui, reads Node's `global`; same as cinetixx-manager.
(window as any)['global'] = window;
