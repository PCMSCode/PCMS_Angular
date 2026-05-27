import { Injectable } from '@angular/core';
import { environment } from '../../../environment/environment.developement';

@Injectable({
  providedIn: 'root'
})
export class UrlService {

  authUrl: string = environment.authUrl;
  appUrl: string = environment.appUrl;
  masterUrl: string = environment.masterUrl;
  ecUrl: string = environment.ecUrl
  caseUrl: string = environment.caseManagementUrl;
  cctnsUrl: string = environment.cctnsUrl;
  // masterUrl: string = environment.masterUrl;
  // masterUrlWithouOcelet: string = environment.masterUrlWithoutOcelet;
  // caseManagementUrl : string = environment.caseManagementUrl;
  // caseManagementUrl: string = environment.caseManagementUrl;
  // reportUrl: string = environment.reportUrl;

  // hcUrl: string = environment.hcUrl;
  // ecUrl: string = environment.ecUrl;
  // authUrl: string = environment.authUrl;
  // litesUrl : string =environment.litesUrl;

  constructor() { }

  getSSOLoginUrl() {
    return `${this.authUrl}/gateway/SSOAuthNew`;
  }

  getLoginLogs() {
    return `${this.appUrl}/UserLogin/LoginLogs`;
  }

  getLogoutLogs() {
    return `${this.appUrl}/UserLogin/Logout`;
  }


  getUserDetailsFromSSO() {
    return `${this.authUrl}/gateway/SsoProfileDt`
  }



  // ECourt URL's


  searchCaseByCNRECourt(cnr: string) {
    return `${this.ecUrl}/api/EcourtService/GetDetailByCNR/SearchByCnr?CinNo=${cnr}`;
  }



  // AUTH URL's Without Token
  getLevelAuthDropdown() {
    return `${this.authUrl}/gateway/LevelDropdown`
  }

  getRoleAuthDropdownRole() {
    return `${this.authUrl}/gateway/RolesDropdown`
  }

   getRoleAuthDropdown() {
    return `${this.masterUrl}/Roles/GetDropdownNodelOfficer`
  }

  getDivisionAuthDropdown() {
    return `${this.authUrl}/gateway/DivisionsDropdown`
  }


  getDistrictAuthDropdown() {
    return `${this.authUrl}/gateway/DistrictsDropdown`
  }


  getOfficeAuthDropdown() {
    return `${this.authUrl}/gateway/OfficesDropdown`
  }


  getDesignationAuthDropdown() {
    return `${this.authUrl}/gateway/DesignationDropdown`
  }


  getCourtAuthDropdown() {
    return `${this.authUrl}/gateway/CourtNamesDropdown`
  }

  addUserMappingReq() {
    return `${this.authUrl}/gateway/AddEditUserMapReq`
  }




  // MASTER URL's


  getUserMenu() {
    return `${this.masterUrl}/UserLogin/GetUserMenuList`
  }


  addEditUserMenu() {
    return `${this.masterUrl}/MenuMapping/AddEditMenu`
  }

  mapUserBySa() {
    return `${this.masterUrl}/Users/MappedBySA`
  }


  getPermissionMappingList() {
    return `${this.masterUrl}/Users/UserMapReqList`
  }


  getRolesDropdown() {
    return `${this.masterUrl}/Roles/GetDropdown`
  }


  getadminDeptList() {
    return `${this.masterUrl}/AdminDepartment/Get`
  }

  addEditAdminDept() {
    return `${this.masterUrl}/AdminDepartment/AddEdit`
  }

  getAdminDeptDropdown() {
    return `${this.masterUrl}/AdminDepartment/GetDropdown`
  }

  activeDeaciveAdminDept() {
    return `${this.masterUrl}/AdminDepartment/ActiveDeactive`
  }

  getFirDepartmentList() {
    return `${this.masterUrl}/FirDepartment/Get`
  }

  addEditFirDepartment() {
    return `${this.masterUrl}/FirDepartment/AddEdit`
  }

