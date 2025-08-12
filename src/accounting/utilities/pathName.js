// central configuration
export const posting_key_route__path = '/posting-key';
export const periods_route__path = '/periods';
export const spgl_route__path = '/gl-indicator';
export const voucher_category_route__path = '/voucher-category';
export const account_category_route__path = '/account-category';
export const group_wise_customer_code_range_route__path =
  '/group-wise-customer-code-range';
export const group_wise_supplier_code_range_route__path =
  '/group-wise-supplier-code-range';

// voucher

export const voucher_entry_route__path = '/voucher-entry-backup';
export const voucher_edit_route__path = `${voucher_entry_route__path}/:id`;
export const voucher_list_route__path = `${voucher_entry_route__path}-list`;
export const voucher_list_item_view_route__path = `${voucher_entry_route__path}/list/:id`;

// ota integration
export const OPERATION = 'operation';
export const VOUCHER_TYPE = 'voucher-type';
export const VOUCHER_PARTICULAR = 'voucher-particular';
export const VOUCHER_TYPE_PARTICULAR = 'voucher-type-particular-map';
export const PARTICULAR_W_GL_MAP = 'particular-wise-gl-map';
export const INTEGRATED_DATA_LIST = 'integrated-data-list';
export const PARTICULAR_WISE_GL_CREATE_AND_MAP =
  'particular-wise-gl-create-map';

// reports
export const CASH_FLOW_REPORT_PATH = 'cash-flow-report';
export const CASH_FLOW_REPORT_PREVIEW_PATH = 'cash-flow-report/preview';

//account payable
export const SUPPLIER_MASTER = 'supplier-master';
export const SUPPLIER_RECON_CONFIG = 'supplier-recon-gl-config';

//account receivable
export const CUSTOMER_MASTER = 'customer-master';
export const CUSTOMER_RECON_CONFIG = 'customer-recon-gl-config';

//cheque management
export const CHEQUE_MODIFY_CREATE = 'create';
export const CHEQUE_MODIFY_UPDATE = 'update';

export const CHEQUE_BANK_LIST = 'cheque-bank-info';
export const CHEQUE_BANK_BRANCH = 'cheque-bank-branch';
export const CHEQUE_BANK_ACCOUNT = 'cheque-bank-acc';
export const CHEQUE_QUEUE = 'cheque-queue';

// journal creation paths
export const gl_journal_create__path = '/jv-entry';
export const supplier_journal_create__path = '/supplier-invoice';
export const customer_journal_create__path = '/customer-invoice';
export const bank_payment_create__path = '/bank-payment';
export const general_entry_path = '/voucher-entry';

// invoice list paths
export const journal_invoice_list__path = '/jv-invoice-list';
export const supplier_invoice_list__path = '/supplier-invoice-list';
export const customer_invoice_list__path = '/customer-invoice-list';
export const bank_payment_list__path = '/bank-payment-list';
export const general_list_path = '/voucher-list';

export const gl_summary_report_path = '/ledger-report-summary';
export const trial_balance_path = '/trail-balance-report';

