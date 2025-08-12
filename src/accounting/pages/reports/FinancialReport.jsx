import React, { useState, useEffect, useRef } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
// import { API } from '../../api/endpoints';
import CreateFinancialReport from '../../components/reports/CreateFinancialReport';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import FinancialReportPreview from './FinancialReportPreview';
import { useLocation } from 'react-router-dom';

// Breadcrumb text
const { REPORT_TITLE_TXT, FINANCE_TXT } = BREADCRUMB_TEXT.report;

function FinancialReport() {
  const location = useLocation();
  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const financialReportPageFilter = allFilters?.financialReportPageFilter;

  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);
  const [currentForm, setCurrentForm] = useState(
    financialReportPageFilter?.reportType
  );

  useEffect(() => {
    if (Object.keys(params).length > 0) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [params]);

  useEffect(() => {
    if (financialReportPageFilter) {
      // setCurrentForm(financialReportPageFilter?.reportType);
      setParams(financialReportPageFilter);
    }
  }, [financialReportPageFilter]);

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  return (
    <div>
      <PageTitle
        activeMenu={FINANCE_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={FINANCE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">Financial Report Filters</span>
                </AccordionHeader>
                <AccordionBody>
                  <CreateFinancialReport
                    // fields={BSfields}
                    BSfields={BSfields}
                    ISfields={ISfields}
                    currentForm={currentForm}
                    setCurrentForm={setCurrentForm}
                    setFields={setParams}
                    filtering={financialReportPageFilter}
                  />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion1Open ? '1' : null}>
              <AccordionItem eventKey="1">
                <AccordionHeader onClick={handleAccordion1Toggle}>
                  <span className="fs-5 fw-bold">Financial Report Preview</span>
                </AccordionHeader>
                <AccordionBody>
                  <FinancialReportPreview params={params} />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
}

const BSfields = [
  {
    id: 2,
    name: 'dateRange',
    title: 'As On Date',
    options: [
      {
        label: 'Current Year',
        name: 'currentToDate',
        type: 'date',
        placeholder: 'Select Date'
      },
      {
        label: 'Comparative Year',
        name: 'previousToDate',
        type: 'date',
        placeholder: 'Select Date'
      }
    ]
  },
  {
    id: 1,
    name: 'Others',
    title: 'Others',
    options: [
      {
        type: 'checkbox',
        name: 'isIgnoreZero',
        text: 'Ignore Zero Balance'
      }
    ]
  }
];

const ISfields = [
  // {
  //   id: 6,
  //   type: 'radioGroup',
  //   name: 'dateFilter',
  //   title: 'Date Filter',
  //   dataLabel: 'label',
  //   dataValue: 'value',
  //   options: [
  //     {
  //       value: 'vd',
  //       label: 'Clearing Date'
  //     },
  //     {
  //       value: 'td',
  //       label: 'Transaction Date'
  //     }
  //   ]
  // },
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
        name: 'isIgnoreClosingYear',
        text: 'Ignore Year Closing'
      }
    ]
  },
  {
    id: 8,
    name: 'dateRange',
    title: 'Current Year',
    options: [
      {
        label: 'From',
        name: 'currentFromDate',
        type: 'date',
        placeholder: 'Select Date'
      },
      {
        label: 'To',
        name: 'currentToDate',
        type: 'date',
        placeholder: 'Select Date'
      }
    ]
  },
  {
    id: 9,
    name: 'dateRange',
    title: 'Comparative Year',
    options: [
      {
        label: 'From',
        name: 'previousFromDate',
        type: 'date',
        placeholder: 'Select Date'
      },
      {
        label: 'To',
        name: 'previousToDate',
        type: 'date',
        placeholder: 'Select Date'
      }
    ]
  }
];

export default FinancialReport;

