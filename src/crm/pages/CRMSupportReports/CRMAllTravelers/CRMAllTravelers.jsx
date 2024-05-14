import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import FilterFormBuilderWithExport from '../../../../common/components/FormComponents/FilterFormBuilderWithExport';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import CRMAllTravelersTable from '../../../components/CRMAllTravelers/CRMAllTravelersTable';
import { crmDownloadExcelCsvFileGet } from '../../../utilities/helper/crmDownloadExelCsvFile';

const CRMAllTravelers = () => {
  const [queryFilters, setQueryFilters] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { page, size, setSize, setPage, rollbackPageByRecords } =
    useUrlPagination();

  const searchFields = [
    {
      name: 'firstName'
    },
    {
      name: 'lastName'
    },
    {
      name: 'email'
    },
    {
      name: 'phoneNumber'
    },
    {
      name: 'passportNumber'
    }
  ];

  //GET All data
  const {
    data: { data: allTravelersData = {} } = {},
    isLoading: allTravelersLoading,
    refetch: refetchallTravelers
  } = useQuery(
    [
      `/api/Report/GetAllTraveler?PageNumber=${page}&PageSize=${size}&${queryFilters}`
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
      apiEndoint: `/api/Report/GetAllTravelerExport?Type=${downloadType}&${searchQuery}`,
      fileName: 'Travelers Report',
      type: downloadType,
      setIsLoading
    });
  };

  return (
    <>
      <PageTitle activeMenu="All Travelers" motherMenu="Support Reports" />

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">All Travelers List</h4>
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
          <CRMAllTravelersTable
            data={allTravelersData}
            dataLoading={allTravelersLoading}
            page={page}
            setPage={setPage}
            size={size}
            setSize={setSize}
            refetch={refetchallTravelers}
          />
        </div>
      </div>
    </>
  );
};

export default CRMAllTravelers;
