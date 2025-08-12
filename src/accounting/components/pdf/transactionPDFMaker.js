// import {
//   dateFormatterUTC,
//   formatDatewithMonth
// } from '../../../utilities/dateFormatter';
import toWords from '../../utils/numberToWordsBD';
import amountFormatter, { parseAmountToNumber } from '../../utils/other-text';
import { createDocDef } from '../../utilities/pdfBaseConfiguration';

import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../../utilities/vfs_fonts';
import { getFormattedFileName } from '../../utils/commonFunc';
import {
  dateFormatter,
  formatDateWithMonth
} from '../../utilities/acc_dateFormatter';

const transactionPDFMaker = ({
  transNo = '',
  transDate = '',
  genParticular = '',
  entryUser = '',
  entryDate = '',
  postingBy = '',
  postingDate = '',
  postingStatus = false,
  // prePostingTransactionId = '',
  // transactionMasterId = '',
  voucherCategory = '',
  voucherDetails = [],
  totalDrCrAmount = ''
}) => {
  function totalDrCrAmountInWords() {
    if (totalDrCrAmount) {
      const amountToNumber = parseAmountToNumber(totalDrCrAmount);
      return toWords?.convert(amountToNumber);
    }
    return '';
  }

  const tableColumns = [
    {
      text: 'SL',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Posting Key',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Account No',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Account Name',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'S / C / B',
      // text: 'SPGL',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Dr. Amount',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Cr. Amount',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Remarks/Note',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    }
  ];

  const tableRows = voucherDetails?.map(
    ({
      accName,
      accNo,
      accountParticular,
      crAmount,
      drAmount,
      postingKeyName,
      indicator
    }) => {
      return {
        postingKeyName: postingKeyName || '',
        accNo: accNo || '',
        accName: accName || '',
        indicator: indicator || '',
        accountParticular: accountParticular || '',
        drAmount: amountFormatter(Math.abs(drAmount) || 0),
        crAmount: amountFormatter(Math.abs(crAmount) || 0)
      };
    }
  );

  const tableBody = [
    tableColumns,
    ...(tableRows || []).map((item, index) => [
      {
        text: index + 1,
        alignment: ''
      },
      {
        text: item['postingKeyName'],
        alignment: ''
      },
      {
        text: item['accNo'],
        alignment: ''
      },
      {
        text: item['accName'],
        alignment: ''
      },
      {
        text: item['indicator'],
        alignment: 'center'
      },
      {
        text: item['drAmount'],
        alignment: 'right'
      },
      {
        text: item['crAmount'],
        alignment: 'right'
      },
      {
        text: item['accountParticular'],
        alignment: ''
      }
    ]),
    [
      {
        text: 'Total Amount:',
        colSpan: 5,
        alignment: 'right'
      },
      {},
      {},
      {},
      {},
      {
        text: amountFormatter(totalDrCrAmount || 0),
        alignment: 'right'
      },
      {
        text: amountFormatter(totalDrCrAmount || 0),
        alignment: 'right'
      },
      {}
    ]
  ];

  const docDef = createDocDef(
    {
      pageOrientation: 'landscape',
      content: [
        {
          fontSize: 8,
          table: {
            widths: ['*', '*'],
            body: [
              [
                {
                  text: 'Transaction Details',
                  colSpan: 2,
                  alignment: 'center',
                  style: 'header'
                },
                {}
              ],
              [
                {
                  text: `Document Number: ${transNo}`,
                  alignment: 'left'
                },

                {
                  text: `Document Date: ${formatDateWithMonth(transDate) || ''}`,
                  alignment: 'right'
                  // color: '#fff'
                }
              ],
              [
                {
                  text: `Document Type: ${voucherCategory}`,
                  alignment: 'left'
                },
                {
                  text: `Posting Status: ${postingStatus ? ' Posted' : ' Unposted'}`,
                  alignment: 'right'
                }
              ]
            ]
          },
          layout: {
            hLineColor: function (i, node) {
              return i === 0 || i === node.table.body.length ? 'black' : 'gray';
            },
            vLineColor: function (i, node) {
              return i === 0 || i === node.table.widths.length
                ? 'black'
                : 'gray';
            }
          }
        },

        { text: '.', color: '#fff' },
        { text: '.', color: '#fff' },
        {
          fontSize: 8,
          table: {
            headerRows: 1,
            widths: [20, 80, 60, 80, 100, 65, 65, '*'],
            body: tableBody
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        },

        { text: '.', color: '#fff' },
        {
          fontSize: 8,
          table: {
            headerRows: 1,
            widths: ['*', '*'],
            body: [
              [
                {
                  text: totalDrCrAmountInWords(),
                  alignment: 'center',
                  bold: true,
                  colSpan: 2
                },
                {}
              ],
              [
                {
                  text: `Narration: ${genParticular}`,
                  colSpan: 2
                },
                {}
              ],
              [
                { text: `Entry User: ${entryUser ?? ''}` },
                { text: `Posting User: ${postingBy ?? ''}` }
              ],
              [
                {
                  text: `Entry Date: ${entryDate ? dateFormatter(entryDate) : ''}`
                },
                {
                  text: `Posting Date: ${postingDate ? dateFormatter(postingDate) : ''}`
                }
              ]
            ]
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ]
    },
    'Transaction Details'
  );

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  return { docDef, printPDFprint, printPDF };
};

export default transactionPDFMaker;

