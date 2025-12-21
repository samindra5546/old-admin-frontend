import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import * as yup from 'yup';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import FormInputLabel from '../../../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';
import { saveConfirmation } from '../../../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../../../flight/helpers/validationMessageHandler';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import { validateDate } from '../../../../utilities/validationUtils';
import useAdminPanelCreate from '../../../hooks/useAdminPanelCreate';

const ManualRefundSubmission = ({
  serviceId = '',
  bookingOrRequestID = '',
  successCallback,
  disableActions = false,
  maxRefundAmount = 0,
  receiveAmount = 0
}) => {
  const {
    mutate: manualRefundDetailsMutate,
    isLoading: manualRefundDetailsLoading
  } = useAdminPanelCreate({
    endpoint: '/api/ManualRefund/ManualRefundAdd',
    onSuccess: () => {
      successCallback();
      reset();
    }
  });

  const { data: { data: paymentMethodData = [] } = {} } = useQuery(
    ['/api/PaymentMethod/DropdownForPaymentMethods'],
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const schema = yup.object().shape({
    paymentMethodId: yup
      .number()
      .typeError('This is required')
      .required('This is required'),
    refundAmount: yup
      .string()
      .test(
        'validRefundAmount',
        `Min value 1, Max value ${maxRefundAmount}, Min 1 digit, Max 16 digits, after Decimal point 2 digits.`,
        (value) => {
          const numberValue = parseFloat(value);
          return (
            /^(?=.*\d)\d{1,16}(?:\.\d{1,2})?$/.test(value) &&
            numberValue > 0 &&
            numberValue <= maxRefundAmount
          );
        }
      ),
    supplierPenalty: yup
      .string()
      .required('Supplier Penalty is required')
      .test('check-positive', "Supplier Penalty can't be negetive", (value) => {
        return value >= 0;
      })
      .test('validSupplierPenalty', 'Supplier Penalty is invalid', (value) => {
        return /^(?=.*\d)\d{1,16}(?:\.\d{1,2})?$/.test(value);
      }),
    serviceCharge: yup
      .string()
      .required('Service Charge is required.')
      .test('check-positive', "Service charge can't be negetive", (value) => {
        return value >= 0;
      })
      .test('validServiceCharge', 'Service Charge is invalid', (value) => {
        return /^(?=.*\d)\d{1,16}(?:\.\d{1,2})?$/.test(value) && value >= 0;
      }),
    refundReason: yup
      .string()
      .required('The field cannot be left blank.')
      .max(500, 'The field cannot be more than 500 characters.'),
    refundDate: validateDate().required('Refund Date is required'),
    transactionReferenceNumber: yup
      .string()
      .required('Transaction Reference Number is required')
      .max(20, 'The field cannot be more than 20 characters.')
  });

  const { control, handleSubmit, reset, setValue } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues: {
      refundAmount: 0,
      supplierPenalty: '',
      serviceCharge: ''
    }
  });

  const onSubmit = (data) => {
    delete data?.['refundAmount'];
    const payload = { ...data, serviceId, bookingOrRequestID };

    saveConfirmation().then(({ isConfirmed = false }) => {
      if (isConfirmed) {
        data['serviceId'] = serviceId;
        data['bookingOrRequestID'] = bookingOrRequestID;
        manualRefundDetailsMutate(payload);
      }
    });
  };

  const supplierNService = useWatch({
    control,
    name: ['supplierPenalty', 'serviceCharge']
  });
  const [supplierPenalty, serviceCharge] = supplierNService;

  const inputFields = [
    {
      name: 'paymentMethodId',
      label: 'Refund Mode',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: paymentMethodData
      }
    },
    {
      name: 'refundDate',
      required: true,
      controller: DatePickerController,
      inputProps: {
        max: new Date()
      }
    },
    {
      name: 'refundAmount',
      inputProps: {
        readOnly: true,
        type: 'number'
      }
    },
    {
      name: 'supplierPenalty',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'serviceCharge',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'refundReason',
      required: true
    },
    {
      name: 'transactionReferenceNumber',
      label: 'TXN Reference',
      required: true
    }
  ];

  useEffect(() => {
    setValue(
      'refundAmount',
      receiveAmount -
        ((parseFloat(supplierPenalty) || 0) + (parseFloat(serviceCharge) || 0))
    );
  }, [supplierPenalty, serviceCharge]);

  return (
    <form className="form-group row" onSubmit={handleSubmit(onSubmit)}>
      <div className="col-xl-6">
        {/* Form  */}
        {inputFields.map(
          ({
            name = '',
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
        disableActions={disableActions}
        isLoading={manualRefundDetailsLoading}
        onFormReset={() => reset()}
      />
    </form>
  );
};

export default ManualRefundSubmission;
