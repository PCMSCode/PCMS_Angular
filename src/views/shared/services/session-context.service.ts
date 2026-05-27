import { Injectable } from '@angular/core';

type AnyRecord = Record<string, any>;

export interface SessionContext {
  createdAt: number;
  ssoLoginRequest?: AnyRecord;
  ssoLoginResponse?: AnyRecord;
  selectedRole?: AnyRecord;
}

const STORAGE_KEY = 'pcms.sessionContext.v1';

function safeJsonParse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class SessionContextService {
  get(): SessionContext | null {
    return safeJsonParse<SessionContext>(sessionStorage.getItem(STORAGE_KEY));
  }

  private set(next: SessionContext): void {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  setSsoLogin(request: AnyRecord, response: AnyRecord): void {
    const existing = this.get() ?? { createdAt: Date.now() };
    this.set({
      ...existing,
      createdAt: existing.createdAt || Date.now(),
      ssoLoginRequest: request,
      ssoLoginResponse: response
    });
  }

  setSelectedRole(role: AnyRecord): void {
    const existing = this.get() ?? { createdAt: Date.now() };
    this.set({
      ...existing,
      createdAt: existing.createdAt || Date.now(),
      selectedRole: role
    });
  }

  getSelectedRole(): AnyRecord | null {
    const fromSession = (this.get()?.selectedRole as AnyRecord) ?? null;
    if (fromSession) return fromSession;

    const rawRoles = safeJsonParse<any>(localStorage.getItem('roles'));
    if (!rawRoles) return null;

    // localStorage may contain either the selected role object or a list of roles
    if (!Array.isArray(rawRoles)) return rawRoles as AnyRecord;

    const roleInfo = safeJsonParse<any>(localStorage.getItem('roleId')) ?? {};
    const desiredRoleId = Number(roleInfo?.roleId ?? 0) || 0;

    const matched = desiredRoleId
      ? rawRoles.find((r: any) => Number(r?.roleId ?? r?.loginUserData?.roleId ?? 0) === desiredRoleId)
      : rawRoles[0];

    return (matched as AnyRecord) ?? null;
  }

  getSelectedRoleIds(): { roleId: number; districtId: number; officeId: number; jCourtId: number } {
    const sessionRole: any = this.getSelectedRole() ?? {};

    const loginUserData: any = sessionRole?.loginUserData;
    const sessionUser: any =
      (Array.isArray(loginUserData) ? loginUserData[0] : loginUserData) ?? sessionRole ?? {};

    const toNumber = (...candidates: any[]): number => {
      for (const c of candidates) {
        if (c === null || c === undefined) continue;
        const s = String(c).trim();
        if (!s) continue;
        const n = Number(s);
        if (Number.isFinite(n) && n !== 0) return n;
      }
      return 0;
    };

    const roleId = toNumber(sessionRole?.roleId, sessionUser?.roleId, sessionUser?.RoleId);
    const districtId = toNumber(sessionUser?.districtId, sessionUser?.DistrictId, sessionRole?.districtId, sessionRole?.DistrictId);
    const officeId = toNumber(sessionUser?.officeId, sessionUser?.OfficeId, sessionRole?.officeId, sessionRole?.OfficeId);
    const jCourtId = toNumber(
      sessionUser?.jCourtId,
      sessionUser?.JCourtId,
      sessionUser?.courtId,
      sessionUser?.CourtId,
      sessionRole?.jCourtId,
      sessionRole?.JCourtId,
      sessionRole?.courtId,
      sessionRole?.CourtId
    );

    return { roleId, districtId, officeId, jCourtId };
  }

  clear(): void {
    sessionStorage.removeItem(STORAGE_KEY);
  }
}
