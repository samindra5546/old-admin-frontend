import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import FilterFormBuilderWithExport from '../../../../common/components/FormComponents/FilterFormBuilderWithExport';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { CrmComponentCode } from '../../../../constants/PermissionComponentCode';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import CRMCustomerTable from '../../../components/CRMAllCustomers/CRMCustomerTable/CRMCustomerTable';
import useDownloadExcelCSVFileForCRM from '../../../hooks/useDownloadExcelCSVFileForCRM';

const CRMAllCustomers = () => {
  const [queryFilters, setQueryFilters] = useState('');

  const { page, size, setSize, setPage, rollbackPageByRecords } =
    useUrlPagination();

  const defaultValues = {
    createDateFrom: moment
      .utc()
      .startOf('month')
      .format('YYYY-MM-DDT00:00:00')
      .concat('Z'),
    createDateTo: moment.utc().format('YYYY-MM-DDT23:59:59').concat('Z')
  };

  useEffect(() => {
    const defaultParams = new URLSearchParams(defaultValues).toString();
    setQueryFilters(defaultParams);
  }, []);

  const searchFields = [
    {
      name: 'createDateFrom',
      controller: DatePickerController
    },
    {
      name: 'createDateTo',
      controller: DatePickerController
    },
    {
      name: 'lastActiveDateFrom',
      controller: DatePickerController
    },
    {
      name: 'lastActiveDateTo',
      controller: DatePickerController
    },
    {
      name: 'customerId'
    },
    {
      name: 'customerName'
    },
    {
      name: 'email'
    },
    {
      name: 'phone',
      label: 'Phone Number'
    }
  ];

  //GET All data
  const {
    data: { data: allCustomersData = {} } = {},
    isLoading: allCustomersLoading,
    refetch: refetchAllCustomers
  } = useQuery(
    [
      `/api/Report/GetAllCustomer?PageNumber=${page}&PageSize=${size}&${queryFilters}`
    ],
    {
      enabled: !!queryFilters,
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );

  // download excel/CSV file handler
  const { isFileDownloading, downloadExcelCSVFile } =
    useDownloadExcelCSVFileForCRM();

  const reportDownloadHandler = (downloadType, searchQuery) => {
    const keyValuePairs = searchQuery.split('&');
    const resultObject = {};
    keyValuePairs.forEach((pair) => {
      const [key, value] = pair.split('=');
      resultObject[key] = isNaN(value) ? value : parseFloat(value) || value;
    });

    downloadExcelCSVFile({
      apiEndpoint: `/api/Report/GetAllCustomerExport?Type=${downloadType}&${searchQuery}`,
      fileName: 'Customer Report',
      fileType: downloadType,
      requestType: 'GET'
    });
  };

  return (
    <>
      <PageTitle activeMenu="All Customers" motherMenu="Support Reports" />

      <PermissionWrapper componentCode={CrmComponentCode?.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">All Customers List</h4>
            </div>

            <FilterFormBuilderWithExport
              show
              searchFields={searchFields}
              setQueryFilters={setQueryFilters}
              reportDownloadHandler={reportDownloadHandler}
              disableButtons={isFileDownloading}
              defaultValues={defaultValues}
            />
          </div>

          <div className="card-body">
            <CRMCustomerTable
              data={allCustomersData}
              dataLoading={allCustomersLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              refetch={refetchAllCustomers}
            />
          </div>
        </div>
      </PermissionWrapper>
    </>
  );
};

export default CRMAllCustomers;