  activeDeactiveFirDepartment() {
    return `${this.masterUrl}/FirDepartment/ActiveDeactive`
  }

  deleteFirDepartmentByDeptID(FIRDeptID: number) {
    return `${this.masterUrl}/FirDepartment/Delete?FIRDeptID=${FIRDeptID}`
  }

  getFirDepartmentcaseList(FIRDeptID: number) {
    return `${this.masterUrl}/FirDepartment/GetDropdown`
  }
  
  getOfficeList() {
    return `${this.masterUrl}/Offices/Get`
  }

  getOfficeDropdown() {
    return `${this.masterUrl}/Offices/GetDropdown`
  }

  getOfficeDropdownByUnitId(unitId: number) {
    return `${this.masterUrl}/Offices/GetDropdown?UnitId=${unitId}`
  }

  addEditOffice() {
    return `${this.masterUrl}/Offices/AddEdit`
  }

  activeDeactiveOffice() {
    return `${this.masterUrl}/Offices/ActiveDeactive`
  }

  getDivisionListRajMaster() {
    return `${this.masterUrl}/State/DivisionsList`
  }

  getDivisionDropdown() {
    return `${this.masterUrl}/State/GetDivisions`
  }


  getDesignationList() {
    return `${this.masterUrl}/Designation/Get`
  }

  getDesignationDropDown() {
    return `${this.masterUrl}/Designation/GetDropdown`
  }


  getDesignationRajMasterDropDown() {
    return `${this.masterUrl}/Designation/GetDropdownRaj`
  }


  addEditDesignation() {
    return `${this.masterUrl}/Designation/AddEdit`
  }

  activeDeactiveDesignation() {
    return `${this.masterUrl}/Designation/ActiveDeactive`
  }

  getDistrictListRajMaster() {
    return `${this.masterUrl}/State/DistrictsList`
  }

  getDistrictDropDown() {
    return `${this.masterUrl}/State/GetDistricts`
  }

  getStateDropDown() {
    return `${this.masterUrl}/State/Get`
  }

  getCourtTypesList() {
    return `${this.masterUrl}/CourtTypes/Get`
  }

  getCourtTypesDropdown() {
    return `${this.masterUrl}/CourtTypes/GetDropdown`
  }

  activeDeactiveCourtType() {
    return `${this.masterUrl}/CourtTypes/ActiveDeactive`
  }

  addEditCourtType() {
    return `${this.masterUrl}/CourtTypes/AddEdit`
  }

  getCourtsList() {
    return `${this.masterUrl}/CourtNames/GetList`
  }

  activeDeactiveCourt() {
    return `${this.masterUrl}/CourtNames/ActiveDeactive`
  }

  addEditCourt() {
    return `${this.masterUrl}/CourtNames/AddEdit`
  }

  getCourtDropdown() {
    return `${this.masterUrl}/CourtNames/GetDropdown`
  }

  getPoliceRangeList() {
    return `${this.masterUrl}/PoliceThana/GetPRange`
  }


  getPoliceRangeDropdown() {
    return `${this.masterUrl}/PoliceThana/PRangeDropdown`
  }

  getPoliceDistrictList() {
    return `${this.masterUrl}/PoliceThana/GetPDistrict`
  }


  getPoliceDistrictDropdown() {
    return `${this.masterUrl}/PoliceThana/PDistrictDropdown`
  }

  getPoliceCircleList() {
    return `${this.masterUrl}/PoliceThana/GetPCircle`
  }


  getPoliceCircleDropdown() {
    return `${this.masterUrl}/PoliceThana/PCircleDropdown`
  }

  getPoliceStationList() {
    return `${this.masterUrl}/PoliceThana/GetPStation`
  }


  getPoliceStationDropdown() {
    return `${this.masterUrl}/PoliceThana/PStationDropdown`
  }

  addEditPoliceStation() {
    return `${this.masterUrl}/PoliceThana/AddEditPS`
  }

  activeDeactivePoliceStation(id: number | string) {
    return `${this.masterUrl}/PoliceThana/ActiveDeactivePS?PsId=${id}`
  } 

