import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import FilePickerController from '../../../../common/components/FormComponents/FilePickerController';
import FormInputLabel from '../../../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';
import { saveConfirmation } from '../../../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../../../flight/helpers/validationMessageHandler';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import { validateDate } from '../../../../utilities/validationUtils';
import useAdminPanelCreate from '../../../hooks/useAdminPanelCreate';

const OfflinePaymentDetails = ({
  serviceId = '',
  bookingOrRequestID = '',
  invoiceCode = '',
  bookingCode = '',
  minPaymentDate = null,
  setQuery,
  refetch = () => {}
}) => {
  //.........getting payment Method Data.........//
  const { data: { data: paymentMethodData = [] } = {} } = useQuery(
    ['/api/PaymentMethod/DropdownForPaymentMethods'],
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  // schema
  const schema = yup.object().shape({
    paymentMethodId: yup
      .number()
      .typeError('The field cannot be left blank.')
      .required('The field cannot be left blank.'),
    paymentAmount: yup
      .string()
      .required('The field cannot be left blank.')
      .matches(
        /^\d{1,16}(?:\.\d{0,2})?$/,
        'Min 1 digit, Max 16 digits, after Decimal point 2 digits.'
      ),

    paymentDate: validateDate().required('The field cannot be left blank.'),
    transactionReferenceNumber: yup
      .string()
      .required('Transaction reference number is required')
      .max(20, 'The field cannot be more than 20 characters.'),
    remarks: yup
      .string()
      .max(200, 'The field cannot be more than 200 characters.'),
    attachmentUrl: yup.mixed().required('Attachment is required.')
  });

  // Hook Form Initalize
  const {
    control,
    handleSubmit,
    reset: resetForm
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  const {
    mutate: offlinePaymentDetailsMutate,
    isLoading: offlinePaymentDetailsLoading
  } = useAdminPanelCreate({
    endpoint: '/api/PaymentReceive/PaymentReceiveAddByInvoice',
    isMultiPart: true,
    onSuccess: () => {
      resetForm();
      refetch();
    }
  });

  const handleReset = () => {
    resetForm();
    const fileInput = document.getElementById('val-attachment');
    if (fileInput) fileInput.value = '';
  };

  const handleFormSubmit = async (data) => {
    const { isConfirmed = false } = await saveConfirmation();
    if (!isConfirmed) return;

    const payload = {
      InvoiceCode: invoiceCode,
      TransactionReferenceNumber: data.transactionReferenceNumber,
      PaymentDate: data.paymentDate,
      PaymentAmount: Number(data.paymentAmount),
      PaymentMethodId: Number(data.paymentMethodId),
      AttachmentUrl: data.attachmentUrl,
      Remarks: data.remarks
    };

    offlinePaymentDetailsMutate(payload);
  };

  const inputFields = [
    {
      name: 'paymentMethodId',
      label: 'Payment Mode',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: paymentMethodData
      }
    },
    {
      name: 'paymentDate',
      label: 'Payment Date',
      required: true,
      controller: DatePickerController,
      inputProps: {
        defaultValue: new Date(),
        max: new Date(),
        min: minPaymentDate
      }
    },
    {
      name: 'paymentAmount',
      label: 'Receive Amount',
      required: true
    },
    {
      name: 'transactionReferenceNumber',
      required: true,
      label: 'TXN Reference'
    },

    {
      name: 'attachmentUrl',
      required: true,
      label: 'Attachment',
      controller: FilePickerController
    },

    {
      name: 'remarks',
      label: 'Remarks'
    }
  ];

  return (
    <div className="card">
      <div className="card-header">
        <h4>Payment Details</h4>
      </div>
      <div className="card-body ">
        <form
          className="form-group row"
          onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="col-xl-6">
            {/* Form  */}
            {inputFields.map(
              ({
                name = ' ',
                label = '',
                controller: InputController = TextInputController,
                inputProps = {},
                required = false
              }) => (
                <div className={`col-xl-12 form-group mb-3 row`} key={name}>
                  <div className="col-xl-4">
                    <FormInputLabel
                      label={label || convertToTitleCase(name)}
                      inputName={name}
                      required={required}
                    />
                  </div>
                  <div className="col-xl-8">
                    <InputController
                      control={control}
                      name={name}
                      {...inputProps}
                    />
                  </div>
                </div>
              )
            )}
          </div>

          <SimpleFormActions
            isLoading={offlinePaymentDetailsLoading}
            onFormReset={() => handleReset()}
          />
        </form>
      </div>
    </div>
  );
};

export default OfflinePaymentDetails;
