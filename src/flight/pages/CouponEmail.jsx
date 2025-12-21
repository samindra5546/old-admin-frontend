import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { validateEmail } from '../../utilities/validationUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import CouponEmailUploadModal from '../components/Flight/Coupon/CouponEmailUploadModal';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';

const CouponEmail = () => {
  const { id: couponId } = useParams();
  const inputFormRef = useRef(null);
  const [show, setShow] = useState(false);
  const { page, size, searchParam, setPage } = useUrlPagination();
  const navigate = useNavigate();

  //getting all data
  const {
    data: { data: emails = {} } = {},
    isLoading: emailLoading,
    refetch
  } = useQuery([
    `/api/CouponEmail/GetAll?CouponId=${couponId}&Email=${searchParam}&PageNumber=${page}&PageSize=${size}`
  ]);

  // POST Request
  const { isLoading: addEmailLoading, mutate: addEmailMutate } =
    useFlightCreate({
      endpoint: '/api/CouponEmail/Add',
      onSuccess: () => {
        reset();
        refetch();
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    });

  //bank info create schema
  const emailSchema = yup
    .object()
    .shape({
      email: validateEmail().required('Email is required')
    })
    .required();

  // hook form
  const { handleSubmit, control, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(emailSchema)
  });

  const handleFormSubmit = (data) => {
    addEmailMutate({ couponId: couponId, ...data });
  };

  const formInputs = [
    {
      name: 'email',
      required: true
    }
  ];

  const { mutate: deleteMutate } = useFlightDelete({
    endpoint: `/api/CouponEmail/Delete/${couponId}`,
    onSuccess: () => {
      refetch();
      setPage(1);
    }
  });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteMutate(id);
        }
      });
    }
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'code'
    },
    {
      field: 'email'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper
              componentCode={FlightComponentCode?.CouponEmailDelete}>
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  deleteHandler(row?.id);
                }}>
                <i className="fa fa-trash"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  const isBackCallback = () => {
    navigate('/coupon');
  };

  return (
    <div>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Coupon Email"
        motherMenu="Coupon"
        isBackCallback={isBackCallback}
      />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={FlightComponentCode.CouponEmailAdd}>
            <div className="card">
              <div className="card-header flex justify-between">
                <h4 className="card-title">Create Email</h4>
                <PermissionWrapper
                  componentCode={FlightComponentCode.CouponEmailAdd}>
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={() => setShow(true)}>
                    + Upload
                  </button>
                </PermissionWrapper>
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
                      }}
                      isLoading={addEmailLoading}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper
            componentCode={FlightComponentCode.CouponEmailView}>
            <div className="card">
              <div className="card-header d-block">
                <div className="d-flex justify-content-between gap-2">
                  <h4 className="card-title">Emails List</h4>
                  <div className="d-flex gap-2 align-items-center">
                    <TableSearchBar placeholderText="Email" />
                  </div>
                </div>
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={emails?.data}
                  tableLoading={emailLoading}
                />

                <TablePagination
                  totalPages={emails?.totalPages}
                  totalRecords={emails?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
      <CouponEmailUploadModal
        show={show}
        handleClose={() => setShow(false)}
        refetch={refetch}
      />
    </div>
  );
};

export default CouponEmail;