  // activeDeactivePoliceStation() {
  //   return `${this.masterUrl}/PoliceThana/ActiveDeactivePStation`
  // }


  getLevelList() {
    return `${this.masterUrl}/Level/Get`
  }


  getLevelDropdown() {
    return `${this.masterUrl}/Level/Dropdown`
  }


  addEditLevel() {
    return `${this.masterUrl}/Level/AddEdit`
  }


  activeDeactiveLevel() {
    return `${this.masterUrl}/Level/ActiveDeactive`
  }


  getCrimeClassificationList() {
    return `${this.masterUrl}/CrimeClassification/Get`
  }


  getCrimeClassificationDropdown() {
    return `${this.masterUrl}/CrimeClassification/Dropdown`
  }

  addEditCrimeClassification() {
    return `${this.masterUrl}/CrimeClassification/AddEdit`
  }


  activeDeactiveCrimeClassification() {
    return `${this.masterUrl}/CrimeClassification/ActiveDeactive`
  }


  getCrimeActList() {
    return `${this.masterUrl}/CrimeAct/Get`
  }


  getCrimeActDropdown() {
    return `${this.masterUrl}/CrimeAct/Dropdown`
  }

  addEditCrimeAct() {
    return `${this.masterUrl}/CrimeAct/AddEdit`
  }
  activeDeactiveCrimeAct() {
    return `${this.masterUrl}/CrimeAct/ActiveDeactive`
  }
  getCrimeSubActList() {
    return `${this.masterUrl}/CrimeSubAct/Get`
  }
  getCrimeSubActDropdown() {
    return `${this.masterUrl}/CrimeSubAct/Dropdown`
  }
  addEditSubCrimeAct() {
    return `${this.masterUrl}/CrimeSubAct/AddEdit`
  }
  activeDeactiveSubCrimeAct() {
    return `${this.masterUrl}/CrimeSubAct/ActiveDeactive`
  }
  getFirStatusList() {
    return `${this.masterUrl}/FirStatus/Get`
  }
  getFirStatusDropdown() {
    return `${this.masterUrl}/FirStatus/Dropdown`
  }
  addEditFirStatus() {
    return `${this.masterUrl}/FirStatus/AddEdit`
  }
  activeDeactiveFirStatus() {
    return `${this.masterUrl}/FirStatus/ActiveDeactive`
  }
  // Nodel Officer Details  // Start// 
  getNodalOfficer() {
    return `${this.masterUrl}/NodalOfficer/Get`
  }
  getNodalOfficerDropdown() {
    return `${this.masterUrl}/NodalOfficer/GetDropdown`
  }
  addEditNodalOfficer() {
    return `${this.masterUrl}/NodalOfficer/AddEdit`
  }
  activeDeactiveNodalOfficer() {
    return `${this.masterUrl}/NodalOfficer/ActiveDeactive`
  }
  // Nodel Officer Details  // End // 

  // Register Complaint (No FIR logged) // Start// 

  AddEditPersonAgainst() {
    return `${this.caseUrl}/ComplaintRegister/AddEditPersonAgainst`
  }
  DeletePersonAgainst(id: number | string) {
    return `${this.caseUrl}/ComplaintRegister/DeletePersonAgainst?PersonAgainstId=${id}`
  }
  //Final Save Complaint //  
  saveComplaint() {
    return `${this.caseUrl}/ComplaintRegister/AddEditComplaint`
  }

