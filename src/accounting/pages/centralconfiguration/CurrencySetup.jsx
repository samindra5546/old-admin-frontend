import React, { Fragment, useState } from 'react';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';

// import { RiCheckboxCircleLine, RiCloseCircleFill } from 'react-icons/ri';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { API } from '../../api/endpoints';
import { CreateorUpdateCurrency } from '../../components/centralconfiguration';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import CommonTooltip from '../../components/common/CommonTooltip';
import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { CRUD_ACTION_TYPE } from '../../utils/crudActionTypes';

const {
  CONFIG_TITLE_TXT,
  CURRENCY_TXT,
  CURRENCY_LIST_TXT,
  CURRENCY_CREATE_TXT
} = BREADCRUMB_TEXT.config;

const CurrencySetup = () => {
  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState();
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [editItem, setEditItem] = useState();
  const [title, setTitle] = useState();

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  //table heading
  const headings = [
    { label: 'Currency Code', className: 'w-25', key: 'currencyCode' },
    { label: 'Currency Name', className: 'w-25', key: 'currencyName' },
    { label: 'Symbol', className: 'w-25', key: 'currencySymbol' },
    { label: 'Unit', className: 'w-25', key: 'currencyUnitName' },
    { label: 'SubUnit', className: 'w-25', key: 'currencySubUnitName' },
    {
      label: 'Base Currency',
      className: 'text-center ',
      key: 'baseCurrYn',
      render: (value) => {
        if (value === false) {
          return <CommonTooltip text={'Inactive'}>❌</CommonTooltip>;
        } else {
          return <CommonTooltip text={'Active'}>✔️</CommonTooltip>;
        }
      }
    },
    {
      label: 'Status',
      className: 'text-center ',
      key: 'isActive',
      render: (value) => {
        if (value === false) {
          return <CommonTooltip text={'Inactive'}>❌</CommonTooltip>;
        } else {
          return <CommonTooltip text={'Active'}>✔️</CommonTooltip>;
        }
      }
    }
  ];

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const currencyExport = API.CurrencyExport;

  // All Functionality
  const handleExport = () => {
    const fileName = 'Currency';
    downloadExcel(currencyExport, searchValues, fileName);
  };

  const handleAddBtn = () => {
    setAddBtn(true);
    setTitle('');
    setEditItem('');
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setTitle('');
    setEditItem('');
  };

  const handleCloseForm = () => {
    setAddBtn(false);
  };

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get fetch all
  const { data, isLoading, isError, error, refetch } = useGET(
    API.getallCurrency +
      `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    // reset();
    refetch();
    // closebtn()
  };

  // edit currency
  const handleEdit = (item) => {
    setSearchLayout(false);

    if (item?.baseCurrYn === true) {
      setAddBtn(false);
      setEditItem(null);
    } else {
      setAddBtn(true);
      setEditItem(item);
      setTitle(CRUD_ACTION_TYPE.UPDATE);
    }
  };

  //delete api call
  const CurrencyDeleteApiEndpoint = API.getDeleteCurrency;
  const { mutate, isLoading: Loading } = useDelete(
    CurrencyDeleteApiEndpoint,
    onSuccess
  );

  // delete currency
  const handleDelete = (item) => {
    if (item?.baseCurrYn === true) {
      let id = null;
    } else {
      let id = item?.id;
      if (id) {
        deleteConfirmation().then((result) => {
          if (result.isConfirmed) {
            mutate(id);
          }
        });
      }
    }
  };

  // For Excel Download

  //actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  const searchFields = [
    {
      label: 'Currency code',
      name: 'CurrencyCode',
      type: 'text',
      placeholder: 'Enter Currency code'
    },
    {
      label: 'Currency name',
      name: 'currencyName',
      type: 'text',
      placeholder: 'Enter Currency name'
    },
    {
      label: 'Base Currency',
      name: 'baseCurrency',
      type: 'dropdown',
      placeholder: 'All',
      required: true,
      options: [
        {
          label: 'Active',
          value: true
        },
        {
          label: 'Inactive',
          value: false
        }
      ],
      dataLabel: 'label',
      dataValue: 'value'
    },
    {
      label: 'Status',
      name: 'Status',
      type: 'status',
      placeholder: 'Select Status',
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={CURRENCY_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={CURRENCY_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? CURRENCY_CREATE_TXT : CURRENCY_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              disabledFilter={!hasViewPermission}
              addbtn={addBtn}
              disabledAdd={!hasAddPermission}
              handleExport={handleExport}
              enableExport={hasDownloadPermission}
              excelIsLoading={excelLoading}
            />

            {addBtn && (hasAddPermission || hasUpdatePermission) && (
              <CreateorUpdateCurrency
                closebtn={handleCloseForm}
                edititem={editItem}
                title={title}
                refetch={refetch}
              />
            )}

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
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

export default CurrencySetup;

