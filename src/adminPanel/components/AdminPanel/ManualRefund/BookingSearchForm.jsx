import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import * as yup from 'yup';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';
import useValidatedForm from '../../../../common/hooks/useValidatedForm';
import { handleOnErrorValidationMessage } from '../../../../flight/helpers/validationMessageHandler';

const BookingSearchForm = ({
  setBookingId,
  setServiceId,
  disableActions = false,
  clearBookingService = () => {}
}) => {
  const [searchParam] = useSearchParams();
  const serviceIdFromUrl = searchParam.get('serviceId') || '';
  const requestIdFromUrl = searchParam.get('requestId') || '';

  const schema = yup.object().shape({
    ServiceId: yup.string().required('This is required'),
    BookingOrRequestID: yup.string().required('This is required')
  });

  const { control, handleSubmit, reset } = useValidatedForm(schema, {
    ServiceId: parseInt(serviceIdFromUrl),
    BookingOrRequestID: requestIdFromUrl
  });
  const { data: { data: serviceData = [] } = {} } = useQuery(
    ['/api/PaymentReceive/GetDropdownForService'],
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const handleFormReset = () => {
    reset({
      ServiceId: '',
      BookingOrRequestID: ''
    });
    clearBookingService();
  };

  const handleFormSubmit = (data) => {
    setServiceId(data.ServiceId);
    setBookingId(data.BookingOrRequestID);
  };

  return (
    <div className=" mt-2">
      <hr />
      <div className="form-validation">
        <form
          className="form-group row flex-wrap "
          onSubmit={handleSubmit(handleFormSubmit)}>
          {/* service  */}
          <div className="col-xl-4">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label" htmlFor="val-email">
                Service <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-8">
                <ReactSelectInputController
                  control={control}
                  name="ServiceId"
                  options={serviceData}
                  placeholder="Select Service"
                />
              </div>
            </div>
          </div>

          {/* booking id  */}
          <div className="col-xl-5">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label" htmlFor="val-email">
                Booking/Request ID <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-8">
                <TextInputController
                  control={control}
                  name="BookingOrRequestID"
                  placeholder="Booking/Request Id"
                />
              </div>
            </div>
          </div>

          {/* action button  */}
          <div className="col-xl-2">
            <div className="form-group d-flex gap-2 mb-3 align-items-end">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={disableActions}>
                Search
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleFormReset}
                disabled={disableActions}>
                Reset
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingSearchForm;
