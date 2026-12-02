import { computed, Injectable, signal } from '@angular/core';
import { IIdAndName, StringUtils } from '@cinetixx/cinetixx-ui';
import {
  BRAND_ASSET_COLORS,
  DEFAULT_SCOPE_ID,
  EMAIL_EVENT_DEFINITIONS,
  INITIAL_CINEMA_CONFIGS,
  INITIAL_DEFAULT_SETTINGS,
  INITIAL_EMAIL_TEMPLATES,
  SEND_MODE_TAG_META,
  SYSTEM_DEFAULT_TEMPLATE_COLORS,
} from '../constants/email-center.constants';
import { EmailEventType } from '../enums/email-event-type.enum';
import { EmailSendMode } from '../enums/email-send-mode.enum';
import {
  ICinemaEmailConfig,
  ICinemaPublishSummary,
  IEmailEventCardView,
  IEmailScopeSettings,
  IEmailTemplateConfig,
} from '../interfaces/email-center.interface';

@Injectable()
export class EmailCenterService {
  public readonly selectedCinemaId = signal<string | null>(null);
  public readonly defaultSettings = signal<IEmailScopeSettings>(this.cloneScope(INITIAL_DEFAULT_SETTINGS));
  public readonly cinemas = signal<ICinemaEmailConfig[]>(
    INITIAL_CINEMA_CONFIGS.map((cinema) => this.cloneCinema(cinema)),
  );
  public readonly templates = signal<Record<EmailEventType, IEmailTemplateConfig>>(
    this.cloneTemplates(INITIAL_EMAIL_TEMPLATES),
  );

  public readonly cinemaOptions = computed<IIdAndName<string>[]>(() =>
    this.cinemas().map((cinema) => ({ id: cinema.id, name: cinema.name })),
  );

  public readonly selectedCinema = computed<ICinemaEmailConfig | null>(() => {
    const cinemaId = this.selectedCinemaId();
    if (!cinemaId) {
      return null;
    }

    return this.cinemas().find((cinema) => cinema.id === cinemaId) ?? null;
  });

  public readonly activeModes = computed<Record<EmailEventType, EmailSendMode>>(() => {
    const cinema = this.selectedCinema();
    return cinema ? cinema.modes : this.defaultSettings().modes;
  });

  public readonly activeLastUpdated = computed<string>(() => {
    const cinema = this.selectedCinema();
    return cinema ? cinema.lastUpdated : this.defaultSettings().lastUpdated;
  });

  public readonly eventCards = computed<IEmailEventCardView[]>(() => {
    const active = this.activeModes();
    const defaults = this.defaultSettings().modes;
    const isCinemaScope = this.selectedCinema() !== null;

    return EMAIL_EVENT_DEFINITIONS.map((definition) => {
      const currentMode = active[definition.id];
      const defaultMode = defaults[definition.id];
      const currentMeta = SEND_MODE_TAG_META[currentMode];
      const defaultMeta = SEND_MODE_TAG_META[defaultMode];

      return {
        id: definition.id,
        title: StringUtils.trans(definition.title, definition.titleKey),
        description: StringUtils.trans(definition.description, definition.descriptionKey),
        currentMode,
        statusTagColor: currentMeta.color,
        statusTagText: StringUtils.trans(currentMeta.label, currentMeta.labelKey),
        isOverride: isCinemaScope && currentMode !== defaultMode,
        defaultModeLabel: StringUtils.trans(defaultMeta.defaultLabel, defaultMeta.defaultLabelKey),
      };
    });
  });

