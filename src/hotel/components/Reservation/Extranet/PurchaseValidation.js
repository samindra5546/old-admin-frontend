import * as yup from 'yup';

export const PurchaseValidation = yup.object().shape({
  purchaseAmount: yup
    .number()
    .typeError('Purchase amount must be a valid number')
    .transform((value, originalValue) =>
      originalValue === '' ? undefined : value
    )
    .required('Purchase amount is required'),
  file: yup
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
    .test('fileSize', 'File size must be less than 512KB', (value) => {
      if (!value) return false;
      return value.size <= 512 * 1024;
    })
});

