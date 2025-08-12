import React from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { API } from '../../api/endpoints';
import CreateCashFlowReport from '../../components/reports/CreateCashFlowReport';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { FORM_TEXTS } from '../../utils/formText';

const { CASHFLOW_TXT, REPORT_TITLE_TXT } = BREADCRUMB_TEXT.report;

function CashFlowReport() {
  return (
    <>
      <PageTitle
        activeMenu={CASHFLOW_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={CASHFLOW_TXT}
      />

      <CreateCashFlowReport />
    </>
  );
}
export default CashFlowReport;

