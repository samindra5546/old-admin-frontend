import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useWatch } from 'react-hook-form';
import ReactSelectAllInputController from '../../../../common/components/FormComponents/ReactSelectAllInputController';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import { handleOnErrorValidationMessage } from '../../../helpers/validationMessageHandler';

const GENERIC = 1;

const PaymentFormTableRows = ({
  index,
  item,
  disableDelete = true,
  control,
  remove,
  paymentMethodTypeData = [],
  paymentMethodBankBinInfo = [],
  setValue,
  couponType
}) => {
  const paymentMethodId = useWatch({
    control,
    name: `couponPaymentMethods.${index}.paymentMethodId`
  });

  //.........getting  payment Method Type details data.........//
  const { data: { data: paymentMethodTypeDetails = {} } = {} } = useQuery(
    [`/api/common/PaymentMethodGetById/${paymentMethodId}`],
    {
      cacheTime: 0,
      enabled: !!paymentMethodId,
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  useEffect(() => {
    setValue(`couponPaymentMethods.${index}.paymentMethodId`, paymentMethodId);
    setValue(
      `couponPaymentMethods.${index}.couponBankBinInfos`,
      item?.couponBankBinInfos
    );
  }, [paymentMethodId, index]);

  useEffect(() => {
    if (paymentMethodTypeDetails?.id) {
      setValue(
        `couponPaymentMethods.${index}.isBank`,
        paymentMethodTypeDetails?.isBank || false
      );
    }
    if (paymentMethodTypeDetails?.id && !paymentMethodTypeDetails?.isBank) {
      setValue(`couponPaymentMethods.${index}.couponBankBinInfos`, []);
    }
  }, [paymentMethodTypeDetails?.id, control, index]);

  return (
    <tr>
      {/* Payment Method */}
      <td className="align-top">
        <ReactSelectInputController
          control={control}
          defaultValue={''}
          options={paymentMethodTypeData}
          name={`couponPaymentMethods.${index}.paymentMethodId`}
          readOnly={couponType !== GENERIC}
        />
      </td>

      {/* Payment Bank Info */}
      <td className="align-top">
        <ReactSelectAllInputController
          control={control}
          name={`couponPaymentMethods.${index}.couponBankBinInfos`}
          id={`couponPaymentMethods.${index}.couponBankBinInfos`}
          readOnly={!paymentMethodTypeDetails?.isBank}
          options={paymentMethodBankBinInfo}
          isClearable
        />
      </td>

      <td className="text-center">
        <button
          type="button"
          className="btn btn-danger"
          disabled={disableDelete}
          onClick={() => remove(index)}>
          <i className="fa fa-trash"></i>
        </button>
      </td>
    </tr>
  );
};

export default PaymentFormTableRows;
