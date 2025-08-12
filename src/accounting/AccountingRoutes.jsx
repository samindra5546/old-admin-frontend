import { lazy } from '@loadable/component';
import {
  account_category_route__path,
  bank_payment_create__path,
  bank_payment_list__path,
  CASH_FLOW_REPORT_PATH,
  CASH_FLOW_REPORT_PREVIEW_PATH,
  CHEQUE_BANK_ACCOUNT,
  CHEQUE_BANK_BRANCH,
  CHEQUE_BANK_LIST,
  CHEQUE_MODIFY_CREATE,
  CHEQUE_MODIFY_UPDATE,
  CHEQUE_QUEUE,
  customer_invoice_list__path,
  customer_journal_create__path,
  CUSTOMER_MASTER,
  CUSTOMER_RECON_CONFIG,
  gl_journal_create__path,
  group_wise_customer_code_range_route__path,
  group_wise_supplier_code_range_route__path,
  INTEGRATED_DATA_LIST,
  journal_invoice_list__path,
  OPERATION,
  PARTICULAR_W_GL_MAP,
  PARTICULAR_WISE_GL_CREATE_AND_MAP,
  periods_route__path,
  posting_key_route__path,
  spgl_route__path,
  supplier_invoice_list__path,
  supplier_journal_create__path,
  SUPPLIER_MASTER,
  SUPPLIER_RECON_CONFIG,
  voucher_category_route__path,
  voucher_edit_route__path,
  voucher_entry_route__path,
  voucher_list_route__path,
  VOUCHER_PARTICULAR,
  VOUCHER_TYPE,
  VOUCHER_TYPE_PARTICULAR,
  general_entry_path,
  general_list_path
} from '../accounting/utilities/pathName';

/**

Always convert imports to lazy imports

**/

//--------------------  central configuration --------------------

//#region
const FiscalYearSetup = lazy(
  () => import('./pages/centralconfiguration/FiscalYearSetup')
);
const Weekend = lazy(() => import('./pages/centralconfiguration/Weekend'));
const HolidaySetup = lazy(
  () => import('./pages/centralconfiguration/HolidaySetup')
);
const BranchSetup = lazy(
  () => import('./pages/centralconfiguration/BranchSetup')
);
const CurrencySetup = lazy(
  () => import('./pages/centralconfiguration/CurrencySetup')
);
const CurrencyRate = lazy(
  () => import('./pages/centralconfiguration/CurrencyRate')
);
const PolicySetup = lazy(
  () => import('./pages/centralconfiguration/PolicySetup')
);
const GlCodeMapping = lazy(
  () => import('./pages/centralconfiguration/GlCodeMapping')
);
const CashFlowStatement = lazy(
  () => import('./pages/centralconfiguration/CashFlowStatement')
);
const UserBranch = lazy(
  () => import('./pages/centralconfiguration/UserBranch')
);
const ConsumerUserMap = lazy(
  () => import('./pages/centralconfiguration/ConsumerUserMap')
);
const DataUpload = lazy(
  () => import('./pages/centralconfiguration/DataUpload_backUp')
);
const CFScoaMap = lazy(() => import('./pages/centralconfiguration/CFScoaMap'));
const PostingKey = lazy(
  () => import('./pages/centralconfiguration/PostingKey')
);
const GLindicator = lazy(
  () => import('./pages/centralconfiguration/GLindicator')
);
const AccountCategory = lazy(
  () => import('./pages/centralconfiguration/AccountCategory')
);
const VoucherCategory = lazy(
  () => import('./pages/centralconfiguration/VoucherCategory')
);
const GroupWiseCustomerCodeRange = lazy(
  () => import('./pages/centralconfiguration/GroupWiseCustomerCodeRange')
);
const GroupWiseSupplierCodeRange = lazy(
  () => import('./pages/centralconfiguration/GroupWiseSupplierCodeRange')
);
const CreateOrUpdatePeriod = lazy(
  () => import('./components/centralconfiguration/periods/createOrUpdatePeriod')
);
const GenericEntry = lazy(
  () => import('./pages/centralconfiguration/GenericEntry')
);
const GenericFunction = lazy(
  () => import('./pages/centralconfiguration/GenericFunction')
);

