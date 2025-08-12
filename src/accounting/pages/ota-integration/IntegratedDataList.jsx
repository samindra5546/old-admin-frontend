import React, { useState } from 'react';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import IntegratedDataView from './IntegratedDataHelpers/IntegratedDataView';
import TableNoDataFound from '../../components/common/TableNoDataFound';
import TableLoaderSkeleton from '../../../shared/components/table/TableLoaderSkeleton';
import useAccessPermission from '../../hooks/useAccessPermission';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import CommonTooltip from '../../components/common/CommonTooltip';
import IntegratedDataView2 from './IntegratedDataHelpers/IntegratedDataView2';

const IntegratedDataList = () => {
  const { hasViewPermission } = useAccessPermission();
  const [viewMode, setViewMode] = useState('view');

  const {
    data,
    isLoading,
    // isError,
    // error,
    refetch
  } = useGET(API.ALL_INTEGRATED_DATA, null, hasViewPermission);

  return (
    <>
      <PageTitle
        activeMenu={BREADCRUMB_TEXT?.otaIntegration.ALL_IN_ONE}
        motherMenu={BREADCRUMB_TEXT?.otaIntegration.INTEGRATION_TITLE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={BREADCRUMB_TEXT?.otaIntegration.ALL_IN_ONE_LIST}
              disabledAdd
              disabledFilter
            />

            <div className="card-body">
              <div style={{ width: '160px' }} className="mb-3">
                <div style={{ minWidth: '150px' }}>
                  <CommonTooltip text="Mode">
                    <select
                      value={viewMode}
                      className="form-select px-3 p-1"
                      onChange={(e) => setViewMode(e.target.value)}>
                      {allPathDecorations.map((item, index) => (
                        <option value={item.value} key={index}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </CommonTooltip>
                </div>
              </div>

              {hasViewPermission ? (
                <>
                  {isLoading ? (
                    <table className="table">
                      <TableLoaderSkeleton />
                    </table>
                  ) : data?.data?.length > 0 ? (
                    <>
                      {viewMode === 'edit' ? (
                        <IntegratedDataView
                          data={data?.data ?? []}
                          refetch={refetch}
                        />
                      ) : (
                        <IntegratedDataView2
                          data={data?.data ?? []}
                          refetch={refetch}
                        />
                      )}
                    </>
                  ) : (
                    <table className="table">
                      <tbody>
                        <TableNoDataFound />
                      </tbody>
                    </table>
                  )}
                </>
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
const allPathDecorations = [
  { name: 'View Mode', value: 'view' },
  { name: 'Edit Mode', value: 'edit' }
];

export default IntegratedDataList;

