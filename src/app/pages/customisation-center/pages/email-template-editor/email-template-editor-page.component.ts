import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  AccordionComponent,
  AccordionGroupComponent,
  CheckboxComponent,
  ColorPickerComponent,
  FormControlComponent,
  HeaderComponent,
  MaxWidthDirective,
  NotificationService,
  SectionBoxComponent,
  SelectComponent,
  StringUtils,
  TranslatePipe,
} from '@cinetixx/cinetixx-ui';
import {
  EMAIL_EVENT_DEFINITIONS,
  PREVIEW_ZOOM_OPTIONS,
  TEMPLATE_PLACEHOLDERS,
} from '../../core/constants/email-center.constants';
import { EmailEventType } from '../../core/enums/email-event-type.enum';
import {
  IEmailEventDefinition,
  IEmailTemplateConfig,
} from '../../core/interfaces/email-center.interface';
import { EmailCenterService } from '../../core/services/email-center.service';

@Component({
  selector: 'app-email-template-editor-page',
  imports: [
    FormsModule,
    HeaderComponent,
    AccordionGroupComponent,
    AccordionComponent,
    ColorPickerComponent,
    FormControlComponent,
    CheckboxComponent,
    SectionBoxComponent,
    SelectComponent,
    MaxWidthDirective,
    TranslatePipe,
  ],
  templateUrl: './email-template-editor-page.component.html',
  styleUrl: './email-template-editor-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmailTemplateEditorPageComponent implements OnInit {
  private readonly _route = inject(ActivatedRoute);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _emailCenterService = inject(EmailCenterService);
  private readonly _notificationService = inject(NotificationService);

  public readonly backLink = StringUtils.langUrl('/account/customisation-center');
  public readonly zoomOptions = PREVIEW_ZOOM_OPTIONS;
  public readonly placeholders = TEMPLATE_PLACEHOLDERS;

  public readonly colorsAccordionTitle = `<i class="ri-paint-brush-line m-r-8 c-t-b-500"></i>${StringUtils.trans('Farben', 'email-center/template-editor/colors.Title')}`;
  public readonly messageAccordionTitle = `<i class="ri-link m-r-8 c-t-b-500"></i>${StringUtils.trans('Nachrichtentext', 'email-center/template-editor/message.Title')}`;
  public readonly logoAccordionTitle = `<i class="ri-image-circle-line m-r-8 c-t-b-500"></i>${StringUtils.trans('Logo', 'email-center/template-editor/logo.Title')}`;
  public readonly footerAccordionTitle = `<i class="ri-font-size-2 m-r-8 c-t-b-500"></i>${StringUtils.trans('Text zu Ihrer Fusszeile', 'email-center/template-editor/footer.Title')}`;

  public readonly eventId = signal<EmailEventType>(EmailEventType.ShowCancelled);
  public readonly draft = signal<IEmailTemplateConfig>(
    this._emailCenterService.getTemplate(EmailEventType.ShowCancelled),
  );
  public readonly selectedZoom = signal<string>('100');

  public readonly eventDefinition = computed<IEmailEventDefinition>(() => {
    const id = this.eventId();
    return (
      EMAIL_EVENT_DEFINITIONS.find((definition) => definition.id === id) ??
      EMAIL_EVENT_DEFINITIONS[0]
    );
  });

  public readonly eventHeading = computed<string>(() => {
    const definition = this.eventDefinition();
    return StringUtils.trans(definition.germanHeading, definition.germanHeadingKey);
  });

  public readonly previewScale = computed<number>(() => {
    const parsed = Number(this.selectedZoom());
    return Number.isFinite(parsed) && parsed > 0 ? parsed / 100 : 1;
  });

  public readonly previewTransform = computed<string>(() => `scale(${this.previewScale()})`);

  public readonly canZoomIn = computed<boolean>(() => {
    const index = this.zoomOptions.findIndex((option) => option.id === this.selectedZoom());
    return index >= 0 && index < this.zoomOptions.length - 1;
  });

  public readonly canZoomOut = computed<boolean>(() => {
    const index = this.zoomOptions.findIndex((option) => option.id === this.selectedZoom());
    return index > 0;
  });

  public ngOnInit(): void {
    this._route.paramMap
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe((params) => {
        const resolved = this.resolveEventId(params.get('eventId'));
        this.eventId.set(resolved);
        this.draft.set(this._emailCenterService.getTemplate(resolved));
      });
  }

  public updateDraftField<K extends keyof IEmailTemplateConfig>(
    field: K,
    value: IEmailTemplateConfig[K],
  ): void {
    this.draft.update((current) => {
      if (current[field] === value) {
        return current;
      }

      return {
        ...current,
        [field]: value,
      };
    });
  }

  public appendPlaceholder(token: string): void {
    this.draft.update((current) => ({
      ...current,
      closing: current.closing ? `${current.closing} ${token}` : token,
    }));
  }

  public resetToSystemTemplate(): void {
    const resetConfig = this._emailCenterService.resetTemplateToDefault(this.eventId());
    this.draft.set(resetConfig);
    this._notificationService.pushSuccess(
      StringUtils.trans('STANDARD-VORLAGE', 'email-center/template-editor/reset.Title'),
      StringUtils.trans(
        'Die Standard-Vorlage wurde wiederhergestellt.',
        'email-center/template-editor/reset.Message',
      ),
    );
  }

  public applyBrandAssets(): void {
    const updated = this._emailCenterService.applyBrandAssetsToTemplate(this.eventId());
    this.draft.update((current) => ({
      ...current,
      primaryColor: updated.primaryColor,
      backgroundColor: updated.backgroundColor,
      textColor: updated.textColor,
      buttonTextColor: updated.buttonTextColor,
      borderColor: updated.borderColor,
      highlightColor: updated.highlightColor,
    }));
    this._notificationService.pushSuccess(
      StringUtils.trans('BRAND ASSETS ANGEWENDET', 'email-center/template-editor/brand.Title'),
      StringUtils.trans(
        'Farben aus dem Customization Center wurden übernommen.',
        'email-center/template-editor/brand.Message',
      ),
    );
  }

  public saveTemplate(): void {
    this._emailCenterService.updateTemplate(this.eventId(), this.draft());
    this._notificationService.pushSuccess(
      StringUtils.trans('VORLAGE GESPEICHERT', 'email-center/template-editor/save.Title'),
      StringUtils.trans(
        'Die Änderungen an der E-Mail-Vorlage wurden gespeichert.',
        'email-center/template-editor/save.Message',
      ),
    );
  }

  public onZoomChange(zoom: string | null): void {
    if (zoom && this.zoomOptions.some((option) => option.id === zoom)) {
      this.selectedZoom.set(zoom);
    }
  }

  public zoomIn(): void {
    const index = this.zoomOptions.findIndex((option) => option.id === this.selectedZoom());
    if (index >= 0 && index < this.zoomOptions.length - 1) {
      this.selectedZoom.set(this.zoomOptions[index + 1].id);
    }
  }

  public zoomOut(): void {
    const index = this.zoomOptions.findIndex((option) => option.id === this.selectedZoom());
    if (index > 0) {
      this.selectedZoom.set(this.zoomOptions[index - 1].id);
    }
  }

  private resolveEventId(rawId: string | null): EmailEventType {
    const validIds = Object.values(EmailEventType) as string[];
    if (rawId && validIds.includes(rawId)) {
      return rawId as EmailEventType;
    }

    return EmailEventType.ShowCancelled;
  }
}
