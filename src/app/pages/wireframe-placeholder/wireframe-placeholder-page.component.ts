import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { HeaderComponent } from '@cinetixx/cinetixx-ui';
import { filter, map, startWith } from 'rxjs/operators';

@Component({
  selector: 'app-wireframe-placeholder-page',
  imports: [HeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <cx-header [heading]="heading()" class="d-block m-b-16" />
  `,
})
export class WireframePlaceholderPageComponent {
  private readonly _router = inject(Router);

  public readonly heading = toSignal(
    this._router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this._router.url),
      map((url) => this.resolveHeading(url)),
    ),
    { initialValue: this.resolveHeading(this._router.url) },
  );

  private resolveHeading(url: string): string {
    const segments = url.split('?')[0].split('/').filter(Boolean).slice(1);
    const last = segments[segments.length - 1] ?? 'Dashboard';

    return last
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }
}
