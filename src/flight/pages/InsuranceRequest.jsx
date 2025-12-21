import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import InsuranceRequestTable from '../components/Flight/InsuranceRequestTable';
import PageTitle from '../components/SharedLayouts/PageTitle';
import flightAPI from '../helpers/flightAPI';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';

const InsuranceRequest = () => {
  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const [searchQueryFilters, setSearchQueryFilter] = useState('');

  const { control, handleSubmit, reset } = useForm();

  //.........getting Transaction Posting Status Data.........//
  const { data: { data: transactionPostingStatusData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForInsuranceRequestStatus'
  ]);

  const { data: { data: commonSuppliers = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForInsuranceCommonSuppliers'
  ]);

  const { data: { data: insuranceTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForInsuranceType'
  ]);

  const { data: { data: requestTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForRequestType'
  ]);

  const searchFields = [
    {
      name: 'insuranceType',
      controller: ReactSelectInputController,
      inputProps: {
        options: insuranceTypes,
        isClearable: true
      }
    },
    {
      name: 'requestType',
      controller: ReactSelectInputController,
      inputProps: {
        options: requestTypes,
        isClearable: true
      }
    },
    {
      name: 'CommonSupplierId',
      label: 'Common Supplier',
      controller: ReactSelectInputController,
      inputProps: {
        options: commonSuppliers,
        isClearable: true
      }
    },
    {
      name: 'status',
      controller: ReactSelectInputController,
      inputProps: {
        options: transactionPostingStatusData
      }
    },
    {
      name: 'bookingCode'
    }
  ];

  const submitActionButtons = [
    {
      id: 1,
      title: ' Search',
      name: 'view',
      className: 'btn btn-primary px-3',
      permissionCode: FlightComponentCode.View
    }
  ];

  const {
    mutate,
    data: { data: { data: insuranceRequestData = {} } = {} } = {},
    isLoading: insuranceRequestLoading
  } = useMutation(
    () =>
      flightAPI.get(
        `/api/Insurance/GetAllTravelInsuranceRequest?PageNumber=${page}&PageSize=${size}&${searchQueryFilters}`
      ),
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  useEffect(() => {
    mutate();
  }, [searchQueryFilters, page, size]);

  return (
    <>
      <PageTitle activeMenu="Insurance Request" motherMenu="Action Center" />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="card">
          <div className="card-header d-block">
            <h4 className="card-title">Insurance Request List</h4>
            <FilterFormBuilder
              control={control}
              handleSubmit={handleSubmit}
              reset={reset}
              show
              setQueryFilters={setSearchQueryFilter}
              searchFields={searchFields}
              filterButtonText="Search"
              submitActionButtons={submitActionButtons}
              mutate={mutate}
              disableButtons={insuranceRequestLoading}
            />
          </div>

          <div className="card-body table-container">
            <InsuranceRequestTable
              data={insuranceRequestData}
              dataLoading={insuranceRequestLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              refetch={mutate}
            />
          </div>
        </div>
      </PermissionWrapper>
    </>
  );
};

export default InsuranceRequest;
