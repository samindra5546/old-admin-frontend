import { useEffect } from 'react';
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
    setValue(`blackOutDates.${index}.blackOutFrom`, item.blackOutFrom);
    setValue(`blackOutDates.${index}.blackOutTo`, item.blackOutTo);
  }, [item, index]);

  return (
    <tr>
      {/* Payment Method */}
      <td className="align-top">
        <DatePickerController
          control={control}
          defaultValue={''}
          min={new Date()}
          name={`blackOutDates.${index}.blackOutFrom`}
        />
        {errors.blackOutDates?.[index]?.message && (
          <p className="text-danger">{errors.blackOutDates[index].message}</p>
        )}
      </td>

      {/* Payment Bank Info */}
      <td className="align-top">
        <DatePickerController
          control={control}
          defaultValue={''}
          min={new Date()}
          name={`blackOutDates.${index}.blackOutTo`}
        />
      </td>

      <td className="text-center align-top">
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
