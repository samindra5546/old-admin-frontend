import React, { useEffect, useState } from 'react';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import GeneralFilters from '../FilterComponents/GeneralFilters';
import BankLedgerReportPreview from './BankLedgerReportPreview';
import useGET from '../../../hooks/use-get.hook';
import { API } from '../../../api/endpoints';
import { GlTypeOptions } from '../../../utils/constants';

const {
  report: { BANK_LEDGER_TXT, BANK_LEDGER_FILTER_TXT, BANK_LEDGER_PREVIEW_TXT },
  chequeManagement: { MOTHER_MENU }
} = BREADCRUMB_TEXT;

const BankLedgerReport = () => {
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

  // const getSelectedValue = (data) => {
  //   console.log(data);
  //   // setTimeout(() => {
  //   //   setValue('accName', data?.accName);
  //   //   setValue('chartOfParentAccountId', data?.id);
  //   // }, 0);
  //   // setValue('accName', data?.accName);
  //   // setValue('chartOfParentAccountId', data?.id);
  // };

  const { data: documentTypes } = useGET(API.DOCUMENT_TYPES_DD);
  const documentTypesList = documentTypes?.data?.map((item) => ({
    name: `${item?.name}`,
    id: item?.id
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
    // {
    //   id: 2,
    //   name: 'bankDetails',
    //   title: 'Bank Details',
    //   showLegend: true,
    //   fields: [
    //     {
    //       label: 'Account Number',
    //       name: 'accountId',
    //       type: 'autocomplete',
    //       required: true,
    //       // options: [{ name: 'Test Bank', id: 65465461 }],
    //       // dataLabel: 'accountNo',
    //       // dataValue: 'accountNo',
    //       placeholder: 'Enter Account Number',
    //       floatingLabel: false,
    //       noBottomMargin: true
    //     },
    //     {
    //       label: 'Account Name',
    //       name: 'accountName',
    //       type: 'text',
    //       placeholder: 'Select account to autofill',
    //       required: false,
    //       disabled: true,
    //       floatingLabel: false,
    //       noBottomMargin: true
    //     }
    //   ]
    // },
    {
      id: 2,
      name: 'bankDetails',
      title: 'Bank Details',
      showLegend: true,
      fields: [
        {
          label: 'Bank',
          name: 'bankId',
          type: 'searchableDropdown',
          options: [],
          required: true,
          dataLabel: 'name',
          dataValue: 'id',
          floatingLabel: false,
          noBottomMargin: false,
          isClearable: true
        },
        {
          label: 'Branch',
          name: 'branchId',
          type: 'searchableDropdown',
          options: [],
          required: true,
          dataLabel: 'name',
          dataValue: 'id',
          floatingLabel: false,
          noBottomMargin: true,
          isClearable: true
        },
        {
          label: 'Account',
          name: 'bankAccountId',
          type: 'searchableDropdown',
          options: [],
          required: true,
          dataLabel: 'name',
          dataValue: 'id',
          floatingLabel: false,
          noBottomMargin: true,
          isClearable: true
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
        activeMenu={BANK_LEDGER_TXT}
        motherMenu={MOTHER_MENU}
        pageContent={BANK_LEDGER_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">{BANK_LEDGER_FILTER_TXT}</span>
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
                    {BANK_LEDGER_PREVIEW_TXT}
                  </span>
                </AccordionHeader>
                <AccordionBody>
                  <BankLedgerReportPreview params={params} />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BankLedgerReport;

