import React, { useEffect } from 'react';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';

const CouponBlackoutDateTableRows = ({
  index,
  item,
  disableDelete = true,
  control,
  remove,
  errors,
  setValue
}) => {
  useEffect(() => {
    if (item.blackOutFrom && item.blackOutTo) {
      setValue(
        `couponDynamicConfigurationBlackOuts.${index}.blackOutFrom`,
        item.blackOutFrom
      );
      setValue(
        `couponDynamicConfigurationBlackOuts.${index}.blackOutTo`,
        item.blackOutTo
      );
    }
  }, [item, index]);

  return (
    <tr>
      {/* Payment Method */}
      <td className="align-top">
        <DatePickerController
          control={control}
          defaultValue={''}
          min={new Date()}
          name={`couponDynamicConfigurationBlackOuts.${index}.blackOutFrom`}
        />
        {errors.couponDynamicConfigurationBlackOuts?.[index]?.message && (
          <p className="text-danger">
            {errors.couponDynamicConfigurationBlackOuts[index].message}
          </p>
        )}
      </td>

      {/* Payment Bank Info */}
      <td className="align-top">
        <DatePickerController
          control={control}
          defaultValue={''}
          min={new Date()}
          name={`couponDynamicConfigurationBlackOuts.${index}.blackOutTo`}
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

export default CouponBlackoutDateTableRows;
