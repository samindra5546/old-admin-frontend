import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import BankBinInfoUploadModal from '../components/AdminPanel/BankBinInfoUploadModal';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const BankBinInfo = () => {
  const inputFormRef = useRef(null);
  const [bankBinInfoId, setBankBinInfoId] = useState('');
  const [show, setShow] = useState(false);
  const { page, size, searchParam } = useUrlPagination();

  const { data: { data: bankInfos = [] } = {} } = useQuery([
    'api/CommonDropdown/DropdownForBankInfo'
  ]);

  const { data: { data: brandTypes = [] } = {} } = useQuery([
    'api/CommonDropdown/DropdownForBrandTypes'
  ]);

  const { data: { data: cardTypes = [] } = {} } = useQuery([
    'api/CommonDropdown/DropdownForCardTypes'
  ]);

  const { data: { data: cardCategoryTypes = [] } = {} } = useQuery([
    'api/CommonDropdown/DropdownForCardCategoryTypes'
  ]);

  const { data: { data: paymentGatewayChannels = [] } = {} } = useQuery([
    'api/CommonDropdown/DropdownForPaymentGatewayChannels'
  ]);

  const { data: { data: paymentGatewayCardTypes = [] } = {} } = useQuery([
    'api/CommonDropdown/DropdownForPaymentGatewayCardTypes'
  ]);

  //getting all data
  const {
    data: { data: bankBinInfoData = {} } = {},
    isLoading: bankBinInfoDataLoading,
    refetch
  } = useQuery([
    `/api/BankBinInfo/GetAll?bin=${searchParam}&PageNumber=${page}&PageSize=${size}`
  ]);

  //getting single bank info data
  const { refetch: singleRefetch } = useQuery(
    [`/api/BankBinInfo/Get/${bankBinInfoId}`],
    {
      enabled: !!bankBinInfoId,
      onSuccess: ({ data = {} }) => {
        reset();
        setFormValues(data);
      },
      onError: (response) => {
        setBankBinInfoId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // POST Request
  const { isLoading: addBankInfoLoading, mutate: addBankInfoMutate } =
    useAdminPanelCreate({
      endpoint: '/api/BankBinInfo/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });
  // PUT Request
  const {
    isLoading: bankBinInfoUpdateLoading,
    mutate: bankBinInfoUpdateMutate
  } = useAdminPanelUpdate({
    endpoint: '/api/BankBinInfo/Update',
    isMultiPart: true,
    onSuccess: () => {
      setBankBinInfoId('');
      refetch();
      reset();
    }
  });

  //bank info create schema
  const bankBinInfoSchema = yup
    .object()
    .shape({
      bin: yup
        .string()
        .trim()
        .required('Bin is required')
        .max(200, 'Bin should less than 200 characters'),
      bankInfoId: validateNumber().required('Choose a bank'),
      brandType: validateNumber().required('Choose a brand'),
      cardType: validateNumber().required('Choose a card'),
      cardCategoryType: validateNumber().required('Choose a card category'),
      paymentGatewayChannel: validateNumber().required(
        'Choose a payment gateway channel'
      ),
      paymentGatewayCardType: validateNumber().required(
        'Choose a payment gateway card type'
      )
    })
    .required();

  // hook form
  const { handleSubmit, setValue, setFocus, control, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(bankBinInfoSchema)
  });

  const handleFormSubmit = (data) => {
    if (!bankBinInfoId) {
      addBankInfoMutate(data);
    } else {
      data['id'] = bankBinInfoId;
      bankBinInfoUpdateMutate(data);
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
      name: 'bin',
      required: true
    },
    {
      name: 'bankInfoId',
      label: 'Bank',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: bankInfos
      }
    },
    {
      name: 'brandType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: brandTypes
      }
    },
    {
      name: 'cardType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: cardTypes
      }
    },
    {
      name: 'paymentGatewayChannel',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: paymentGatewayChannels
      }
    },
    {
      name: 'paymentGatewayCardType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: paymentGatewayCardTypes
      }
    },

    {
      name: 'cardCategoryType',
      label: 'Card Category',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: cardCategoryTypes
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
      field: 'bin'
    },
    {
      field: 'bankName'
    },
    {
      field: 'brandTypeName'
    },
    {
      field: 'cardTypeName'
    },
    {
      field: 'cardCategoryTypeName'
    },
    {
      field: 'paymentGatewayChannelName'
    },
    {
      field: 'paymentGatewayCardTypeName'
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
                disabled={bankBinInfoId === row?.id}
                onClick={() => setBankBinInfoId(row?.id)}>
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
        activeMenu="Bank Bin Info"
        motherMenu="Configuration"
        pageContent="Bank Info"
      />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={!!bankBinInfoId}>
            <div className="card">
              <div className="card-header flex justify-between">
                <h4 className="card-title">
                  {bankBinInfoId ? 'Update' : 'Create'} Bank Bin Info
                </h4>
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={() => setShow(true)}>
                  + Upload
                </button>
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
                        setBankBinInfoId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={bankBinInfoId}
                      isLoading={addBankInfoLoading || bankBinInfoUpdateLoading}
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
                    <TableSearchBar placeholderText="Bin" />
                  </div>
                </div>
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={bankBinInfoData?.data}
                  tableLoading={bankBinInfoDataLoading}
                />

                <TablePagination
                  totalPages={bankBinInfoData?.totalPages}
                  totalRecords={bankBinInfoData?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
      <BankBinInfoUploadModal show={show} handleClose={() => setShow(false)} refetch={refetch} />
    </div>
  );
};

export default BankBinInfo;
