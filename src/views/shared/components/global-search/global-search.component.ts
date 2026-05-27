import { CommonModule } from '@angular/common';
import { Component, HostListener, inject, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subscription, Subject } from 'rxjs';
import { GlobalSearchResult, GlobalSearchService } from '../../services/global-search.service';

@Component({
  selector: 'app-global-search',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './global-search.component.html',
  styleUrl: './global-search.component.css'
})
export class GlobalSearchComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private globalSearch = inject(GlobalSearchService);

  q: string = '';
  results: GlobalSearchResult[] = [];
  isLoading: boolean = false;
  private sub = new Subscription();
  private qChanges = new Subject<string>();

  ngOnInit(): void {
    this.sub.add(
      this.route.queryParamMap.subscribe(params => {
        this.q = String(params.get('q') || '').trim();
        this.runSearch(false);
      })
    );

    this.sub.add(
      this.qChanges.pipe(
        debounceTime(150),
        distinctUntilChanged()
      ).subscribe(term => {
        this.q = term;
        this.runSearch(false);
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  runSearch(updateUrl: boolean = false): void {
    const term = String(this.q || '').trim();
    if (!term) {
      this.results = [];
      return;
    }

    if (updateUrl) {
      this.router.navigate([], {
        queryParams: { q: term || null },
        queryParamsHandling: 'merge',
        replaceUrl: true
      });
    }

    this.isLoading = true;
    this.globalSearch.search(term, 50).subscribe({
      next: (res) => {
        this.results = res;
        this.isLoading = false;
      },
      error: () => {
        this.results = [];
        this.isLoading = false;
      }
    });
  }

  onQueryChange(next: string): void {
    this.q = next;
    this.qChanges.next(next);
  }

  navigate(item: GlobalSearchResult): void {
    if (!item?.link) return;
    this.router.navigateByUrl(item.link);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.router.navigateByUrl('/dashboard');
  }
}
