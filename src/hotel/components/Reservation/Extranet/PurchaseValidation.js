import * as yup from 'yup';
import { mbToBytes } from '../../../../shared/components/custom-uploader/common/utils';

const MAX_DOCUMENT_SIZE_IN_MB = 2;

export const PurchaseValidation = yup.object().shape({
  invoiceType: yup.string().required('Invoice type is required'),
  purchaseAmount: yup
    .number()
    .typeError('Purchase amount must be a valid number')
    .transform((value, originalValue) =>
      originalValue === '' ? undefined : value
    )
    .required('Purchase amount is required'),
  commissionAmount: yup
    .number()
    .typeError('Commision amount must be a valid number')
    .transform((value, originalValue) =>
      originalValue === '' ? undefined : value
    )
    .required('Commision amount is required'),
  purchaseDocument: yup
    .mixed()
    .required('Invoice file is required')
    .test(
      'fileType',
      'Only PDF and image files (PNG, JPG, JPEG) are allowed',
      (value) => {
        if (!value) return false;
        const acceptedTypes = [
          'application/pdf',
          'image/png',
          'image/jpeg',
          'image/jpg'
        ];
        return acceptedTypes.includes(value.type);
      }
    )
    .test(
      'fileSize',
      `File size limit is ${MAX_DOCUMENT_SIZE_IN_MB}MB.`,
      (value) => {
        if (!value) return false;
        return value.size <= mbToBytes(MAX_DOCUMENT_SIZE_IN_MB);
      }
    )
});

