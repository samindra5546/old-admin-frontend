import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import { convertToTitleCase } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

const TravelInsurance = () => {
  const inputFormRef = useRef(null);
  const [travelInsuranceId, setTravelInsuranceId] = useState(null);
  const { ImageConfiguration = {} } = useConfigurationContext();
  const { page, size, searchParam } = useUrlPagination();

  const TravelInsuranceImageUrlWidth =
    ImageConfiguration?.TravelInsuranceImageUrlWidth;
  const TravelInsuranceImageUrlHeight =
    ImageConfiguration?.TravelInsuranceImageUrlHeight;

  //getting all travel insurance
  const {
    data: travelInsuranceData = {},
    isLoading: travelInsuranceLoading,
    refetch
  } = useQuery(
    [
      `/api/TravelInsurance/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`
    ],
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //getting suppliers
  const { data: { data: allSuppliers = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCommonSuppliers'
  ]);

  const { data: { data: insuranceTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForInsuranceType'
  ]);

  //POST Add travel insurance
  const { isLoading: addTravelInsurancesLoading, mutate: addTravelInsurances } =
    useFlightCreate({
      endpoint: '/api/TravelInsurance/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  //update travel insurance
  const {
    isLoading: updateTravelInsurancesLoading,
    mutate: updateTravelInsurances
  } = useFlightUpdate({
    endpoint: '/api/TravelInsurance/Update',
    isMultiPart: true,
    onSuccess: () => {
      setTravelInsuranceId(null);
      refetch();
      reset();
    }
  });

  const { mutate: deleteMutation } = useFlightDelete({
    endpoint: '/api/TravelInsurance/Delete',
    onSuccess: () => {
      refetch();
    }
  });

  const { data: { data: singleData = {} } = {} } = useQuery(
    [`/api/TravelInsurance/Get/${travelInsuranceId}`],
    {
      enabled: !!travelInsuranceId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setTravelInsuranceId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //Travel Insurance create schema
  const travelInsurance_schema = yup
    .object()
    .shape({
      name: yup.string().trim().required('Travel Insurance name is required'),
      productModel: yup
        .string()
        .trim()
        .max(200, "Product Model length can't be greater than 200 Characters")
        .required('Product Model is required'),
      commonSupplierId: yup
        .number()
        .typeError('Common Supplier is required')
        .required('Common Supplier is required'),
      flightTypeId: yup
        .number()
        .typeError('Flight Type is required')
        .required('Flight Type is required'),
      purchasePrice: yup.string().trim().required('Purchase Price is required'),
      sellingPrice: yup.string().trim().required('Selling Price is required'),
      insuranceType: validateNumber().required('Insurance Type is required'),
      imageUrl: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Image is required');
        } else {
          return yup.string().trim().required('Image is required');
        }
      }),
      mobileImageUrl: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Mobile Image is required');
        } else {
          return yup.string().trim().required('Mobile Image is required');
        }
      })
    })
    .required();

  //Travel Insurance update schema
  const travelInsurance_update_schema = yup
    .object()
    .shape({
      name: yup.string().trim().required('Travel Insurance name is required'),
      productModel: yup
        .string()
        .trim()
        .max(200, "Product Model length can't be greater than 200 Characters")
        .required('Product Model is required'),
      commonSupplierId: yup
        .number()
        .typeError('Common Supplier is required')
        .required('Common Supplier is required'),
      flightTypeId: yup
        .number()
        .typeError('Flight Type is required')
        .required('Flight Type is required'),
      purchasePrice: yup.string().trim().required('Purchase Price is required'),
      sellingPrice: yup.string().trim().required('Selling Price is required'),
      insuranceType: validateNumber().required('Insurance Type is required'),
      imageUrl: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Mobile Image is required');
        } else {
          return yup.string().trim().notRequired();
        }
      }),
      mobileImageUrl: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Mobile Image is required');
        } else {
          return yup.string().trim().notRequired();
        }
      })
    })
    .required();

  // hook form
  const { handleSubmit, setValue, setFocus, control, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(
      travelInsuranceId ? travelInsurance_update_schema : travelInsurance_schema
    ),
    defaultValues: {
      imageUrl: undefined,
      mobileImageUrl: undefined
    }
  });

  const onSubmit = (data) => {
    const payload = {
      ...data,
      imageUrl: typeof data.imageUrl === 'object' ? data.imageUrl : null,
      mobileImageUrl:
        typeof data.mobileImageUrl === 'object' ? data.mobileImageUrl : null
    };

    if (travelInsuranceId) {
      payload.id = travelInsuranceId;
      updateTravelInsurances(payload);
    } else {
      addTravelInsurances(payload);
    }
  };

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus('airlineId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 100
    });
  };

  const handleFormReset = () => {
    reset();
    setTravelInsuranceId(null);
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    handleFormReset();
  };

  const formInputs = [
    {
      name: 'name',
      required: true
    },
    {
      name: 'commonSupplierId',
      label: 'Common Supplier',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allSuppliers
      }
    },
    {
      name: 'flightTypeId',
      label: 'Flight Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          { id: 1, name: 'Domestic' },
          { id: 2, name: 'International' }
        ]
      }
    },
    {
      name: 'insuranceType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: insuranceTypes
      }
    },
    {
      name: 'purchasePrice',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'sellingPrice',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'productModel',
      required: true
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
      name: 'imageUrl',
      label: 'Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        width: TravelInsuranceImageUrlWidth,
        height: TravelInsuranceImageUrlHeight,
        aspectRatio:
          TravelInsuranceImageUrlWidth / TravelInsuranceImageUrlHeight,
        recommendation: `(Recommended size: Width: ${TravelInsuranceImageUrlWidth}px X Height: ${TravelInsuranceImageUrlHeight}px)`
      }
    },
    {
      name: 'mobileImageUrl',
      label: 'Mobile Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        width: TravelInsuranceImageUrlWidth,
        height: TravelInsuranceImageUrlHeight,
        aspectRatio:
          TravelInsuranceImageUrlWidth / TravelInsuranceImageUrlHeight,
        recommendation: `(Recommended size: Width: ${TravelInsuranceImageUrlWidth}px X Height: ${TravelInsuranceImageUrlHeight}px)`
      }
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name'
    },
    {
      field: 'commonSupplierName'
    },
    {
      field: 'flightTypeName',
      headerName: 'Flight Type'
    },
    {
      field: 'insuranceTypeName',
      headerName: 'Insurace Type',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'imageUrl',
      headerName: 'Image',
      renderCell: ({ value }) =>
        value ? (
          <img
            height={50}
            src={value}
            alt={value}
            className="text-wrap word-break"
          />
        ) : null
    },
    {
      field: 'mobileImageUrl',
      headerName: 'Mobile Image',
      renderCell: ({ value }) =>
        value ? (
          <img
            height={50}
            src={value}
            alt={value}
            className="text-wrap word-break"
          />
        ) : null
    },
    {
      field: 'purchasePrice'
    },
    {
      field: 'sellingPrice'
    },
    {
      field: 'productModel',
      renderCell: ({ value }) => (
        <p title={value?.toString() || ''}>
          {`${value?.toString()?.length > 50 ? `${value?.slice(0, 50)}...` : value || ''}`}
        </p>
      )
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={FlightComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={travelInsuranceId === row?.id}
                onClick={() => setTravelInsuranceId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={FlightComponentCode.Delete}>
              <button
                onClick={() => handleDelete(row?.id)}
                className="btn btn-danger shadow btn-xs sharp"
                title="Delete">
                <i className="fas fa-trash"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  return (
    <div>
      <PageTitle activeMenu="Travel Insurance" motherMenu="Add Ons" />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!travelInsuranceId}>
          <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {travelInsuranceId ? 'Update' : 'Create'} Travel Insurance
                </h4>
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
                    <SimpleFormActions
                      onFormReset={handleFormReset}
                      onUpdateReset={() => setFormValues(singleData)}
                      isUpdating={!!travelInsuranceId}
                      isLoading={
                        addTravelInsurancesLoading ||
                        updateTravelInsurancesLoading
                      }
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={FlightComponentCode?.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-block">
                <div className="d-flex justify-content-between gap-2">
                  <h4 className="card-title">Travel Insurance List</h4>
                  <div className="d-flex gap-2 align-items-center">
                    <TableSearchBar placeholderText="Name" />
                  </div>
                </div>
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={travelInsuranceData?.data?.data}
                  tableLoading={travelInsuranceLoading}
                />

                <TablePagination
                  totalPages={travelInsuranceData?.data?.totalPages}
                  totalRecords={travelInsuranceData?.data?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </div>
  );
};

export default TravelInsurance;