  public readonly cinemaPublishSummaries = computed<ICinemaPublishSummary[]>(() => {
    const defaultModes = this.defaultSettings().modes;

    return this.cinemas().map((cinema) => {
      const differingEvents = EMAIL_EVENT_DEFINITIONS.filter(
        (definition) => cinema.modes[definition.id] !== defaultModes[definition.id],
      );

      if (differingEvents.length === 0) {
        return {
          id: cinema.id,
          name: cinema.name,
          tagColor: 'green',
          tagText: StringUtils.trans(
            'Using default settings',
            'email-center/publish-modal/status-default.Tag',
          ),
          description: StringUtils.trans(
            'All notifications follow the default settings.',
            'email-center/publish-modal/status-default.Text',
          ),
        };
      }

      if (
        differingEvents.length === 1 &&
        differingEvents[0].id === EmailEventType.ShowPostponed &&
        cinema.modes[EmailEventType.ShowPostponed] === EmailSendMode.Off
      ) {
        return {
          id: cinema.id,
          name: cinema.name,
          tagColor: 'yellow',
          tagText: StringUtils.trans(
            'Mixed settings',
            'email-center/publish-modal/status-mixed.Tag',
          ),
          description: StringUtils.trans(
            'Show postponed is off for this cinema. Templates follow the default.',
            'email-center/publish-modal/status-mixed.Text',
          ),
        };
      }

      const titles = differingEvents
        .map((definition) => StringUtils.trans(definition.title, definition.titleKey))
        .join(', ');

      const description =
        differingEvents.length === 1
          ? StringUtils.trans(
              '1 event differs from the default: [[titles]].',
              'email-center/publish-modal/status-override-single.Text',
              [['titles', titles]],
            )
          : StringUtils.trans(
              '[[count]] events differ from the default: [[titles]].',
              'email-center/publish-modal/status-override-multiple.Text',
              [
                ['count', differingEvents.length],
                ['titles', titles],
              ],
            );

      return {
        id: cinema.id,
        name: cinema.name,
        tagColor: 'lily',
        tagText: StringUtils.trans(
          'Cinema override',
          'email-center/publish-modal/status-override.Tag',
        ),
        description,
      };
    });
  });

  public selectCinema(cinemaId: string | null | undefined): void {
    const normalized = cinemaId ? `${cinemaId}`.trim().toLowerCase() : null;
    if (!normalized) {
      this.selectedCinemaId.set(null);
      return;
    }

    const exists = this.cinemas().some((cinema) => cinema.id === normalized);
    this.selectedCinemaId.set(exists ? normalized : null);
  }

  public setEventSendMode(eventId: EmailEventType, mode: EmailSendMode): void {
    const cinemaId = this.selectedCinemaId();
    if (!cinemaId) {
      this.defaultSettings.update((current) => ({
        ...current,
        modes: {
          ...current.modes,
          [eventId]: mode,
        },
      }));
      return;
    }

    this.cinemas.update((list) =>
      list.map((cinema) =>
        cinema.id === cinemaId
          ? {
              ...cinema,
              modes: {
                ...cinema.modes,
                [eventId]: mode,
              },
            }
          : cinema,
      ),
    );
  }

  public saveCurrentSettings(): void {
    const stamp = this.buildLastUpdatedStamp();
    const cinemaId = this.selectedCinemaId();

    if (!cinemaId) {
      this.defaultSettings.update((current) => ({
        ...current,
        lastUpdated: stamp,
      }));
      return;
    }

    this.cinemas.update((list) =>
      list.map((cinema) => (cinema.id === cinemaId ? { ...cinema, lastUpdated: stamp } : cinema)),
    );
  }

  public restoreSystemDefault(): void {
    const stamp = this.buildLastUpdatedStamp();
    const cinemaId = this.selectedCinemaId();

    if (!cinemaId) {
      this.defaultSettings.set({
        lastUpdated: stamp,
        modes: { ...INITIAL_DEFAULT_SETTINGS.modes },
      });
      return;
    }

    const defaultModes = { ...this.defaultSettings().modes };
    this.cinemas.update((list) =>
      list.map((cinema) =>
        cinema.id === cinemaId
          ? {
              ...cinema,
              lastUpdated: stamp,
              modes: defaultModes,
            }
          : cinema,
      ),
    );
  }

  public publishDefaultToCinemas(cinemaIds: string[]): void {
    if (cinemaIds.length === 0) {
      return;
    }

    const idSet = new Set(cinemaIds);
    const defaultModes = { ...this.defaultSettings().modes };
    const stamp = this.buildLastUpdatedStamp();

    this.cinemas.update((list) =>
      list.map((cinema) =>
        idSet.has(cinema.id)
          ? {
              ...cinema,
              lastUpdated: stamp,
              modes: { ...defaultModes },
            }
          : cinema,
      ),
    );
  }

