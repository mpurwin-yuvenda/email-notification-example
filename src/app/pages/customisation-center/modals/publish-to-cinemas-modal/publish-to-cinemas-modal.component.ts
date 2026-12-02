import { ChangeDetectionStrategy, Component, computed, inject, output, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  CheckboxComponent,
  ModalComponent,
  NotificationService,
  SectionBoxComponent,
  StringUtils,
  TagComponent,
  TranslatePipe,
} from '@cinetixx/cinetixx-ui';
import { EmailCenterService } from '../../core/services/email-center.service';

@Component({
  selector: 'app-publish-to-cinemas-modal',
  imports: [
    FormsModule,
    ModalComponent,
    CheckboxComponent,
    SectionBoxComponent,
    TagComponent,
    TranslatePipe,
  ],
  templateUrl: './publish-to-cinemas-modal.component.html',
  styleUrl: './publish-to-cinemas-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublishToCinemasModalComponent {
  @ViewChild('modal') modal!: ModalComponent;

  public readonly published = output<string[]>();

  private readonly _emailCenterService = inject(EmailCenterService);
  private readonly _notificationService = inject(NotificationService);

  public readonly selectedCinemaIds = signal<string[]>([]);
  public readonly cinemaSummaries = this._emailCenterService.cinemaPublishSummaries;

  public readonly selectedIdMap = computed<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const id of this.selectedCinemaIds()) {
      map[id] = true;
    }

    return map;
  });

  public readonly allSelected = computed<boolean>(() => {
    const total = this.cinemaSummaries().length;
    return total > 0 && this.selectedCinemaIds().length === total;
  });

  public readonly someSelected = computed<boolean>(() => {
    const count = this.selectedCinemaIds().length;
    return count > 0 && count < this.cinemaSummaries().length;
  });

  public readonly canPublish = computed<boolean>(() => this.selectedCinemaIds().length > 0);

  public open(): void {
    this.resetSelection();
    this.modal.open();
  }

  public close(): void {
    this.modal.close();
  }

  public resetSelection(): void {
    this.selectedCinemaIds.set([]);
  }

  public toggleAll(checked: boolean): void {
    if (checked) {
      this.selectedCinemaIds.set(this.cinemaSummaries().map((cinema) => cinema.id));
      return;
    }

    this.selectedCinemaIds.set([]);
  }

  public toggleCinema(cinemaId: string): void {
    const isCurrentlySelected = !!this.selectedIdMap()[cinemaId];
    this.setCinemaSelected(cinemaId, !isCurrentlySelected);
  }

  public setCinemaSelected(cinemaId: string, selected: boolean): void {
    this.selectedCinemaIds.update((ids) => {
      if (selected) {
        return ids.includes(cinemaId) ? ids : [...ids, cinemaId];
      }

      return ids.filter((id) => id !== cinemaId);
    });
  }

  public confirmPublish(): void {
    const ids = this.selectedCinemaIds();
    if (ids.length === 0) {
      return;
    }

    this._emailCenterService.publishDefaultToCinemas(ids);
    this.published.emit(ids);
    this.close();
    this._notificationService.pushSuccess(
      StringUtils.trans('EMAIL SETTINGS PUBLISHED', 'email-center/publish-modal/success.Title'),
      StringUtils.trans(
        'The default email settings have been applied to the selected cinemas.',
        'email-center/publish-modal/success.Message',
      ),
    );
  }
}
