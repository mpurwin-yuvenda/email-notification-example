import type { IIdAndName, TagColors } from '@cinetixx/cinetixx-ui';
import { EmailEventType } from '../enums/email-event-type.enum';
import { EmailSendMode } from '../enums/email-send-mode.enum';
import {
  ICinemaEmailConfig,
  IEmailEventDefinition,
  IEmailScopeSettings,
  IEmailTemplateColors,
  IEmailTemplateConfig,
} from '../interfaces/email-center.interface';

export const DEFAULT_SCOPE_ID = 'default';

export const SEND_MODE_OPTIONS: IIdAndName<string>[] = [
  { id: EmailSendMode.Automatic, name: 'Send automatically' },
  { id: EmailSendMode.AskBeforeSending, name: 'Ask before sending' },
  { id: EmailSendMode.Off, name: 'Off' },
];

export const SEND_MODE_TAG_META: Record<
  EmailSendMode,
  { color: TagColors; label: string; labelKey: string; defaultLabel: string; defaultLabelKey: string }
> = {
  [EmailSendMode.Automatic]: {
    color: 'green',
    label: 'Automatic',
    labelKey: 'email-center/send-mode/automatic.Tag',
    defaultLabel: 'Automatic',
    defaultLabelKey: 'email-center/send-mode/automatic.DefaultLabel',
  },
  [EmailSendMode.AskBeforeSending]: {
    color: 'yellow',
    label: 'Ask before sending',
    labelKey: 'email-center/send-mode/ask.Tag',
    defaultLabel: 'Ask before sending',
    defaultLabelKey: 'email-center/send-mode/ask.DefaultLabel',
  },
  [EmailSendMode.Off]: {
    color: 'gray',
    label: 'Off',
    labelKey: 'email-center/send-mode/off.Tag',
    defaultLabel: 'Off',
    defaultLabelKey: 'email-center/send-mode/off.DefaultLabel',
  },
};

export const EMAIL_EVENT_DEFINITIONS: IEmailEventDefinition[] = [
  {
    id: EmailEventType.ShowCancelled,
    title: 'Show cancelled',
    titleKey: 'email-center/events/show-cancelled.Title',
    description:
      'Sent when a show with sold tickets is cancelled. Refunds are handled separately by your team.',
    descriptionKey: 'email-center/events/show-cancelled.Description',
    germanHeading: 'E-MAIL — VORSTELLUNG ABGESAGT',
    germanHeadingKey: 'email-center/template-editor/show-cancelled.Heading',
  },
  {
    id: EmailEventType.ShowPostponed,
    title: 'Show postponed',
    titleKey: 'email-center/events/show-postponed.Title',
    description:
      'Sent when the date or start time of a show changes. Shows the old and the new time.',
    descriptionKey: 'email-center/events/show-postponed.Description',
    germanHeading: 'E-MAIL — VORSTELLUNG VERSCHOBEN',
    germanHeadingKey: 'email-center/template-editor/show-postponed.Heading',
  },
  {
    id: EmailEventType.AuditoriumOrSeatsChanged,
    title: 'Auditorium or seats changed',
    titleKey: 'email-center/events/auditorium-changed.Title',
    description:
      'Sent when a show moves to another auditorium. Shows the new auditorium and seat numbers.',
    descriptionKey: 'email-center/events/auditorium-changed.Description',
    germanHeading: 'E-MAIL — SAAL ODER PLÄTZE GEÄNDERT',
    germanHeadingKey: 'email-center/template-editor/auditorium-changed.Heading',
  },
  {
    id: EmailEventType.FilmOrVersionChanged,
    title: 'Film or version changed',
    titleKey: 'email-center/events/film-changed.Title',
    description:
      'Sent when the film, language or format (e.g. 3D, OmU) of a show changes.',
    descriptionKey: 'email-center/events/film-changed.Description',
    germanHeading: 'E-MAIL — FILM ODER VERSION GEÄNDERT',
    germanHeadingKey: 'email-center/template-editor/film-changed.Heading',
  },
];

export const INITIAL_DEFAULT_SETTINGS: IEmailScopeSettings = {
  lastUpdated: 'December 2, 2026 by John Doe',
  modes: {
    [EmailEventType.ShowCancelled]: EmailSendMode.Automatic,
    [EmailEventType.ShowPostponed]: EmailSendMode.Automatic,
    [EmailEventType.AuditoriumOrSeatsChanged]: EmailSendMode.AskBeforeSending,
    [EmailEventType.FilmOrVersionChanged]: EmailSendMode.Off,
  },
};

export const INITIAL_CINEMA_CONFIGS: ICinemaEmailConfig[] = [
  {
    id: 'cinetixx-1',
    name: 'Cinetixx 1',
    lastUpdated: 'December 2, 2026 by John Doe',
    modes: {
      [EmailEventType.ShowCancelled]: EmailSendMode.Automatic,
      [EmailEventType.ShowPostponed]: EmailSendMode.Automatic,
      [EmailEventType.AuditoriumOrSeatsChanged]: EmailSendMode.AskBeforeSending,
      [EmailEventType.FilmOrVersionChanged]: EmailSendMode.Off,
    },
  },
  {
    id: 'kino-regina',
    name: 'Kino Regina',
    lastUpdated: 'December 1, 2026 by Anna Schmidt',
    modes: {
      [EmailEventType.ShowCancelled]: EmailSendMode.Automatic,
      [EmailEventType.ShowPostponed]: EmailSendMode.Automatic,
      [EmailEventType.AuditoriumOrSeatsChanged]: EmailSendMode.AskBeforeSending,
      [EmailEventType.FilmOrVersionChanged]: EmailSendMode.AskBeforeSending,
    },
  },
  {
    id: 'cinetixx-berlin',
    name: 'Cinetixx Berlin',
    lastUpdated: 'November 29, 2026 by Max Weber',
    modes: {
      [EmailEventType.ShowCancelled]: EmailSendMode.Automatic,
      [EmailEventType.ShowPostponed]: EmailSendMode.Off,
      [EmailEventType.AuditoriumOrSeatsChanged]: EmailSendMode.AskBeforeSending,
      [EmailEventType.FilmOrVersionChanged]: EmailSendMode.Off,
    },
  },
];

