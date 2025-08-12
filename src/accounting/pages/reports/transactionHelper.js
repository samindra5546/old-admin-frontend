import amountFormatter from '../../utils/other-text';

const formatTransaction_backup = (accTypeID = 0, amount = 0) => {
  // const accNoStr = accNo.toString();
  // const accNoLength = accNoStr.length;

  let accType = '';

  if (parseInt(accTypeID) === 1 || parseInt(accTypeID) === 5) {
    accType = 'asset_expense';
  } else if (
    parseInt(accTypeID) === 2 ||
    parseInt(accTypeID) === 3 ||
    parseInt(accTypeID) === 4
  ) {
    accType = 'liability_income';
  } else return { amount: amountFormatter(amount), transactionType: '' };

  // Determine if the account is parent or child and get the type of account
  // if (accNoLength === 5) {
  //   if (['1', '4'].includes(accNoStr[0])) {
  //     accType = 'asset_expense';
  //   } else if (['2', '3'].includes(accNoStr[0])) {
  //     accType = 'liability_income';
  //   }
  // } else if (accNoLength > 5) {
  //   if (['1', '4'].includes(accNoStr[3])) {
  //     accType = 'asset_expense';
  //   } else if (['2', '3'].includes(accNoStr[3])) {
  //     accType = 'liability_income';
  //   }
  // }

  // Determine the amount format and transaction type
  let formattedAmount, transactionType;

  if (amount > 0) transactionType = 'Dr.';
  else if (amount < 0) transactionType = 'Cr.';
  else transactionType = '';

  if (accType === 'asset_expense') {
    if (amount > 0) {
      formattedAmount = amountFormatter(amount);
    } else if (amount < 0) {
      formattedAmount = `(${amountFormatter(Math.abs(amount))})`;
    } else formattedAmount = '';
    // transactionType = 'Dr.';
  } else if (accType === 'liability_income') {
    if (amount < 0) {
      formattedAmount = amountFormatter(Math.abs(amount));
    } else if (amount > 0) {
      formattedAmount = `(${amountFormatter(Math.abs(amount))})`;
    } else formattedAmount = '';
    // transactionType = 'Cr.';
  } else {
    return { amount: '', transactionType: '' };
  }

  // console.log(`${accTypeID}-> ${amount}-> ${formattedAmount}-> ${transactionType}`);
  return { amount: formattedAmount, transactionType: transactionType };
};

const formatTransaction = (accTypeID = 0, amount = 0) => {
  let transactionType = '';
  if (amount > 0) transactionType = 'Dr.';
  else if (amount < 0) transactionType = 'Cr.';
  else transactionType = '';

  const formattedAmount = amountFormatter(Math.abs(amount));
  return { amount: formattedAmount, transactionType: transactionType };
};

export default formatTransaction;