const AccTransactionLogs= lazy(
  ()=> import('./pages/centralconfiguration/AccTransactionLogs')
);
//#endregion

//--------------------  ota integration --------------------

//#region
const Operation = lazy(() => import('./pages/ota-integration/Operation'));
const VoucherType = lazy(() => import('./pages/ota-integration/VoucherType'));
const VoucherParticulars = lazy(
  () => import('./pages/ota-integration/VoucherParticulars')
);
const VoucherTypeParticularMap = lazy(
  () => import('./pages/ota-integration/VoucherTypeParticularMap')
);
const VoucherTypeParticularMapCreate = lazy(
  () => import('./pages/ota-integration/VoucherTypeParticularMapCreate')
);
const ParticularWiseGLmap = lazy(
  () => import('./pages/ota-integration/ParticularWiseGLmap')
);
const ParticularWiseGLCreateAndMap = lazy(
  () => import('./pages/ota-integration/ParticularWiseGLCreateAndMap')
);
const CreateSupplierParticularWiseGLCreateAndMap = lazy(
  () =>
    import('./pages/ota-integration/CreateSupplierParticularWiseGLCreateAndMap')
);
// const VoucherParticularGLSubGLMapCreate = lazy(
//   () => import('./pages/ota-integration/VoucherParticularGLSubGLMapCreate')
// );
const CreateParticularWiseGLMap = lazy(
  () => import('./pages/ota-integration/CreateParticularWiseGLMap')
);
const IntegratedDataList = lazy(
  () => import('./pages/ota-integration/IntegratedDataList')
);
//#endregion

//--------------------  vouchers --------------------

//#region
const VoucherEntry = lazy(() => import('./pages/voucher/VoucherEntry'));
const VoucherEntryList = lazy(() => import('./pages/voucher/VoucherEntryList'));
// const VoucherReview = lazy(() => import('./pages/voucher/VoucherReview'));
//#endregion

//--------------------  periodical process --------------------

//#region
const DayOpenClose = lazy(
  () => import('./pages/periodicalprocess/DayOpenClose')
);
const FiscalYearClosing = lazy(
  () => import('./pages/centralconfiguration/FiscalYearClosing')
);
const FiscalYearReopen = lazy(
  () => import('./pages/periodicalprocess/FiscalYearReopen')
);
//#endregion

// -- report configuration -- //
const FinancialReportCaption = lazy(
  () => import('./pages/report-configurations/FinancialReportCaption')
);
// -- end report configuration -- //

//--------------------  reports --------------------

//#region

const LedgerReportGeneral = lazy(
  () => import('./pages/reports/LedgerReportGeneral/LedgerReportGeneral')
);
const FinancialReport = lazy(() => import('./pages/reports/FinancialReport'));
const CashFlowReport = lazy(() => import('./pages/reports/CashFlowReport'));
const TransactionReports = lazy(
  () => import('./pages/reports/TransactionReports')
);
const IncomeStatement = lazy(() => import('./pages/reports/IncomeStatement'));
const BalanceSheet = lazy(() => import('./pages/reports/BalanceSheet'));
const LedgerReport = lazy(() => import('./pages/reports/LedgerReport'));
const LedgerReportSummary = lazy(
  () => import('./pages/reports/LedgerReportSummary')
);
const TrialBalanceReport = lazy(
  () => import('./pages/reports/TrialBalanceReport')
);

// const TrialBalanceReportPreview = lazy(
//   () => import('./pages/reports/TrialBalanceReportPreview')
// );
// const FinancialReportPreview = lazy(
//   () => import('./pages/reports/FinancialReportPreview')
// );
// const LedgerReportPreview = lazy(
//   () => import('./pages/reports/LedgerReportPreview')
// );

const ReportBuilder = lazy(() => import('./components/reports/ReportBuilder'));
const CustomerWiseBalance = lazy(
  () => import('./pages/reports/CustomerWiseBalance')
);
const CustomerWiseSummaryReport = lazy(
  () => import('./pages/reports/SummaryReport/CustomerWiseSummaryReport')
);
const SupplierWiseBalance = lazy(
  () => import('./pages/reports/SupplierWiseBalance')
);
const SupplierWiseSummaryReport = lazy(
  () => import('./pages/reports/SummaryReport/SupplierWiseSummaryReport')
);

//#endregion