export const SYSTEM_DEFAULT_TEMPLATE_COLORS: IEmailTemplateColors = {
  primaryColor: '#1269B0',
  backgroundColor: '#FFFFFF',
  textColor: '#444444',
  buttonTextColor: '#FFFFFF',
  borderColor: '#E2E2E2',
  highlightColor: '#EDF5FC',
};

export const BRAND_ASSET_COLORS: IEmailTemplateColors = {
  primaryColor: '#0E4979',
  backgroundColor: '#FFFFFF',
  textColor: '#0E3758',
  buttonTextColor: '#FFFFFF',
  borderColor: '#C6E6FF',
  highlightColor: '#F0F8FF',
};

export const INITIAL_EMAIL_TEMPLATES: Record<EmailEventType, IEmailTemplateConfig> = {
  [EmailEventType.ShowCancelled]: {
    eventId: EmailEventType.ShowCancelled,
    ...SYSTEM_DEFAULT_TEMPLATE_COLORS,
    greeting: 'Hallo Johannes,',
    intro: 'leider müssen wir die folgende Vorstellung absagen:',
    showDetailsLines: [
      '{Filmtitel}',
      '{Datum} · {Uhrzeit}',
      '{Kino} · {Saal}',
      'Tickets: {Anzahl} · Buchung {Buchungsnummer}',
    ],
    closing:
      'Zur Erstattung Ihrer Tickets meldet sich Ihr Kino separat bei Ihnen. Wir entschuldigen uns für die Unannehmlichkeiten.',
    signOff: 'Ihr Team vom {Kino}',
    tagline: 'Tickets für dein Kino',
    footerText: '',
    showLogo: true,
  },
  [EmailEventType.ShowPostponed]: {
    eventId: EmailEventType.ShowPostponed,
    ...SYSTEM_DEFAULT_TEMPLATE_COLORS,
    greeting: 'Hallo Johannes,',
    intro: 'die Startzeit Ihrer gebuchten Vorstellung hat sich geändert:',
    showDetailsLines: [
      '{Filmtitel}',
      '{Datum} · {alte Uhrzeit} → {neue Uhrzeit}',
      '{Kino} · {Saal}',
      'Tickets: {Anzahl} · Buchung {Buchungsnummer}',
    ],
    closing:
      'Ihre Tickets behalten für die neue Uhrzeit ihre Gültigkeit. Bei Fragen wenden Sie sich bitte direkt an Ihr Kino.',
    signOff: 'Ihr Team vom {Kino}',
    tagline: 'Tickets für dein Kino',
    footerText: '',
    showLogo: true,
  },
  [EmailEventType.AuditoriumOrSeatsChanged]: {
    eventId: EmailEventType.AuditoriumOrSeatsChanged,
    ...SYSTEM_DEFAULT_TEMPLATE_COLORS,
    greeting: 'Hallo Johannes,',
    intro: 'für Ihre gebuchte Vorstellung haben sich Saal oder Sitzplätze geändert:',
    showDetailsLines: [
      '{Filmtitel}',
      '{Datum} · {Uhrzeit}',
      '{Kino} · Neuer Saal: {Saal} · Plätze: {Plätze}',
      'Tickets: {Anzahl} · Buchung {Buchungsnummer}',
    ],
    closing:
      'Bitte beachten Sie die neuen Angaben beim Einlass. Wir freuen uns auf Ihren Besuch.',
    signOff: 'Ihr Team vom {Kino}',
    tagline: 'Tickets für dein Kino',
    footerText: '',
    showLogo: true,
  },
  [EmailEventType.FilmOrVersionChanged]: {
    eventId: EmailEventType.FilmOrVersionChanged,
    ...SYSTEM_DEFAULT_TEMPLATE_COLORS,
    greeting: 'Hallo Johannes,',
    intro: 'Film, Sprache oder Format Ihrer gebuchten Vorstellung wurden aktualisiert:',
    showDetailsLines: [
      '{Filmtitel}',
      '{Datum} · {Uhrzeit}',
      '{Kino} · {Saal}',
      'Tickets: {Anzahl} · Buchung {Buchungsnummer}',
    ],
    closing:
      'Falls Sie Ihre Buchung aufgrund der Änderung anpassen möchten, meldet sich Ihr Kino gerne bei Ihnen.',
    signOff: 'Ihr Team vom {Kino}',
    tagline: 'Tickets für dein Kino',
    footerText: '',
    showLogo: true,
  },
};

export const PREVIEW_ZOOM_OPTIONS: IIdAndName<string>[] = [
  { id: '50', name: '50%' },
  { id: '75', name: '75%' },
  { id: '100', name: '100%' },
  { id: '125', name: '125%' },
];

export const TEMPLATE_PLACEHOLDERS: string[] = [
  '{Filmtitel}',
  '{Datum}',
  '{Uhrzeit}',
  '{Kino}',
  '{Saal}',
  '{Plätze}',
  '{Anzahl}',
  '{Buchungsnummer}',
  '{alte Uhrzeit}',
  '{neue Uhrzeit}',
];
