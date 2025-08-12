import { API } from '../../../api/endpoints';

export const ServicesColumn = [
  { name: 'Service ID', accessor: 'id' },
  { name: 'Service Name', accessor: 'name' }
];

export const OperationsColumn = [
  { name: 'Operation ID', accessor: 'id' },
  { name: 'Operation Name', accessor: 'operationName' },
  { name: 'Operation Code', accessor: 'operationCode' },
  { name: 'Service ID', accessor: 'serviceId' }
];

export const VoucherTypesColumn = [
  { name: 'Voucher ID', accessor: 'id' },
  { name: 'Voucher Name', accessor: 'voucherName' },
  { name: 'Code', accessor: 'code' },
  { name: 'Document Type', objectKey: 'voucherCategory', accessor: 'id' },
  {
    name: 'Document Type Name',
    objectKey: 'voucherCategory',
    accessor: 'name'
  },
  { name: 'Operation ID', accessor: 'operationId' }
];

export const VoucherTypeAndParticularMapsColumns = [
  { name: 'Map ID', accessor: 'id' },
  { name: 'Voucher Type ID', accessor: 'voucherTypeId' },
  { name: 'Voucher Particular ID', accessor: 'voucherParticularId' },

  { name: 'Posting Key ID', accessor: 'id', objectKey: 'postingKey' },
  { name: 'Posting Key', accessor: 'name', objectKey: 'postingKey' },
  { name: 'SPGL ID', accessor: 'id', objectKey: 'glIndicator' },
  { name: 'SPGL', accessor: 'indicator', objectKey: 'glIndicator' },
  {
    name: 'Voucher Particular Name',
    accessor: 'name',
    objectKey: 'voucherParticular'
  },
  { name: 'Voucher Code', accessor: 'code', objectKey: 'voucherParticular' },
  {
    name: 'Particular Type',
    accessor: 'particularType',
    objectKey: 'voucherParticular'
  },
  {
    name: 'From Payload',
    accessor: 'isReceivedFromPayload'
  },
  {
    name: 'Is Default',
    accessor: 'isUsingDefault'
  },
  {
    name: 'Default Account ID',
    accessor: 'defaultValue'
  },
  {
    name: 'Default Account',
    accessor: 'defaultAccount'
  }
];

export const ChartOfAccountAndParticularMapsColumns = [
  { name: 'COA-Particular Map ID', accessor: 'id' },
  { name: 'Is Default', accessor: 'isDefault' },
  { name: 'Voucher Particular ID', accessor: 'voucherParticularId' },

  { name: 'COA ID', accessor: 'id', objectKey: 'chartofAccount' },
  { name: 'COA Acc No', accessor: 'accountNo', objectKey: 'chartofAccount' },
  { name: 'COA Name', accessor: 'accName', objectKey: 'chartofAccount' },
  {
    name: 'Allow Manual Trans',
    accessor: 'allowManualTransaction',
    objectKey: 'chartofAccount'
  },
  {
    name: 'Allow Auto Trans',
    accessor: 'allowAutoTransaction',
    objectKey: 'chartofAccount'
  },
  { name: 'Parent COA ID', accessor: 'id', objectKey: 'chartOfParentAccount' },
  {
    name: 'Parent COA Acc No',
    accessor: 'accountNo',
    objectKey: 'chartOfParentAccount'
  },
  {
    name: 'Parent COA Name',
    accessor: 'accName',
    objectKey: 'chartOfParentAccount'
  },
  {
    name: 'Acc Type',
    accessor: 'accTypeName',
    objectKey: 'chartOfParentAccount'
  },
  {
    name: 'Currency Code',
    accessor: 'currencyCode',
    objectKey: 'chartOfParentAccount'
  }
];

//api endpoints

// Delete Operation
export const opsDeleteEndpoint = API.DEL_OPERATION;
export const voucherTypeDeleteEndpoint = API.DEL_VOUCHER_TYPE;
export const voucherTypeParticularDeleteEndpoint =
  API.DEL_VOUCHER_TYPE_PARTICULAR;
export const COA_ParticularDeleteEndpoint =
  // API.DEL_VOUCHER_PARTICULAR_GL_MAP_API;
  API.ADD_PARTICULAR_WISE_GL;

// Update Operation
export const opsUpdateEndpoint = API.UPDATE_OPERATION;
export const voucherTypeUpdateEndpoint = API.UPDATE_VOUCHER_TYPE;
export const voucherTypeParticularUpdateEndpoint =
  API.UPDATE_VOUCHER_TYPE_PARTICULAR;
export const COA_ParticularUpdateEndpoint =
  API.UPDATE_VOUCHER_PARTICULAR_GL_MAP_API;

// Create Operation
export const opsCreateEndpoint = API.ADD_OPERATION;
export const voucherTypeCreateEndpoint = API.ADD_VOUCHER_TYPE;
export const voucherTypeParticularCreateEndpoint =
  API.ADD_VOUCHER_TYPE_PARTICULAR;
export const COA_ParticularCreateEndpoint =
  // API.ADD_VOUCHER_PARTICULAR_GL_MAP_API;
  API.ADD_PARTICULAR_WISE_GL;

