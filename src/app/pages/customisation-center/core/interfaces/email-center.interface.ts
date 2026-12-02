import type { TagColors } from '@cinetixx/cinetixx-ui';
import { EmailEventType } from '../enums/email-event-type.enum';
import { EmailSendMode } from '../enums/email-send-mode.enum';

export interface IEmailEventDefinition {
  id: EmailEventType;
  title: string;
  titleKey: string;
  description: string;
  descriptionKey: string;
  germanHeading: string;
  germanHeadingKey: string;
}

export interface IEmailTemplateColors {
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  buttonTextColor: string;
  borderColor: string;
  highlightColor: string;
}

export interface IEmailTemplateConfig extends IEmailTemplateColors {
  eventId: EmailEventType;
  greeting: string;
  intro: string;
  showDetailsLines: string[];
  closing: string;
  signOff: string;
  tagline: string;
  footerText: string;
  showLogo: boolean;
}

export interface IEmailScopeSettings {
  lastUpdated: string;
  modes: Record<EmailEventType, EmailSendMode>;
}

export interface ICinemaEmailConfig extends IEmailScopeSettings {
  id: string;
  name: string;
}

export interface ICinemaPublishSummary {
  id: string;
  name: string;
  tagColor: TagColors;
  tagText: string;
  description: string;
}

export interface IEmailEventCardView {
  id: EmailEventType;
  title: string;
  description: string;
  currentMode: EmailSendMode;
  statusTagColor: TagColors;
  statusTagText: string;
  isOverride: boolean;
  defaultModeLabel: string;
}