//--------------------  GL Module --------------------

//#region
const ParentGL = lazy(() => import('./pages/centralconfiguration/ParentGL'));
const SubsidiaryGL = lazy(
  () => import('./pages/centralconfiguration/SubsidiaryGL')
);
const ChartOfAccounting = lazy(
  () => import('./pages/centralconfiguration/ChartOfAccounting')
);
const JVentry = lazy(() => import('./pages/GLmodule/JVentry'));
const InvoiceList = lazy(() => import('./pages/shared/InvoiceList'));
//#endregion

//--------------------  account payable --------------------

//#region
const Supplier = lazy(() => import('./pages/accountPayable/Supplier'));
const SupplierReconGLconfig = lazy(
  () => import('./pages/accountPayable/SupplierReconGLconfig')
);
const SupplierLedgerReport = lazy(
  () => import('./pages/reports/SupplierLedgerReport/SupplierLedgerReport')
);

//#endregion

//--------------------  account receivable --------------------

//#region
const Customer = lazy(() => import('./pages/accountReceivable/Customer'));
const CustomerReconGLconfig = lazy(
  () => import('./pages/accountReceivable/CustomerReconGLconfig')
);
const CustomerLedgerReport = lazy(
  () => import('./pages/reports/CustomerLedgerReport/CustomerLedgerReport')
);
//#endregion

//--------------------  cheque management --------------------

//#region
const BankList = lazy(() => import('./pages/chequeManagement/BankList'));
const BankBranchList = lazy(
  () => import('./pages/chequeManagement/BankBranchList')
);
const BankBranchModify = lazy(
  () => import('./pages/chequeManagement/BankBranchModify')
);
const GatewayBankAccountMap = lazy(
  () => import('./pages/chequeManagement/GatewayBankAccountMap')
);
const PaymentGateway = lazy(
  () => import('./pages/chequeManagement/PaymentGateway')
);
const BankAccountList = lazy(
  () => import('./pages/chequeManagement/BankAccountList')
);
const BankAccountModify = lazy(
  () => import('./pages/chequeManagement/BankAccountModify')
);
const ChequeQueue = lazy(() => import('./pages/chequeManagement/ChequeQueue'));
const BankLedgerReport = lazy(
  () => import('./pages/reports/BankLedgerReport/BankLedgerReport')
);
const AccountWiseSummaryReport = lazy(
  () => import('./pages/reports/SummaryReport/AccountWiseSummaryReport')
);
//#endregion

