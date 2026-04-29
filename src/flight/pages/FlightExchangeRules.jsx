import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import EmptyAreaController from '../../common/components/FormComponents/EmptyAreaController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import Loader from '../components/SharedLayouts/Loader';
import PageTitle from '../components/SharedLayouts/PageTitle';
import TableEmptyMessage from '../components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../components/SharedLayouts/TableLoaderSkeleton';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

const FlightExchangeRules = () => {
  const [exchangeId, setExchangeId] = useState(null);
  const [clickedRowIndex, setClickedRowIndex] = useState(null);
  const { page, size, searchParam } = useUrlPagination();

  const handleClick = (idx) => {
    setClickedRowIndex(idx);
  };

  const { data: { data: suppliers = [] } = {} } = useQuery([
    '/api/Supplier/DropdownForSuppliers'
  ]);

  const { data: { data: airlines = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlines'
  ]);

  const { data: { data: flightTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  const configurationModes = [
    {
      id: 1,
      name: 'Manual'
    },
    {
      id: 2,
      name: 'Auto'
    }
  ];

  const selectionTypes = [
    {
      id: 1,
      name: 'All'
    },
    {
      id: 2,
      name: 'Partial'
    }
  ];

  const schema = yup
    .object()
    .shape({
      name: yup.string().trim().required('Name is Required'),
      flightTypeId: validateNumber().required('Flight Type is Required'),
      supplierId: validateNumber().required('Supplier is Required'),
      airlineId: validateNumber().required('Airline is Required'),
      voidConfigurationType: validateNumber().required(
        'Void Config Type is Required'
      ),
      voidBeforeInMinutes: validateNumber()
        .required('Void Before is Required')
        .min(1, 'Void Before must be at least 1 minute')
        .max(99999999, 'Void Before minutes cannot exceed 8 digits.'),
      voidPaxSelectionType: validateNumber().required(
        'Void Pax Type is Required'
      ),
      refundConfigurationType: validateNumber().required(
        'Refund Config Type is Required'
      ),
      refundBeforeInMinutes: validateNumber()
        .required('Refund Before is Required')
        .min(1, 'Refund Before must be at least 1 minute')
        .max(99999999, 'Refund Before minutes cannot exceed 8 digits.'),
      refundPaxSelectionType: validateNumber().required(
        'Refund Pax Type is Required'
      ),
      refundFullPaxType: validateNumber().when(
        'refundDecideAutoOnPaxSelection',
        (value, schema) =>
          !value[0]
            ? schema.notRequired()
            : schema.required('Refund Full Pax Type is Required')
      ),
      refundPartialPaxType: validateNumber().when(
        'refundDecideAutoOnPaxSelection',
        (value, schema) =>
          !value[0]
            ? schema.notRequired()
            : schema.required('Refund Partial Pax Type is Required')
      ),
      reissueConfigurationType: validateNumber().required(
        'Reissue Config Type is Required'
      ),
      reissueBeforeInMinutes: validateNumber()
        .required('Reissue Before is Required')
        .min(1, 'Reissue Before must be at least 1 minute')
        .max(99999999, 'Reissue Before minutes cannot exceed 8 digits.'),
      reissuePaxSelectionType: validateNumber().required(
        'Reissue Pax Type is Required'
      )
    })
    .required();

  const {
    data: { data: allData = {} } = {},
    isLoading,
    refetch: dataRefetch
  } = useQuery(
    [
      `/api/FlightExchangeRule/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      cacheTime: 0,
      onError: (error) => {
        handleOnErrorValidationMessage(error);
      }
    }
  );

  //getting Single Data
  const {
    data: { data: singleData = {} } = {},
    refetch: flightExchangeRuleRefetch
  } = useQuery([`/api/FlightExchangeRule/Get/${exchangeId}`], {
    enabled: !!exchangeId,
    cacheTime: 0,
    onSuccess: ({ data }) => {
      setFormValues(data);
    },
    onError: (response) => {
      ('');
      handleOnErrorValidationMessage(response);
    }
  });

  const { mutate: addMutate, isLoading: addMutateLoading } = useFlightCreate({
    endpoint: '/api/FlightExchangeRule/Add',
    onSuccess: () => {
      reset();
      dataRefetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateMutateLoading } =
    useFlightUpdate({
      endpoint: '/api/FlightExchangeRule/Update',
      onSuccess: () => {
        reset();
        setExchangeId(null);
        dataRefetch();
      }
    });

  const { mutate: deleteMutation, isLoading: deleteLoading } = useFlightDelete({
    endpoint: '/api/FlightExchangeRule/Delete',
    onSuccess: () => {
      dataRefetch();
    }
  });

  const setFormValues = (data) => {
    reset();
    formInputs?.forEach((el) => {
      setValue(el?.name, data[el?.name]);
    });
    voidConfigInputs?.forEach((el) => {
      setValue(el?.name, data[el?.name]);
    });
    reissueConfigInputs?.forEach((el) => {
      setValue(el?.name, data[el?.name]);
    });
    refundConfigInputs?.forEach((el) => {
      setValue(el?.name, data[el?.name]);
    });
    setValue('flightTypeId', data?.flightTypeId || 0);
    scrollToForm();
  };

  // submit form
  const onSubmit = (data) => {
    data.flightTypeId === 0 ? (data.flightTypeId = null) : data.flightTypeId;

    if (exchangeId) {
      data['id'] = exchangeId;
      updateMutate(data);
      return;
    }
    addMutate(data);
  };

  // markup submit form
  const { control, handleSubmit, watch, setValue, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues: {
      isActive: true,
      refundDecideAutoOnPaxSelection: false,
      reissueJourneyChangeAllowed: true,
      reissueCabinClassUpgradeAllowed: true,
      voidJourneySelectionType: null,
      refundJourneySelectionType: null,
      reissueJourneySelectionType: null
    }
  });

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    reset();
  };

  // common form inputs
  const formInputs = [
    {
      name: 'name',
      required: true
    },
    {
      name: 'flightTypeId',
      label: 'Flight Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: [{ id: 0, name: 'All' }, ...flightTypes]
      }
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
        options: configurationModes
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
        options: selectionTypes,
        isClearable: true
      }
    },
    {
      name: 'voidPaxSelectionType',
      label: 'Pax Selection Type',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: selectionTypes
      }
    }
  ];

  const refundAutoPaxSelection = watch('refundDecideAutoOnPaxSelection');

  // refund config form inputs
  const refundConfigInputs = [
    {
      name: 'refundConfigurationType',
      label: 'Refund Config Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: configurationModes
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
        options: selectionTypes,
        isClearable: true
      }
    },
    {
      name: 'refundPaxSelectionType',
      label: 'Pax Selection Type',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: selectionTypes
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
      required: refundAutoPaxSelection,
      controller: ReactSelectInputController,
      inputProps: {
        readOnly: !refundAutoPaxSelection,
        options: configurationModes
      }
    },
    {
      name: 'refundPartialPaxType',
      required: refundAutoPaxSelection,
      controller: ReactSelectInputController,
      inputProps: {
        readOnly: !refundAutoPaxSelection,
        options: configurationModes
      }
    }
  ];

  useEffect(() => {
    if (!refundAutoPaxSelection) {
      setValue('refundFullPaxType', null);
      setValue('refundPartialPaxType', null);
    } else if (singleData?.id) {
      setValue('refundFullPaxType', singleData?.refundFullPaxType);
      setValue('refundPartialPaxType', singleData?.refundPartialPaxType);
    } else {
      setValue('refundFullPaxType', null);
      setValue('refundPartialPaxType', null);
    }
  }, [refundAutoPaxSelection]);

  // reissue config form inputs
  const reissueConfigInputs = [
    {
      name: 'reissueConfigurationType',
      label: 'Reissue Config Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: configurationModes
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
      controller: ReactSelectInputController,
      inputProps: {
        options: selectionTypes,
        isClearable: true
      }
    },
    {
      name: 'reissuePaxSelectionType',
      label: 'Pax Selection Type',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: selectionTypes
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
                        onFormReset={() => {
                          reset();
                          setExchangeId(null);
                        }}
                        onUpdateReset={() => flightExchangeRuleRefetch()}
                        isLoading={addMutateLoading || updateMutateLoading}
                        isUpdating={exchangeId}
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

      <PermissionWrapper componentCode={FlightComponentCode.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Flight Exchange Rules List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Name" />
              </div>
            </div>
          </div>

          <div className="card-body">
            <div className="card-body">
              <Table
                responsive
                className="primary-table-bordered table-bordered table-container">
                <thead className="thead-primary text-center">
                  <tr
                    className="text-white bg-primary"
                    style={{
                      whiteSpace: 'nowrap',
                      fontWeight: 'bold'
                    }}>
                    <th colSpan={5}></th>
                    <th colSpan={4}>Void</th>
                    <th colSpan={6}>Refund</th>
                    <th colSpan={6}>Reissue</th>
                    <th className="text-center sticky-col-right"></th>
                  </tr>

                  <tr>
                    <th rowSpan={2}>SL</th>
                    <th rowSpan={2}>Name</th>
                    <th rowSpan={2}>Supplier</th>
                    <th rowSpan={2}>Airline</th>
                    <th rowSpan={2}>Flight Type</th>
                    {/* void */}
                    <th rowSpan={2}>Type</th>
                    <th rowSpan={2}>Before</th>
                    <th rowSpan={2}>Journey Type</th>
                    <th rowSpan={2}>Pax Selction</th>
                    {/* refund */}
                    <th rowSpan={2}>Default Type</th>
                    <th colSpan={2}>Type On Pax Selection</th>
                    <th rowSpan={2}>Before</th>
                    <th rowSpan={2}>Journey Type</th>
                    <th rowSpan={2}>Pax Selction</th>
                    {/* reissue */}
                    <th rowSpan={2}>Type</th>
                    <th rowSpan={2}>Before</th>
                    <th rowSpan={2}>Journey Type</th>
                    <th rowSpan={2}>Pax Selction</th>
                    <th rowSpan={2}>Journey Change</th>
                    <th rowSpan={2}>Cabin Upgradable</th>
                    <th className="text-center sticky-col-right" rowSpan={2}>
                      Actions
                    </th>
                  </tr>

                  <tr>
                    {/* refund */}
                    <th>Full Pax</th>
                    <th>Partial Pax</th>
                  </tr>
                </thead>
                {isLoading ? (
                  <TableLoaderSkeleton />
                ) : (
                  <>
                    {!allData?.data?.length && <TableEmptyMessage />}
                    <tbody>
                      {allData?.data?.map((data, i) => (
                        <Fragment key={i + 1}>
                          <tr
                            onClick={() => handleClick(i)}
                            className={`${clickedRowIndex === i ? 'selected-row' : ''} `}>
                            <td>{(page - 1) * size + (i + 1)}</td>
                            <td>{data?.name || 'N/A'}</td>
                            <td>{data?.supplierName || 'N/A'}</td>
                            <td>{data?.airlineName || 'N/A'}</td>
                            <td>
                              {data?.flightTypeId === 1
                                ? 'Domestic'
                                : data?.flightTypeId === 2
                                  ? 'International'
                                  : 'All'}
                            </td>
                            {/* void */}
                            <td>{data?.voidConfigurationTypeName || 'N/A'}</td>
                            <td>{data?.voidBeforeInMinutes || 'N/A'}</td>
                            <td>
                              {data?.voidJourneySelectionTypeName || 'N/A'}
                            </td>
                            <td>{data?.voidPaxSelectionTypeName || 'N/A'}</td>
                            {/* refund */}
                            <td>
                              {data?.refundConfigurationTypeName || 'N/A'}
                            </td>
                            <td>{data?.refundFullPaxTypeName || 'N/A'}</td>
                            <td>{data?.refundPartialPaxTypeName || 'N/A'}</td>
                            <td>{data?.refundBeforeInMinutes || 'N/A'}</td>
                            <td>
                              {data?.refundJourneySelectionTypeName || 'N/A'}
                            </td>
                            <td>{data?.refundPaxSelectionTypeName || 'N/A'}</td>
                            {/* reissue */}
                            <td>
                              {data?.reissueConfigurationTypeName || 'N/A'}
                            </td>
                            <td>{data?.reissueBeforeInMinutes || 'N/A'}</td>
                            <td>
                              {data?.reissueJourneySelectionTypeName || 'N/A'}
                            </td>
                            <td>
                              {data?.reissuePaxSelectionTypeName || 'N/A'}
                            </td>
                            <td>
                              <ActiveStatusTableCell
                                activeText="Yes"
                                inactiveText="No"
                                isActive={data?.reissueJourneyChangeAllowed}
                              />
                            </td>
                            <td>
                              <ActiveStatusTableCell
                                activeText="Yes"
                                inactiveText="No"
                                isActive={data?.reissueCabinClassUpgradeAllowed}
                              />
                            </td>
                            {/* actions  */}
                            <td className="text-center sticky-col-right">
                              <div className="d-flex gap-1 justify-content-center">
                                <PermissionWrapper
                                  componentCode={FlightComponentCode.Update}>
                                  <button
                                    onClick={() => setExchangeId(data?.id)}
                                    disabled={exchangeId === data?.id}
                                    className="btn btn-primary shadow btn-xs sharp me-1">
                                    <i className="fas fa-edit"></i>
                                  </button>
                                </PermissionWrapper>

                                <PermissionWrapper
                                  componentCode={FlightComponentCode.Delete}>
                                  {deleteLoading && exchangeId === data?.id ? (
                                    <Loader />
                                  ) : (
                                    <button
                                      className="btn btn-danger shadow btn-xs sharp"
                                      onClick={() => {
                                        handleDelete(data?.id);
                                      }}>
                                      <i className="fa fa-trash"></i>
                                    </button>
                                  )}
                                </PermissionWrapper>
                              </div>
                            </td>
                          </tr>
                        </Fragment>
                      ))}
                    </tbody>
                  </>
                )}
              </Table>

              <TablePagination
                totalPages={allData?.data?.totalPages}
                totalRecords={allData?.data?.totalRecords}
              />
            </div>

            <TablePagination
              totalPages={allData?.totalPages}
              totalRecords={allData?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </Fragment>
  );
};

export default FlightExchangeRules;

