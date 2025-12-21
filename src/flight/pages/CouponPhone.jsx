import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import PhoneNumberInputController from '../../common/components/FormComponents/PhoneNumberInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import CouponPhoneUploadModal from '../components/Flight/Coupon/CouponPhoneUploadModal';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';

const CouponPhone = () => {
  const { id: couponId } = useParams();
  const inputFormRef = useRef(null);
  const [show, setShow] = useState(false);
  const { page, size, searchParam } = useUrlPagination();
  const navigate = useNavigate();
  const encodedSearchParam = encodeURIComponent(searchParam);

  //getting all data
  const {
    data: { data: phoneNumbers = {} } = {},
    isLoading: phoneNumbersLoading,
    refetch
  } = useQuery([
    `/api/CouponPhone/GetAll?CouponId=${couponId}&Phone=${encodedSearchParam}&PageNumber=${page}&PageSize=${size}`
  ]);

  // POST Request
  const { isLoading: addNumberLoading, mutate: addNumberMutate } =
    useFlightCreate({
      endpoint: '/api/CouponPhone/Add',
      onSuccess: () => {
        reset();
        refetch();
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    });

  //bank info create schema
  const numberSchema = yup
    .object()
    .shape({
      phone: yup.string().required('Phone Number is required')
    })
    .required();

  // hook form
  const { handleSubmit, control, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(numberSchema)
  });

  const handleFormSubmit = (data) => {
    addNumberMutate({ couponId: couponId, ...data });
  };

  const formInputs = [
    {
      name: 'phone',
      required: true,
      controller: PhoneNumberInputController,
      inputProps: {
        countryCodeKey: 'phoneCountryCode'
      }
    }
  ];

  const { mutate: deleteMutate } = useFlightDelete({
    endpoint: `/api/CouponPhone/Delete/${couponId}`,
    onSuccess: () => {
      refetch();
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
      field: 'couponCode'
    },
    {
      field: 'phone'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper
              componentCode={FlightComponentCode?.CouponPhoneDelete}>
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
        activeMenu="Coupon Phone Number"
        motherMenu="Coupon"
        isBackCallback={isBackCallback}
      />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={FlightComponentCode.CouponPhoneAdd}>
            <div className="card">
              <div className="card-header flex justify-between">
                <h4 className="card-title">Create Phone Number</h4>
                <PermissionWrapper
                  componentCode={FlightComponentCode?.CouponPhoneAdd}>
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
                      isLoading={addNumberLoading}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper
            componentCode={FlightComponentCode.CouponPhoneView}>
            <div className="card">
              <div className="card-header d-block">
                <div className="d-flex justify-content-between gap-2">
                  <h4 className="card-title">Phone Numbers List</h4>
                  <div className="d-flex gap-2 align-items-center">
                    <TableSearchBar placeholderText="Phone Number" />
                  </div>
                </div>
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={phoneNumbers?.data}
                  tableLoading={phoneNumbersLoading}
                />

                <TablePagination
                  totalPages={phoneNumbers?.totalPages}
                  totalRecords={phoneNumbers?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
      <CouponPhoneUploadModal
        show={show}
        handleClose={() => setShow(false)}
        refetch={refetch}
      />
    </div>
  );
};

export default CouponPhone;
