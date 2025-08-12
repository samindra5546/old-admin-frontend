const ApiPrefix = 'api';

export const API = {
  //User dropdown
  GetDropdownForUsers: `${ApiPrefix}/User/DropdownForUsers`, // get

  // Financial Year
  GetFirstActiveFiscalYear: `${ApiPrefix}/FinancialYear/GetFirstActiveFinancialYear`,
  GetAllFiscalYear: `${ApiPrefix}/FinancialYear/GetAll?`,
  AddFiscalYear: `${ApiPrefix}/FinancialYear/Add`, // post
  UpdateFiscalYear: `${ApiPrefix}/FinancialYear/Update`, // update
  GetSingleFiscalYear: `${ApiPrefix}/FinancialYear/Get/`, // get single
  fiscaldropdownyear: `${ApiPrefix}/FinancialYear/DropdownForFinancialYears`,
  DeleteFiscalYear: `${ApiPrefix}/FinancialYear/Delete`, // delete
  IsActive: `${ApiPrefix}/FinancialYear/CanActiveFinancialYear`,
  GlCode: `${ApiPrefix}/ChartofAccount/GetByGLCode`,
  GetLastYear: `${ApiPrefix}/FinancialYear/GetLastFinancialYear`,
  GetAllRetainedGL: `${ApiPrefix}/FinancialYear/GetAllRetainedGL`,
  GetReopenFinancialYear: `${ApiPrefix}/FinancialYear/FinancialYearForReopen`,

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
  AddChartOfAccount: `${ApiPrefix}/ChartofAccount/Add`,
  // GetAllChartofAccount: `${ApiPrefix}/ChartofAccount/GetAll`, // get
  DeleteChartOfAccount: `${ApiPrefix}/ChartofAccount/Delete`,
  GetChartOfAccountById: `${ApiPrefix}/ChartofAccount/Get`, // get
  UpdateChartOfAccount: `${ApiPrefix}/ChartofAccount/Update`,

  // Holiday Setup API
  GetAllHolidayYear: `${ApiPrefix}/YearlyHoliday/GetAll?`, // get
  GetSingleHolidayYear: `${ApiPrefix}/YearlyHoliday/Get/`, // get by id
  UpdateHolidayYear: `${ApiPrefix}/YearlyHoliday/Update`, // put
  AddHolidayYear: `${ApiPrefix}/YearlyHoliday/Add`, // put
  DeleteHolidayYear: `${ApiPrefix}/YearlyHoliday/Delete`, // delete
  GetHolidayYearById: `${ApiPrefix}/YearlyHoliday/GetByFinancialYearId/`, // get by id

  //Period Api
  AddPeriod: `${ApiPrefix}/Period/Add`,
  getAllPeriod: `${ApiPrefix}/Period/GetAll?`,
  updatePeriod: `${ApiPrefix}/Period/Update`, //update
  deletePeriod: `${ApiPrefix}/Period/Delete`,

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
  BulkDelete: `${ApiPrefix}/Transaction/BulkDeleteUnpostedTransactions`,
  UpdatePostedTransaction: `${ApiPrefix}/Transaction/UpdatePostedVoucher`,
  FinancialDateTransaction: `${ApiPrefix}/FinancialYear/GetFinancialYearInfo`,
  GetPostedList: `${ApiPrefix}/Transaction/GetAllPostedVoucher?`,
  GetTransactionNo: `${ApiPrefix}/Transaction/GetVoucherByTransactionNo`,
  get_requisition_dropdown__url: `${ApiPrefix}/Requisition/DropdownForApprovedRequisition`,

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
  TransactionReport: `${ApiPrefix}/Transaction/ModuleWiseTransactionWithDetailsExportExcel`,
  AllTransactionExport: `${ApiPrefix}/Transaction/ModuleWiseTransactionExportExcel`,
  AllReviewExport: `${ApiPrefix}/Transaction/GetAllReviewExportExcel`,
  PostedVoucherExport: `${ApiPrefix}/Transaction/PostedVoucherExportExcel`,
  WeekendExport: `${ApiPrefix}/WeekEnd/ExportExcel`,
  HolidayExport: `${ApiPrefix}/YearlyHoliday/ExportExcel`,
  PolicyExport: `${ApiPrefix}/PolicyRule/ExportExcel`,
  CashFlowExport: `${ApiPrefix}/CFSParentDetails/ExportExcel`,

  //-- report configuration -- //
  get_all_financial_report_caption__api: `${ApiPrefix}/FinancialReportCaption/GetAll`,
  create_financial_report_caption__api: `${ApiPrefix}/FinancialReportCaption/Add`,
  update_financial_report_caption__api: `${ApiPrefix}/FinancialReportCaption/Update`,
  get_by_id_financial_report_caption__api: `${ApiPrefix}/FinancialReportCaption/Get`,
  delete_financial_report_caption__api: `${ApiPrefix}/FinancialReportCaption/Delete`,
  fcr_dropdown_for_report_type__api: `${ApiPrefix}/FinancialReportCaption/DropdownForReportType`,
  frc_dropdown_for_captions__api: `${ApiPrefix}/FinancialReportCaption/DropdownForCaptions`,
  GetInitialDataByParentId: `${ApiPrefix}/FinancialReportCaption/GetInitialDataByParentId`,

  //-- end -> report configuration -- //

  //-------------------------------- Report --------------------------------

  //report builder
  GetFinancialReportMappedData: `${ApiPrefix}/FinancialReportMap/GetFinancialReportMappedData`,
  AddFinancialReportMappedData: `${ApiPrefix}/FinancialReportMap/Add`,
  GetDropdownForArithmeticOperation: `${ApiPrefix}/FinancialReportMap/GetDropdownForArithmeticOperation`,
  GetDropdownForMapWith: `${ApiPrefix}/FinancialReportMap/GetDropdownForMapWith`,

  //cash flow
  GetCashFlowReport: `${ApiPrefix}/Report/CashFlow`,

  // trial balance
  GetTrialBalance: `${ApiPrefix}/Report/TrialBalance`,
  GetTrialBalanceDetails: `${ApiPrefix}/Report/TrialBalanceDetails`,
  GetIncomeStatementReport: `${ApiPrefix}/Report/IncomeStatement`,
  GetBalanceSheetReport: `${ApiPrefix}/Report/BalanceSheet`,
  // GetTransactionReport: `${ApiPrefix}/Report/Transaction`,
  GetTransactionReport: `${ApiPrefix}/Transaction/GetModuleWiseTransactionDetails`,

  // ledger
  GetLedgerReports: `${ApiPrefix}/Report/Ledger`,
  GetLedgerReportSummary: `${ApiPrefix}/Report/LedgerSummary`,

  //Customer Ledger
  GetCustomerLedgerReport: `${ApiPrefix}/Report/CustomerPostedInvoiceLedger`,

  //Supplier Ledger
  GetSupplierLedgerReport: `${ApiPrefix}/Report/SupplierPostedInvoiceLedger`,

  //Bank Ledger
  GetBankLedgerReport: `${ApiPrefix}/Report/BankPostedInvoiceLedger`,

  //Income Statement
  CustomizedIncomeStatement: `${ApiPrefix}/Report/CustomizedIncomeStatement`,

  //Balance Sheet
  CustomizedBalanceSheet: `${ApiPrefix}/Report/CustomizedBalanceSheet`,

  //Cash Flow Statement
  CustomizedCashFlow: `${ApiPrefix}/Report/CustomizedCashFlow`,

  //Customer balance
  GetCustomerWiseBalance: `${ApiPrefix}/Report/CustomerWiseBalance`,

  //Supplier balance
  GetSupplierWiseBalance: `${ApiPrefix}/Report/SupplierWiseBalance`,
  ReconGlWiseBalance: `${ApiPrefix}/Report/ReconGlWiseBalance`,

  //-------------------------------- Periodical Process --------------------------------
  GetDayOpenClose: `${ApiPrefix}/ValidTransactionDate/GetDayOpenClose?`, // get
  PostDayOpenClose: `${ApiPrefix}/ValidTransactionDate/DayOpenClose`,
  GetAllOpenCloseDate: `${ApiPrefix}/ValidTransactionDate/GetAllTransactionDates`,
  // POST_PREPOSTING_YEAR_CLOSING_API: `${ApiPrefix}/Transaction/PrePostingForYearClosing`,
  CALC_YEAR_CLOSE: `${ApiPrefix}/Transaction/CalculateYearClose`,
  CALC_YEAR_REOPEN: `${ApiPrefix}/Transaction/CalculateYearReopen`,
  CONF_YEAR_CLOSE: `${ApiPrefix}/Transaction/ConfirmYearClose`,
  CONF_YEAR_REOPEN: `${ApiPrefix}/Transaction/ConfirmYearReopen`,
  DELETE_TNX_REV_ENTRY: `${ApiPrefix}/Transaction/DeleteTransactionReverseEntry`,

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
  DROPDOWN_ACCOUNT_FOR: `${ApiPrefix}/BankAccount/DropdownAccountFor`,
  EXCEL_ACCOUNT: `${ApiPrefix}/BankAccount/ExportExcel`,

  //-------------------------------- Bank Branch --------------------------------
  ADD_BANK_BRANCH: `${ApiPrefix}/BankBranch/Add`,
  BANK_BRANCH_LIST: `${ApiPrefix}/BankBranch/GetAll`,
  BANK_BRANCH_ID: `${ApiPrefix}/BankBranch/Get`,
  UPDATE_BANK_BRANCH: `${ApiPrefix}/BankBranch/Update`,
  DEL_BANK_BRANCH: `${ApiPrefix}/BankBranch/Delete`,
  DROPDOWN_BANK_BRANCH: `${ApiPrefix}/BankBranch/DropdownForBankBranch`,
  EXCEL_BRANCH: `${ApiPrefix}/BankBranch/ExportExcel`,

  //-------------------------------- Gateway Account Map --------------------------------

  GATEWAY_DD: `${ApiPrefix}/GatewayChannel/GetDropdownForGatewayChannels`,
  GATEWAY_ACC_MAP_LIST: `${ApiPrefix}/MapGatewayChannelWithBankAccounts/GetAll`,
  ADD_GATEWAY_ACC_MAP: `${ApiPrefix}/MapGatewayChannelWithBankAccounts/MapGatewayChannelWithBankAccount`,
  DELETE_GATEWAY_ACC_MAP: `${ApiPrefix}/MapGatewayChannelWithBankAccounts/Delete`,
  UPDATE_GATEWAY_ACC_MAP: `${ApiPrefix}/MapGatewayChannelWithBankAccounts/Update`,

  //-------------------------------- Gateway --------------------------------

  ADD_GATEWAY: `${ApiPrefix}/GatewayChannel/Add`,
  UPDATE_GATEWAY: `${ApiPrefix}/GatewayChannel/Update`,
  DELETE_GATEWAY: `${ApiPrefix}/GatewayChannel/Delete`,
  GET_GATEWAY: `${ApiPrefix}/GatewayChannel/GetAll`,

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
  GET_OPERATION_TYPE_MAP: `${ApiPrefix}/VoucherTypeAndParticularMap/GetVoucherTypeAndParticularMaps`,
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
  USER_BRANCH_EXPORT: `${ApiPrefix}/UserBranch/ExportExcel`,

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
  //Consumer User Map
  ADD_CONSUMER_USER: `${ApiPrefix}/ApiConsumerWithUserMap/Add`,
  CONSUMER_USER_LIST: `${ApiPrefix}/ApiConsumerWithUserMap/GetAll`,
  DEL_CONSUMER_USER: `${ApiPrefix}/ApiConsumerWithUserMap/Delete`,
  UPDATE_CONSUMER_USER: `${ApiPrefix}/ApiConsumerWithUserMap/Update`,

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
  CUSTOMER_INDICATOR_LIST: `${ApiPrefix}/CustomerReconGlMap/DropdownForCustomerWithReconGls`,
  SUPPLIER_INDICATOR_LIST: `${ApiPrefix}/SupplierReconGlMap/DropdownForSupplierWithReconGls`,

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
  SP_CODE_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForReconChartOfAccounts`,
  RECON_GL_FOR_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForReconGLFor`,
  PERIODS_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForPeriods`,
  POSTING_KEYS_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForPostingKeys`,
  DOCUMENT_TYPES_DD: `${ApiPrefix}/Transaction/DropdownForVoucherCategories`,
  SERVICES_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForServices`,
  DATA_SOURCES_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForDataSources`,
  API_CONSUMER_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForApiConsumers`,
  PURPOSE_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForPurpose`,
  REF_DD: `${ApiPrefix}/CommonDropdown/GetDropdownForVoucherReferenceNumber`,

  //-------------------------------- Generic Entry --------------------------------
  TAB_DD: `${ApiPrefix}/GenericEntity/GetDropdownForEntities`,
  GET_TAB: `${ApiPrefix}/GenericEntity/GetAll`,
  GET_FUNC: `${ApiPrefix}/GenericEntity/GetFunctionDefinations`,
  DELETE_TAB: `${ApiPrefix}/GenericEntity/Delete`,
  INSERT_INTO_TAB: `${ApiPrefix}/GenericEntity/Add`,
  UPDATE_TAB: `${ApiPrefix}/GenericEntity/Update`
};

