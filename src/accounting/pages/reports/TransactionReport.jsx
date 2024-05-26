import React from 'react';
import { API } from '../../api/endpoints';
import CreateTransactionReport from '../../components/reports/create-transactions-report';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';

const { REPORT_TITLE_TXT, TRANSACTION_TXT } = BREADCRUMB_TEXT.report;

function TransactionReport() {
  return (
    <div>
      <PageTitle
        activeMenu={TRANSACTION_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={TRANSACTION_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header fs-3">Transaction Report</div>
            <CreateTransactionReport fields={fields} />
          </div>
        </div>
      </div>
    </div>
  );
}

const fields = [
  {
    id: 1,
    type: 'radioGroup',
    name: 'postingStatus',
    title: 'Posting Status',
    dataLabel: 'label',
    dataValue: 'value',
    options: [
      {
        value: 'pv',
        label: 'Posting Voucher'
      },
      {
        value: 'uv',
        label: 'Unposted Voucher'
      },
      {
        value: 'both',
        label: 'Both'
      }
    ]
  },
  {
    id: 2,
    dataLabel: 'label',
    dataValue: 'value',
    type: 'checkboxGroup',
    name: 'pageWiseVoucher',
    title: 'Option',
    options: [
      {
        label: 'Page-Wise Voucher'
      }
    ]
  },

  {
    id: 3,
    dataLabel: 'label',
    dataValue: 'value',
    type: 'radioGroup',
    name: 'postingType',
    title: 'Posting Type',
    options: [
      {
        value: 'mp',
        label: 'Manual Posted'
      },
      {
        value: 'ap',
        label: 'Auto Posted'
      },
      {
        value: '',
        label: 'Both'
      }
    ]
  },

  {
    id: 4,
    label: 'Entry User',
    name: 'userId',
    title: 'Entry User',
    type: 'dropdown',
    placeholder: 'All User',
    asyncOptionsUrl: API.GetDropdownForUsers,
    dataLabel: 'name',
    dataValue: 'id'
  },

  {
    id: 5,
    name: 'TXNBase',
    title: 'Txn Base',
    options: [
      {
        label: 'Subsidiary Ledger Code',
        name: 'accountNo',
        placeholder: 'Enter Subsidiary Ledger Code',
        type: 'autocomplete',
        inputDisable: true,
        dataLabel: 'accountNo',
        dataValue: 'accountNo',
        asyncOptionsUrl: API.GlCode + `?glCode=`
      },
      {
        label: 'Subsidiary Ledger Name',
        name: 'subsidiaryGLName',
        type: 'text',
        placeholder: 'Subsidiary Ledger Name',
        disabled: true
      },
      {
        label: 'Transaction No.',
        name: 'transNo',
        placeholder: 'Select Transaction No.',
        type: 'autocomplete',
        inputDisable: true,
        dataLabel: 'transNo',
        dataValue: 'transNo',
        asyncOptionsUrl: API.GetTransactionNo + '?text='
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
  },
  {
    id: 10,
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
  }

  // {
  //   id: 6,
  //   name: "DateFilter",
  //   title: "Date Filter",
  //   options: [
  //     {
  //       label: "From Date",
  //       name: "fromDate",
  //       type: "date",
  //       placeholder: "Select To Date",
  //     },
  //     {
  //       label: "To Date",
  //       name: "toDate",
  //       type: "date",
  //       placeholder: "Select To Date",
  //     },
  //   ],
  //   radiogroup: {
  //     name: "dateFilter",
  //     type: "radioGroup",
  //     dataLabel: "label",
  //     dataValue: "value",
  //     options: [
  //       {
  //         value: "vd",
  //         label: "Value Date",
  //       },
  //       {
  //         value: "td",
  //         label: "Transaction Date",
  //       },
  //     ],
  //   },
  // },
];

export default TransactionReport;

