const ApiPrefix = 'api';

export const API = {
  //User dropdown
  GetDropdownForUsers: `${ApiPrefix}/User/DropdownForUsers`, // get

  // Financial Year
  GetAllFiscalYear: `${ApiPrefix}/FinancialYear/GetAll?`, // get
  AddFiscalYear: `${ApiPrefix}/FinancialYear/Add`, // post
  UpdateFiscalYear: `${ApiPrefix}/FinancialYear/Update`, // update
  GetSingleFiscalYear: `${ApiPrefix}/FinancialYear/Get/`, // get single
  fiscaldropdownyear: `${ApiPrefix}/FinancialYear/DropdownForFinancialYears`, // get
  DeleteFiscalYear: `${ApiPrefix}/FinancialYear/Delete`, // delete
  IsActive: `${ApiPrefix}/FinancialYear/CanActiveFinancialYear`, // get
  GlCode: `${ApiPrefix}/ChartofAccount/GetByGLCode`, //get
  GetLastYear: `${ApiPrefix}/FinancialYear/GetLastFinancialYear`, // get
  GetAllRetaindedGL: `${ApiPrefix}/FinancialYear/GetAllRetainedGL`, // get

  //weekend api
  AddWeekend: `${ApiPrefix}/WeekEnd/Add`, //add
  getallWeekend: `${ApiPrefix}/WeekEnd/GetAll?`, //getall
  getupdateWeekend: `${ApiPrefix}/WeekEnd/Update`, //update
  getupDeleteWeekend: `${ApiPrefix}/WeekEnd/Delete`, //delete
  getByIdeWeekend: `${ApiPrefix}/WeekEnd/Get`, //Get By Id

  //branch api
  getDeleteBranch: `${ApiPrefix}/Branch/Delete`, //delete

  //GL setup API
  GetDropdownForAccTypes: `${ApiPrefix}/ChartOfParentAccount/DropdownForAccTypes`, // get
  GetSetupDateOfParentGL: `${ApiPrefix}/ValidTransactionDate/GetValidTransactionDate`, // get
  GetAllChartOfParentAccount: `${ApiPrefix}/ChartOfParentAccount/GetAll`, // get
  GetChartOfParentAccountTree: `${ApiPrefix}/ChartOfParentAccount/GetChartOfParentAccountTree`, // get
  GetParentGlById: `${ApiPrefix}/ChartOfParentAccount/Get`, // get
  ChartOfParentAccountGetByGLCodeAndTypeId: `${ApiPrefix}/ChartOfParentAccount/GetByGLCodeAndTypeId`, // get
  AddChartOfParentAccount: `${ApiPrefix}/ChartOfParentAccount/Add`,
  DeleteChartOfParentAccount: `${ApiPrefix}/ChartOfParentAccount/Delete`,
  UpdateChartOfParentAccount: `${ApiPrefix}/ChartOfParentAccount/Update`,

  //Sub GL API
  GetDropdownForCFSParentDetails: `${ApiPrefix}/CFSParentDetails/GetDropdownForCFSParentDetails`,
  GetActualSubGLCode: `${ApiPrefix}/ChartofAccount/GetActualSubGLCode/`,
  AddChartofAccount: `${ApiPrefix}/ChartofAccount/Add`,
  GetAllChartofAccount: `${ApiPrefix}/ChartofAccount/GetAll`, // get
  DeleteChartofAccount: `${ApiPrefix}/ChartofAccount/Delete`,
  GetChartOfAccountById: `${ApiPrefix}/ChartofAccount/Get`, // get
  UpdateChartOfAccount: `${ApiPrefix}/ChartofAccount/Update`,

  // Holiday Setup API
  GetAllHolidayYear: `${ApiPrefix}/YearlyHoliday/GetAll?`, // get
  GetSingleHolidayYear: `${ApiPrefix}/YearlyHoliday/Get/`, // get by id
  UpdateHolidayYear: `${ApiPrefix}/YearlyHoliday/Update`, // put
  AddHolidayYear: `${ApiPrefix}/YearlyHoliday/Add`, // put
  DeleteHolidayYear: `${ApiPrefix}/YearlyHoliday/Delete`, // delete

  GetHolidayYearById: `${ApiPrefix}/YearlyHoliday/GetByFinancialYearId/`, // get by id

  //Currency setup Api
  AddCurrency: `${ApiPrefix}/CurrencyInformation/Add`,
  getallCurrency: `${ApiPrefix}/CurrencyInformation/GetAll?`,
  getupdateCurrency: `${ApiPrefix}/CurrencyInformation/Update`, //update
  getDeleteCurrency: `${ApiPrefix}/CurrencyInformation/Delete`, //delete
  basecurrency: `${ApiPrefix}/CurrencyInformation/CanCovertToBaseCurrency`,

  //Currency Rate Api
  AddCurrencyRate: `${ApiPrefix}/CurrencyRateRateInformation/Add`,
  currencydropdownyear: `${ApiPrefix}/CurrencyInformation/GetDropdownForCurrency`, // get  dropdown
  getallCurrencyRate: `${ApiPrefix}/CurrencyRateRateInformation/GetAll?`, //get all
  validDateCurrencyRate: `${ApiPrefix}/ValidTransactionDate/GetValidTransactionDate`,
  // getupdateCurrencyRate: `${ApiPrefix}/CurrencyRateRateInformation/Update`, //update

  //GL setup API
  GetBranchesByCompanyId: `${ApiPrefix}/Branch/DropdownForBranchesByCompanyId`,
  GetBranchesByGLId: `${ApiPrefix}/Branch/GetUnmappedBranches`, // get
  GetValidTransactionDate: `${ApiPrefix}/ValidTransactionDate/GetValidTransactionDate`,
  GetByGLCodeForGLMapping: `${ApiPrefix}/ChartofAccount/GetByGLCodeForGLMapping`, // get

  AddGlCodeMapping: `${ApiPrefix}/ChartofAccount/GLCodeMappingAdd`,

  //policy add api
  AddPolicy: `${ApiPrefix}/PolicyRule/Add`,
  getallbarnchwisePolicy: `${ApiPrefix}/PolicyRule/GetAll?`,
  getPolicyId: `${ApiPrefix}/PolicyRule/Get`, //update
  getDeletePolicy: `${ApiPrefix}/PolicyRule/Delete`, //delete
  Branchdropdownyear: `${ApiPrefix}/Branch/DropdownForBranchesByCompanyId`, // get
  getupdatePolicy: `${ApiPrefix}/PolicyRule/Update`, //update
  policyDropdown: `${ApiPrefix}/PolicyRule/DropdownForPolicyRule`,

  //chart of accounting tree list
  GetChartOfAccountTree: `${ApiPrefix}/ChartofAccount/GetChartOfAccountTree`,
  GetChartOfAccount_subGL: `${ApiPrefix}/ChartofAccount/GetChartOfAccounts`,
  GetChartOfAccountForSearching: `${ApiPrefix}/ChartofAccount/ChartOfAccountForSearching`,
  DropdownForAccount: `${ApiPrefix}/ChartofAccount/DropdownForAccountCategory`,

  //ADD CashFlow Parent Details
  AddCashFlowParentDetails: `${ApiPrefix}/CFSParentDetails/Add`,
  UpdateCashFlowParentDetails: `${ApiPrefix}/CFSParentDetails/Update`,
  GetAllCSFParentDetails: `${ApiPrefix}/CFSParentDetails/GetAll?`,
  GetOneCFSParentDetail: `${ApiPrefix}/CFSParentDetails/Get`,
  DeleteOneCFSParentDetail: `${ApiPrefix}/CFSParentDetails/Delete`,

  //Cash Flow Statement
  GetAllCaptions: `${ApiPrefix}/CashFlowCaption/GetAll`,
  AddCaptions: `${ApiPrefix}/CashFlowCaption/Add`,
  UpdateCaptions: `${ApiPrefix}/CashFlowCaption/Update`,
  DeleteCaptions: `${ApiPrefix}/CashFlowCaption/Delete`,
  GetCaptionParent: `${ApiPrefix}/CashFlowCaption/DropdownForCashFlowCaptions`,

  //CFS-COA Map
  AddMappedCOA_CFS: `${ApiPrefix}/CaptionAndChartOfAccountMap/Add`,
  GetMappedCOA_CFS: `${ApiPrefix}/CaptionAndChartOfAccountMap/GetCashFlowCaptionsMappedData`,

  // Transaction
  GetPeriodID: `${ApiPrefix}/Period/periodByTransDate`,
  AddTransaction: `${ApiPrefix}/Transaction/Add`,
  create_voucher_attachment__url: `${ApiPrefix}/Transaction/AddVoucherAttachments`,
  update_voucher_attachment__url: `${ApiPrefix}/Transaction/UpdateVoucherAttachments`,
  GetAllTransaction: `${ApiPrefix}/Transaction/GetAll?`,
  GetAllReviewTransaction: `${ApiPrefix}/Transaction/GetAllReviewList?`,
  PostTransaction: `${ApiPrefix}/Transaction/VoucherPosting`,
  UpdateTransaction: `${ApiPrefix}/Transaction/UpdatePostedVoucher`,
  FinancialDateTransaction: `${ApiPrefix}/FinancialYear/GetFinancialYearInfo`,
  GetPostedList: `${ApiPrefix}/Transaction/GetAllPostedVoucher?`,
  GetTransactionNo: `${ApiPrefix}/Transaction/GetVoucherByTransactionNo`,
  // get_dropdown_for_voucher_category: `${ApiPrefix}/Transaction/DropdownForVoucherCategories`,
  get_requisition_dropdown__url: `${ApiPrefix}/Requisition/DropdownForApprovedRequisition`,
  // pre-posting
  GET_PREPOSTING_TRANSACTION_BY_ID_API: `${ApiPrefix}/Transaction/GetPrePostingTransaction/`,
  delete_transaction_by_id__url: `${ApiPrefix}/Transaction/DeleteUnPostedVoucher`,

  //template of transaction
  DropDownListAccountingTemplate: `${ApiPrefix}/AccountingTemplate/DropdownForAccTemplate`,
  GetAccountingTemplateById: `${ApiPrefix}/AccountingTemplate/GetByAccTemplateId?`,
  GetPrePostingTransactionById: `${ApiPrefix}/Transaction/GetPrePostingTransaction`, //update
  AddAccountingTemplate: `${ApiPrefix}/AccountingTemplate/Add`,
  UpdateAccountingTemplate: `${ApiPrefix}/AccountingTemplate/Update`,
  AddVoucherReview: `${ApiPrefix}/Transaction/ReviewVoucher`,
  GetPostedTransactionById: `${ApiPrefix}/Transaction/GetPostedTransaction`,
  DeleteUnPostedVoucherById: `${ApiPrefix}/Transaction/DeleteUnPostedVoucher`,
  GetModuleWiseTransaction: `${ApiPrefix}/Transaction/GetModuleWiseTransactionById`,
  ModuleWiseTransactionUpdate: `${ApiPrefix}/Transaction/ModuleWiseTransactionUpdate`,
  ModuleWiseTransactionReport: `${ApiPrefix}/Transaction/GetModuleWiseTransaction`,
  // All Export API - POST

  //-------------------------------- All Export API - POST --------------------------------

  BranchExport: `${ApiPrefix}/Branch/ExportExcel`,

  CurrencyExport: `${ApiPrefix}/CurrencyInformation/ExportExcel`,

  CurrencyRateExport: `${ApiPrefix}/CurrencyRateRateInformation/ExportExcel`,

  FinancialExport: `${ApiPrefix}/FinancialYear/ExportExcel`,

  AllTransactionExport: `${ApiPrefix}/Transaction/GetAllTransactionExportExcel`,
  AllReviewExport: `${ApiPrefix}/Transaction/GetAllReviewExportExcel`,
  PostedVoucherExport: `${ApiPrefix}/Transaction/PostedVoucherExportExcel`,

  WeekendExport: `${ApiPrefix}/WeekEnd/ExportExcel`,

  HolidayExport: `${ApiPrefix}/YearlyHoliday/ExportExcel`,

  PolicyExport: `${ApiPrefix}/PolicyRule/ExportExcel`,

  CashFlowExport: `${ApiPrefix}/CFSParentDetails/ExportExcel`,

  //-------------------------------- Report --------------------------------

  //cash flow report
  GetCashFlowReport: `${ApiPrefix}/Report/CashFlow`,

  // trail balance report
  GetTrailBalance: `${ApiPrefix}/Report/TrialBalance`,
  GetTrailBalanceDetails: `${ApiPrefix}/Report/TrialBalanceDetails`,
  GetIncomeStatementReport: `${ApiPrefix}/Report/IncomeStatement`,
  GetBalanceSheetReport: `${ApiPrefix}/Report/BalanceSheet`,
  // GetTransactionReport: `${ApiPrefix}/Report/Transaction`,
  GetTransactionReport: `${ApiPrefix}/Transaction/GetModuleWiseTransactionDetails`,

  // ledger report
  GetLedgerReports: `${ApiPrefix}/Report/Ledger`,
  GetLedgerReportSummary: `${ApiPrefix}/Report/LedgerSummary`,

  //Customer Ledger Report
  GetCustomerLedgerReport: `${ApiPrefix}/Report/CustomerPostedInvoiceLedger`,

  //Supplier Ledger Report
  GetSupplierLedgerReport: `${ApiPrefix}/Report/SupplierPostedInvoiceLedger`,

  //Bank Ledger Report
  GetBankLedgerReport: `${ApiPrefix}/Report/BankPostedInvoiceLedger`,

  //-------------------------------- Periodical Process --------------------------------
  GetDayOpenClose: `${ApiPrefix}/ValidTransactionDate/GetDayOpenClose?`, // get
  PostDayOpenClose: `${ApiPrefix}/ValidTransactionDate/DayOpenClose`,
  GetAllOpenCloseDate: `${ApiPrefix}/ValidTransactionDate/GetAllTransactionDates`,
  // POST_PREPOSTING_YEAR_CLOSING_API: `${ApiPrefix}/Transaction/PrePostingForYearClosing`,
  CALC_YEAR_CLOSE: `${ApiPrefix}/Transaction/CalculateYearClose`,
  CONF_YEAR_CLOSE: `${ApiPrefix}/Transaction/ConfirmYearClose`,

  //-------------------------------- ota integration --------------------------------
  GET_ALL_MAPPING_API: `${ApiPrefix}/Mapping/GetAll?`, // get api for [common, supplier, chart-of-parent-account]
  ADD_VOUCHER_PARTICULAR_GL_MAP_API: `${ApiPrefix}/Mapping/AddMap`,
  ADD_PARTICULAR_GL_CREATE_AND_MAP_API: `${ApiPrefix}/Mapping/Add`,
  DEL_VOUCHER_PARTICULAR_GL_MAP_API: `${ApiPrefix}/Mapping/Delete`,
  UPDATE_VOUCHER_PARTICULAR_GL_MAP_API: `${ApiPrefix}/Mapping/UpdateMap`,
  ALL_INTEGRATED_DATA: `${ApiPrefix}/Mapping/GetIntegratedData`,

  // common coa
  COMMON_COA_MAP_EXPORT_API: `${ApiPrefix}/`, // get
  // supplier coa
  SUPPLIER_COA_MAP_EXPORT_API: `${ApiPrefix}/`, // get
  // voucher wise particular map
  GET_VOUCHER_WISE_PARTICULAR_MAP_API: `${ApiPrefix}/Mapping/GetAllVoucherTypeandParticularMap?`, // get
  VOUCHER_WISE_PARTICULAR_MAP_EXPORT_API: `${ApiPrefix}/`, // get
  // chart of parent account map
  CHART_OF_PARENT_ACCOUNT_MAP_EXPORT_API: `${ApiPrefix}/`, // get
  // map dropdowns
  DROPDOWN_FOR_OPERATIONS_MAP_API: `${ApiPrefix}/Mapping/DropdownForOperations`,
  DROPDOWN_FOR_VOUCHER_PARTICULARS_MAP_API: `${ApiPrefix}/Mapping/DropdownForVoucherParticulars`,
  DROPDOWN_FOR_VOUCHER_TYPES_MAP_API: `${ApiPrefix}/Mapping/DropdownForVoucherTypes`,
  GET_CPA_PARTICULAR_API: `${ApiPrefix}/Mapping/GetChartOfParentAccountAndParticular`,

  //-------------------------------- cheque management --------------------------------

  //Bank Info
  ADD_BANK: `${ApiPrefix}/Bank/Add`,
  BANK_LIST: `${ApiPrefix}/Bank/GetAll`,
  UPDATE_BANK: `${ApiPrefix}/Bank/Update`,
  DEL_BANK: `${ApiPrefix}/Bank/Delete`,
  DROPDOWN_BANK: `${ApiPrefix}/Bank/DropdownForBank`,
  EXCEL_BANK: `${ApiPrefix}/Bank/ExportExcel`,

  //-------------------------------- Bank Account --------------------------------
  ADD_BANK_ACCOUNT: `${ApiPrefix}/BankAccount/Add`,
  BANK_ACCOUNT_LIST: `${ApiPrefix}/BankAccount/GetAll`,
  BANK_ACCOUNT_ID: `${ApiPrefix}/BankAccount/Get`,
  UPDATE_BANK_ACCOUNT: `${ApiPrefix}/BankAccount/Update`,
  DEL_BANK_ACCOUNT: `${ApiPrefix}/BankAccount/Delete`,
  DROPDOWN_ACCOUNT_TYPES: `${ApiPrefix}/BankAccount/DropdownForBankAccountTypes`,
  DROPDOWN_ACCOUNT: `${ApiPrefix}/BankAccount/DropdownForBankAccount`,
  EXCEL_ACCOUNT: `${ApiPrefix}/BankAccount/ExportExcel`,

  //-------------------------------- Bank Branch --------------------------------
  ADD_BANK_BRANCH: `${ApiPrefix}/BankBranch/Add`,
  BANK_BRANCH_LIST: `${ApiPrefix}/BankBranch/GetAll`,
  BANK_BRANCH_ID: `${ApiPrefix}/BankBranch/Get`,
  UPDATE_BANK_BRANCH: `${ApiPrefix}/BankBranch/Update`,
  DEL_BANK_BRANCH: `${ApiPrefix}/BankBranch/Delete`,
  DROPDOWN_BANK_BRANCH: `${ApiPrefix}/BankBranch/DropdownForBankBranch`,
  EXCEL_BRANCH: `${ApiPrefix}/BankBranch/ExportExcel`,

  //-------------------------------- Subsidiary GL --------------------------------
  ADD_CHEQUE: `${ApiPrefix}/ChequeManagement/Add`,
  UPDATE_CHEQUE: `${ApiPrefix}/ChequeManagement/Update`,
  UPDATE_CHEQUE_STATUS: `${ApiPrefix}/ChequeManagement/StatusUpdate`,
  CHEQUE_LIST: `${ApiPrefix}/ChequeManagement/GetAll`,
  DROPDOWN_CHEQUE_STATUS: `${ApiPrefix}/ChequeManagement/DropdownForChequeStatus`,

  //-------------------------------- OTA integration --------------------------------

  //operation
  ADD_OPERATION: `${ApiPrefix}/Operation/Add`,
  OPERATION_LIST: `${ApiPrefix}/Operation/GetAll`,
  UPDATE_OPERATION: `${ApiPrefix}/Operation/Update`,
  DEL_OPERATION: `${ApiPrefix}/Operation/Delete`,
  DROPDOWN_OPERATION: `${ApiPrefix}/Operation/DropdownForOperations`,

  //Voucher Type
  ADD_VOUCHER_TYPE: `${ApiPrefix}/VoucherType/Add`,
  VOUCHER_TYPE_LIST: `${ApiPrefix}/VoucherType/GetAll`,
  UPDATE_VOUCHER_TYPE: `${ApiPrefix}/VoucherType/Update`,
  DEL_VOUCHER_TYPE: `${ApiPrefix}/VoucherType/Delete`,
  DROPDOWN_VOUCHER_TYPE: `${ApiPrefix}/VoucherType/DropdownForVoucherTypes`,

  // Voucher Particular
  ADD_VOUCHER_PARTICULAR: `${ApiPrefix}/VoucherParticular/Add`,
  VOUCHER_PARTICULAR_LIST: `${ApiPrefix}/VoucherParticular/GetAll`,
  UPDATE_VOUCHER_PARTICULAR: `${ApiPrefix}/VoucherParticular/Update`,
  DEL_VOUCHER_PARTICULAR: `${ApiPrefix}/VoucherParticular/Delete`,
  DROPDOWN_VOUCHER_PARTICULAR: `${ApiPrefix}/VoucherParticular/DropdownForVoucherParticular`,

  // Voucher Type Particular Map
  ADD_VOUCHER_TYPE_PARTICULAR: `${ApiPrefix}/VoucherTypeAndParticularMap/Add`,
  VOUCHER_TYPE_PARTICULAR_LIST: `${ApiPrefix}/VoucherTypeAndParticularMap/GetAll`,
  UPDATE_VOUCHER_TYPE_PARTICULAR: `${ApiPrefix}/VoucherTypeAndParticularMap/Update`,
  DEL_VOUCHER_TYPE_PARTICULAR: `${ApiPrefix}/VoucherTypeAndParticularMap/Delete`,

  // Particular wise GL Map
  PARTICULAR_WISE_GL: `${ApiPrefix}/ChartOfAccountAndParticularMap/GetChartOfAccountAndParticularMap`,
  ADD_PARTICULAR_WISE_GL: `${ApiPrefix}/ChartOfAccountAndParticularMap/AddMap`,

  //-------------------------------- Central Configuration --------------------------------

  //User Branch
  ADD_USER_BRANCH_LIST: `${ApiPrefix}/UserBranch/Add`,
  USER_BRANCH_LIST: `${ApiPrefix}/UserBranch/GetAll`,
  DEL_USER_BRANCH_LIST: `${ApiPrefix}/UserBranch/Delete`,
  UPDATE_USER_BRANCH_LIST: `${ApiPrefix}/UserBranch/Update`,
  //-posting-key
  get_all_posting_key__api: `${ApiPrefix}/PostingKey/GetAll`,
  create_posting_key__api: `${ApiPrefix}/PostingKey/Add`,
  update_posting_key__api: `${ApiPrefix}/PostingKey/Update`,
  get_posting_key__api: `${ApiPrefix}/PostingKey/Get`,
  delete_posting_key__api: `${ApiPrefix}/PostingKey/Delete`,
  //-GLIndicator
  get_all_spgl__api: `${ApiPrefix}/GLIndicator/GetAll`,
  create_spgl__api: `${ApiPrefix}/GLIndicator/Add`,
  update_spgl__api: `${ApiPrefix}/GLIndicator/Update`,
  get_spgl__api: `${ApiPrefix}/GLIndicator/Get`,
  delete_spgl__api: `${ApiPrefix}/GLIndicator/Delete`,
  //-voucher-category
  get_all_voucher_category__api: `${ApiPrefix}/VoucherCategory/GetAll`,
  get_voucher_category__api: `${ApiPrefix}/VoucherCategory/Get`,
  create_voucher_category__api: `${ApiPrefix}/VoucherCategory/Add`,
  update_voucher_category__api: `${ApiPrefix}/VoucherCategory/Update`,
  delete_voucher_category__api: `${ApiPrefix}/VoucherCategory/Delete`,
  //-account-category
  get_all_account_category__api: `${ApiPrefix}/AccountCategory/GetAll`,
  get_account_category__api: `${ApiPrefix}/AccountCategory/Get`,
  create_account_category__api: `${ApiPrefix}/AccountCategory/Add`,
  update_account_category__api: `${ApiPrefix}/AccountCategory/Update`,
  delete_account_category__api: `${ApiPrefix}/AccountCategory/Delete`,
  //-group-wise-customer-code-range
  get_all_group_wise_customer_code_range__api: `${ApiPrefix}/GroupWiseCustomerCodeRange/GetAll`,
  get_group_wise_customer_code_range__api: `${ApiPrefix}/GroupWiseCustomerCodeRange/Get`,
  create_group_wise_customer_code_range__api: `${ApiPrefix}/GroupWiseCustomerCodeRange/Add`,
  update_group_wise_customer_code_range__api: `${ApiPrefix}/GroupWiseCustomerCodeRange/Update`,
  delete_group_wise_customer_code_range__api: `${ApiPrefix}/GroupWiseCustomerCodeRange/Delete`,
  //-group-wise-supplier-code-range
  get_all_group_wise_supplier_code_range__api: `${ApiPrefix}/GroupWiseSupplierCodeRange/GetAll`,
  get_group_wise_supplier_code_range__api: `${ApiPrefix}/GroupWiseSupplierCodeRange/Get`,
  create_group_wise_supplier_code_range__api: `${ApiPrefix}/GroupWiseSupplierCodeRange/Add`,
  update_group_wise_supplier_code_range__api: `${ApiPrefix}/GroupWiseSupplierCodeRange/Update`,
  delete_group_wise_supplier_code_range__api: `${ApiPrefix}/GroupWiseSupplierCodeRange/Delete`,

  //Get Subsidiary Digit Sum
  SUBSIDIARY_DIGIT_SUM: `${ApiPrefix}/ChartofAccount/GetSubsidiryDigitSuggation`,

  //-------------------------------- Account Receivable --------------------------------
  GET_LIST_CUSTOMER: `${ApiPrefix}/Customer/GetAll`,
  ADD_CUSTOMER: `${ApiPrefix}/Customer/Add`,
  UPDATE_CUSTOMER: `${ApiPrefix}/Customer/Update`,
  DELETE_CUSTOMER: `${ApiPrefix}/Customer/Delete`,
  DOWNLOAD_CUSTOMER: `${ApiPrefix}/Customer/GetAgentsExportExcel`,
  CUSTOMER_GROUPS_DD: `${ApiPrefix}/Customer/DropdownForGroups`,
  CUSTOMER_DD: `${ApiPrefix}/Customer/DropdownForCustomers`,
  CUSTOMER_EXPORT: `${ApiPrefix}/Customer/GetCustomersExportExcel`,

  CUSTOMER_RECON_GL_MAP: `${ApiPrefix}/CustomerReconGlMap/GetCustomerReconGls`,
  CUSTOMER_RECON_GL_ADD: `${ApiPrefix}/CustomerReconGlMap/CustomerReconGlMap`,
  CUSTOMER_RECON_GL_MAP_LIST: `${ApiPrefix}/CustomerReconGlMap/GetPaginatedReconGlMaps`,
  CUSTOMER_INDICATOR_LIST: `${ApiPrefix}/CustomerReconGlMap/DropdownForCustomerWithIndicators`,
  SUPPLIER_INDICATOR_LIST: `${ApiPrefix}/SupplierReconGlMap/DropdownForSupplierWithIndicators`,

  //-------------------------------- Account Payable --------------------------------
  GET_LIST_SUPPLIER: `${ApiPrefix}/Supplier/GetAll`,
  ADD_SUPPLIER: `${ApiPrefix}/Supplier/Add`,
  UPDATE_SUPPLIER: `${ApiPrefix}/Supplier/Update`,
  DELETE_SUPPLIER: `${ApiPrefix}/Supplier/Delete`,
  DOWNLOAD_SUPPLIER: `${ApiPrefix}/Supplier/GetSupplierExportExcel`,
  SUPPLIER_GROUPS_DD: `${ApiPrefix}/Supplier/GetDropdownForSupplierGroupType`,
  SUPPLIER_DD: `${ApiPrefix}/Supplier/GetDropdownForSupplier`,

  SUPPLIER_RECON_GL_MAP: `${ApiPrefix}/SupplierReconGlMap/GetSupplierReconGlMap`,
  SUPPLIER_RECON_GL_MAP_LIST: `${ApiPrefix}/SupplierReconGlMap/GetAll`,
  SUPPLIER_RECON_GL_ADD: `${ApiPrefix}/SupplierReconGlMap/MapSupplierAndReconGl`,

  //-------------------------------- Common Dropdown --------------------------------
  PAYMENT_TERMS_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForPaymentTerms`,
  TAX_TYPE_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForWithholdingTaxTypes`,
  TAX_CODE_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForWithholdingTaxCode`,
  SP_CODE_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForSpecialGLs`,
  RECON_GL_FOR_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForReconGLFor`,
  PERIODS_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForPeriods`,
  POSTING_KEYS_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForPostingKeys`,
  DOCUMENT_TYPES_DD: `${ApiPrefix}/Transaction/DropdownForVoucherCategories`
};

