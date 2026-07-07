import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import * as yup from 'yup';
import React, { useEffect, useState } from 'react';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import FilterFormBuilderWithExport from '../../../../common/components/FormComponents/FilterFormBuilderWithExport';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { CrmComponentCode } from '../../../../constants/PermissionComponentCode';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import CRMCustomerTable from '../../../components/CRMAllCustomers/CRMCustomerTable/CRMCustomerTable';
import useCRMReportDownloader from '../../../hooks/useCRMReportDownloader';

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

  const validationSchema = yup.object().shape({
    createDateFrom: yup
      .string()
      .nullable()
      .test(
        'create-date-from-required',
        'Create Date From is required',
        function (value) {
          const { createDateTo } = this.parent;

          if (createDateTo && !value) {
            return false;
          }

          return true;
        }
      )
      .test(
        'create-date-range',
        'Create Date From cannot be greater than Create Date To',
        function (value) {
          const { createDateTo } = this.parent;

          if (!value || !createDateTo) return true;

          return moment(value).isSameOrBefore(moment(createDateTo));
        }
      ),
    createDateTo: yup
      .string()
      .nullable()
      .test(
        'create-date-to-required',
        'Create Date To is required',
        function (value) {
          const { createDateFrom } = this.parent;

          if (createDateFrom && !value) {
            return false;
          }

          return true;
        }
      ),
    lastActiveDateFrom: yup
      .string()
      .nullable()
      .test(
        'last-active-from-required',
        'Last Active Date From is required',
        function (value) {
          const { lastActiveDateTo } = this.parent;

          if (lastActiveDateTo && !value) {
            return false;
          }

          return true;
        }
      )
      .test(
        'last-active-date-range',
        'Last Active Date From cannot be greater than Last Active Date To',
        function (value) {
          const { lastActiveDateTo } = this.parent;

          if (!value || !lastActiveDateTo) return true;

          return moment(value).isSameOrBefore(moment(lastActiveDateTo));
        }
      ),
    lastActiveDateTo: yup
      .string()
      .nullable()
      .test(
        'last-active-to-required',
        'Last Active Date To is required',
        function (value) {
          const { lastActiveDateFrom } = this.parent;

          if (lastActiveDateFrom && !value) {
            return false;
          }

          return true;
        }
      )
  });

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
  const { isDownloadingReport, reportDownloaderFn } = useCRMReportDownloader();

  const reportDownloadHandler = (downloadType, searchQuery) => {
    const keyValuePairs = searchQuery.split('&');
    const resultObject = {};
    keyValuePairs.forEach((pair) => {
      const [key, value] = pair.split('=');
      resultObject[key] = isNaN(value) ? value : parseFloat(value) || value;
    });

    reportDownloaderFn({
      apiEndpoint: `/api/Report/GetAllCustomerExport?Type=${downloadType}&${searchQuery}`,
      fallbackFileName: 'Customer Report',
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
              disableButtons={isDownloadingReport}
              defaultValues={defaultValues}
              dataLength={allCustomersData?.data?.length || 0}
              validationSchema={validationSchema}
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