  DierRegistrationsEditOffence() {
    return `${this.caseUrl}/DierRegistrations/AddEditOffence`
  }
  DeleteDierOffence(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/DeleteOffence?offenceClassifId=${id}`
  }
  // Case management Url's
  getCaseList() {
    return `${this.caseUrl}/DierRegistrations/DierList`
  }
  regCaseIdentification() {
    return `${this.caseUrl}/DierRegistrations/AddEditDierSteps1`
  }
  regChargeSheet() {
    return `${this.caseUrl}/DierRegistrations/AddEditDierSteps2`
  }
  regCaseParties() {
    return `${this.caseUrl}/DierRegistrations/AddEditDierSteps3`
  }
  submitReviewCase() {
    return `${this.caseUrl}/DierRegistrations/AddEditDierSteps4`
  }
  addFirChargeSheetAdhikari() {
    return `${this.caseUrl}/DierRegistrations/AddEditInvestigation`
  }
  getChargeSheetAdhikariList(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/GetInvestigation?InvestGroupNo=${id}`
  }
  deleteChargeSheetAdhikari(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/DeleteInvestigation?InvestId=${id}`
  }
  addEditCaseAccused() {
    return `${this.caseUrl}/DierRegistrations/AddEditAccused`
  }
  getCaseAccusedList(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/GetAccused?AccusedGroupNo=${id}`
  }
  deleteCaseAccused(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/DeleteAccused?AccusedId=${id}`
  }
  addEditCaseVictimWitness() {
    return `${this.caseUrl}/DierRegistrations/AddEditVictimWitness`
  }
  getCaseVictimWitnessList(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/GetVictimWitness?GroupNo=${id}`
  }
  deleteCaseVictimWitness(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/DeleteVictimWitness?Id=${id}`
  }


  addEditClassificationOffence() {
    return `${this.caseUrl}/DierRegistrations/AddEditOffence`
  }


  getClassificationOffence(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/GetOffence?OffenceClassifGroupNo=${id}`
  }


  deleteClassificationOffence(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/DeleteOffence?OffenceClassifId=${id}`
  }

  GetComplaintDetailsList() {
    return `${this.caseUrl}/ComplaintRegister/ComplaintList`
  }

  // GetComplaintDetailsList(reqParam: any){
  //   return `${this.caseUrl}/ComplaintRegister/GetComplaintList?pageNo=${reqParam.pageNo}&pageSize=${reqParam.pageSize}&sortBy=${reqParam.sortBy}&isSortByDesc=${reqParam.isSortByDesc}`;
  // }

  GetCaseDecisionlist() {
    return `${this.masterUrl}/CaseDecisionType/GetType`
  }

  addEditDecision() {
    return `${this.masterUrl}/CaseDecisionType/AddEditType`
  }

  activeDeactiveDecisionlist() {
    return `${this.masterUrl}/CaseDecisionType/ActiveDeactiveType`
  }

  getDecisionTypeDropDownlist() {
    return `${this.masterUrl}/CaseDecisionType/GetTypeDropdown`
  }

  addEditDecisionReason() {
    return `${this.masterUrl}/CaseDecisionReason/AddEditReason`
  }

  getGetReasonList() {
    return `${this.masterUrl}/CaseDecisionReason/GetReason`
  }
  activeDeactivedecisionReason() {
    return `${this.masterUrl}/CaseDecisionReason/ActiveDeactiveReason`
  }

  searchCctns() {
    return `${this.masterUrl}/CaseDecisionReason/ActiveDeactiveReason`
  }

  getPoliceStationDropdownall() {
    return `${this.masterUrl}/PoliceThana/AllPStationDropdown`
  }

  // GetOffenceListByComplaintId(id: number) {
  //   return `${this.caseUrl}/ComplaintRegister/GetOffenceListByComplaintId?ComplaintRegId=${id}`;
  // }

  GetOffenceListByComplaintId(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/GetOffence?OffenceClassifGroupNo=${id}`
  }


  GetPersonListByComplaintId(id: number) {
    return `${this.caseUrl}/ComplaintRegister/GetPersonAgainst?ComplaintRegId=${id}`;
  }

  getFileUrl(filename: string) {
    return `${this.caseUrl}/${filename}`;
  }

  getMasterFileUrl(filename: string) {
    return `${this.masterUrl}/${filename}`;
  }

  GetDisposalDetailsList() {
    return `${this.caseUrl}/DierRegistrations/DisposalList`
  }

  GetDisposalByDierId() {
    return `${this.caseUrl}/DierRegistrations/GetDisposalByDierId`
  }

