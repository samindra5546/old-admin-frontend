import React, { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import { GlTypeOptions } from '../../../utils/constants';
import GeneralFilters from '../FilterComponents/GeneralFilters';
import CustomerLedgerReportPreview from './CustomerLedgerReportPreview';

const {
  report: { CUST_LEDGER_TXT, CUST_LEDGER_FILTER_TXT, CUST_LEDGER_PREVIEW_TXT },
  accReceivable: { TITLE_TEXT }
} = BREADCRUMB_TEXT;

const CustomerLedgerReport = () => {
  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  useEffect(() => {
    if (Object.keys(params).length > 0) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [params]);

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  const { data: documentTypes } = useGET(API.DOCUMENT_TYPES_DD);
  const documentTypesList = documentTypes?.data?.map((item) => ({
    name: `${item?.name}`,
    id: item?.id
  }));

  const { data: allCustomers } = useGET(API.CUSTOMER_DD);
  const allCustomersList = allCustomers?.data?.map((item) => ({
    code: `(${item?.code}) ${item?.name}`,
    name: `${item?.name}`,
    id: item?.id,
    number: item?.code
  }));

  const filterSection = [
    {
      id: 1,
      name: 'generalInfo',
      title: 'General Information',
      showLegend: false,
      fields: [
        {
          label: 'Document Type',
          name: 'documentTypeId',
          type: 'searchableDropdown',
          options: documentTypesList,
          required: false,
          dataLabel: 'name',
          dataValue: 'id',
          floatingLabel: false,
          noBottomMargin: true,
          isClearable: true
        },
        {
          label: 'GL Type',
          name: 'isSPGL',
          type: 'dropdown',
          placeholder: 'All',
          options: GlTypeOptions,
          dataLabel: 'name',
          dataValue: 'id'
        }
        // {
        //   type: 'checkbox',
        //   name: 'isSPGL',
        //   text: 'With SPGL',
        //   noBottomMargin: true
        // }
      ]
    },
    {
      id: 2,
      name: 'customerDetails',
      title: 'Customer Details',
      showLegend: true,
      fields: [
        {
          label: 'Customer Code',
          name: 'customerId',
          type: 'searchableDropdown',
          options: allCustomersList,
          required: true,
          dataLabel: 'code',
          dataValue: 'id',
          floatingLabel: false,
          noBottomMargin: true,
          isClearable: true
        },
        {
          label: 'Customer Name',
          name: 'customerName',
          type: 'text',
          placeholder: 'Select code to autofill',
          required: true,
          disabled: true,
          floatingLabel: false,
          noBottomMargin: true
        }
      ]
    },
    {
      id: 3,
      name: 'dateRange',
      title: 'Date Range',
      showLegend: true,
      fields: [
        {
          label: 'From Date',
          name: 'fromDate',
          type: 'datePicker',
          required: true,
          floatingLabel: false,
          noBottomMargin: true
        },
        {
          label: 'To Date',
          name: 'toDate',
          type: 'datePicker',
          required: true,
          floatingLabel: false,
          noBottomMargin: true
        }
      ]
    }
  ];

  return (
    <div>
      <PageTitle
        activeMenu={CUST_LEDGER_TXT}
        motherMenu={TITLE_TEXT}
        pageContent={CUST_LEDGER_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">{CUST_LEDGER_FILTER_TXT}</span>
                </AccordionHeader>
                <AccordionBody>
                  <GeneralFilters
                    sections={filterSection}
                    setFields={setParams}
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
                  <span className="fs-5 fw-bold">
                    {CUST_LEDGER_PREVIEW_TXT}
                  </span>
                </AccordionHeader>
                <AccordionBody>
                  <CustomerLedgerReportPreview params={params} />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerLedgerReport;
