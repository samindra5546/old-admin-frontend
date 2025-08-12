import { useLocation, useNavigate } from 'react-router-dom';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import { postingKeyTypes } from '../../../utils/constants';

import GeneralReportDetails from './GeneralReportDetails';
import { useRef } from 'react';

const SupplierWiseSummaryReport = () => {
  const {
    report: { SUP_SUM_REP },
    accPayable: { TITLE_TEXT }
  } = BREADCRUMB_TEXT;

  const location = useLocation();
  const navigate = useNavigate();

  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const stepCounter = locationState.current?.stepCounter ?? 0;
  const goBackRoute = locationState.current?.goBackRoute ?? [];

  return (
    <>
      <PageTitle
        activeMenu={SUP_SUM_REP}
        motherMenu={TITLE_TEXT}
        pageContent={SUP_SUM_REP}
        {...(stepCounter > 0
          ? {
              isBackCallback: () =>
                navigate(goBackRoute?.[stepCounter - 1], {
                  state: {
                    allFilters,
                    stepCounter: stepCounter - 1,
                    goBackRoute: goBackRoute?.slice(0, -1)
                  }
                })
            }
          : {})}
      />

      <GeneralReportDetails
        titleText={SUP_SUM_REP}
        postingKeyType={postingKeyTypes.Vendor}
      />
    </>
  );
};

export default SupplierWiseSummaryReport;

