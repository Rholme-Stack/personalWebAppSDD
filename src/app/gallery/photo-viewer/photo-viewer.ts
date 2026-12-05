import {
  Component,
  ElementRef,
  afterRenderEffect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { LanguageService } from '../../i18n/language.service';
import { GalleryPost } from '../gallery';

/**
 * An enlarged photo with its whole caption (feature 009, HU-4). A native modal <dialog> gives the
 * top layer, an inert page behind, the focus kept inside and Esc to close.
 */
@Component({
  selector: 'app-photo-viewer',
  styleUrl: './photo-viewer.css',
  templateUrl: './photo-viewer.html',
})
export class PhotoViewer {
  /** The post to show; null keeps the dialog closed. */
  readonly post = input<GalleryPost | null>(null);
  /** Closed in any way: the X, Esc or the backdrop. */
  readonly closed = output<void>();

  protected readonly t = inject(LanguageService).t;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterRenderEffect(() => {
      const dialog = this.dialog().nativeElement;
      const open = dialog.hasAttribute('open');
      if (this.post() && !open) {
        dialog.showModal();
      } else if (!this.post() && open) {
        dialog.close();
      }
    });
  }

  /** The dialog has no padding, so a click whose target is the dialog itself is on the backdrop. */
  protected closeFromBackdrop(event: MouseEvent): void {
    const dialog = this.dialog().nativeElement;
    if (event.target === dialog) {
      dialog.close();
    }
  }
}
