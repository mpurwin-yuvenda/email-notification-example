import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  AlertComponent,
  HeaderComponent,
  IIdAndName,
  MaxWidthDirective,
  NotificationService,
  SectionBoxComponent,
  SelectComponent,
  StringUtils,
  TagComponent,
  TranslatePipe,
} from '@cinetixx/cinetixx-ui';
import { SEND_MODE_OPTIONS } from './core/constants/email-center.constants';
import { EmailEventType } from './core/enums/email-event-type.enum';
import { EmailSendMode } from './core/enums/email-send-mode.enum';
import { EmailCenterService } from './core/services/email-center.service';
import { CopyEmailSettingsModalComponent } from './modals/copy-email-settings-modal/copy-email-settings-modal.component';
import { PlanungNotifyModalComponent } from './modals/planung-notify-modal/planung-notify-modal.component';
import { PublishToCinemasModalComponent } from './modals/publish-to-cinemas-modal/publish-to-cinemas-modal.component';

@Component({
  selector: 'app-customisation-center-page',
  imports: [
    FormsModule,
    HeaderComponent,
    SectionBoxComponent,
    SelectComponent,
    AlertComponent,
    TagComponent,
    MaxWidthDirective,
    TranslatePipe,
    PublishToCinemasModalComponent,
    CopyEmailSettingsModalComponent,
    PlanungNotifyModalComponent,
  ],
  templateUrl: './customisation-center-page.component.html',
  styleUrl: './customisation-center-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomisationCenterPageComponent {
  private readonly _emailCenterService = inject(EmailCenterService);
  private readonly _notificationService = inject(NotificationService);
  private readonly _router = inject(Router);

  public readonly eventTypes = EmailEventType;
  public readonly sendModeOptions: IIdAndName<string>[] = SEND_MODE_OPTIONS.map((option) => ({
    id: option.id,
    name: StringUtils.trans(option.name, `email-center/send-mode/${option.id}.Option`),
  }));

  public readonly cinemaOptions = this._emailCenterService.cinemaOptions;
  public readonly selectedCinemaId = this._emailCenterService.selectedCinemaId;
  public readonly selectedCinema = this._emailCenterService.selectedCinema;
  public readonly activeLastUpdated = this._emailCenterService.activeLastUpdated;
  public readonly eventCards = this._emailCenterService.eventCards;

  public readonly settingsHeading = computed<string>(() => {
    const cinema = this.selectedCinema();
    if (!cinema) {
      return StringUtils.trans(
        'Default notification settings',
        'email-center/settings-heading/default.Title',
      );
    }

    return StringUtils.trans(
      'Notification settings – [[cinema]]',
      'email-center/settings-heading/cinema.Title',
      [['cinema', cinema.name]],
    );
  });

  public onCinemaChange(cinemaId: string | null): void {
    this._emailCenterService.selectCinema(cinemaId);
  }

  public onEventModeChange(eventId: EmailEventType, mode: string | null): void {
    if (
      mode === EmailSendMode.Automatic ||
      mode === EmailSendMode.AskBeforeSending ||
      mode === EmailSendMode.Off
    ) {
      this._emailCenterService.setEventSendMode(eventId, mode);
    }
  }

  public onRestoreSystemDefault(): void {
    this._emailCenterService.restoreSystemDefault();
    const cinema = this.selectedCinema();

    if (cinema) {
      this._notificationService.pushSuccess(
        StringUtils.trans('SETTINGS RESTORED', 'email-center/restore-default/success.Title'),
        StringUtils.trans(
          'Notification settings for [[cinema]] now follow the default settings.',
          'email-center/restore-default/cinema-success.Message',
          [['cinema', cinema.name]],
        ),
      );
      return;
    }

    this._notificationService.pushSuccess(
      StringUtils.trans('SYSTEM DEFAULT RESTORED', 'email-center/restore-default/success.Title'),
      StringUtils.trans(
        'The default email notification settings have been reset to system defaults.',
        'email-center/restore-default/default-success.Message',
      ),
    );
  }

  public onSaveAsDefault(): void {
    this._emailCenterService.saveCurrentSettings();
    const cinema = this.selectedCinema();

    if (cinema) {
      this._notificationService.pushSuccess(
        StringUtils.trans('EMAIL SETTINGS SAVED', 'email-center/save-default/success.Title'),
        StringUtils.trans(
          'Notification settings for [[cinema]] have been saved.',
          'email-center/save-default/cinema-success.Message',
          [['cinema', cinema.name]],
        ),
      );
      return;
    }

    this._notificationService.pushSuccess(
      StringUtils.trans('DEFAULT SETTINGS SAVED', 'email-center/save-default/success.Title'),
      StringUtils.trans(
        'Your default email notification settings have been saved.',
        'email-center/save-default/default-success.Message',
      ),
    );
  }

  public onPublished(_cinemaIds: string[]): void {}

  public openTemplateEditor(eventId: EmailEventType): void {
    void this._router.navigate([
      StringUtils.langUrl('/account/customisation-center/template'),
      eventId,
    ]);
  }

  public onCustomizationCenterClick(): void {
    this._notificationService.pushInfo(
      StringUtils.trans('CUSTOMIZATION CENTER', 'email-center/sources/customization/info.Title'),
      StringUtils.trans(
        'Email headers currently inherit your logo and brand colors from the default asset set.',
        'email-center/sources/customization/info.Message',
      ),
    );
  }
}
