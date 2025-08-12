import React, { Fragment, useState } from 'react';
import { RiCheckboxCircleFill, RiCloseCircleFill } from 'react-icons/ri';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import {
  formatDatewithMonth,
  formatDatewithTime,
  formatDateWithTime12H
} from '../../../utilities/dateFormatter';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import CommonTooltip from '../../components/common/CommonTooltip';
import CreateDayOpenClose from '../../components/periodicalprocess/CreateDayOpenClose';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import useAccessPermission from '../../hooks/useAccessPermission';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

const { PROCESS_TITLE_TXT, DAY_OC_TXT, DAY_OC_LIST_TXT, DAY_OC_CREATE_TXT } =
  BREADCRUMB_TEXT.process;

const headings = [
  {
    label: 'Branch Name',
    className: 'w-25',
    key: 'branchName'
  },
  {
    label: 'Document Date',
    className: 'w-25',
    key: 'transDate',
    render: (value) => {
      if (value) {
        return formatDatewithMonth(value);
      }
    }
  },
  {
    label: 'Modified Date',
    className: 'w-25',
    key: 'modifiedDate',
    render: (value) => {
      if (value) {
        return formatDateWithTime12H(value);
      }
    }
  },
  {
    label: 'Status',
    className: 'w-20 text-center',
    key: 'isDateOpened',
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
    label: 'Branch',
    name: 'branchId',
    type: 'dropdown',
    asyncOptionsUrl: API.Branchdropdownyear + '?isActive=true ',
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Branch'
  }
];

const DayOpenClose = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const [searchValues, setSearchValues] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState(false);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  const fetchAllOpen_CloseDay = API.GetAllOpenCloseDate;

  // check is searching or not
  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, isError, error, refetch } = useGET(
    fetchAllOpen_CloseDay +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    {
      ...searchValues
    },
    hasViewPermission
  );

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu={DAY_OC_TXT}
        motherMenu={PROCESS_TITLE_TXT}
        pageContent={DAY_OC_TXT}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? DAY_OC_CREATE_TXT : DAY_OC_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={addBtn}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {addBtn && <CreateDayOpenClose refetch={refetch} />}

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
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

export default DayOpenClose;

