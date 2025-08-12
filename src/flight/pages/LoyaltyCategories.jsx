import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import copyToClipboard from '../helpers/copyToClipboard';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import { imageDimensionChecker } from '../helpers/utilities';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

const LoyaltyCategories = () => {
  const [loyaltyCategoryId, setLoyaltyCategoryId] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const schema = {
    name: yup
      .string()
      .trim()
      .required('Category name required')
      .max(200, 'Category name should be less than 200 characters'),
    maximumRedemptionPoint: validateNumber()
      .required('Max Redeem Point is required')
      .integer('Max Redeem Point should be an integer'),
    minimumPoint: validateNumber()
      .required('Loyalty Point Range (From) is required')
      .max(1000000, 'Loyalty Point Range (From) should be less than 1000000')
      .integer('Loyalty Point Range (From) should be an integer'),
    maximumPoint: validateNumber()
      .required('Loyalty Point Range (To) is required')
      .max(1000000, 'Loyalty Point Range (To) should be less than 1000000')
      .integer('Loyalty Point Range (To) should be an integer'),
    blogResourcePath: yup
      .string()
      .trim()
      .required('Blog Resource Path is required'),
    description: yup.string().trim().required('Description is required'),
    expiryDays: validateNumber()
      .required('Expiry Days is required')
      .integer('Expiry Days should be an integer')
  };
  const addSchema = yup.object({
    ...schema,
    logo: yup
      .mixed()
      .required('Logo is required')
      .test('fileSize', 'Logo required with Maximum file size 2MB', (value) => {
        return value?.size <= 2 * 1024 * 1024;
      })
      .test(
        'fileDimension',
        `Maximum size: Width: ${1024}px and Height: ${1024}px`,
        async (value) => {
          if (typeof value !== 'string') {
            return await imageDimensionChecker(value, 1024, 1024);
          }
          return true;
        }
      )
  });

  const updateSchema = yup.object({
    ...schema,
    logo: yup.lazy((value) => {
      if (typeof value === 'object') {
        return yup
          .mixed()
          .test('fileSize', 'Maximum file size 2MB', (value) => {
            return value?.size <= 2 * 1024 * 1024;
          })
          .test(
            'fileDimension',
            `Maximum size: Width: ${1024}px and Height: ${1024}px`,
            async (value) => {
              if (typeof value !== 'string') {
                return await imageDimensionChecker(value, 1024, 1024);
              }
              return true;
            }
          )
          .required('Logo is required');
      } else {
        return yup.string().notRequired();
      }
    })
  });

  const { control, handleSubmit, setValue, setFocus, reset } = useValidatedForm(
    loyaltyCategoryId ? updateSchema : addSchema
  );

  const formInputs = [
    {
      name: 'name',
      required: true
    },
    {
      name: 'maximumRedemptionPoint',
      required: true,
      inputProps: { type: 'number' }
    },

    {
      name: 'minimumPoint',
      label: 'Loyalty Point Range (From)',
      required: true,
      inputProps: { type: 'number' }
    },
    {
      name: 'maximumPoint',
      label: 'Loyalty Point Range (To)',
      required: true,
      inputProps: { type: 'number' }
    },
    {
      name: 'blogResourcePath',
      required: true
    },
    {
      name: 'expiryDays',
      label: 'Expiry Time (Days)',
      required: true,
      inputProps: { type: 'number' }
    },
    {
      name: 'description',
      controller: TextAreaInputController,
      required: true,
      inputProps: {
        rowNumber: 3
      }
    },
    {
      name: 'logo',
      required: true,
      controller: ImageInputController
    }
  ];

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setValue('logo', data?.logoFileNameURL);

    setFocus(formInputs[0].name);
    scrollToForm();
  };
  //#endregion

  const {
    data: { data: allLoyaltyCategories = {} } = {},
    isLoading: allLoyaltyCategoriesLoading,
    refetch: allLoyaltyCategoriesRefetch
  } = useQuery(
    [
      `/api/LoyaltyCategory/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (response) => {
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { data: { data: loyaltyDataForUpdate = {} } = {} } = useQuery(
    [`/api/LoyaltyCategory/Get/${loyaltyCategoryId}`],
    {
      enabled: !!loyaltyCategoryId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setLoyaltyCategoryId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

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
      field: 'minimumPoint',
      headerName: 'Loyalty Point Range (From)'
    },
    {
      field: 'maximumPoint',
      headerName: 'Loyalty Point Range (To)'
    },
    { field: 'maximumRedemptionPoint' },
    {
      field: 'expiryDays'
    },
    {
      field: 'blogResourcePath',
      renderCell: ({ value }) => {
        return value ? (
          <div className="d-flex gap-2 align-items-center">
            <span>{value ? value?.slice(0, 12) + '...' : 'N/A'}</span>
            <button
              title="Click to copy"
              onClick={() => copyToClipboard(value)}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fa-solid fa-copy"></i>
            </button>
          </div>
        ) : (
          <span>N/A</span>
        );
      }
    },
    {
      field: 'logoFileNameURL',
      headerName: 'Logo',
      renderCell: ({ row }) => {
        return (
          <img
            src={row?.logoFileNameURL}
            alt={row?.name}
            className="img-fluid rounded"
            style={{ width: '50px', height: '50px' }}
          />
        );
      }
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
                disabled={loyaltyCategoryId === row?.id}
                onClick={() => setLoyaltyCategoryId(row?.id)}>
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
  //#endregion

  //#region Organization Mutations
  const {
    mutate: loyaltyPointCreateMutation,
    isLoading: loyaltyPointCreateLoading
  } = useFlightCreate({
    endpoint: '/api/LoyaltyCategory/Add',
    isMultiPart: true,
    onSuccess: () => {
      allLoyaltyCategoriesRefetch();
      reset();
    }
  });

  const {
    mutate: loyaltyPointUpdateMutation,
    isLoading: loyaltyPointUpdateLoading
  } = useFlightUpdate({
    endpoint: '/api/LoyaltyCategory/Update',
    isMultiPart: true,
    onSuccess: () => {
      reset();
      setLoyaltyCategoryId(null);
      allLoyaltyCategoriesRefetch();
    }
  });

  const { mutate: deleteMutation } = useFlightDelete({
    endpoint: '/api/LoyaltyCategory/Delete',
    onSuccess: () => {
      allLoyaltyCategoriesRefetch();
    }
  });

  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      logo: typeof data.logo === 'object' ? data.logo : null
    };
    if (loyaltyCategoryId) {
      payload['id'] = loyaltyCategoryId;
      loyaltyPointUpdateMutation(payload);
    } else {
      loyaltyPointCreateMutation(payload);
    }
  };

  const handleFormReset = () => {
    setLoyaltyCategoryId(null);
    reset();
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    handleFormReset();
  };

  return (
    <div>
      <PageTitle activeMenu="Loyalty Category" motherMenu="Discount Setup" />

      <FormPermissionWrapper
        addComponentCode={FlightComponentCode.Add}
        updateComponentCode={FlightComponentCode.Update}
        isUpdating={!!loyaltyCategoryId}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {loyaltyCategoryId ? 'Update' : 'Create'} Loyalty Category
            </h4>
          </div>
          <div className="card-body">
            <form
              onSubmit={handleSubmit(handleFormSubmit)}
              id="loyalty-point-form">
              <SimpleFormBuilder control={control} formInputs={formInputs} />
              <SimpleFormActions
                onFormReset={handleFormReset}
                onUpdateReset={() => setFormValues(loyaltyDataForUpdate)}
                isUpdating={!!loyaltyCategoryId}
                isLoading={
                  loyaltyPointCreateLoading || loyaltyPointUpdateLoading
                }
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper componentCode={FlightComponentCode.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Loyalty Categories List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Name" />
              </div>
            </div>
          </div>

          <div className="card-body">
            <SimpleTableBuilder
              columns={tableColumns}
              data={allLoyaltyCategories?.data}
              tableLoading={allLoyaltyCategoriesLoading}
            />

            <TablePagination
              totalPages={allLoyaltyCategories?.totalPages}
              totalRecords={allLoyaltyCategories?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default LoyaltyCategories;
