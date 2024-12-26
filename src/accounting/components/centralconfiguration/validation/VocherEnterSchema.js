import * as yup from 'yup';

const transactionSchema = yup.object().shape({
  accountNo: yup.string().required('Account No is required'),
  accName: yup.string(),
  drAmount: yup.string(),
  crAmount: yup.string()
  // accountParticular: yup.string(),
});

// const chequeAddSchema = yup.object({
//   bankId: yup.string().required('Bank information is required'),
//   bankBranchId: yup.string().required('Branch information is required'),
//   banKAccountId: yup.string().required('Account information is required'),
//   chequeNo: yup.string().required('Cheque number is required'),
//   passDate: yup
//     .date()
//     .nullable()
//     .transform((value) => (isNaN(value) ? undefined : value))
//     .required('Cheque pass date is required'),
//   expireDate: yup
//     .date()
//     .nullable()
//     .transform((value) => (isNaN(value) ? undefined : value))
//     .required('Cheque expire date is required'),
//   party: yup.string().required('Party name is required'),
//   chequeType: yup.string().required('Cheque type is required')
// });

const VoucherEnterSchema = yup
  .object({
    // transNo: yup.string().required('This field is required'),
    transDate: yup
      .date()
      .nullable()
      .transform((value) => (isNaN(value) ? undefined : value))
      .required('Document Date is required'),
    voucherCategoryId: yup.string().required('Voucher type is required'),
    clearingDate: yup
      .date()
      .nullable()
      .transform((value) => (isNaN(value) ? undefined : value))
      .required('Clearing Date is required'),
    transactionDetailsGlobals: yup.array().of(transactionSchema),
    genParticular: yup.string().required('Narration is required')

    // bankId: yup.string().required('Bank information is required'),
    // bankBranchId: yup.string().required('Branch information is required'),
    // banKAccountId: yup.string().required('Account information is required'),
    // chequeNo: yup.string().required('Cheque number is required'),
    // passDate: yup
    //   .date()
    //   .nullable()
    //   .transform((value) => (isNaN(value) ? undefined : value))
    //   .required('Cheque pass date is required'),
    // expireDate: yup
    //   .date()
    //   .nullable()
    //   .transform((value) => (isNaN(value) ? undefined : value))
    //   .required('Cheque expire date is required'),
    // party: yup.string().required('Party name is required'),
    // chequeType: yup.string().required('Cheque type is required')
  })
  .required();

export default VoucherEnterSchema;

