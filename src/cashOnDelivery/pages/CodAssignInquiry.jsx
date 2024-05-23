import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as yup from 'yup';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import CustomTable from '../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { prettyDateTime } from '../../utilities/dateFormatter';
import { scrollToForm } from '../../utilities/helperUtils';
import InquirySearchForm from '../components/Assignee/InquirySearchForm';
import useCodUpdate from '../hooks/useCodUpdate';

const CodAssignInquiry = () => {
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const [queryParam, setQueryParam] = useSearchParams();
  const [inquiryId, setInquiryId] = useState(queryParam.get('inquiryId') || 0);
  const [inquiryCode, setInquiryCode] = useState('');

  const handleBookingCodeChange = (code = '') => {
    setInquiryCode(code);
    setInquiryId(0);
  };

  //#region Assign User to COD Forms
  const codAssignSchema = yup
    .object({
      assignedUserId: yup.string().required('Please enter assigned user'),
      deliveryAddress: yup
        .string()
        .required('Please enter delivery address')
        .max(500, 'Delivery address should less than 500 characters'),
      remarks: yup
        .string()
        .max(500, 'Remarks should less than 500 characters')
        .notRequired()
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(codAssignSchema);

  const { data: { data: cashOnDeliveryUserOptions = [] } = {} } = useQuery([
    '/api/CashOnDeliveryUser/DropdownForCashOnDeliveryUsers'
  ]);

  const formInputs = [
    {
      name: 'assignedUserId',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: cashOnDeliveryUserOptions
      }
    },
    {
      name: 'deliveryAddress',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    },
    {
      name: 'remarks',
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    }
  ];

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(formInputs[0].name);
    scrollToForm();
  };
  //#endregion

  //#region Assign User to COD Queries
  const {
    data: { data: allCodAssign = {} } = {},
    isLoading: allCodAssignLoading,
    refetch: allCodAssignRefetch
  } = useQuery(
    [
      `/api/CashOnDeliveryInquiry/GetAssignCODList?PageNumber=${page}&PageSize=${size}&RequestCode=${searchParam}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { data: { data: codAssignForUpdate = {} } = {} } = useQuery(
    [
      `/api/CashOnDeliveryInquiry/GetAssignUserInfo?RequestId=${inquiryId}&RequestCode=${inquiryCode}`
    ],
    {
      // enabled: !!codAssignIdForUpdate,
      onSuccess: ({ data }) => {
        setFormValues(data);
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
      field: 'requestCode',
      headerName: 'Request Code'
    },
    {
      field: 'requestDate',
      headerName: 'Date Of Inquiry',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'customerName'
    },
    {
      field: 'phone',
      headerName: 'Phone Number'
    },
    {
      field: 'email',
      headerName: 'Email Address'
    },
    {
      field: 'deliveryAddress'
    },
    {
      field: 'assignedUserName'
    },
    {
      field: 'remarks'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-10',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Response"
              onClick={() => {
                setInquiryId(row?.id);
                setInquiryCode('');
              }}>
              <i className="fas fa-edit"></i>
            </button>
          </div>
        );
      }
    }
  ];
  //#endregion

  //#region Assign User to COD Mutations
  const { mutate: codAssignUpdateMutation, isLoading: codAssignUpdateLoading } =
    useCodUpdate({
      endpoint: '/api/CashOnDeliveryInquiry/AssignCODUpdate',
      onSuccess: () => {
        reset();
        allCodAssignRefetch();
      }
    });

  const handleFormSubmit = (data) => {
    data['id'] = codAssignForUpdate?.id;
    codAssignUpdateMutation(data);
  };

  const handleFormReset = () => {
    reset();
    setQueryParam(() => ({}));
  };

  //#endregion

  return (
    <div>
      <PageTitle
        activeMenu="Assign User To Cash On Delivery"
        motherMenu="Cash on Delivery"
      />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">
            {!codAssignForUpdate?.assignedUserId ? 'Create' : 'Update'} Assign
            User
          </h4>
        </div>
        <div className="card-body">
          <InquirySearchForm
            bookingCodeQuery={codAssignForUpdate?.requestCode}
            handleBookingCodeChange={handleBookingCodeChange}
          />

          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <SimpleFormBuilder
              isSingleColumn
              control={control}
              formInputs={formInputs}
            />
            <SimpleFormActions
              isSingleColumn
              onFormReset={handleFormReset}
              onUpdateReset={() => setFormValues(codAssignForUpdate)}
              isUpdating={!!codAssignForUpdate?.assignedUserId}
              isLoading={codAssignUpdateLoading}
              disableActions={!codAssignForUpdate?.id}
            />
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">Assign User to Cash On Delivery List</h4>
            <div className="d-flex gap-2 align-items-center">
              <TableSearchBar placeholderText="Request ID" />
            </div>
          </div>
        </div>

        <div className="card-body">
          <CustomTable
            columns={tableColumns}
            data={allCodAssign?.data}
            tableLoading={allCodAssignLoading}
          />

          <TablePagination
            totalPages={allCodAssign?.totalPages}
            totalRecords={allCodAssign?.totalRecords}
          />
        </div>
      </div>
    </div>
  );
};

export default CodAssignInquiry;
