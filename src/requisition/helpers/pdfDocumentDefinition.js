import {
  formatDateWithTime12H,
  formatDatewithMonth
} from '../../utilities/dateFormatter';

const htmlToText = (html) => {
  const doc = new DOMParser().parseFromString(html ?? '', 'text/html');
  return doc.body.textContent || '';
};

const getTotalAmount = (dataArr) =>
  dataArr?.requisitionDetails?.reduce((total, item) => {
    const amount = parseFloat(item.amount);
    if (!isNaN(amount)) {
      return total + amount;
    } else {
      return total;
    }
  }, 0);

const getDefinition = (apiData) => {
  const dataArr = apiData ?? {};

  // requisition items
  const itemColumns = [
    {
      text: 'SL',
      bold: true,
      alignment: 'center',
      color: '#fff',
      colSpan: 1,
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Item Description',
      bold: true,
      alignment: 'center',
      color: '#fff',
      colSpan: 5,
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {},
    {},
    {},
    {},
    {
      text: 'Qty.',
      bold: true,
      alignment: 'center',
      color: '#fff',
      colSpan: 1,
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Unit Price',
      bold: true,
      alignment: 'center',
      color: '#fff',
      colSpan: 2,
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {},
    {
      text: 'Total Price',
      bold: true,
      alignment: 'center',
      color: '#fff',
      colSpan: 2,
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {},
    {
      text: 'Cur.',
      bold: true,
      alignment: 'center',
      color: '#fff',
      colSpan: 1,
      fillColor: '#9568ff',
      border: [false, false, false, false]
    }
  ];

  const itemRows =
    dataArr?.requisitionDetails?.map(
      (
        { amount, currencyInformationId, itemDescription, quantity, unitPrice },
        index
      ) => [
        {
          text: index + 1,
          colSpan: 1
        },
        {
          text: itemDescription ?? '',
          colSpan: 5
        },
        {},
        {},
        {},
        {},
        {
          text: quantity ?? '',
          colSpan: 1,
          alignment: 'right'
        },
        {
          text: unitPrice ?? '',
          colSpan: 2,
          alignment: 'right'
        },
        {},
        {
          text: amount ?? '',
          colSpan: 2,
          alignment: 'right'
        },
        {},
        {
          text:
            currencyInformationId === 1 ? 'BDT' : currencyInformationId ?? '',
          colSpan: 1
        }
      ]
    ) ?? [];

  // requisition approvers
  // const approverColumns = [
  //   {
  //     text: 'SL',
  //     bold: true,
  //     alignment: 'center',
  //     color: '#fff',
  //     colSpan: 1,
  //     fillColor: '#9568ff',
  //     border: [false, false, false, false]
  //   },
  //   {
  //     text: 'Approver Name',
  //     bold: true,
  //     alignment: 'center',
  //     color: '#fff',
  //     colSpan: 5,
  //     fillColor: '#9568ff',
  //     border: [false, false, false, false]
  //   },
  //   {},
  //   {},
  //   {},
  //   {},
  //   {
  //     text: 'Approver Mail',
  //     bold: true,
  //     alignment: 'center',
  //     color: '#fff',
  //     colSpan: 4,
  //     fillColor: '#9568ff',
  //     border: [false, false, false, false]
  //   },
  //   {},
  //   {},
  //   {},
  //   {
  //     text: 'App. Status',
  //     bold: true,
  //     alignment: 'center',
  //     color: '#fff',
  //     colSpan: 2,
  //     fillColor: '#9568ff',
  //     border: [false, false, false, false]
  //   },
  //   {}
  // ];

  // const approverRows =
  //   dataArr?.requisitionApproverRemarks?.map(
  //     ({ approverName, approverMail, approverStatusName }, index) => [
  //       {
  //         text: index + 1,
  //         colSpan: 1
  //       },
  //       {
  //         text: approverName ?? '',
  //         colSpan: 5
  //       },
  //       {},
  //       {},
  //       {},
  //       {},
  //       {
  //         text: approverMail ?? '',
  //         colSpan: 4
  //       },
  //       {},
  //       {},
  //       {},
  //       {
  //         text: approverStatusName ?? '',
  //         colSpan: 2
  //       },
  //       {}
  //     ]
  //   ) ?? [];

  // requisition approvers remarks

  const approverRemarksColumns = [
    // {
    //   text: 'SL',
    //   bold: true,
    //   alignment: 'center',
    //   color: '#fff',
    //   colSpan: 1,
    //   fillColor: '#9568ff',
    //   border: [false, false, false, false]
    // },
    {
      text: 'Review Date',
      bold: true,
      alignment: 'center',
      color: '#fff',
      colSpan: 2,
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {},
    {
      text: 'Name',
      bold: true,
      alignment: 'center',
      color: '#fff',
      colSpan: 3,
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {},
    {},
    {
      text: 'Mail',
      bold: true,
      alignment: 'center',
      color: '#fff',
      colSpan: 2,
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {},
    {
      text: 'Remarks',
      bold: true,
      alignment: 'center',
      color: '#fff',
      colSpan: 3,
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {},
    {},
    {
      text: 'Status',
      bold: true,
      alignment: 'center',
      color: '#fff',
      colSpan: 2,
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {}
  ];

  const approverRemarksRows =
    dataArr?.requisitionApproverRemarks?.map(
      (
        {
          approverRemarks,
          approverName,
          createdDate,
          approverMail,
          approverStatusName
        },
        index
      ) => [
        // {
        //   text: index + 1,
        //   colSpan: 1
        // },
        {
          text: formatDateWithTime12H(createdDate) ?? '',
          colSpan: 2
        },
        {},
        {
          text: approverName ?? '',
          colSpan: 3
        },
        {},
        {},
        {
          text: approverMail ?? '',
          colSpan: 2
        },
        {},
        {
          text: approverRemarks ?? '',
          colSpan: 3
        },
        {},
        {},
        {
          text: approverStatusName ?? '',
          colSpan: 2,
          alignment: 'center'
        },
        {}
      ]
    ) ?? [];

  const headerSection = {
    fontSize: 8,
    table: {
      widths: [34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34],
      body: [
        [
          {
            text: 'Requisition Details',
            colSpan: 12,
            alignment: 'center',
            style: 'header',
            noWrap: true
          },
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {}
        ],
        [
          {
            text: `Requisition Code`,
            alignment: 'left',
            colSpan: 2,
            noWrap: true
          },
          {},
          {
            text: `${dataArr?.requisitionCode ?? ''}`,
            alignment: 'center',
            colSpan: 4
          },
          {},
          {},
          {},
          {
            text: `Requisition Date`,
            alignment: 'left',
            colSpan: 2,
            noWrap: true
          },
          {},
          {
            text: formatDateWithTime12H(dataArr?.requisitionDate) ?? '',
            alignment: 'center',
            colSpan: 4
          },
          {},
          {},
          {}
        ],
        [
          {
            text: `Subject`,
            alignment: 'left',
            colSpan: 2,
            noWrap: true
          },
          {},
          {
            text: `${dataArr?.subject ?? ''}`,
            alignment: 'left',
            colSpan: 10
          },
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {}
        ],
        [
          {
            text: `Requisition Type`,
            alignment: 'left',
            colSpan: 2,
            noWrap: true
          },
          {},
          {
            text: `${dataArr?.requisitionTypeName ?? ''}`,
            alignment: 'center',
            colSpan: 4
          },
          {},
          {},
          {},
          {
            text: `Priority`,
            alignment: 'left',
            colSpan: 2,
            noWrap: true
          },
          {},
          {
            text: `${dataArr?.priorityName ?? ''}`,
            alignment: 'center',
            colSpan: 4
          },
          {},
          {},
          {}
        ],
        [
          {
            text: `Required Date`,
            alignment: 'left',
            colSpan: 2,
            noWrap: true
          },
          {},
          {
            text: formatDatewithMonth(dataArr?.requiredDate) ?? '',
            alignment: 'center',
            colSpan: 4
          },
          {},
          {},
          {},
          {
            text: `Department`,
            alignment: 'left',
            colSpan: 2
          },
          {},
          {
            text: `${dataArr?.department}`,
            alignment: 'center',
            colSpan: 4
          },
          {},
          {},
          {}
        ],
        [
          {
            text: `Approved By`,
            alignment: 'left',
            colSpan: 2
          },
          {},
          {
            text: `${dataArr?.approvedBy ?? ''}`,
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {},
          {
            text: `Notify To`,
            alignment: 'left',
            colSpan: 2
          },
          {},
          {
            text: `${dataArr?.notifyTo ?? ''}`,
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {}
        ],
        [
          {
            text: `Requested By`,
            alignment: 'left',
            colSpan: 2
          },
          {},
          {
            text: `${dataArr?.requestedUser ?? ''}`,
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {},
          {
            text: `Status`,
            alignment: 'left',
            colSpan: 2
          },
          {},
          {
            text: `${dataArr?.statusName ?? ''}`,
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {}
        ],
        [
          {
            text: `Details`,
            alignment: 'left',
            colSpan: 2
          },
          {},
          {
            text: htmlToText(dataArr?.remarks) ?? '',
            alignment: 'left',
            colSpan: 10
          },
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {}
        ]
      ]
    },
    layout: {
      hLineColor: function (i, node) {
        return i === 0 || i === node.table.body.length ? 'black' : 'gray';
      },
      vLineColor: function (i, node) {
        return i === 0 || i === node.table.widths.length ? 'black' : 'gray';
      }
    }
  };

  const itemSection = [
    { text: '.', color: '#fff' },
    { text: '# Requisition Items', color: '#374557' },
    {
      fontSize: 8,
      table: {
        headerRows: 1,
        widths: [34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34],
        body:
          dataArr?.requisitionDetails?.length > 0
            ? [
                itemColumns,
                ...itemRows,
                [
                  { text: 'Grand Total:', colSpan: 9, alignment: 'right' },
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {
                    text: getTotalAmount(dataArr) ?? '',
                    colSpan: 2,
                    alignment: 'right'
                  },
                  {},
                  {
                    text:
                      dataArr?.requisitionDetails?.[0].currencyInformationId ===
                      1
                        ? 'BDT'
                        : dataArr?.requisitionDetails?.[0]
                            .currencyInformationId ?? '',
                    colSpan: 1
                  }
                ]
              ]
            : [[]]
      },
      layout: {
        hLineColor: 'gray',
        vLineColor: 'gray'
      }
    }
  ];

  // const approversSection = [
  //   { text: '.', color: '#fff' },
  //   { text: '# Requisition Approvers Details', color: '#374557' },
  //   {
  //     fontSize: 8,
  //     table: {
  //       headerRows: 1,
  //       widths: ['*', '*', '*', '*', '*', '*', '*', '*', '*', '*', '*', '*'],
  //       body:
  //         dataArr?.requisitionApproverRemarks?.length > 0
  //           ? [approverColumns, ...approverRows]
  //           : [[]]
  //     },
  //     layout: {
  //       hLineColor: 'gray',
  //       vLineColor: 'gray'
  //     }
  //   }
  // ];

  const remarksSection = [
    { text: '.', color: '#fff' },
    { text: '# Remarks List', color: '#374557' },
    {
      fontSize: 7,
      table: {
        headerRows: 1,
        widths: [34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34],
        body:
          dataArr?.requisitionApproverRemarks?.length > 0
            ? [approverRemarksColumns, ...approverRemarksRows]
            : [[]]
      },
      layout: {
        hLineColor: 'gray',
        vLineColor: 'gray'
      }
    }
  ];

  let dynamicContent = [
    headerSection,
    ...(dataArr?.requisitionDetails?.length > 0 ? itemSection : []),
    // ...(dataArr?.requisitionApproverRemarks?.length > 0 ? approversSection : []),
    ...(dataArr?.requisitionApproverRemarks?.length > 0 ? remarksSection : [])
  ];

  const docDef = {
    pageSize: 'A4',
    styles: {
      header: {
        fontSize: 14,
        bold: true
        // margin: [5, 10, 5, 10]
      }
    },
    content: dynamicContent,
    defaultStyle: {
      font: 'poppins'
    }
  };

  return docDef;
};

export const getMultipleDefinition = (allItems, showInSinglePage) => {
  const docDef = {
    pageSize: 'A4',
    styles: {
      header: {
        fontSize: 14,
        bold: true
        // margin: [5, 10, 5, 10]
      }
    },
    content: allItems?.map((item) => {
      const dataArr = item ?? {};

      // requisition items
      const itemColumns = [
        {
          text: 'SL',
          bold: true,
          alignment: 'center',
          color: '#fff',
          colSpan: 1,
          fillColor: '#9568ff',
          border: [false, false, false, false]
        },
        {
          text: 'Item Description',
          bold: true,
          alignment: 'center',
          color: '#fff',
          colSpan: 5,
          fillColor: '#9568ff',
          border: [false, false, false, false]
        },
        {},
        {},
        {},
        {},
        {
          text: 'Qty.',
          bold: true,
          alignment: 'center',
          color: '#fff',
          colSpan: 1,
          fillColor: '#9568ff',
          border: [false, false, false, false]
        },
        {
          text: 'Unit Price',
          bold: true,
          alignment: 'center',
          color: '#fff',
          colSpan: 2,
          fillColor: '#9568ff',
          border: [false, false, false, false]
        },
        {},
        {
          text: 'Total Price',
          bold: true,
          alignment: 'center',
          color: '#fff',
          colSpan: 2,
          fillColor: '#9568ff',
          border: [false, false, false, false]
        },
        {},
        {
          text: 'Cur.',
          bold: true,
          alignment: 'center',
          color: '#fff',
          colSpan: 1,
          fillColor: '#9568ff',
          border: [false, false, false, false]
        }
      ];

      const itemRows =
        dataArr?.requisitionDetails?.map(
          (
            {
              amount,
              currencyInformationId,
              itemDescription,
              quantity,
              unitPrice
            },
            index
          ) => [
            {
              text: index + 1,
              colSpan: 1
            },
            {
              text: itemDescription ?? '',
              colSpan: 5
            },
            {},
            {},
            {},
            {},
            {
              text: quantity ?? '',
              colSpan: 1,
              alignment: 'right'
            },
            {
              text: unitPrice ?? '',
              colSpan: 2,
              alignment: 'right'
            },
            {},
            {
              text: amount ?? '',
              colSpan: 2,
              alignment: 'right'
            },
            {},
            {
              text:
                currencyInformationId === 1
                  ? 'BDT'
                  : currencyInformationId ?? '',
              colSpan: 1
            }
          ]
        ) ?? [];

      // remarks
      const approverRemarksColumns = [
        // {
        //   text: 'SL',
        //   bold: true,
        //   alignment: 'center',
        //   color: '#fff',
        //   colSpan: 1,
        //   fillColor: '#9568ff',
        //   border: [false, false, false, false]
        // },
        {
          text: 'Review Date',
          bold: true,
          alignment: 'center',
          color: '#fff',
          colSpan: 2,
          fillColor: '#9568ff',
          border: [false, false, false, false]
        },
        {},
        {
          text: 'Name',
          bold: true,
          alignment: 'center',
          color: '#fff',
          colSpan: 3,
          fillColor: '#9568ff',
          border: [false, false, false, false]
        },
        {},
        {},
        {
          text: 'Mail',
          bold: true,
          alignment: 'center',
          color: '#fff',
          colSpan: 2,
          fillColor: '#9568ff',
          border: [false, false, false, false]
        },
        {},
        {
          text: 'Remarks',
          bold: true,
          alignment: 'center',
          color: '#fff',
          colSpan: 3,
          fillColor: '#9568ff',
          border: [false, false, false, false]
        },
        {},
        {},
        {
          text: 'Status',
          bold: true,
          alignment: 'center',
          color: '#fff',
          colSpan: 2,
          fillColor: '#9568ff',
          border: [false, false, false, false]
        },
        {}
      ];

      const approverRemarksRows =
        dataArr?.requisitionApproverRemarks?.map(
          (
            {
              approverRemarks,
              approverName,
              createdDate,
              approverMail,
              approverStatusName
            },
            index
          ) => [
            // {
            //   text: index + 1,
            //   colSpan: 1
            // },
            {
              text: formatDateWithTime12H(createdDate) ?? '',
              colSpan: 2
            },
            {},
            {
              text: approverName ?? '',
              colSpan: 3
            },
            {},
            {},
            {
              text: approverMail ?? '',
              colSpan: 2
            },
            {},
            {
              text: approverRemarks ?? '',
              colSpan: 3
            },
            {},
            {},
            {
              text: approverStatusName ?? '',
              colSpan: 2,
              alignment: 'center'
            },
            {}
          ]
        ) ?? [];

      const headerSection = {
        fontSize: 8,
        table: {
          widths: [34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34],
          body: [
            [
              {
                text: 'Requisition Details',
                colSpan: 12,
                alignment: 'center',
                style: 'header',
                noWrap: true
              },
              {},
              {},
              {},
              {},
              {},
              {},
              {},
              {},
              {},
              {},
              {}
            ],
            [
              {
                text: `Requisition Code`,
                alignment: 'left',
                colSpan: 2,
                noWrap: true
              },
              {},
              {
                text: `${dataArr?.requisitionCode ?? ''}`,
                alignment: 'center',
                colSpan: 4
              },
              {},
              {},
              {},
              {
                text: `Requisition Date`,
                alignment: 'left',
                colSpan: 2,
                noWrap: true
              },
              {},
              {
                text: formatDateWithTime12H(dataArr?.requisitionDate) ?? '',
                alignment: 'center',
                colSpan: 4
              },
              {},
              {},
              {}
            ],
            [
              {
                text: `Subject`,
                alignment: 'left',
                colSpan: 2,
                noWrap: true
              },
              {},
              {
                text: `${dataArr?.subject ?? ''}`,
                alignment: 'left',
                colSpan: 10
              },
              {},
              {},
              {},
              {},
              {},
              {},
              {},
              {},
              {}
            ],
            [
              {
                text: `Requisition Type`,
                alignment: 'left',
                colSpan: 2,
                noWrap: true
              },
              {},
              {
                text: `${dataArr?.requisitionTypeName ?? ''}`,
                alignment: 'center',
                colSpan: 4
              },
              {},
              {},
              {},
              {
                text: `Priority`,
                alignment: 'left',
                colSpan: 2,
                noWrap: true
              },
              {},
              {
                text: `${dataArr?.priorityName ?? ''}`,
                alignment: 'center',
                colSpan: 4
              },
              {},
              {},
              {}
            ],
            [
              {
                text: `Required Date`,
                alignment: 'left',
                colSpan: 2,
                noWrap: true
              },
              {},
              {
                text: formatDatewithMonth(dataArr?.requiredDate) ?? '',
                alignment: 'center',
                colSpan: 4
              },
              {},
              {},
              {},
              {
                text: `Department`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: `${dataArr?.department}`,
                alignment: 'center',
                colSpan: 4
              },
              {},
              {},
              {}
            ],
            [
              {
                text: `Approved By`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: `${dataArr?.approvedBy ?? ''}`,
                alignment: 'left',
                colSpan: 4
              },
              {},
              {},
              {},
              {
                text: `Notify To`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: `${dataArr?.notifyTo ?? ''}`,
                alignment: 'left',
                colSpan: 4
              },
              {},
              {},
              {}
            ],
            [
              {
                text: `Requested By`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: `${dataArr?.requestedUser ?? ''}`,
                alignment: 'left',
                colSpan: 4
              },
              {},
              {},
              {},
              {
                text: `Status`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: `${dataArr?.statusName ?? ''}`,
                alignment: 'left',
                colSpan: 4
              },
              {},
              {},
              {}
            ],
            [
              {
                text: `Details`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: htmlToText(dataArr?.remarks) ?? '',
                alignment: 'left',
                colSpan: 10
              },
              {},
              {},
              {},
              {},
              {},
              {},
              {},
              {},
              {}
            ]
          ]
        },
        layout: {
          hLineColor: function (i, node) {
            return i === 0 || i === node.table.body.length ? 'black' : 'gray';
          },
          vLineColor: function (i, node) {
            return i === 0 || i === node.table.widths.length ? 'black' : 'gray';
          }
        }
      };

      const itemSection = [
        { text: '.', color: '#fff' },
        { text: '# Requisition Items', color: '#374557' },
        {
          fontSize: 8,
          table: {
            headerRows: 1,
            widths: [34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34],
            body:
              dataArr?.requisitionDetails?.length > 0
                ? [
                    itemColumns,
                    ...itemRows,
                    [
                      { text: 'Grand Total:', colSpan: 9, alignment: 'right' },
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {
                        text: getTotalAmount(dataArr) ?? '',
                        colSpan: 2,
                        alignment: 'right'
                      },
                      {},
                      {
                        text:
                          dataArr?.requisitionDetails?.[0]
                            .currencyInformationId === 1
                            ? 'BDT'
                            : dataArr?.requisitionDetails?.[0]
                                .currencyInformationId ?? '',
                        colSpan: 1
                      }
                    ]
                  ]
                : [[]]
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ];

      const remarksSection = [
        { text: '.', color: '#fff' },
        { text: '# Remarks List', color: '#374557' },
        {
          fontSize: 7,
          table: {
            headerRows: 1,
            widths: [34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34],
            body:
              dataArr?.requisitionApproverRemarks?.length > 0
                ? [approverRemarksColumns, ...approverRemarksRows]
                : [[]]
          },
          pageBreak: showInSinglePage === 'yes' ? 'after' : 'avoid',
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ];

      let dynamicContent = [
        headerSection,
        ...(dataArr?.requisitionDetails?.length > 0
          ? itemSection
          : [{ text: '.', color: '#fff' }]),
        ...(dataArr?.requisitionApproverRemarks?.length > 0
          ? remarksSection
          : [{ text: '.', color: '#fff' }]),
        { text: '.', color: '#fff' },
        { text: '.', color: '#fff' },
        { text: '.', color: '#fff' }
      ];

      return dynamicContent;
    }),
    footer: function (currentPage, pageCount) {
      return {
        text: 'Page ' + currentPage.toString() + ' of ' + pageCount,
        alignment: 'right',
        margin: [0, 0, 40, 0],
        fontSize: 8
      };
    },
    defaultStyle: {
      font: 'poppins'
    }
  };

  return docDef;
};

export default getDefinition;

