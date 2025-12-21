import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateEmail } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const CommonSupplier = () => {
  const [supplierIdForUpdate, setSupplierIdForUpdate] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const { ImageConfiguration = {} } = useConfigurationContext();

  const CommonSupplierImageHeight =
    ImageConfiguration?.CommonSupplierImageUrlHeight;
  const CommonSupplierImageWidth =
    ImageConfiguration?.CommonSupplierImageUrlWidth;

  //#region Common Supplier Form
  const { data: { data: allSupplierTypes = [] } = {} } = useQuery([
    `/api/SupplierType/DropdownForSupplierTypes`
  ]);

  const { data: { data: allCountries = [] } = {} } = useQuery([
    `api/Country/DropdownForCountries`
  ]);

  const suppliersTypeData = allSupplierTypes?.map((item = {}) => item?.id);

  const supplier_schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Supplier name is required')
        .max(200, 'Supplier name can not be more than 200 characters'),
      supplierCode: yup
        .string()
        .required('Supplier code is required')
        .max(50, 'Supplier code can not be more than 50 characters'),
      supplierTypeId: yup
        .number('Common Supplier is required')
        .required('Common Supplier is required')
        .transform((p, o) => (o === '' ? null : p))
        .oneOf(suppliersTypeData ?? [], 'Choose a Supplier type'),
      countryId: yup.string().trim().required('Country is required'),
      contactPerson: yup
        .string()
        .max(200, 'Contact person name can not be more than 200 characters')
        .notRequired(),
      phone: yup
        .string()
        .max(200, 'Phone number can not be more than 200 characters')
        .notRequired(),
      email: validateEmail().max(
        200,
        'Email can not be more than 200 characters'
      ),
      address: yup
        .string()
        .max(500, 'Addresss can not be more than 500 characters')
        .notRequired(),
      serviceReceived: yup
        .string()
        .max(500, 'Service Received can not be more than 500 characters')
        .notRequired(),
      remarks: yup
        .string()
        .max(500, 'Addresss can not be more than 500 characters')
        .notRequired(),
      isActive: yup.boolean().required('Status is required'),
      logo: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Image is required');
        } else {
          return yup.string().required('Logo is required');
        }
      })
    })
    .notRequired();

  const { control, setValue, setFocus, handleSubmit, reset } =
    useValidatedForm(supplier_schema);

  const formInputs = [
    {
      name: 'name',
      required: true
    },
    {
      name: 'supplierCode',
      required: true
    },
    {
      label: 'Supplier Type',
      name: 'supplierTypeId',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: allSupplierTypes
      }
    },
    {
      label: 'Country',
      name: 'countryId',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: allCountries
      }
    },
    {
      name: 'contactPerson'
    },
    {
      name: 'phone',
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'email',
      inputProps: {
        type: 'email'
      }
    },
    {
      name: 'address'
    },
    {
      name: 'serviceReceived'
    },
    {
      label: 'Status',
      name: 'isActive',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    },
    {
      name: 'remarks',
      controller: TextAreaInputController
    },
    {
      name: 'logo',
      controller: ImageInputController,
      required: true,
      inputProps: {
        recommendation: `(Recommended size: Width: ${CommonSupplierImageWidth}px X Height: ${CommonSupplierImageHeight}px)`,
        width: CommonSupplierImageWidth,
        height: CommonSupplierImageHeight,
        aspectRatio: 4 / 2
      }
    }
  ];

  const setFormValues = (data) => {
    formInputs.forEach((el) => {
      setValue(el.name, el?.name === 'logo' ? data?.logoUrl : data[el.name]);
    });

    setFocus(formInputs[0].name);
    scrollToForm();
  };
  //#endregion

  //#region Common Supplier Queries
  const {
    data: { data: allCommonSupplier = {} } = {},
    isLoading: allCommonSupplierLoading,
    refetch: allCommonSupplierRefetch
  } = useQuery(
    [
      `/api/CommonSupplier/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: supplierForUpdate = {} } = {} } = useQuery(
    [`/api/CommonSupplier/Get/${supplierIdForUpdate}`],
    {
      enabled: !!supplierIdForUpdate,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setSupplierIdForUpdate('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name',
      headerName: 'Supplier Name'
    },
    {
      field: 'supplierCode'
    },
    {
      field: 'supplierTypeName',
      headerName: 'Supplier Type'
    },
    {
      field: 'contactPerson'
    },
    {
      field: 'phone',
      headerName: 'Phone Number'
    },
    {
      field: 'logoUrl',
      headerName: 'Logo',
      renderCell: ({ value }) =>
        value ? (
          <div className="">
            <img
              src={value ?? 'https://via.placeholder.com/150x40'}
              alt=""
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>Not Available</span>
        )
    },
    {
      field: 'email',
      headerName: 'Email Address'
    },
    {
      field: 'address'
    },
    {
      field: 'countryName',
      headerName: 'Country'
    },
    {
      field: 'remarks'
    },
    {
      field: 'status',
      renderCell: ({ row }) => {
        return (
          <div className={`d-flex align-items-center`}>
            <i
              className={`fa fa-circle text-${
                row.isActive ? 'success' : 'danger'
              } me-1`}></i>
            {row.isActive ? 'Active' : 'Inactive'}
          </div>
        );
      }
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={AdminComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={row?.id === supplierForUpdate?.id}
                onClick={() => setSupplierIdForUpdate(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={AdminComponentCode.Delete}>
              <button
                onClick={() => handleSupplierDelete(row?.id)}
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
  //#endregion

  //#region Common Supplier Mutations
  const { mutate: supplierCreateMutation, isLoading: supplierCreateLoading } =
    useAdminPanelCreate({
      endpoint: '/api/CommonSupplier/Add',
      isMultiPart: true,
      onSuccess: () => {
        allCommonSupplierRefetch();
        reset();
      }
    });

  const { mutate: supplierUpdateMutation, isLoading: supplierUpdateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/CommonSupplier/Update',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        setSupplierIdForUpdate(null);
        allCommonSupplierRefetch();
      }
    });

  const { mutate: supplierDeleteMutation } = useAdminPanelDelete({
    endpoint: '/api/CommonSupplier/Delete',
    onSuccess: () => {
      allCommonSupplierRefetch();
      reset();
      setSupplierIdForUpdate(null);
    }
  });

  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      logo: typeof data.logo === 'object' ? data.logo : null
    };

    if (supplierIdForUpdate) {
      payload.id = supplierIdForUpdate;
      supplierUpdateMutation(payload);
    } else {
      supplierCreateMutation(payload);
    }
  };

  const handleFormReset = () => {
    setSupplierIdForUpdate(null);
    reset();
  };

  const handleSupplierDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    supplierDeleteMutation(id);
  };
  //#endregion

  return (
    <div>
      <PageTitle activeMenu="Common Supplier" motherMenu="Configuration" />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}
          isUpdating={!!supplierForUpdate?.id}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {supplierForUpdate?.id ? 'Update' : 'Create'} Common Supplier
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form onSubmit={handleSubmit(handleFormSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />
                    <SimpleFormActions
                      onFormReset={handleFormReset}
                      onUpdateReset={() => setFormValues(supplierForUpdate)}
                      isUpdating={!!supplierForUpdate?.id}
                      isLoading={supplierCreateLoading || supplierUpdateLoading}
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>
        <div className="col-lg-12">
          <PermissionWrapper componentCode={AdminComponentCode.View}>
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Common Supplier List</h4>
                <TableSearchBar placeholderText="Supplier Name" />
              </div>

              <div className="card-body">
                <div className="table-container">
                  <CustomTable
                    columns={tableColumns}
                    data={allCommonSupplier?.data}
                    tableLoading={allCommonSupplierLoading}
                  />
                </div>

                <TablePagination
                  totalPages={allCommonSupplier?.totalPages}
                  totalRecords={allCommonSupplier?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </div>
  );
};

export default CommonSupplier;
