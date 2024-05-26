import React from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { API } from '../../api/endpoints';
import CreateTrailbalanceReport from '../../components/reports/create-trailbalance-report';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

const { REPORT_TITLE_TXT, TRAILBALANCE_TXT } = BREADCRUMB_TEXT.report;

const TrailBalanceReport = () => {
  return (
    <div>
      <PageTitle
        activeMenu={TRAILBALANCE_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={TRAILBALANCE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header fs-3">Trial Balance Report</div>
            <CreateTrailbalanceReport fields={fields} />
          </div>
        </div>
      </div>
    </div>
  );
};

const fields = [
  {
    id: 1,
    type: 'radioGroup',
    name: 'accType',
    title: 'Account Type Details',
    dataLabel: 'label',
    dataValue: 'value',
    options: [
      {
        value: 'p',
        label: 'Parent Gl'
      },
      {
        value: 'c',
        label: 'Subsidiary Gl'
      },
      {
        value: '',
        label: 'Both'
      }
    ]
  },

  {
    id: 2,
    type: 'radioGroup',
    name: 'dateFilter',
    title: 'Date Filter',
    dataLabel: 'label',
    dataValue: 'value',
    options: [
      {
        value: 'vd',
        label: 'Value Date'
      },
      {
        value: 'td',
        label: 'Transaction Date'
      }
    ]
  },

  {
    id: 3,
    type: 'radioGroup',
    name: 'reportType',
    title: 'Report Type',
    dataLabel: 'label',
    dataValue: 'value',
    options: [
      {
        value: 'summary',
        label: 'Trial Balance Summary'
      },
      {
        value: 'details',
        label: 'Trial Balance Details'
      }
    ]
  },

  {
    id: 4,
    name: 'Others',
    title: 'Others',
    options: [
      {
        type: 'checkbox',
        name: 'isIgnoreZero',
        text: 'Ignore Zero Balance'
      },
      {
        type: 'checkbox',
        name: 'isIgnorClosingYear',
        text: 'Ignore Year Closing'
      }
    ]
  },
  {
    id: 5,
    name: 'BranchSelection',
    title: 'Branch Selection',
    options: [
      {
        label: 'Branch Code',
        name: 'branchId',
        type: 'dropdown',
        asyncOptionsUrl: API.Branchdropdownyear,
        placeholder: 'All Branch',
        dataLabel: 'code',
        dataValue: 'id',
        required: true
      },
      {
        label: 'Branch Name',
        name: 'branchName',
        type: 'labelText',
        disabled: true
      }
    ]
  },

  {
    id: 6,
    name: 'DateRange',
    title: 'Date Range',
    options: [
      {
        label: 'From Date',
        name: 'fromDate',
        type: 'date',
        placeholder: 'Select From Date',
        required: true
      },
      {
        label: 'To Date',
        name: 'toDate',
        type: 'date',
        placeholder: 'Select To Date',
        required: true
      }
    ]
  }
];

export default TrailBalanceReport;
