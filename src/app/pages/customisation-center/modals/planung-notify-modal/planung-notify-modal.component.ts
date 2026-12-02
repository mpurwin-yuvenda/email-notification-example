import { ChangeDetectionStrategy, Component, inject, output, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AlertComponent,
  CheckboxComponent,
  ModalComponent,
  NotificationService,
  StringUtils,
  TranslatePipe,
} from '@cinetixx/cinetixx-ui';

@Component({
  selector: 'app-planung-notify-modal',
  imports: [FormsModule, ModalComponent, AlertComponent, CheckboxComponent, TranslatePipe],
  templateUrl: './planung-notify-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanungNotifyModalComponent {
  @ViewChild('modal') modal!: ModalComponent;

  public readonly previewEmail = output<void>();

  private readonly _notificationService = inject(NotificationService);

  public readonly sendEmail = signal<boolean>(true);

  public open(): void {
    this.sendEmail.set(true);
    this.modal.open();
  }

  public close(): void {
    this.modal.close();
  }

  public reset(): void {
    this.sendEmail.set(true);
  }

  public onPreviewEmail(): void {
    this.close();
    this.previewEmail.emit();
  }

  public confirmCancelShow(): void {
    const shouldSend = this.sendEmail();
    this.close();

    if (shouldSend) {
      this._notificationService.pushSuccess(
        StringUtils.trans('SHOW CANCELLED', 'email-center/planung-modal/success.Title'),
        StringUtils.trans(
          'The show has been cancelled and the “Show cancelled” email was sent to 64 customers.',
          'email-center/planung-modal/success-sent.Message',
        ),
      );
      return;
    }

    this._notificationService.pushSuccess(
      StringUtils.trans('SHOW CANCELLED', 'email-center/planung-modal/success.Title'),
      StringUtils.trans(
        'The show has been cancelled without sending a customer notification email.',
        'email-center/planung-modal/success-silent.Message',
      ),
    );
  }
}
