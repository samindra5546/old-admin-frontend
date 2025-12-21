import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import EmptyAreaController from '../../common/components/FormComponents/EmptyAreaController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { validateNumber } from '../../utilities/validationUtils';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

const FlightExchangeRules = () => {
  const { data: { data: suppliers = [] } = {} } = useQuery([
    '/api/Supplier/DropdownForSuppliers'
  ]);

  const { data: { data: airlines = [] } = {} } = useQuery([
    '/api/Supplier/DropdownForAirlines'
  ]);

  const schema = yup
    .object()
    .shape({
      name: yup.string().trim().required('Name is Required'),
      supplierId: validateNumber().required('Supplier is Required'),
      airlineId: validateNumber().required('Airline is Required'),
      voidConfigurationType: validateNumber().required(
        'Void Config Type is Required'
      ),
      voidBeforeInMinutes: validateNumber()
        .required('Void Before is Required')
        .min(1, 'Void Before must be at least 1 minute'),
      voidPaxSelectionType: validateNumber().required(
        'Void Pax Type is Required'
      ),
      refundConfigurationType: validateNumber().required(
        'Refund Config Type is Required'
      ),
      refundBeforeInMinutes: validateNumber()
        .required('Refund Before is Required')
        .min(1, 'Refund Before must be at least 1 minute'),
      refundPaxSelectionType: validateNumber().required(
        'Refund Pax Type is Required'
      ),
      refundFullPaxType: validateNumber().required(
        'Refund Full Pax Type is Required'
      ),
      refundPartialPaxType: validateNumber().required(
        'Refund Partial Pax Type is Required'
      ),
      reissueConfigurationType: validateNumber().required(
        'Reissue Config Type is Required'
      ),
      reissueBeforeInMinutes: validateNumber()
        .required('Reissue Before is Required')
        .min(1, 'Reissue Before must be at least 1 minute'),
      reissuePaxSelectionType: validateNumber().required(
        'Reissue Pax Type is Required'
      )
    })
    .required();

  const {
    data: { data: allData = {} } = {},
    isLoading,
    refetch: dataRefetch
  } = useQuery([`/api/FlightExchangeRule/GetCurrentItem`], {
    cacheTime: 0,
    onSuccess: (res) => {
      setFormValues(res.data);
    },
    onError: (error) => {
      handleOnErrorValidationMessage(error);
    }
  });

  const { mutate: addMutate, isLoading: addMutateLoading } = useFlightCreate({
    endpoint: '/api/FlightExchangeRule/Add',
    onSuccess: () => {
      dataRefetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateMutateLoading } =
    useFlightUpdate({
      endpoint: '/api/FlightExchangeRule/Update',
      onSuccess: () => {
        dataRefetch();
      }
    });

  const setFormValues = (data) => {
    reset();
    setValue('reissuePenalty', 0);
    setValue('reissueServiceCharge', 0);
    setValue('reissueConvenienceRate', `${data.reissueConvenienceRate}`);
    setValue('refundPenalty', 0);
    setValue('refundServiceCharge', 0);
    setValue('refundConvenienceRate', `${data.refundConvenienceRate}`);
    setValue('aitFees', data.aitFees);
    setValue('reissueChargeDomesticAdult', data.reissueChargeDomesticAdult);
    setValue('reissueChargeDomesticChild', data.reissueChargeDomesticChild);
    setValue('reissueChargeDomesticInfant', data.reissueChargeDomesticInfant);
    setValue(
      'reissueChargeInternationalAdult',
      data.reissueChargeInternationalAdult
    );
    setValue(
      'reissueChargeInternationalChild',
      data.reissueChargeInternationalChild
    );
    setValue(
      'reissueChargeInternationalInfant',
      data.reissueChargeInternationalInfant
    );
    setValue('refundChargeDomesticAdult', data.refundChargeDomesticAdult);
    setValue('refundChargeDomesticChild', data.refundChargeDomesticChild);
    setValue('refundChargeDomesticInfant', data.refundChargeDomesticInfant);
    setValue(
      'refundChargeInternationalAdult',
      data.refundChargeInternationalAdult
    );
    setValue(
      'refundChargeInternationalChild',
      data.refundChargeInternationalChild
    );
    setValue(
      'refundChargeInternationalInfant',
      data.refundChargeInternationalInfant
    );
  };

  // submit form
  const onSubmit = (data) => {
    if (allData?.id) {
      data['id'] = allData?.id;
      updateMutate(data);
      return;
    }
    addMutate(data);
  };

  // markup submit form
  const { control, handleSubmit, reset, setValue } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues: {
      voidJourneySelectionType: 30,
      refundJourneySelectionType: 30,
      reissueJourneySelectionType: 30,
      isActive: true,
      refundDecideAutoOnPaxSelection: true,
      reissueJourneyChangeAllowed: true,
      reissueCabinClassUpgradeAllowed: true
    }
  });

  // common form inputs
  const formInputs = [
    {
      name: 'name',
      required: true
    },
    {
      name: 'supplierId',
      label: 'Supplier',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: suppliers
      }
    },
    {
      name: 'airlineId',
      label: 'Airline',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airlines
      }
    },
    {
      name: 'isActive',
      label: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    }
  ];

  // void config form inputs
  const voidConfigInputs = [
    {
      name: 'voidConfigurationType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          {
            id: 1,
            name: 'Auto'
          },
          {
            id: 2,
            name: 'Manual'
          }
        ]
      }
    },
    {
      name: 'voidBeforeInMinutes',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'voidJourneySelectionType',
      label: 'Full Journey Type',
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          {
            id: 1,
            name: 'All'
          },
          {
            id: 2,
            name: 'Partial'
          }
        ]
      }
    },
    {
      name: 'voidPaxSelectionType',
      label: 'Pax Selection Type',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: [
          {
            id: 1,
            name: 'All'
          },
          {
            id: 2,
            name: 'Partial'
          }
        ]
      }
    }
  ];

  // refund config form inputs
  const refundConfigInputs = [
    {
      name: 'refundConfigurationType',
      label: 'Refund Config Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          {
            id: 1,
            name: 'Auto'
          },
          {
            id: 2,
            name: 'Manual'
          }
        ]
      }
    },
    {
      name: 'refundBeforeInMinutes',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'refundJourneySelectionType',
      label: 'Full Journey Type',
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          {
            id: 1,
            name: 'All'
          },
          {
            id: 2,
            name: 'Partial'
          }
        ]
      }
    },
    {
      name: 'refundPaxSelectionType',
      label: 'Pax Selection Type',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: [
          {
            id: 1,
            name: 'All'
          },
          {
            id: 2,
            name: 'Partial'
          }
        ]
      }
    },
    {
      name: 'refundDecideAutoOnPaxSelection',
      label: 'Decide Auto Pax Selection',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    },
    {
      name: '',
      controller: EmptyAreaController
    },
    {
      name: 'refundFullPaxType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          {
            id: 1,
            name: 'All'
          },
          {
            id: 2,
            name: 'Partial'
          }
        ]
      }
    },
    {
      name: 'refundPartialPaxType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          {
            id: 1,
            name: 'All'
          },
          {
            id: 2,
            name: 'Partial'
          }
        ]
      }
    }
  ];

  // reissue config form inputs
  const reissueConfigInputs = [
    {
      name: 'reissueConfigurationType',
      label: 'Reissue Config Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          {
            id: 1,
            name: 'Auto'
          },
          {
            id: 2,
            name: 'Manual'
          }
        ]
      }
    },
    {
      name: 'reissueBeforeInMinutes',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'reissueJourneySelectionType',
      label: 'Full Journey Type',
      inputProps: {
        options: [
          {
            id: 1,
            name: 'All'
          },
          {
            id: 2,
            name: 'Partial'
          }
        ]
      }
    },
    {
      name: 'reissuePaxSelectionType',
      label: 'Pax Selection Type',
      required: true,
      inputProps: {
        options: [
          {
            id: 1,
            name: 'All'
          },
          {
            id: 2,
            name: 'Partial'
          }
        ]
      }
    },
    {
      name: 'reissueJourneyChangeAllowed',
      label: 'Journey Change',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    },
    {
      name: 'reissueCabinClassUpgradeAllowed',
      label: 'Cabin Class Upgradable',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Flight Exchange Rules"
        motherMenu="Configuration"
      />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}>
          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-header">
                  <h4 className="card-title">Flight Exchange Rules</h4>
                </div>
                <div className="card-body">
                  <div className="form-validation">
                    <form
                      className="form-valide"
                      onSubmit={handleSubmit(onSubmit)}>
                      <SimpleFormBuilder
                        control={control}
                        formInputs={formInputs}
                      />

                      {/* Void Config*/}
                      <div className="mt-4">
                        <h4 className="">Void Config</h4>
                      </div>
                      <hr />

                      <SimpleFormBuilder
                        control={control}
                        formInputs={voidConfigInputs}
                      />

                      {/* Refund Config*/}
                      <div className="mt-4">
                        <h4 className="">Refund Config</h4>
                      </div>
                      <hr />

                      <SimpleFormBuilder
                        control={control}
                        formInputs={refundConfigInputs}
                      />

                      {/* Reissue Config*/}
                      <div className="mt-4">
                        <h4 className="">Reissue Config</h4>
                      </div>
                      <hr />

                      <SimpleFormBuilder
                        control={control}
                        formInputs={reissueConfigInputs}
                      />

                      {/* Actions  */}
                      <SimpleFormActions
                        onFormReset={() => setFormValues(allData)}
                        onUpdateReset={() => setFormValues(allData)}
                        isLoading={addMutateLoading || updateMutateLoading}
                        disableActions={isLoading}
                      />
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>
      </PermissionWrapper>
    </Fragment>
  );
};

export default FlightExchangeRules;
