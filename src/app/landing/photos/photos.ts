import { Component, inject } from '@angular/core';
import { PhotoStrip } from '../../gallery/photo-strip/photo-strip';
import { LanguageService } from '../../i18n/language.service';

/** The Photos section: the Instagram strip (feature 009), loaded when the visitor gets close. */
@Component({
  selector: 'app-photos',
  imports: [PhotoStrip],
  styleUrl: './photos.css',
  templateUrl: './photos.html',
})
export class Photos {
  protected readonly t = inject(LanguageService).t;
}
