import { Routes } from '@angular/router';
import { EmailCenterService } from './core/services/email-center.service';
import { CustomisationCenterPageComponent } from './customisation-center-page.component';
import { EmailTemplateEditorPageComponent } from './pages/email-template-editor/email-template-editor-page.component';

export const CUSTOMISATION_CENTER_ROUTES: Routes = [
  {
    path: '',
    providers: [EmailCenterService],
    children: [
      {
        path: '',
        component: CustomisationCenterPageComponent,
      },
      {
        path: 'template/:eventId',
        component: EmailTemplateEditorPageComponent,
      },
    ],
  },
];
