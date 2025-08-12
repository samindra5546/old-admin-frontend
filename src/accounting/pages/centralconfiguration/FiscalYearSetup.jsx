import React, { Fragment, useState } from 'react';

// Inner Import
import { BiSolidFoodMenu } from 'react-icons/bi';
// import { RiCheckboxCircleFill, RiCloseCircleFill } from 'react-icons/ri';

import { API } from '../../api/endpoints';
import { CreateorUpdateFiscal } from '../../components/centralconfiguration/fiscal/create-or-update-fiscal.component';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonTable from '../../components/common/CommonTable';
import useGET from '../../hooks/use-get.hook';

// Icons Import
import { MdModeEditOutline } from 'react-icons/md';

import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
// import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
// import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { formatDatewithMonth } from '../../../utilities/dateFormatter';
import RetainedList from '../../components/centralconfiguration/fiscal/RetainedList';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTooltip from '../../components/common/CommonTooltip';
// import useDelete from '../../hooks/use-delete';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import useExcelDownload from '../../hooks/use-download-excel';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import formatDate from '../../utils/formatDate';

const { CONFIG_TITLE_TXT, FISCAL_TXT, FISCAL_LIST_TXT, FISCAL_CREATE_TXT } =
  BREADCRUMB_TEXT.config;

const FiscalYearSetup = () => {
  const [searchValues, setSearchValues] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState(false);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [show, setShow] = useState(false);

  const fiscalExport = API.FinancialExport;
  const [fiscalData, setFiscalData] = useState(null);
  const [isUpdateMode, setIsUpdateMode] = useState(false);

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const headings = [
    { label: 'Financial Year Name', className: 'w-25 ', key: 'name' },
    {
      label: 'Start Date',
      className: 'w-25',
      key: 'fromDate',
      render: (value) => {
        if (value) {
          return formatDatewithMonth(value);
        }
      }
    },
    {
      label: 'End Date',
      className: 'w-25',
      key: 'toDate',
      render: (value) => {
        if (value) {
          return formatDatewithMonth(value);
        }
      }
    },
    {
      label: 'Status',
      className: 'w-20 text-center',
      key: 'isEffective',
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

  // check is searching or not
  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, isError, error, refetch } = useGET(
    API.GetAllFiscalYear +
      `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    {
      ...searchValues,
      FromDate: formatDate(searchValues?.FromDate),
      ToDate: formatDate(searchValues?.ToDate)
    },
    hasViewPermission
  );

  // All Functionality
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const handleExport = () => {
    const fileName = 'FiscalYearList';
    downloadExcel(fiscalExport, searchValues, fileName);
  };

  const handleAddBtn = () => {
    setAddBtn(true);
    setIsUpdateMode(false);
    setFiscalData(null);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setFiscalData(null);
    setIsUpdateMode(false);
  };

  const handleCloseForm = () => {
    setAddBtn(false);
    setFiscalData(null);
  };

  const handleEdit = (item) => {
    setAddBtn(true);
    setIsUpdateMode(true);
    setFiscalData(item);
    setSearchLayout(false);
  };

  const handleRetainedList = (item) => {
    setFiscalData(item);
    setShow(true);
  };

  //delete api call
  // const onSuccess = (message) => {
  //   notifySuccess(message);
  //   refetch();
  // };

  // const fiscalDeleteEndpoint = API.DeleteFiscalYear;
  // const { mutate: fiscalYearDelete, isLoading: Loading } = useDelete(
  //   fiscalDeleteEndpoint,
  //   onSuccess
  // );

  // const handleDelete = (item) => {
  //   if (item?.id) {
  //     deleteConfirmation().then((result) => {
  //       if (result.isConfirmed) {
  //         fiscalYearDelete(item?.id);
  //       }
  //     });
  //   }
  // };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      tooltip: 'Edit',
      handler: handleEdit,
      bgColor: 'btn-primary',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <BiSolidFoodMenu color="white" size={16} />, // Delete icon
      tooltip: 'List',
      handler: handleRetainedList,
      bgColor: 'btn-primary',
      componentCode: AccountingComponentCode.RetainedGL
    }
    // {
    //   icon: <MdDelete color="white" size={16} />, // Delete icon
    //   tooltip: 'Delete',
    //   handler: handleDelete,
    //   bgColor: 'btn-danger'
    // }
  ];

  const searchFields = [
    {
      label: 'Fiscal Year Name',
      name: 'Name',
      type: 'dropdown',
      asyncOptionsUrl: API.fiscaldropdownyear,
      dataLabel: 'name',
      dataValue: 'name',
      placeholder: 'Financial Year Name'
    },
    {
      label: 'Start Date',
      name: 'FromDate',
      type: 'date',
      placeholder: 'Start Date'
    },
    {
      label: 'End Date',
      name: 'ToDate',
      type: 'date',
      placeholder: 'End Date'
    },

    {
      label: 'Status',
      name: 'IsEffective',
      type: 'status',
      placeholder: 'Select status'
    }
  ];

  const getSearchValues = (data) => {
    const queryData = {
      ...data,
      FromDate: formatDate(data?.FromDate),
      ToDate: formatDate(data?.ToDate)
    };
    setSearchValues(queryData);
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu={FISCAL_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={FISCAL_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? FISCAL_CREATE_TXT : FISCAL_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={addBtn}
              setEdititem={setFiscalData}
              handleExport={handleExport}
              excelIsLoading={excelLoading}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {addBtn && (hasAddPermission || hasUpdatePermission) && (
              <CreateorUpdateFiscal
                id={isUpdateMode}
                data={fiscalData}
                closebtn={handleCloseForm}
                refetch={refetch}
              />
            )}

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={getSearchValues}
                refetch={refetch}
                searchValues={searchValues}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  action
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
      <RetainedList tableData={fiscalData} show={show} setShow={setShow} />
    </Fragment>
  );
};

export default FiscalYearSetup;

