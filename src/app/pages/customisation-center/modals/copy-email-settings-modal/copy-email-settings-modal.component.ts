import { ChangeDetectionStrategy, Component, computed, inject, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IIdAndName,
  ModalComponent,
  NotificationService,
  SelectComponent,
  StringUtils,
  TranslatePipe,
} from '@cinetixx/cinetixx-ui';
import { DEFAULT_SCOPE_ID } from '../../core/constants/email-center.constants';
import { EmailCenterService } from '../../core/services/email-center.service';

@Component({
  selector: 'app-copy-email-settings-modal',
  imports: [FormsModule, ModalComponent, SelectComponent, TranslatePipe],
  templateUrl: './copy-email-settings-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CopyEmailSettingsModalComponent {
  @ViewChild('modal') modal!: ModalComponent;

  private readonly _emailCenterService = inject(EmailCenterService);
  private readonly _notificationService = inject(NotificationService);

  public readonly selectedSourceId = signal<string | null>(null);

  public readonly targetScopeName = computed<string>(() => {
    const cinema = this._emailCenterService.selectedCinema();
    return cinema
      ? cinema.name
      : StringUtils.trans('Default settings', 'email-center/copy-modal/default-scope.Label');
  });

  public readonly sourceOptions = computed<IIdAndName<string>[]>(() => {
    const activeCinemaId = this._emailCenterService.selectedCinemaId();
    const options: IIdAndName<string>[] = [];

    if (activeCinemaId) {
      options.push({
        id: DEFAULT_SCOPE_ID,
        name: StringUtils.trans('Default settings', 'email-center/copy-modal/default-scope.Label'),
      });
    }

    for (const cinema of this._emailCenterService.cinemas()) {
      if (cinema.id !== activeCinemaId) {
        options.push({ id: cinema.id, name: cinema.name });
      }
    }

    return options;
  });

  public readonly canCopy = computed<boolean>(() => !!this.selectedSourceId());

  public open(): void {
    const options = this.sourceOptions();
    this.selectedSourceId.set(options.length > 0 ? options[0].id : null);
    this.modal.open();
  }

  public close(): void {
    this.modal.close();
  }

  public reset(): void {
    this.selectedSourceId.set(null);
  }

  public onSourceChange(value: string | null): void {
    this.selectedSourceId.set(value);
  }

  public confirmCopy(): void {
    const sourceId = this.selectedSourceId();
    if (!sourceId) {
      return;
    }

    const sourceLabel =
      this.sourceOptions().find((option) => option.id === sourceId)?.name ?? sourceId;

    this._emailCenterService.copySettingsFrom(sourceId);
    this.close();
    this._notificationService.pushSuccess(
      StringUtils.trans('EMAIL SETTINGS COPIED', 'email-center/copy-modal/success.Title'),
      StringUtils.trans(
        'Settings from [[source]] have been applied to [[target]].',
        'email-center/copy-modal/success.Message',
        [
          ['source', sourceLabel],
          ['target', this.targetScopeName()],
        ],
      ),
    );
  }
}
