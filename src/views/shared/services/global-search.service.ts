import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ApiService } from './api.service';
import { AesService } from './aes.service';
import { UrlService } from './url.service';

export interface GlobalSearchResult {
  title: string;
  link: string;
  breadcrumb?: string;
  raw?: any;
}

type MenuNode = {
  englishName?: string;
  linkPage?: string;
  subMenus?: MenuNode[];
  [key: string]: any;
};

function normalize(value: string): string {
  return String(value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

@Injectable({ providedIn: 'root' })
export class GlobalSearchService {
  private api = inject(ApiService);
  private urls = inject(UrlService);
  private aes = inject(AesService);

  private getRoleId(): number | null {
    const roleInfo = localStorage.getItem('roleId');
    if (!roleInfo) return null;
    try {
      const parsed = JSON.parse(roleInfo);
      const roleId = Number(parsed?.roleId ?? parsed);
      return Number.isFinite(roleId) ? roleId : null;
    } catch {
      const roleId = Number(roleInfo);
      return Number.isFinite(roleId) ? roleId : null;
    }
  }

  private readMenuFromStorage(): MenuNode[] {
    const encrypted = localStorage.getItem('menu');
    if (!encrypted) return [];
    try {
      const json = this.aes.decrypt(encrypted);
      const parsed = JSON.parse(json);
      return Array.isArray(parsed) ? (parsed as MenuNode[]) : [];
    } catch {
      return [];
    }
  }

  private writeMenuToStorage(menu: MenuNode[]): void {
    try {
      localStorage.setItem('menu', this.aes.encrypt(JSON.stringify(menu)));
    } catch {
      // ignore storage failures
    }
  }

  /**
   * Best-effort: ensures menu exists in storage. Side-nav already populates it,
   * but navbar search should work even on fresh reload.
   */
  ensureMenuLoaded(): Observable<MenuNode[]> {
    const existing = this.readMenuFromStorage();
    if (existing.length) return of(existing);

    const token = localStorage.getItem('token') || this.api.token;
    const roleId = this.getRoleId();
    if (!token || !roleId) return of([]);

    return new Observable<MenuNode[]>(subscriber => {
      this.api.get(this.urls.getUserMenu(), { RoleId: roleId }).subscribe({
        next: (res: any) => {
          const menu = Array.isArray(res?.data) ? (res.data as MenuNode[]) : [];
          if (menu.length) this.writeMenuToStorage(menu);
          subscriber.next(menu);
          subscriber.complete();
        },
        error: () => {
          subscriber.next([]);
          subscriber.complete();
        }
      });
    });
  }

  private flattenMenu(menu: MenuNode[]): GlobalSearchResult[] {
    const results: GlobalSearchResult[] = [];

    const walk = (node: MenuNode, parents: string[]) => {
      const title = String(node?.englishName || '').trim();
      const link = String(node?.linkPage || '').trim();
      const hasLink = !!link && link !== '#';
      const breadcrumb = parents.length ? parents.join(' / ') : undefined;

      if (title && hasLink) {
        results.push({
          title,
          link,
          breadcrumb,
          raw: node
        });
      }

      const children = Array.isArray(node?.subMenus) ? node.subMenus : [];
      const nextParents = title ? [...parents, title] : parents;
      for (const child of children) walk(child, nextParents);
    };

    for (const root of menu) walk(root, []);
    return results;
  }

  search(term: string, limit: number = 8): Observable<GlobalSearchResult[]> {
    const q = normalize(term);
    if (!q) return of([]);

    return new Observable<GlobalSearchResult[]>(subscriber => {
      this.ensureMenuLoaded().subscribe({
        next: (menu) => {
          const all = this.flattenMenu(menu);
          const scored = all
            .map(item => {
              const hay = normalize(`${item.title} ${item.breadcrumb || ''} ${item.link}`);
              const idx = hay.indexOf(q);
              const score = idx === -1 ? Number.POSITIVE_INFINITY : idx;
              return { item, score };
            })
            .filter(x => Number.isFinite(x.score))
            .sort((a, b) => a.score - b.score || a.item.title.localeCompare(b.item.title))
            .slice(0, Math.max(1, limit))
            .map(x => x.item);

          subscriber.next(scored);
          subscriber.complete();
        },
        error: () => {
          subscriber.next([]);
          subscriber.complete();
        }
      });
    });
  }
}

