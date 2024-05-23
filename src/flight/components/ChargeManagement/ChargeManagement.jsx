import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import SelectInputController from '../../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../common/components/FormComponents/SimpleFormBuilder';
import useFlightCreate from '../../hooks/useFlightCreate';
import PageTitle from '../SharedLayouts/PageTitle';
import { notifyError } from '../SharedLayouts/Toaster';

const ChargeManagement = () => {
  //.........getting Type data.........//
  const { data: { data: feesType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCalculationTypes'
  ]);

  let feesTypeData = feesType?.map((item = {}) => `${item?.id}`);

  // schema
  const charge_management_schema = yup
    .object({
      platformFeesType: yup
        .mixed()
        .oneOf(feesTypeData ?? [], 'Fee Type is required')
        .required(),
      platformFees: yup
        .string()
        .test('isValue', 'Value type is not selected', (value, context) => {
          return !!context.parent.platformFeesType;
        })
        .test(
          'greaterThanZero',
          'Min 1 digit, Max input value 100, after Decimal point 2 digits.',
          (value, context) => {
            // Check the condition based on type
            if (context.parent.platformFeesType === 'P') {
              return (
                parseFloat(value) > 0 &&
                parseFloat(value) <= 100 &&
                value.match(/^\d+(?:\.\d{1,2})?$/)
              );
            }
            return true;
          }
        )
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
          (value, context) => {
            // Check the condition based on type
            if (context.parent.platformFeesType === 'F') {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          }
        ),

      reissuePenalty: yup
        .string()
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
          (value) => {
            if (value) {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          }
        )
        .required('Re Issue Penalty is Required'),

      reissueServiceCharge: yup
        .string()
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
          (value) => {
            if (value) {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          }
        )
        .required('Re Issue Service Charge is Required'),

      refundPenalty: yup
        .string()
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
          (value) => {
            if (value) {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          }
        )
        .required('Refund Penalty is Required'),

      refundServiceCharge: yup
        .string()
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
          (value) => {
            if (value) {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          }
        )
        .required('Refund Service Charge is Required'),

      aitFeesType: yup
        .mixed()
        .oneOf(feesTypeData ?? [], 'Fee Type is required')
        .required(),
      aitFees: yup
        .string()
        .test('isValue', 'Value type is not selected', (value, context) => {
          return !!context.parent.aitFeesType;
        })
        .test(
          'greaterThanZero',
          'Min 1 digit, Max input value 99, after Decimal point 2 digits.',
          (value, context) => {
            // Check the condition based on type
            if (context.parent.aitFeesType === 'P') {
              return (
                parseFloat(value) > 0 &&
                parseFloat(value) <= 100 &&
                value.match(/^\d+(?:\.\d{1,2})?$/)
              );
            }
            return true;
          }
        )
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
          (value, context) => {
            // Check the condition based on type
            if (context.parent.aitFeesType === 'F') {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          }
        )
    })
    .required();

  const {
    data: { data: chargeManagementData = {} } = {},
    refetch: dataRefetch
  } = useQuery([`/api/ChargeManagement/GetCurrentItem`], {
    cacheTime: 0,
    onSuccess: (res) => {
      setFormValues(res.data);
    },
    onError: (error) => {
      notifyError(error.response.data.message);
    }
  });

  // charge management create and update mutation
  const {
    mutate: chargeManagamentAddUpdateMutatae,
    isLoading: chargeManagementAddUpdateLoading
  } = useFlightCreate({
    endpoint: '/api/ChargeManagement/AddUpdate',
    onSuccess: () => {
      dataRefetch();
    }
  });

  const setFormValues = (data) => {
    reset();
    setValue('platformFeesType', `${data.platformFeesType}`);
    setValue('platformFees', data.platformFees);
    setValue('reissuePenalty', `${data.reissuePenalty}`);
    setValue('reissueServiceCharge', `${data.reissueServiceCharge}`);
    setValue('refundPenalty', `${data.refundPenalty}`);
    setValue('refundServiceCharge', `${data.refundServiceCharge}`);
    setValue('aitFeesType', `${data.aitFeesType}`);
    setValue('aitFees', data.aitFees);
  };

  // submit form
  const onSubmit = (data) => {
    data['id'] = chargeManagementData?.id;
    chargeManagamentAddUpdateMutatae(data);
  };

  // markup submit form
  const { control, handleSubmit, reset, setValue } = useForm({
    mode: 'all',
    resolver: yupResolver(charge_management_schema)
  });

  const formInputs = [
    {
      name: 'platformFeesType',
      label: 'Platform Fee Type',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: feesType
      }
    },
    {
      name: 'reissuePenalty',
      label: 'Re-Issue Penalty',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'platformFees',
      label: 'Platform Fee',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'reissueServiceCharge',
      label: 'Re-Issue Service Charge',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'aitFeesType',
      label: 'AIT Fee Type',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: feesType
      }
    },
    {
      name: 'refundPenalty',
      label: 'Refund Penalty',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'aitFees',
      label: 'AIT Fee',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'refundServiceCharge',
      label: 'Refund Service Charge',
      required: true,
      inputProps: {
        type: 'number'
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle activeMenu="Charge Management" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Charge Management</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <SimpleFormBuilder
                    control={control}
                    formInputs={formInputs}
                  />
                  <SimpleFormActions
                    onFormReset={() => setFormValues(chargeManagementData)}
                    onUpdateReset={() => setFormValues(chargeManagementData)}
                    isLoading={chargeManagementAddUpdateLoading}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default ChargeManagement;
