import { Component, inject, resource, signal } from '@angular/core';
import { SiteHeader } from '../../landing/site-header/site-header';
import { countryName, formatDateTime, networkLabel, tokenLabel } from '../stats';
import { StatsService } from '../stats.service';

/** The owner's private dashboard. Always in Spanish (HU-7); loaded on every visit (HU-4). */
@Component({
  selector: 'app-dashboard',
  imports: [SiteHeader],
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly stats = inject(StatsService);

  protected readonly menuOpen = signal(false);
  protected readonly data = resource({ loader: () => this.stats.load() });

  protected readonly countryName = countryName;
  protected readonly formatDateTime = formatDateTime;
  protected readonly networkLabel = networkLabel;
  protected readonly tokenLabel = tokenLabel;
}
