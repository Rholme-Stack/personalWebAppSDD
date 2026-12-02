import { Component, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TrackingService } from './stats/tracking.service';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  constructor() {
    // Any page counts as a visit. After the first render, so the page never waits for it (HU-1).
    const tracking = inject(TrackingService);
    afterNextRender(() => void tracking.recordVisit());
  }
}
