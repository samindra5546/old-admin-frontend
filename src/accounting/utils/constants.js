export const postingKeyTypes = {
  Vendor: 1,
  Customer: 2,
  Bank: 3,
  GL: 4,
  Gateway: 5
};

export const ParticularType = {
  Common: 1,
  Supplier: 2,
  NonSupplier: 3
};

export const ReportType = {
  Balance: 1,
  Income: 2,
  CashFlow: 3
};

export const postingKeyTypesMap = new Map([
  [1, 'Vendor'],
  [2, 'Customer'],
  [3, 'Bank'],
  [4, 'GL'],
  [5, 'Gateway']
]);

export const accountNameNumberMapOnView = new Map([
  [
    postingKeyTypes?.Bank,
    { accNo: 'bankAccountNo', accName: 'bankAccountName' }
  ],
  [
    postingKeyTypes?.Customer,
    { accNo: 'customerCode', accName: 'customerName' }
  ],
  [
    postingKeyTypes?.GL,
    { accNo: 'chartOfAccountNo', accName: 'chartofAccountName' }
  ],
  [
    postingKeyTypes?.Vendor,
    { accNo: 'supplierCode', accName: 'supplierName' }
  ]
]);


export const booleanOptions = (isStatus = false) => [
  {
    name: isStatus ? 'Active' : 'Yes',
    code: true
  },
  {
    name: isStatus ? 'Inactive' : 'No',
    code: false
  }
];

export const supplierTransactionTypeOptions = [
  {
    name: 'Advance To Supplier (Only SPGL)',
    id: 'yes'
  },
  {
    name: 'Accounts Payable (Regular)',
    id: 'no'
  }
];

export const customerTransactionTypeOptions = [
  {
    name: 'Advance From Customer (Only SPGL)',
    id: 'yes'
  },
  {
    name: 'Accounts Receivable (Regular)',
    id: 'no'
  }
];

