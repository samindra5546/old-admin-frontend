export const postingKeyTypes = {
  Vendor: 1,
  Customer: 2,
  Bank: 3,
  GL: 4
};

export const postingKeyTypesMap = new Map([
  [1, 'Vendor'],
  [2, 'Customer'],
  [3, 'Bank'],
  [4, 'GL']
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

export const GlTypeOptions = [
  {
    name: 'Only SPGL',
    id: 'yes'
  },
  {
    name: 'Only Regular GL',
    id: 'no'
  }
];

