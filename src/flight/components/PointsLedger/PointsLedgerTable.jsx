import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaEye } from 'react-icons/fa';
import { useParams } from 'react-router-dom';
import DatePickerController from '../../../common/components/FormComponents/DatePickerController';
import FilterFormBuilder from '../../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import flightAPI from '../../helpers/flightAPI';
import { handleOnErrorValidationMessage } from '../../helpers/validationMessageHandler';
import SimpleTableBuilder from '../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../Common/TableComponents/TablePagination';
import CustomLoading from '../SharedLayouts/CustomLoading';

const PointsLedgerTable = () => {
  const { id } = useParams();
  const [searchQueryFilters, setSearchQueryFilter] = useState('');
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const { control, handleSubmit, reset } = useForm();

  const submitActionButtons = [
    {
      id: 1,
      title: ' View',
      name: 'view',
      className: 'btn btn-primary px-3 btn-sm',
      icon: <FaEye style={{ fontSize: '17px', marginTop: -3 }} />,
      permissionCode: FlightComponentCode.View
    }
  ];

  const { data: { data: loyaltyCategory = [] } = {} } = useQuery([
    '/api/LoyaltyCategory/DropdownForLoyaltyCategory'
  ]);

  const { data: { data: loyaltyCategoryActionType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForLoyaltyPointActionType'
  ]);

  const searchFields = [
    {
      name: 'fromDate',
      controller: DatePickerController
    },
    {
      name: 'toDate',
      controller: DatePickerController
    },
    {
      name: 'loyaltyCategoryId',
      label: 'Loyalty Category',
      controller: ReactSelectInputController,
      inputProps: {
        options: loyaltyCategory,
        isClearable: true
      }
    },
    {
      name: 'LoyaltyPointActionType',
      controller: ReactSelectInputController,
      inputProps: {
        options: loyaltyCategoryActionType,
        isClearable: true
      }
    }
  ];

  const columns = [
    {
      field: 'transactionDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'loyaltyPointActionTypeName',
      headerName: 'Action Type'
    },
    {
      field: 'loyaltyCategory'
    },
    {
      field: 'bookingCode'
    },
    {
      field: 'loyaltyPoint'
    },
    {
      field: 'conversionRate'
    },
    {
      field: 'loyaltyAmount'
    }
  ];

  const {
    mutate,
    data: { data: { data: data = {} } = {} } = {},
    isLoading: dataLoading
  } = useMutation(
    () =>
      flightAPI.get(
        `/api/Loyalty/GetLoyaltyPointTransactionList?UserId=${id}&PageNumber=${page}&PageSize=${size}&${searchQueryFilters}`
      ),
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      },
      onError: (error) => {
        handleOnErrorValidationMessage(error);
      }
    }
  );

  useEffect(() => mutate(), [page, size, searchQueryFilters]);

  return (
    <div>
      <h5>Points Ledger</h5>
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
        disableButtons={dataLoading}
      />
      {dataLoading && <CustomLoading />}
      <div className="px-1 py-2 table-container">
        <div className="table-container">
          <SimpleTableBuilder
            columns={columns}
            data={data?.data}
            tableLoading={dataLoading}
          />
          <TablePagination
            totalPages={data?.totalPages}
            totalRecords={data?.totalRecords}
          />
        </div>
      </div>
    </div>
  );
};

export default PointsLedgerTable;

