import React, { Fragment, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';

import { API } from '../../api/endpoints';
import { CreateorUpdateCurrencyRate } from '../../components/centralconfiguration';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
// import CurrencyList from '../../utils/CurrencyList.json';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import useAccessPermission from '../../hooks/useAccessPermission';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

import { formatDateWithTime12H } from '../../utilities/acc_dateFormatter';
import formatDate from '../../utils/formatDate';

// const currencyData = Object.entries(CurrencyList).map(([code, name]) => ({
//   name: name,
//   code: code
// }));

const searchFields = [
  {
    label: 'Currency code',
    name: 'CurrencyInformationId',
    type: 'dropdown',
    asyncOptionsUrl: API.currencydropdownyear,
    dataLabel: 'code',
    dataValue: 'id',
    placeholder: 'Enter Currency code'
  },
  {
    label: 'Rate For Date',
    name: 'RateForDate',
    type: 'date',
    placeholder: 'Select Rate Date'
  },
  {
    label: 'Rate At Buy',
    name: 'RateAtBuy',
    type: 'text',
    placeholder: 'Select Buy Rate'
  },
  {
    label: 'Rate At Sale',
    name: 'RateAtSale',
    type: 'text',
    placeholder: 'Select Sale Rate'
  }
];

const {
  CONFIG_TITLE_TXT,
  CURRENCY_RATE_TXT,
  CURRENCY_RATE_LIST_TXT,
  CURRENCY_RATE_CREATE_TXT
} = BREADCRUMB_TEXT.config;

const CurrencyRate = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [editItem, setEditItem] = useState();
  const [title, setTitle] = useState();
  const [searchValues, setSearchValues] = useState({});

  const headings = [
    { label: 'Currency Code', className: 'w-25', key: 'currencyCode' },
    { label: 'Currency Name', className: 'w-25', key: 'currencyName' },
    {
      label: 'Order',
      className: 'w-10',
      key: 'serialNo'
    },
    {
      label: 'Date',
      className: 'w-25',
      key: 'rateForDate',
      render: (value) => {
        if (value) {
          return formatDateWithTime12H(value);
        }
      }
    },
    { label: 'Buy Rate', className: 'w-25', key: 'rateAtBuy' },
    { label: 'Sale Rate', className: 'w-25', key: 'rateAtSale' }
  ];

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const currencyExport = API.CurrencyRateExport;

  const handleExport = () => {
    const fileName = 'CurrencyRateData';
    downloadExcel(currencyExport, searchValues, fileName);
  };

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setEditItem('');
    setTitle('');
  };

  const handleCloseForm = () => {
    setAddBtn(false);
  };

  // check is searching or not
  const isSearching = useIsSearching(searchValues);

  // Get fetch all Currency RATE
  const { data, isLoading, isError, error, refetch } = useGET(
    API.getallCurrencyRate +
      `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    {
      ...searchValues,
      RateForDate: formatDate(searchValues?.RateForDate)
    },
    hasViewPermission
  );

  return (
    <Fragment>
      <PageTitle
        activeMenu={CURRENCY_RATE_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={CURRENCY_RATE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? CURRENCY_RATE_CREATE_TXT : CURRENCY_RATE_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={addBtn}
              handleExport={handleExport}
              excelIsLoading={excelLoading}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {addBtn && (hasAddPermission || hasUpdatePermission) && (
              <CreateorUpdateCurrencyRate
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
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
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

export default CurrencyRate;

