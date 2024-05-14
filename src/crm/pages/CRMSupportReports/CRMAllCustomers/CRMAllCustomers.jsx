import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import FilterFormBuilderWithExport from '../../../../common/components/FormComponents/FilterFormBuilderWithExport';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import CRMCustomerTable from '../../../components/CRMAllCustomers/CRMCustomerTable/CRMCustomerTable';
import { crmDownloadExcelCsvFileGet } from './../../../utilities/helper/crmDownloadExelCsvFile';

const CRMAllCustomers = () => {
  const [queryFilters, setQueryFilters] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { page, size, setSize, setPage, rollbackPageByRecords } =
    useUrlPagination();

  const searchFields = [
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
    refetch: refetchallCustomers
  } = useQuery(
    [
      `/api/Report/GetAllCustomer?PageNumber=${page}&PageSize=${size}&${queryFilters}`
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );

  // download exel/CSV file handler
  const reportDonwloadhandler = (downloadType, searchQuery) => {
    const keyValuePairs = searchQuery.split('&');
    const resultObject = {};
    keyValuePairs.forEach((pair) => {
      const [key, value] = pair.split('=');
      resultObject[key] = isNaN(value) ? value : parseFloat(value) || value;
    });

    crmDownloadExcelCsvFileGet({
      payload: { ...resultObject, type: downloadType },
      apiEndoint: `/api/Report/GetAllCustomerExport?Type=${downloadType}&${searchQuery}`,
      fileName: 'Customer Report',
      type: downloadType,
      setIsLoading
    });
  };

  return (
    <>
      <PageTitle activeMenu="All Customers" motherMenu="Support Reports" />

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">All Customers List</h4>
          </div>

          <FilterFormBuilderWithExport
            show
            searchFields={searchFields}
            setQueryFilters={setQueryFilters}
            reportDonwloadhandler={reportDonwloadhandler}
            disableButtons={isLoading}
          />
        </div>

        <div className="card-body table-container">
          <CRMCustomerTable
            data={allCustomersData}
            dataLoading={allCustomersLoading}
            page={page}
            setPage={setPage}
            size={size}
            setSize={setSize}
            refetch={refetchallCustomers}
          />
        </div>
      </div>
    </>
  );
};

export default CRMAllCustomers;