  public copySettingsFrom(sourceScopeId: string): void {
    const sourceModes = this.resolveScopeModes(sourceScopeId);
    if (!sourceModes) {
      return;
    }

    const targetCinemaId = this.selectedCinemaId();
    const stamp = this.buildLastUpdatedStamp();

    if (!targetCinemaId) {
      this.defaultSettings.set({
        lastUpdated: stamp,
        modes: { ...sourceModes },
      });
      return;
    }

    this.cinemas.update((list) =>
      list.map((cinema) =>
        cinema.id === targetCinemaId
          ? {
              ...cinema,
              lastUpdated: stamp,
              modes: { ...sourceModes },
            }
          : cinema,
      ),
    );
  }

  public getTemplate(eventId: EmailEventType): IEmailTemplateConfig {
    const existing = this.templates()[eventId] ?? INITIAL_EMAIL_TEMPLATES[EmailEventType.ShowCancelled];
    return {
      ...existing,
      showDetailsLines: [...existing.showDetailsLines],
    };
  }

  public updateTemplate(eventId: EmailEventType, config: IEmailTemplateConfig): void {
    this.templates.update((current) => ({
      ...current,
      [eventId]: {
        ...config,
        eventId,
        showDetailsLines: [...config.showDetailsLines],
      },
    }));
  }

  public resetTemplateToDefault(eventId: EmailEventType): IEmailTemplateConfig {
    const initial = INITIAL_EMAIL_TEMPLATES[eventId] ?? INITIAL_EMAIL_TEMPLATES[EmailEventType.ShowCancelled];
    const resetConfig: IEmailTemplateConfig = {
      ...initial,
      ...SYSTEM_DEFAULT_TEMPLATE_COLORS,
      showDetailsLines: [...initial.showDetailsLines],
    };

    this.updateTemplate(eventId, resetConfig);
    return resetConfig;
  }

  public applyBrandAssetsToTemplate(eventId: EmailEventType): IEmailTemplateConfig {
    const current = this.getTemplate(eventId);
    const updated: IEmailTemplateConfig = {
      ...current,
      ...BRAND_ASSET_COLORS,
    };

    this.updateTemplate(eventId, updated);
    return updated;
  }

  private resolveScopeModes(scopeId: string): Record<EmailEventType, EmailSendMode> | null {
    if (scopeId === DEFAULT_SCOPE_ID) {
      return this.defaultSettings().modes;
    }

    const cinema = this.cinemas().find((item) => item.id === scopeId);
    return cinema ? cinema.modes : null;
  }

  private buildLastUpdatedStamp(): string {
    return 'December 2, 2026 by Erika Mustermann';
  }

  private cloneScope(scope: IEmailScopeSettings): IEmailScopeSettings {
    return {
      lastUpdated: scope.lastUpdated,
      modes: { ...scope.modes },
    };
  }

  private cloneCinema(cinema: ICinemaEmailConfig): ICinemaEmailConfig {
    return {
      id: cinema.id,
      name: cinema.name,
      lastUpdated: cinema.lastUpdated,
      modes: { ...cinema.modes },
    };
  }

  private cloneTemplates(
    templates: Record<EmailEventType, IEmailTemplateConfig>,
  ): Record<EmailEventType, IEmailTemplateConfig> {
    return {
      [EmailEventType.ShowCancelled]: {
        ...templates[EmailEventType.ShowCancelled],
        showDetailsLines: [...templates[EmailEventType.ShowCancelled].showDetailsLines],
      },
      [EmailEventType.ShowPostponed]: {
        ...templates[EmailEventType.ShowPostponed],
        showDetailsLines: [...templates[EmailEventType.ShowPostponed].showDetailsLines],
      },
      [EmailEventType.AuditoriumOrSeatsChanged]: {
        ...templates[EmailEventType.AuditoriumOrSeatsChanged],
        showDetailsLines: [...templates[EmailEventType.AuditoriumOrSeatsChanged].showDetailsLines],
      },
      [EmailEventType.FilmOrVersionChanged]: {
        ...templates[EmailEventType.FilmOrVersionChanged],
        showDetailsLines: [...templates[EmailEventType.FilmOrVersionChanged].showDetailsLines],
      },
    };
  }
}
