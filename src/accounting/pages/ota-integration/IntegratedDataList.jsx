import React from 'react';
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

const IntegratedDataList = () => {
  const { hasViewPermission } = useAccessPermission();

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

      <CommonCardHeader
        title={BREADCRUMB_TEXT?.otaIntegration.ALL_IN_ONE_LIST}
        disabledAdd
        disabledFilter
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              {hasViewPermission ? (
                <>
                  {isLoading ? (
                    <table className="table">
                      <TableLoaderSkeleton />
                    </table>
                  ) : data?.data?.length > 0 ? (
                    <IntegratedDataView
                      data={data?.data ?? []}
                      refetch={refetch}
                    />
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

export default IntegratedDataList;

