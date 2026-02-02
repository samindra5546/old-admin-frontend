import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SelectInputController from '../../common/components/FormComponents/SelectInputController';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { validateNumber } from '../../utilities/validationUtils';
import CustomTable from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import SupplierUpdateModal from '../components/Flight/SupplierUpdateModal';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightUpdate from '../hooks/useFlightUpdate';

const Supplier = () => {
  const [supplierId, setSupplierId] = useState('');
  const inputFormRef = useRef(null);
  const [show, setShow] = useState(false);

  const handleClose = () => {
    handleFormReset();
    setShow(false);
  };
  const handleShow = () => setShow(true);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //.........getting Type data.........//
  const { data: { data: feesType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCalculationTypes'
  ]);

  let feesTypeData = feesType?.map((item = {}) => `${item?.id}`);

  //getting all data
  const {
    isLoading: allSupplierLoading,
    data: { data: allSupplier = {} } = {},
    refetch: allSupplierRefetch
  } = useQuery(
    [
      `/api/Supplier/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //getting Single Data
  const { refetch: supplierRefetch, isLoading: supplierLoading } = useQuery(
    [`/api/Supplier/Get/${supplierId}`],

    {
      enabled: !!supplierId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setSupplierId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //getting supplier type
  const { data: { data: supplierType = [] } = {} } = useQuery([
    `/api/CommonDropdown/DropdownForSupplierTypes`
  ]);

  //get common-supplier-name
  const { data: { data: commonSupplierNames = [] } = {} } = useQuery([
    `/api/CommonDropdown/DropdownForCommonSuppliers`
  ]);

  const { data: { data: airlinesPreferenceTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForSupplierPreferenceTypes'
  ]);

  const { data: { data: airlinesOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlines'
  ]);

  const aggreator = supplierType
    ?.find((supplier) => supplier?.name?.toLowerCase() === 'aggregator')
    ?.id?.toString();

  const gds = supplierType
    ?.find((supplier) => supplier?.name?.toLowerCase() === 'gds')
    ?.id?.toString();

  //supplier create validation schema
  let supplierTypeData = supplierType?.map((item = {}) => `${item?.id}`);

  // PUT mutation
  const { mutate: supplierUpdateMutate, isLoading: supplierUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/Supplier/Update',
      onSuccess: () => {
        supplierRefetch();
        allSupplierRefetch();
        setShow(false);
      }
    });

  const supplierSchema = yup
    .object()
    .shape({
      commonSupplierId: validateNumber().required(
        'Common supplier is required'
      ),
      name: yup
        .string()
        .trim()
        .required('Supplier name is required')
        .max(200, 'Supplier name should be less than 200 characters'),
      description: yup
        .string()
        .trim()
        .required('Description is required')
        .max(500, 'Description should be less than 500 characters'),
      supplierCode: yup
        .string()
        .trim()
        .required('Supplier code is required')
        .max(50, 'Supplier code should be less than 50 characters'),
      supplierShortCode: yup
        .string()
        .trim()
        .required('Supplier short code is required')
        .max(50, 'Supplier short code should be less than 50 characters'),
      supplierColorCode: yup
        .string()
        .trim()
        .required('Supplier Color is required')
        .max(50, 'Supplier Color should be less than 50 characters'),
      airlinePreferenceType: yup.number().notRequired(),
      airlines: yup
        .array()
        .when('airlinePreferenceType', (value, schema) =>
          !!value[0] && (isAggreator || isGds)
            ? schema.min(1, 'Airlines is required')
            : schema.notRequired()
        ),
      supplierType: yup
        .mixed()
        .oneOf(supplierTypeData ?? [], 'Choose a supplier type')
        .required(),

      feesType: yup
        .mixed()
        .when('supplierType', (supplierType, schema) =>
          supplierType[0] === aggreator
            ? schema
                .required('Fees Type is required')
                .oneOf(feesTypeData ?? [], 'Choose a type')
            : schema.notRequired()
        ),
      feesValue: yup
        .string()
        .trim()
        .when('supplierType', (supplierType, schema) =>
          supplierType[0] === aggreator
            ? schema
                .required('Fees Value is required')
                .matches(
                  /^(?=.*\d)\d{0,16}(\.\d{1,2})?$/,
                  'Min 1 digit, Max 16 digits, after Decimal point 2 digits.'
                )
            : schema.notRequired()
        )
    })
    .required();

  // Module submit form
  const {
    handleSubmit,
    setValue,
    setFocus,
    reset,
    watch,
    control,
    clearErrors
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(supplierSchema)
  });

  const selectedAirlinePreferenceType = useWatch({
    control,
    name: 'airlinePreferenceType'
  });

  const isAggreator = watch('supplierType') === aggreator;
  const isGds = watch('supplierType') === gds;

  useEffect(() => {
    if (!(isAggreator || isGds)) {
      setValue('airlinePreferenceType', null);
      setValue('airlines', []);
    }
  }, [isAggreator, isGds, supplierId]);

  useEffect(() => {
    if (watch('airlinePreferenceType') === 0) {
      setValue('airlines', []);
    }
  }, [watch('airlinePreferenceType')]);

  useEffect(() => {
    if (!selectedAirlinePreferenceType) {
      clearErrors('airlines');
    }
  }, [selectedAirlinePreferenceType]);

  const onSubmit = (data) => {
    if (data?.isAutoIntlTicketOneWay && data?.isAutoIntlTicketOneWayToBD) {
      return toast.error(
        "Both One Way and Outbound to BD (One Way) can't be enabled"
      );
    }

    if (supplierId) {
      data.id = supplierId;
      supplierUpdateMutate(
        watch('supplierType') === aggreator
          ? {
              ...data,
              supplierType: parseInt(data.supplierType),
              ...(watch('airlinePreferenceType') === 0 && {
                airlinePreferenceType: null
              })
            }
          : {
              ...data,
              supplierType: parseInt(data.supplierType),
              feesType: '',
              feesValue: 0,
              ...(watch('airlinePreferenceType') === 0 && {
                airlinePreferenceType: null
              })
            }
      );
    }
  };
  // supplier update handler
  const setFormValues = (data) => {
    reset();
    setSupplierId(data?.id);
    setValue('name', data?.name);
    setValue('description', data?.description);
    setValue('isActive', data?.isActive);
    setValue('isColorCodeVisible', data?.isColorCodeVisible);
    setValue('feesType', `${data?.feesType}`);
    setValue('feesValue', data?.feesValue);
    setValue('supplierType', `${data?.supplierType}`);
    setValue('commonSupplierId', `${data?.commonSupplierId}`);
    setValue('supplierCode', `${data?.supplierCode}`);
    setValue('supplierShortCode', `${data?.supplierShortCode}`);
    setValue('airlinePreferenceType', data?.airlinePreferenceType ?? 0);
    setValue('airlines', data?.airlines);
    setValue('supplierColorCode', `${data?.supplierColorCode}`);
    setValue('isBrandedFareEnabled', data?.isBrandedFareEnabled);
    setValue('hasReissueAPI', data?.hasReissueAPI);
    setValue('hasRefundAPI', data?.hasRefundAPI);
    setValue('hasVoidAPI', data?.hasVoidAPI);

    setValue('isAutoIntlTicketOneWay', data?.isAutoIntlTicketOneWay);
    setValue('isAutoIntlTicketOneWayToBD', data?.isAutoIntlTicketOneWayToBD);
    setValue('isAutoIntlTicketRoundTrip', data?.isAutoIntlTicketRoundTrip);
    setValue('isAutoIntlTicketMultiCity', data?.isAutoIntlTicketMultiCity);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const airlniesPreferenceTypesOptions = [
    { id: 0, name: 'Select' },
    ...airlinesPreferenceTypes.map((st) => ({
      id: st?.id,
      name: st?.name
    }))
  ];

  const formInputs = [
    {
      name: 'commonSupplierId',
      label: 'Common Supplier',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: commonSupplierNames?.map((cs) => {
          return {
            id: cs?.id?.toString(),
            name: cs?.name
          };
        })
      }
    },
    {
      name: 'name',
      label: 'Supplier Name',
      required: true
    },
    {
      name: 'supplierCode',
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'supplierShortCode',
      label: 'Short Code',
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'supplierType',
      label: 'Supplier Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: supplierType?.map((st) => {
          return {
            id: st?.id?.toString(),
            name: st?.name
          };
        })
      }
    },
    {
      name: 'feesType',
      required: true,
      showField: !isAggreator,
      controller: SelectInputController,
      inputProps: {
        options: feesType
      }
    },

    {
      name: 'feesValue',
      required: true,
      showField: !isAggreator,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'supplierColorCode',
      label: 'Color Code',
      required: true,
      inputProps: {
        type: 'color',
        defaultValue: '#000000'
      }
    },
    {
      name: 'airlinePreferenceType',
      controller: ReactSelectInputController,
      showField: !(isGds || isAggreator),
      inputProps: {
        options: airlniesPreferenceTypesOptions,
        defaultValue: 0
      }
    },
    {
      label: 'Airlines',
      name: 'airlines',
      showField: !(isGds || isAggreator),
      controller: ReactSelectInputController,
      required: !!watch('airlinePreferenceType'),
      inputProps: {
        readOnly: !watch('airlinePreferenceType'),
        isMulti: true,
        options: airlinesOptions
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
    },
    {
      name: 'isBrandedFareEnabled',
      label: 'Branded Fare',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No',
        defaultValue: false
      }
    },
    {
      name: 'hasReissueAPI',
      label: 'Reissue API Available',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No',
        defaultValue: false
      }
    },
    {
      name: 'isColorCodeVisible',
      label: 'Color Code Visible',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No',
        defaultValue: false
      }
    },
    {
      name: 'hasRefundAPI',
      label: 'Refund API Available',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No',
        defaultValue: false
      }
    },
    {
      name: 'hasVoidAPI',
      label: 'Void API Available',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No',
        defaultValue: false
      }
    },
    {
      name: 'description',
      label: 'Description',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    },
    {
      name: 'isAutoIntlTicketOneWay',
      label: 'Allow One Way',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No',
        defaultValue: true
      },
      showField: 'isAutoTicketForInternational'
    },
    {
      name: 'isAutoIntlTicketOneWayToBD',
      label: 'Outbound to BD(One Way)',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No',
        defaultValue: false
      },
      showField: 'isAutoTicketForInternational'
    },
    {
      name: 'isAutoIntlTicketRoundTrip',
      label: 'Allow Round Trip',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No',
        defaultValue: false
      },
      showField: 'isAutoTicketForInternational'
    },
    {
      name: 'isAutoIntlTicketMultiCity',
      label: 'Allow Multi City',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No',
        defaultValue: false
      },
      showField: 'isAutoTicketForInternational'
    }
  ];

  const filterFromInputs = formInputs?.filter((item) => !item?.showField);
  const isInternationalFormInputs = formInputs?.filter(
    (item) => item?.showField === 'isAutoTicketForInternational'
  );

  const handleFormReset = () => {
    reset();
    setSupplierId(null);
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'commonSupplierName',
      headerName: 'Common Supplier',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'name',
      headerName: 'Supplier Name'
    },
    {
      field: 'supplierTypeName',
      headerName: 'Supplier Type'
    },
    {
      field: 'description'
    },
    {
      field: 'supplierCode'
    },
    {
      field: 'supplierShortCode'
    },
    {
      headerName: 'Airline Preference Type',
      field: 'airlinePreferenceTypeName'
    },
    {
      headerName: 'Airline Preference',
      field: 'airlines',
      renderCell: ({ value }) =>
        value?.length > 0 ? value?.map((item) => item?.name)?.join(', ') : ''
    },
    {
      field: 'supplierColorCode',
      headerName: 'Color',
      renderCell: ({ value }) => (
        <input type="color" className="" disabled value={value ?? 'N/A'} />
      )
    },
    {
      field: 'isColorCodeVisible',
      headerName: 'Color Code Visible',
      renderCell: ({ value }) =>
        value ? (
          <span className="text-success">Yes</span>
        ) : (
          <span className="text-danger">No</span>
        )
    },
    {
      field: 'hasReissueAPI',
      headerName: 'Reissue API Available',
      renderCell: ({ value }) =>
        value ? (
          <span className="text-success">Yes</span>
        ) : (
          <span className="text-danger">No</span>
        )
    },
    {
      field: 'hasRefundAPI',
      headerName: 'Refund API Available',
      renderCell: ({ value }) =>
        value ? (
          <span className="text-success">Yes</span>
        ) : (
          <span className="text-danger">No</span>
        )
    },
    {
      field: 'hasVoidAPI',
      headerName: 'Void API Available',
      renderCell: ({ value }) =>
        value ? (
          <span className="text-success">Yes</span>
        ) : (
          <span className="text-danger">No</span>
        )
    },
    {
      field: 'isAutoIntlTicketOneWay',
      headerName: 'Allow One Way',
      renderCell: ({ value }) =>
        value ? (
          <span className="text-success">Yes</span>
        ) : (
          <span className="text-danger">No</span>
        )
    },
    {
      field: 'isAutoIntlTicketOneWayToBD',
      headerName: 'Outbound to Bangladesh',
      renderCell: ({ value }) =>
        value ? (
          <span className="text-success">Yes</span>
        ) : (
          <span className="text-danger">No</span>
        )
    },
    {
      field: 'isAutoIntlTicketRoundTrip',
      headerName: 'Allow Round Trip',
      renderCell: ({ value }) =>
        value ? (
          <span className="text-success">Yes</span>
        ) : (
          <span className="text-danger">No</span>
        )
    },
    {
      field: 'isAutoIntlTicketMultiCity',
      headerName: 'Allow Multi City',
      renderCell: ({ value }) =>
        value ? (
          <span className="text-success">Yes</span>
        ) : (
          <span className="text-danger">No</span>
        )
    },
    {
      field: 'isBrandedFareEnabled',
      headerName: 'Branded Fare',
      renderCell: ({ value }) =>
        value ? (
          <span className="text-success">Yes</span>
        ) : (
          <span className="text-danger">No</span>
        )
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      filed: 'Action',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <PermissionWrapper componentCode={FlightComponentCode?.Update}>
          <div className="d-flex gap-1 justify-content-center">
            <button
              onClick={() => {
                setSupplierId(row?.id);
                handleShow();
              }}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </div>
        </PermissionWrapper>
      )
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle activeMenu="Supplier" motherMenu="Configuration" />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Supplier List</h4>
                <TableSearchBar />
              </div>

              <div className="card-body">
                <CustomTable
                  columns={tableColumns}
                  data={allSupplier?.data}
                  tableLoading={allSupplierLoading}
                />

                <TablePagination
                  totalPages={allSupplier?.totalPages}
                  totalRecords={allSupplier?.totalRecords}
                />
              </div>
            </div>
          </div>
        </div>
      </PermissionWrapper>

      <FormPermissionWrapper
        updateComponentCode={FlightComponentCode?.updateComponentCode}>
        <SupplierUpdateModal
          show={show}
          handleClose={handleClose}
          setFormValues={setFormValues}
          supplierId={supplierId}
          dataLoading={supplierLoading}
          updateLoading={supplierUpdateLoading}
          refetch={supplierRefetch}
          handleFormReset={handleFormReset}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          control={control}
          filterFromInputs={filterFromInputs}
          isInternationalFormInputs={isInternationalFormInputs}
        />
      </FormPermissionWrapper>
    </Fragment>
  );
};

export default Supplier;
