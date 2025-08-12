// import { yupResolver } from '@hookform/resolvers/yup';
// import { useMutation, useQuery } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
// import { useForm } from 'react-hook-form';

// import { toast } from 'react-toastify';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
// import {
//   notifyError,
//   notifySuccess
// } from '../../../flight/components/SharedLayouts/Toaster';
// import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { API } from '../../api/endpoints';
import CommonTable from '../../components/common/CommonTable';
import CommonTooltip from '../../components/common/CommonTooltip';
import useGET from '../../hooks/use-get.hook';
// import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import useExcelDownload from '../../hooks/use-download-excel';
import useAccessPermission from '../../hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

const { BRANCH_TXT, BRANCH_LIST_TXT, CONFIG_TITLE_TXT } =
  BREADCRUMB_TEXT.config;

const BranchSetup = () => {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});

  // const { UPDATE, UPDATING, SAVE, SAVING, CLEAR } = FORM_TEXTS;
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const { hasViewPermission, hasDownloadPermission } = useAccessPermission();

  const headings = [
    { label: 'Branch Code', className: 'w-25', key: 'branchCode' },
    { label: ' Branch Name', className: 'w-25', key: 'name' },
    { label: ' Currency', className: 'w-25', key: 'currency' },
    { label: ' Address', className: 'w-25', key: 'address' },
    { label: ' Email', className: 'w-25', key: 'email' },
    {
      label: 'Status',
      className: 'text-center',
      key: 'isActive',
      render: (value) => {
        if (value === false) {
          return (
            <CommonTooltip text="Inactive" placement="top">
              ❌
            </CommonTooltip>
          );
        } else {
          return (
            <CommonTooltip text="Active" placement="top">
              ✔️
            </CommonTooltip>
          );
        }
      }
    }
  ];

  const searchFields = [
    {
      label: 'Branch code',
      name: 'BranchCode',
      type: 'text',
      placeholder: 'Enter Branch code'
    },
    {
      label: 'Branch Name',
      name: 'Name',
      type: 'text',
      placeholder: 'Enter branch name'
    },
    {
      label: 'Currency',
      name: 'currency',
      type: 'text',
      placeholder: 'Enter currency '
    },
    {
      label: 'Address',
      name: 'address',
      type: 'text',
      placeholder: 'Enter address'
    },
    {
      label: 'Email',
      name: 'email',
      type: 'text',
      placeholder: 'Enter email'
    },
    {
      label: 'Status',
      name: 'isActive',
      type: 'status',
      placeholder: 'Select status'
    }
  ];

  const branchExport = API.BranchExport;

  const handleExport = () => {
    const fileName = 'BranchSetup';
    downloadExcel(branchExport, searchValues, fileName);
  };

  const {
    data: allBranches,
    isLoading,
    // isError,
    // error,
    refetch
  } = useGET(
    '/api/Branch/GetAll?' + `PageNumber=${page}&PageSize=${size}`,
    {
      ...searchValues
    },
    hasViewPermission
  );

  return (
    <Fragment>
      <PageTitle
        activeMenu={BRANCH_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={BRANCH_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={BRANCH_LIST_TXT}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              // addbtn={addbtn}
              disabledAdd={true}
              handleExport={handleExport}
              disableAdd={true}
              excelIsLoading={excelLoading}
              disabledFilter={!hasViewPermission}
              enableExport={hasDownloadPermission}
            />

            {/* Searching Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={allBranches?.data}
                  isLoading={isLoading}
                  // actionIcons={false}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default BranchSetup;

