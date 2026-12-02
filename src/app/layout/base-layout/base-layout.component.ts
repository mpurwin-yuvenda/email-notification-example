import { AfterViewInit, ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Event, NavigationEnd, Router } from '@angular/router';
import {
  BaseLayoutComponent as CxBaseLayoutComponent,
  DropdownComponent,
  IMenuItem,
  StringUtils,
} from '@cinetixx/cinetixx-ui';

@Component({
  selector: 'app-base-layout',
  imports: [CxBaseLayoutComponent, DropdownComponent],
  templateUrl: './base-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BaseLayoutComponent implements AfterViewInit {
  private readonly _router = inject(Router);
  private _lastRouterEvent: Event | null = null;

  public readonly favouritePaths = signal<string[]>([]);

  public readonly menuItems: IMenuItem[] = [
    {
      title: 'Dashboard',
      path: StringUtils.langUrl('/dashboard'),
      iconClass: 'ri-layout-grid-line',
      subMenuItems: null,
      isVisible: true,
    },
    {
      title: 'Statistiken',
      path: StringUtils.langUrl('/statistics'),
      iconClass: 'ri-bar-chart-2-line',
      subMenuItems: null,
      isVisible: true,
    },
    {
      title: 'Filme',
      path: StringUtils.langUrl('/movies'),
      iconClass: 'ri-film-line',
      hasCategoryPage: true,
      hasSubCategories: true,
      isVisible: true,
      subMenuItems: [
        {
          items: [
            { title: 'Starttermine', path: StringUtils.langUrl('/movies/latest'), isVisible: true },
            { title: 'Filmdatenbank', path: StringUtils.langUrl('/movies/database'), isVisible: true },
            { title: 'Film beantragen', path: StringUtils.langUrl('/movies/add'), isVisible: true },
            { title: 'Vorgemerkt', path: StringUtils.langUrl('/movies/noted'), isVisible: true },
            { title: 'Anfragen', path: StringUtils.langUrl('/movies/requested'), isVisible: true },
          ],
        },
      ],
    },
    {
      title: 'Planung',
      path: StringUtils.langUrl('/planning'),
      iconClass: 'ri-calendar-event-line',
      subMenuItems: null,
      isVisible: true,
    },
    {
      title: 'Food Kiosk',
      path: StringUtils.langUrl('/kiosks'),
      iconClass: 'ri-restaurant-line',
      hasCategoryPage: false,
      hasSubCategories: false,
      isVisible: true,
      subMenuItems: [
        {
          items: [
            { title: 'Kiosk', path: StringUtils.langUrl('/kiosks/general'), isVisible: true },
            { title: 'Produkte', path: StringUtils.langUrl('/kiosks/products'), isVisible: true },
            { title: 'Layouts', path: StringUtils.langUrl('/kiosks/layouts'), isVisible: true },
          ],
        },
      ],
    },
    {
      title: 'Kino',
      path: StringUtils.langUrl('/cinema'),
      iconClass: 'ri-keyboard-line',
      hasCategoryPage: false,
      hasSubCategories: false,
      isVisible: true,
      subMenuItems: [
        {
          items: [
            { title: 'Säle', path: StringUtils.langUrl('/cinema/auditoriums'), isVisible: true },
          ],
        },
      ],
    },
    {
      title: 'Reports',
      path: StringUtils.langUrl('/reports'),
      iconClass: 'ri-file-chart-line',
      hasCategoryPage: true,
      isVisible: true,
      subMenuItems: [
        {
          items: [
            { title: 'FFA-Bericht/Liebling Kino', path: StringUtils.langUrl('/reports/ffa'), isVisible: true },
            { title: 'Datei-Export (PDF/CSV)', path: StringUtils.langUrl('/reports/general'), isVisible: true },
            { title: 'Automatisierter Versand', path: StringUtils.langUrl('/reports/tasks'), isVisible: true },
            { title: 'VdF-Abrechnungskontrolle', path: StringUtils.langUrl('/reports/vdf'), isVisible: true },
            { title: 'DATEV', path: StringUtils.langUrl('/reports/datev'), isVisible: true },
            { title: 'Query Generator', path: StringUtils.langUrl('/reports/raw-data'), isVisible: true },
          ],
        },
      ],
    },
    {
      title: 'Marketing',
      path: StringUtils.langUrl('/marketing'),
      iconClass: 'ri-megaphone-line',
      hasCategoryPage: true,
      hasSubCategories: true,
      isVisible: true,
      subMenuItems: [
        {
          subCategoryTitle: 'Gutscheine & Karten',
          items: [
            { title: 'Overview', path: StringUtils.langUrl('/marketing/vouchers-cards/overview'), isVisible: true },
            { title: 'Einzelprodukte', path: StringUtils.langUrl('/marketing/vouchers-cards/product'), isVisible: true },
          ],
        },
        {
          subCategoryTitle: 'E-Mail Marketing',
          items: [
            { title: 'Personalisierung', path: StringUtils.langUrl('/marketing/personalization'), isVisible: true },
            { title: 'Empfänger', path: StringUtils.langUrl('/marketing/receivers'), isVisible: true },
            { title: 'Wochenprogramm', path: StringUtils.langUrl('/marketing/campaigns'), isVisible: true },
            { title: 'Reports und Analysen', path: StringUtils.langUrl('/marketing/analytics'), isVisible: true },
          ],
        },
      ],
    },
    {
      title: 'Account',
      path: StringUtils.langUrl('/account'),
      iconClass: 'ri-group-line',
      isVisible: true,
      subMenuItems: [
        {
          items: [
            { title: 'Vertrag', path: StringUtils.langUrl('/account/contract'), isVisible: true },
            { title: 'Rechnungen / Gutschriften', path: StringUtils.langUrl('/account/invoices'), isVisible: true },
            { title: 'Verwaltung', path: StringUtils.langUrl('/account/administration'), isVisible: true },
            { title: 'Preise', path: StringUtils.langUrl('/account/prices'), isVisible: true },
            {
              title: 'Customisation Center',
              path: StringUtils.langUrl('/account/customisation-center'),
              isVisible: true,
            },
            { title: 'Neuigkeiten', path: StringUtils.langUrl('/account/release-notes'), isVisible: true },
          ],
        },
      ],
    },
    {
      title: 'Hilfe',
      path: StringUtils.langUrl('/help'),
      iconClass: 'ri-customer-service-line',
      subMenuItems: null,
      isVisible: true,
    },
  ];

  public readonly userMenuItems: Omit<IMenuItem, 'subMenuItems'>[] = [
    {
      path: StringUtils.langUrl('/user-profile'),
      title: 'Profil anzeigen',
      iconClass: 'ri-user-line',
    },
    {
      path: StringUtils.langUrl('/dashboard'),
      title: 'Ausloggen',
      iconClass: 'ri-logout-box-r-line',
    },
  ];

  constructor() {
    this._router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      this._lastRouterEvent = event;
      this.propagateRouterEvent(event);
    });
  }

  public ngAfterViewInit(): void {
    const event = this._lastRouterEvent ?? new NavigationEnd(0, this._router.url, this._router.url);
    this.propagateRouterEvent(event);
  }

  private propagateRouterEvent(event: Event): void {
    CxBaseLayoutComponent.instance?.routerEvents$.next(event);
  }
}