const AccountingRoutes = [
  /**
   * -------------------- central configurations --------------------
   * **/

  //#region
  {
    path: 'fiscal-year',
    element: <FiscalYearSetup />
  },
  {
    path: 'weekend',
    element: <Weekend />
  },
  {
    path: 'holiday',
    element: <HolidaySetup />
  },
  {
    path: 'branch-setup',
    element: <BranchSetup />
  },
  {
    path: 'parent-gl-deprecated',
    element: <ParentGL />
  },
  {
    path: 'subsidiary-gl-deprecated',
    element: <SubsidiaryGL />
  },
  {
    path: 'currency-setup',
    element: <CurrencySetup />
  },
  {
    path: 'currency-rate',
    element: <CurrencyRate />
  },
  {
    path: 'policy',
    element: <PolicySetup />
  },
  {
    path: 'branch-wise-gl-code-mapping',
    element: <GlCodeMapping />
  },
  {
    path: 'cash-flow-caption',
    element: <CashFlowStatement />
  },
  {
    path: 'user-branch',
    element: <UserBranch />
  },
  {
    path: 'data-upload',
    element: <DataUpload />
  },
  {
    path: 'cfs-coa-map',
    element: <CFScoaMap />
  },
  {
    path: posting_key_route__path,
    element: <PostingKey />
  },
  {
    path: spgl_route__path,
    element: <GLindicator />
  },
  {
    path: account_category_route__path,
    element: <AccountCategory />
  },
  {
    path: voucher_category_route__path,
    element: <VoucherCategory />
  },
  {
    path: group_wise_customer_code_range_route__path,
    element: <GroupWiseCustomerCodeRange />
  },
  {
    path: group_wise_supplier_code_range_route__path,
    element: <GroupWiseSupplierCodeRange />
  },
  {
    path: periods_route__path,
    element: <CreateOrUpdatePeriod />
  },
  {
    path: 'consumer-user-map',
    element: <ConsumerUserMap />
  },
  {
    path: 'generic-entry',
    element: <GenericEntry />
  },
  {
    path: 'generic-function',
    element: <GenericFunction />
  },
  {
    path: 'acc-transaction-logs',
    element: <AccTransactionLogs/>
  },
  //#endregion

  /**
   * -------------------- ota integration --------------------
   * **/

  //#region
  {
    path: OPERATION,
    element: <Operation />
  },
  {
    path: VOUCHER_TYPE,
    element: <VoucherType />
  },
  {
    path: VOUCHER_PARTICULAR,
    element: <VoucherParticulars />
  },
  // {
  //   path: VOUCHER_TYPE_PARTICULAR,
  //   element: <VoucherTypeParticularMap />
  // },
  {
    // path: `${VOUCHER_TYPE_PARTICULAR}/${CHEQUE_MODIFY_CREATE}`,
    path: `${VOUCHER_TYPE_PARTICULAR}`,
    element: <VoucherTypeParticularMapCreate />
  },
  // {
  //   path: PARTICULAR_W_GL_MAP,
  //   element: <ParticularWiseGLmap />
  // },
  // {
  //   path: `${PARTICULAR_W_GL_MAP}/${CHEQUE_MODIFY_CREATE}`,
  //   element: <CreateParticularWiseGLMap />
  //   // element: <VoucherParticularGLSubGLMapCreate />
  // },
  {
    path: PARTICULAR_WISE_GL_CREATE_AND_MAP,
    element: <ParticularWiseGLCreateAndMap />
  },
  {
    path: `${PARTICULAR_WISE_GL_CREATE_AND_MAP}/${CHEQUE_MODIFY_CREATE}`,
    element: <CreateSupplierParticularWiseGLCreateAndMap />
  },
  {
    path: INTEGRATED_DATA_LIST,
    element: <IntegratedDataList />
  },
  //#endregion

  /**
   * -------------------- vouchers --------------------
   * **/

  //#region
  {
    // CREATE
    path: voucher_entry_route__path,
    element: <VoucherEntry />
  },
  {
    // EDIT
    path: voucher_edit_route__path,
    element: <VoucherEntry />
  },
  {
    // LIST
    path: voucher_list_route__path,
    element: <InvoiceList />
  },

  //latest code @09 Jul 2025

  {
    path: `${general_entry_path}`,
    element: <JVentry />
  },
  {
    path: `${general_entry_path}/:id`,
    element: <JVentry />
  },
  {
    path: general_list_path,
    element: <InvoiceList />
  },
  //latest code @09 Jul 2025

  //#endregion

  //#endregion

  /**
   * -------------------- periodical process --------------------
   * **/

  //#region
  {
    path: 'day-open-close',
    element: <DayOpenClose />
  },
  {
    path: 'fiscal-year-closing',
    element: <FiscalYearClosing />
  },
  {
    path: 'fiscal-year-reopen',
    element: <FiscalYearReopen />
  },
  //#endregion

  //-- report configurations
  {
    path: 'financial-report-caption',
    element: <FinancialReportCaption />
  },
  // -- end report configurations -- //

  /**
   * -------------------- reports --------------------
   * **/

  //#region
  {
    path: 'general-ledger-report',
    element: <LedgerReportGeneral />
  },
  {
    path: 'report-builder',
    element: <ReportBuilder />
  },
  {
    path: CASH_FLOW_REPORT_PATH,
    element: <CashFlowReport />
  },
  {
    path: 'transaction-report',
    element: <TransactionReports />
  },
  {
    path: 'ledger-report',
    element: <LedgerReport />
  },
  {
    path: 'ledger-report-summary',
    element: <LedgerReportSummary />
  },
  {
    path: 'trail-balance-report',
    element: <TrialBalanceReport />
  },
  {
    path: 'financial-report',
    element: <FinancialReport />
  },

  // {
  //   path: 'trail-balance-report/preview',
  //   element: <TrialBalanceReportPreview />
  // },
  // {
  //   path: 'financial-report/preview',
  //   element: <FinancialReportPreview />
  // },
  // {
  //   path: 'ledger-report/preview',
  //   element: <LedgerReportPreview />
  // },
  {
    path: 'income-statement',
    element: <IncomeStatement />
  },
  {
    path: 'balance-sheet',
    element: <BalanceSheet />
  },
  {
    path: 'supplier-wise-balance',
    element: <SupplierWiseBalance />
  },
  {
    path: 'supplier-wise-summary-report',
    element: <SupplierWiseSummaryReport />
  },
  {
    path: 'customer-wise-balance',
    element: <CustomerWiseBalance />
  },
  {
    path: 'customer-wise-summary-report',
    element: <CustomerWiseSummaryReport />
  },
  //#endregion

  /**
   * -------------------- GL Module --------------------
   * **/

  //#region

  {
    path: 'parent-gl-config',
    element: <ParentGL />
  },
  {
    path: 'general-ledger-config',
    element: <SubsidiaryGL />
  },
  {
    path: 'chart-of-account',
    element: <ChartOfAccounting />
  },
  {
    path: gl_journal_create__path,
    element: <JVentry />
  },
  {
    path: `${gl_journal_create__path}/:id`,
    element: <JVentry />
  },
  {
    path: journal_invoice_list__path,
    element: <InvoiceList />
  },
  //#endregion

  /**
   * -------------------- account payable --------------------
   * **/

  //#region
  {
    path: SUPPLIER_MASTER,
    element: <Supplier />
  },
  {
    path: SUPPLIER_RECON_CONFIG,
    element: <SupplierReconGLconfig />
  },
  {
    path: supplier_journal_create__path,
    element: <JVentry />
  },
  {
    path: `${supplier_journal_create__path}/:id`,
    element: <JVentry />
  },
  {
    path: supplier_invoice_list__path,
    element: <InvoiceList />
  },
  {
    path: 'supplier-ledger',
    element: <SupplierLedgerReport />
  },
  //#endregion

  /**
   * -------------------- account receivable --------------------
   * **/

  //#region
  {
    path: CUSTOMER_MASTER,
    element: <Customer />
  },
  {
    path: CUSTOMER_RECON_CONFIG,
    element: <CustomerReconGLconfig />
  },
  {
    path: customer_journal_create__path,
    element: <JVentry />
  },
  {
    path: `${customer_journal_create__path}/:id`,
    element: <JVentry />
  },
  {
    path: customer_invoice_list__path,
    element: <InvoiceList />
  },
  {
    path: 'customer-ledger',
    element: <CustomerLedgerReport />
  },
  //#endregion

  /**
   * -------------------- cheque management --------------------
   * **/

  //#region
  {
    path: CHEQUE_BANK_LIST,
    element: <BankList />
  },
  {
    path: CHEQUE_BANK_BRANCH,
    element: <BankBranchList />
  },
  {
    path: `${CHEQUE_BANK_BRANCH}/${CHEQUE_MODIFY_CREATE}`,
    element: <BankBranchModify />
  },
  {
    path: `${CHEQUE_BANK_BRANCH}/${CHEQUE_MODIFY_UPDATE}`,
    element: <BankBranchModify />
  },
  {
    path: CHEQUE_BANK_ACCOUNT,
    element: <BankAccountList />
  },
  {
    path: `${CHEQUE_BANK_ACCOUNT}/${CHEQUE_MODIFY_CREATE}`,
    element: <BankAccountModify />
  },
  {
    path: `${CHEQUE_BANK_ACCOUNT}/${CHEQUE_MODIFY_UPDATE}`,
    element: <BankAccountModify />
  },
  {
    path: CHEQUE_QUEUE,
    element: <ChequeQueue />
  },
  {
    path: bank_payment_create__path,
    element: <JVentry />
  },
  {
    path: `${bank_payment_create__path}/:id`,
    element: <JVentry />
  },
  {
    path: bank_payment_list__path,
    element: <InvoiceList />
  },
  {
    path: 'bank-ledger',
    element: <BankLedgerReport />
  },
  {
    path: 'bank-account-wise-summary-report',
    element: <AccountWiseSummaryReport />
  },
  {
    path: 'gateway-bank-account-map',
    element: <GatewayBankAccountMap />
  },
  {
    path: 'payment-gateway',
    element: <PaymentGateway />
  }
  //#endregion
];

export default AccountingRoutes;

