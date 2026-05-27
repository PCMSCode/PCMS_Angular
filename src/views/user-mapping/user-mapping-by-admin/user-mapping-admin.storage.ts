export interface UserMappingAdminRecord {
  localId: number;
  rssoid: string;
  rUserName: string;
  rDesignationName: string;
  rDepartmentName: string;
  rdob: string;
  rOfficialMail: string;
  rMobile: string;
  rAadhaarId: string;
  roleId: number;
  roleName: string;
  divisionId: number;
  divisionName: string;
  districtId: number;
  districtName: string;
  officeId: number;
  officeName: string;
  designationId: number;
  designationName: string;
  courtId: number;
  courtName: string;
  levelId: number;
  userMapped: number;
  isActive: boolean;
}

const STORAGE_KEY = 'pcms-user-mapping-admin-dummy-data';

const defaultSeedData: UserMappingAdminRecord[] = [];

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && !!window.localStorage;
}

export function getUserMappingAdminRecords(): UserMappingAdminRecord[] {
  if (!canUseStorage()) {
    return [];
  }

  const existingData = window.localStorage.getItem(STORAGE_KEY);
  if (!existingData) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    return [];
  }

  try {
    const parsedData = JSON.parse(existingData);
    return Array.isArray(parsedData) ? parsedData : [];
  } catch {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    return [];
  }
}

export function saveUserMappingAdminRecords(records: UserMappingAdminRecord[]): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function deleteUserMappingAdminRecord(localId: number): UserMappingAdminRecord[] {
  const updatedRecords = getUserMappingAdminRecords().filter((item) => item.localId !== localId);
  saveUserMappingAdminRecords(updatedRecords);
  return updatedRecords;
}

export function upsertUserMappingAdminRecord(record: UserMappingAdminRecord): UserMappingAdminRecord[] {
  const records = getUserMappingAdminRecords();
  const existingIndex = records.findIndex((item) => item.localId === record.localId);

  if (existingIndex > -1) {
    records[existingIndex] = record;
  } else {
    records.unshift(record);
  }

  saveUserMappingAdminRecords(records);
  return records;
}

export function getNextUserMappingAdminId(): number {
  const records = getUserMappingAdminRecords();
  return records.length ? Math.max(...records.map((item) => item.localId || 0)) + 1 : 1;
}
