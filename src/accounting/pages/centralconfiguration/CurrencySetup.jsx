import React, { Fragment, useState } from 'react';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';

import { RiCheckboxCircleLine, RiCloseCircleFill } from 'react-icons/ri';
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
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { CRUD_ACTION_TYPE } from '../../utils/crudActionTypes';

const { CONFIG_TITLE_TXT, CURRENCY_TXT, CURRENCY_LIST_TXT, CURRENCY_CREATE_TXT } = BREADCRUMB_TEXT.config;

const CurrencySetup = () => {
  const [searchlayout, setSearchLayout] = useState(false);
  const [addbtn, setAddBtn] = useState();
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [edititem, setEdititem] = useState();
  const [title, setTitle] = useState();

  //heding table
  const headings = [
    { label: 'Currency Code', className: 'w-25', key: 'currencyCode' },
    { label: ' Currency Name', className: 'w-25', key: 'currencyName' },
    { label: '  Symbol', className: 'w-25', key: 'currencySymbol' },
    { label: ' Unit', className: 'w-25', key: 'currencyUnitName' },
    { label: ' SubUnit', className: 'w-25', key: 'currencySubUnitName' },
    {
      label: 'Base CUR',
      className: 'text-center ',
      key: 'baseCurrYn',
      render: (value) => {
        if (value === false) {
          return (
            <CommonTooltip text={'Inactive'}>
              ❌
            </CommonTooltip>
          );
        } else {
          return (
            <CommonTooltip text={'Active'}>
              ✔️
            </CommonTooltip>
          );
        }
      }
    },
    {
      label: 'Status',
      className: 'text-center ',
      key: 'isActive',
      render: (value) => {
        if (value === false) {
          return (
            <CommonTooltip text={'Inactive'}>
              ❌
            </CommonTooltip>
          );
        } else {
          return (
            <CommonTooltip text={'Active'}>
              ✔️
            </CommonTooltip>
          );
        }
      }
    }
  ];

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const currencyexport = API.CurrencyExport;

  // All Functionality
  const handleExport = () => {
    const fileName = 'Currency';
    downloadExcel(currencyexport, searchValues, fileName);
  };
  const handleAddBtn = () => {
    setAddBtn(true);
    setTitle('');
    setEdititem('');
  };
  const handleCloseBtn = () => {
    setAddBtn(false);
    setTitle('');
    setEdititem('');
  };

  const handleCloseForm = () => {
    setAddBtn(false);
  };

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get fetch all weekend
  const { data, isLoading, isError, error, refetch } = useGET(
    API.getallCurrency +
      `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    // reset();
    refetch();
    // closebtn()
  };

  // edit currency
  const handleEdit = (item) => {
    if (item?.baseCurrYn === true) {
      setAddBtn(false);
      setEdititem(null);
    } else {
      setAddBtn(true);
      setEdititem(item);
      setTitle(CRUD_ACTION_TYPE.UPDATE);
    }
  };

  //delete api call
  const CurrencydeleteapiEndpoint = API.getDeleteCurrency;
  const { mutate, isLoading: Loading } = useDelete(
    CurrencydeleteapiEndpoint,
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
      tooltip: 'Edit'
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete'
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
      label: 'Base CUR',
      name: 'BaseCUR',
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
              title={addbtn ? CURRENCY_CREATE_TXT : CURRENCY_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              showfilter
              addbtn={addbtn}
              handleExport={handleExport}
              enableExport
              excelIsLoading={excelLoading}
            />
            {addbtn && (
              <CreateorUpdateCurrency
                closebtn={handleCloseForm}
                edititem={edititem}
                title={title}
                refetch={refetch}
              />
            )}

            {/* Searching Component  ......................*/}
            {searchlayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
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
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default CurrencySetup;
