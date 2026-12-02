import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HeaderComponent, SectionBoxComponent } from '@cinetixx/cinetixx-ui';

@Component({
  selector: 'app-customisation-center-page',
  imports: [HeaderComponent, SectionBoxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <cx-header heading="Customisation Center" class="d-block m-b-16" />

    <cx-section-box borderRadius="4px" contentPadding="24px">
      <p class="p2 c-t-g-600 m-0">Customisation Center — wireframe placeholder.</p>
    </cx-section-box>
  `,
})
export class CustomisationCenterPageComponent {}
