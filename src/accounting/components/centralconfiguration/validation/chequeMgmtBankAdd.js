import * as yup from 'yup';
const chequeMgmtBankAddSchema = yup
  .object({
    bankName: yup.string().trim().required('Name of  Bank is required'),
    bankShortName: yup.string().trim().required('Bank short name is required'),
    swiftCode: yup.string().trim().max(10, "Swift Code length can't be greater than 10").required('Swift Code is required'),
  })
  .required();

export default chequeMgmtBankAddSchema;