  getReasonDropdown(id: number) {
    return `${this.masterUrl}/CaseDecisionReason/GetReasonDropdown?DecisionTypeId=${id}`;
  }

  DeleteSentence(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/DeleteSentence?sentenceId=${id}`
  }

  AddEditSentence() {
    return `${this.caseUrl}/DierRegistrations/AddEditSentence`
  }
  AddEditWitnessAttendances() {
    return `${this.caseUrl}/DierRegistrations/AddEditWitnessAttendances`
  }
  GetWitnessesAttendance() {
    return `${this.caseUrl}/DierRegistrations/GetWitnessesAttendance`
  }

  DeleteWitnessAttendances(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/DeleteWitnessAttendances?id=${id}`
  }
  AddEditAppealRegister() {
    return `${this.caseUrl}/DierRegistrations/AddEditAppealRegister`
  }
  GetAppealRegisterList() {
    return `${this.caseUrl}/DierRegistrations/AppealRegisterList`
  }

  DeleteAppealRegister(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/DeleteAppealRegister?id=${id}`
  }

  AddeditDiersubmitRegister() {
    return `${this.caseUrl}/DierRegistrations/AddEditDierDisposalSteps5`
  }

  getDesignationByRoleIdDropdown() {
    return `${this.authUrl}/gateway/DesignationByRoleIdDropdown`
  }
  getOfficesByDistrictIdDropdown() {
    return `${this.authUrl}/gateway/OfficesByDistrictIdDropdown`
  }
  getCourtNamesByOfficeIdDropdown() {
    return `${this.authUrl}/gateway/CourtNamesByOfficeIdDropdown`
  }
  AddEditPerformanceEvaluationRegister() {
    return `${this.caseUrl}/DierRegistrations/AddEditPerfEvalReg`
  }

  GetPerfEvalReg() {
    return `${this.caseUrl}/DierRegistrations/GetPerfEvalReg`
  }

  GetPerfEvalRegByDierId() {
    return `${this.caseUrl}/DierRegistrations/GetPerfEvalRegByDierId`
  }

  DeletePerfEvalReg(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/DeletePerfEvalReg?PerfEvalRegId=${id}`
  }
  GetDisposalDierList() {
    return `${this.caseUrl}/DierRegistrations/FinalDisposalDierList`
  }
  GetSentencebyidList() {
    return `${this.caseUrl}/DierRegistrations/GetSentence`
  }

  searchCaseByCctnslive(thanaId: string | number, firNo: string | number, firYear: string | number) {
    return `${this.cctnsUrl}/api/CCTNSService/GetFIRDetails/FIRDetails?PSCode=${thanaId}&FIRNum=${firNo}&FIRYear=${firYear}`;
  }

  addUsersMappingsReq() {
   return `${this.masterUrl}/Users/AddEditMapReq`
  }

  DeleteandRejectUsers(id: number | string, reqUserId?: number | string) {
    const req = reqUserId === undefined || reqUserId === null || reqUserId === '' ? '' : `&ReqUserId=${reqUserId}`;
    return `${this.masterUrl}/Users/RejectUsers?RId=${id}${req}`
  }
  
  getMenulist() { 
    return `${this.masterUrl}/Menu/GetRoleMenuMapping`
  }

  GetMenuMapByRoleID(id: number | string) {
    return `${this.masterUrl}/MenuMapping/GetMenuMapByRole?RoleId=${id}`
  } 

  ActiveDeactiveMapReqUser() {
    return `${this.masterUrl}/Users/ActiveDeactiveMapReqUser`
  }

  getMapReqMappingListbySSOID() {
    return `${this.masterUrl}/Users/UserMapReqSSOID`
  }

  activeDeactivecomplaint(id: number | string) {
    return `${this.caseUrl}/ComplaintRegister/ActiveDeactive?ComplaintRegId=${id}`
  } 

  activeDeactiveDierlist(id: number | string) {
    return `${this.caseUrl}/DierRegistrations/ActiveDeactive?DirRegId=${id}`
  } 

  
 
}

