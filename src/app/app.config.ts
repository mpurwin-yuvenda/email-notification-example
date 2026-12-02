import { OVERLAY_DEFAULT_CONFIG } from '@angular/cdk/overlay';
import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import {
  Apps,
  provideCinetixxUi,
  TableConfigLocalStorageStrategy,
  TableStateLocalStorageStrategy,
} from '@cinetixx/cinetixx-ui';
import { routes } from './app.routes';
import { TableExportNoopStrategy } from './core/strategies/TableExportNoopStrategy';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(),
    provideAnimations(),
    // cx-modal uses a position:fixed backdrop. CDK 22 popovers collapse that backdrop to an empty box (as in cinetixx-manager).
    { provide: OVERLAY_DEFAULT_CONFIG, useValue: { usePopover: false } },
    provideCinetixxUi({
      // No translation snippets in this app: return the default text with [[token]] replacements applied.
      transFunction(this: string, _namespace: string, replacements: [string, string | number][], optionalValue = '') {
        let text = typeof this === 'string' ? this : optionalValue;
        for (const [key, value] of replacements ?? []) {
          text = text.replaceAll(`[[${key}]]`, `${value}`);
        }
        return text;
      },
      app: Apps.Manager,
      brand: 'CX',
      defaultDateFormat: 'dd.MM.yyyy',
      defaultTimeFormat: 'HH:mm',
      lang: 'de',
      fallbackLanguage: 'de',
      production: false,
      cloudFrontUrl: 'https://d1fotccbcs48lo.cloudfront.net',
      defaultTableStateStrategy: TableStateLocalStorageStrategy,
      defaultTableConfigStrategy: TableConfigLocalStorageStrategy,
      defaultTableExportStrategy: TableExportNoopStrategy,
    }),
  ],
};
