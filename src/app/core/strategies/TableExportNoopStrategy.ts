import { Injectable } from '@angular/core';
import { ITableExportStrategy } from '@cinetixx/cinetixx-ui';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TableExportNoopStrategy<T> implements ITableExportStrategy<T> {
  public export(): Observable<void> {
    return of(undefined);
  }
}
