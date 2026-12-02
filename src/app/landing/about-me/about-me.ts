import { Component, inject } from '@angular/core';
import { LanguageService } from '../../i18n/language.service';
import { TrackingService } from '../../stats/tracking.service';
import { PROFILE, SocialLink } from '../profile';

@Component({
  selector: 'app-about-me',
  styleUrl: './about-me.css',
  templateUrl: './about-me.html',
})
export class AboutMe {
  private readonly tracking = inject(TrackingService);

  protected readonly t = inject(LanguageService).t;
  protected readonly profile = PROFILE;

  /** Does not wait or stop the link: it opens in a new tab while the click is saved (HU-2). */
  protected trackClick(network: SocialLink['network']): void {
    void this.tracking.recordClick(network);
  }
}
