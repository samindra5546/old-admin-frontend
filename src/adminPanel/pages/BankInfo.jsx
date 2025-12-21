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
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { convertToTitleCase, scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const BankInfo = () => {
  const inputFormRef = useRef(null);
  const [bankInfoId, setBankInfoId] = useState('');
  const { page, size, searchParam } = useUrlPagination();
  const { ImageConfiguration = {} } = useConfigurationContext();

  const BankInfoEmiImageUrlHeight =
    ImageConfiguration?.BankInfoEmiImageUrlHeight;
  const BankInfoEmiImageUrlWidth = ImageConfiguration?.BankInfoEmiImageUrlWidth;

  // get all countries
  const { data: { data: allCountries = [] } = {} } = useQuery([
    'api/Country/DropdownForCountries'
  ]);
  const { data: { data: allSuppliers = [] } = {} } = useQuery([
    '/api/CommonSupplier/DropdownForSuppliers'
  ]);

  //getting all data
  const {
    data: { data: bankInfoData = {} } = {},
    isLoading: bankInfoDataLoading,
    refetch
  } = useQuery([
    `/api/BankInfo/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
  ]);

  //getting single bank info data
  const { refetch: singleRefetch } = useQuery(
    [`/api/BankInfo/Get/${bankInfoId}`],
    {
      enabled: !!bankInfoId,
      onSuccess: ({ data = {} }) => {
        reset();
        setFormValues(data);
      },
      onError: (response) => {
        setBankInfoId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // POST Request
  const { isLoading: addBankInfoLoading, mutate: addBankInfoMutate } =
    useAdminPanelCreate({
      endpoint: '/api/BankInfo/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });
  // PUT Request
  const { isLoading: bankInfoUpdateLoading, mutate: bankInfoUpdateMutate } =
    useAdminPanelUpdate({
      endpoint: '/api/BankInfo/Update',
      isMultiPart: true,
      onSuccess: () => {
        setBankInfoId('');
        refetch();
        reset();
      }
    });

  //bank info create schema
  const bankInfoAddSchema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Bank Name is required')
        .max(200, 'Bank Name should less than 200 characters'),
      phone: yup
        .string()
        .trim()
        .max(200, 'Phone number should less than 200 characters')
        .notRequired(),
      url: yup.string().url('This must be a valid url').notRequired(),
      countryId: validateNumber().required('Choose a country'),
      emiLogo: yup
        .mixed()
        .nullable()
        .notRequired()
        .test('fileSize', 'Maximum file size 2MB', (value) => {
          if (!value) return true;
          return value.size <= 2 * 1024 * 1024;
        })
    })
    .required();

  //bank info update schema
  const bankInfoUpdateSchema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Bank Name is required')
        .max(200, 'Bank Name should less than 200 characters'),
      phone: yup
        .string()
        .trim()
        .max(200, 'Phone number should less than 200 characters')
        .notRequired(),
      url: yup.string().url('This must be a valid url').notRequired(),
      countryId: validateNumber().required('Choose a country'),
      emiLogo: yup.lazy((value) => {
        if (!!value && typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .notRequired();
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  // hook form
  const { handleSubmit, setValue, setFocus, control, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(bankInfoId ? bankInfoUpdateSchema : bankInfoAddSchema)
  });

  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      emiLogo: typeof data.emiLogo === 'object' ? data.emiLogo : null,
      isBankImageDeleted: !data.emiLogo
    };
    if (!bankInfoId) {
      addBankInfoMutate(payload);
    } else {
      payload['id'] = bankInfoId;
      bankInfoUpdateMutate(payload);
    }
  };

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(formInputs[0].name);
    scrollToForm();
  };

  const formInputs = [
    {
      name: 'name',
      required: true
    },
    {
      name: 'countryId',
      label: 'Country',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allCountries
      }
    },
    {
      name: 'phone',
      inputProps: {
        type: 'tel'
      }
    },
    {
      name: 'url'
    },
    {
      name: 'emiLogo',
      label: 'EMI Image',
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${BankInfoEmiImageUrlHeight}px X Height: ${BankInfoEmiImageUrlWidth}px)`,
        aspectRatio: 6 / 2
      }
    },
    {
      name: 'emiSupplierId',
      label: 'EMI Supplier',
      controller: ReactSelectInputController,
      inputProps: {
        options: allSuppliers,
        isClearable: true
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
      field: 'name',
      headerName: 'Bank Name'
    },
    {
      field: 'phone',
      headerName: 'Phone Number'
    },
    {
      field: 'url',
      headerName: 'URL',
      renderCell: ({ value }) =>
        value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to link{' '}
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <>N/A</>
        )
    },
    {
      field: 'countryName'
    },
    {
      field: 'emiLogo',
      headerName: 'EMI Logo',
      renderCell: ({ value }) =>
        value ? (
          <img
            src={value}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        ) : (
          <>N/A</>
        )
    },
    {
      field: 'emiSupplierName',
      headerName: 'EMI Supplier',
      renderCell: ({ value }) => convertToTitleCase(value || 'N/A')
    },
    {
      field: 'isPaymentGatewayIntegrated',
      headerName: 'Payment Gateway Integrated',
      renderCell: ({ value }) => (value ? 'Yes' : 'No')
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={AdminComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={bankInfoId === row?.id}
                onClick={() => setBankInfoId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  return (
    <div>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Bank Info"
        motherMenu="Configuration"
        pageContent="Bank Info"
      />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={!!bankInfoId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {bankInfoId ? 'Update' : 'Create'} Bank Info
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(handleFormSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />
                    <SimpleFormActions
                      onFormReset={() => {
                        reset();
                        setBankInfoId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={bankInfoId}
                      isLoading={addBankInfoLoading || bankInfoUpdateLoading}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper componentCode={AdminComponentCode.View}>
            <div className="card">
              <div className="card-header d-block">
                <div className="d-flex justify-content-between gap-2">
                  <h4 className="card-title">Bank Info List</h4>
                  <div className="d-flex gap-2 align-items-center">
                    <TableSearchBar placeholderText="Name" />
                  </div>
                </div>
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={bankInfoData?.data}
                  tableLoading={bankInfoDataLoading}
                />

                <TablePagination
                  totalPages={bankInfoData?.totalPages}
                  totalRecords={bankInfoData?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </div>
  );
};

export default BankInfo;
