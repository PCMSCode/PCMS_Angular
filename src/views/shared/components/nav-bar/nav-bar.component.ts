import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, HostListener, inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { FormGroup, FormsModule } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { SidenavService } from '../../services/sidenav.service';
import constants from '../../utils/constants';
import { trigger, transition, style, animate } from '@angular/animations';
import { WordsRestrictService } from '../../services/words-restrict.service';
import { CommonService } from '../../services/common.service';
import { UrlService } from '../../services/url.service';
import { SessionContextService } from '../../services/session-context.service';
import { GlobalSearchResult, GlobalSearchService } from '../../services/global-search.service';

@Component({
  selector: 'app-nav-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.css',
  animations: [

    trigger('onOff', [
      transition(':enter', [
        style({
          transform: 'translateY(-100%)',
          opacity: 0,
        }),
        animate('300ms ease-in', style({
          transform: 'translateY(25%)',
          opacity: 1,
        })),
        animate('300ms ease-out', style({
          transform: 'translateY(0%)',
          opacity: 1,
        }))
      ]),

      transition(':leave', [
        animate('500ms ease-out', style({
          transform: 'translateX(100%)',
          opacity: 0,
        }))
      ])
    ])


  ]
})
export class NavBarComponent implements OnInit {

  api = inject(ApiService);
  _router = inject(Router);
  _navToggle = inject(SidenavService);
  wordRestrict = inject(WordsRestrictService);
  common = inject(CommonService);
  urls = inject(UrlService);
  sessionContext = inject(SessionContextService);
  globalSearch = inject(GlobalSearchService);
  showSearchCaseField: boolean = true;
  isOpen: boolean = true
  currentUser: any;
  sToken: any;
  openUserDetails: boolean = false;
  @Output() toggleSidebar = new EventEmitter<boolean>();
  @ViewChild('redirectBackToSSO', { static: false })
  redirectBackToSSO!: ElementRef<HTMLFormElement>;

  searchCaseForm: FormGroup = new FormGroup({

  })

  searchTerm: string = '';
  searchResults: GlobalSearchResult[] = [];
  isSearchOpen: boolean = false;


  ngOnInit(): void {
    let loggedUser: any = localStorage.getItem('roles');
    this.currentUser = JSON.parse(loggedUser)

    this.trackRouteChanges();
  }

  get userDisplayName(): string {
    return String(this.currentUser?.loginUserData?.userName || this.currentUser?.loginUserData?.name || '').trim();
  }

  get userInitials(): string {
    const name = this.userDisplayName;
    if (!name) return 'U';

    const cleaned = name.replace(/[^A-Za-z0-9\s._-]/g, ' ').trim();
    const parts = cleaned.split(/\s+/).filter(Boolean);

    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }

    const single = parts[0] || cleaned;
    const alphaNum = single.replace(/[^A-Za-z0-9]/g, '');
    return (alphaNum.slice(0, 2) || 'U').toUpperCase();
  }


  @HostListener('window:click', ['$event'])
  closeDetails(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('#userDetailDropdown')) {
      this.openUserDetails = false;
    }
    if (!target.closest('#globalSearchWrap')) {
      this.isSearchOpen = false;
    }
  }


  // toggleSidebarVisibility(){

  // }


  toggleSidebarVisibility(isNewWindow?: string) {
    //console.log(isNewWindow);

    this.isOpen = isNewWindow ? false : !this.isOpen;
    this._navToggle.setIsSideNavOpen(this.isOpen);
    this.toggleSidebar.emit(this.isOpen);
  }



  openDetailDropdown() {
    this.openUserDetails = !this.openUserDetails
  }



  logout() {
    const token = localStorage.getItem('token') || this.api.token || '';
    sessionStorage.setItem('loggedOut', 'true');

    // Always redirect back to SSO; API failure should not block logout UX.
    this.api.post(`${this.urls.getLogoutLogs()}?Token=${encodeURIComponent(token)}`).subscribe({
      next: (_res: any) => {
        this.backToSso();
      },
      error: (_err: Error) => {
        this.backToSso();
      }
    });
  }


  changeLang(lang: string) {
    this.common.setLang(lang);
  }


  backToSso() {
    this.sToken = localStorage.getItem('stoken');
    this.redirectBackToSSO.nativeElement.action = constants?.backTOSSO
    this.sessionContext.clear();
    localStorage.clear();
    this.redirectBackToSSO.nativeElement.submit();
  }


  private handleRouteChange(url: string): void {

    if (url == '/' || url == '/home') {
      this.showSearchCaseField = true;
    } else this.showSearchCaseField = false;
  }

  //  private handleRouteChange(url: string): void {

  //   if (url == '/' || url == '/dashboard') {
  //     this.showSearchCaseField = true;
  //   } else this.showSearchCaseField = false;

  // }



  private trackRouteChanges(): void {

    this._router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.handleRouteChange(event.url);
    });
  }

  onSearchInput(value: string): void {
    this.searchTerm = value;
    const term = String(value || '').trim();
    if (!term) {
      this.searchResults = [];
      this.isSearchOpen = false;
      return;
    }

    this.globalSearch.search(term, 8).subscribe({
      next: (res) => {
        this.searchResults = res;
        this.isSearchOpen = true;
      },
      error: () => {
        this.searchResults = [];
        this.isSearchOpen = true;
      }
    });
  }

  openSearchPage(): void {
    const term = String(this.searchTerm || '').trim();
    if (!term) return;
    this.isSearchOpen = false;
    this._router.navigate(['/search'], { queryParams: { q: term } });
  }

  navigateToResult(item: GlobalSearchResult): void {
    if (!item?.link) return;
    this.isSearchOpen = false;
    this.searchResults = [];
    this.searchTerm = '';
    this._router.navigateByUrl(item.link);
  }

}
