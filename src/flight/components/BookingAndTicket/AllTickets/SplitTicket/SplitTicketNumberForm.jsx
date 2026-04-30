import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

const SplitTicketNumberForm = ({
  disabled = false,
  totalTickets,
  totalTicketsInSystem,
  handleTicketNumberChange = () => {}
}) => {
  //split size  schema
  const splitTicketNumberFormSchema = yup
    .object()
    .shape({
      splitSize: yup
        .number()
        .typeError('Please enter a valid number')
        .min(2, 'Minimum number of tickets is 2')
        .max(
          totalTicketsInSystem,
          `Maximum number of tickets is ${totalTicketsInSystem}`
        )
        .required('Number of tickets is required')
    })
    .required();

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(splitTicketNumberFormSchema)
  });

  return (
    <div className="card">
      <div className="card-header gap-3">
        <h4 className="card-title">Split Ticket</h4>
      </div>
      <div className="card-body">
        {/* split input */}
        {disabled ? (
          <div className="alert alert-warning text-center fs-5" role="alert">
            Cannot split ticket with a single passenger
          </div>
        ) : (
          <form onSubmit={handleSubmit(handleTicketNumberChange)}>
            <div className="form-group row flex-wrap gap-3">
              <label
                className="col-lg-2 col-form-label"
                htmlFor="val-splitSize">
                Split into:<span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-3 ">
                <Controller
                  control={control}
                  name="splitSize"
                  defaultValue={totalTickets}
                  render={({ field, fieldState: { error } }) => {
                    return (
                      <>
                        <input
                          type="number"
                          className="form-control"
                          id="val-splitSize"
                          name="val-splitSize"
                          placeholder="Number of tickets"
                          disabled={disabled}
                          {...field}
                        />

                        {!!error?.message && (
                          <p className="text-danger m-0 mt-1">
                            {error?.message}
                          </p>
                        )}
                      </>
                    );
                  }}
                />
              </div>

              <div className="col-lg-2 d-flex gap-2">
                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={!!errors.splitSize || disabled}>
                  Apply
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default SplitTicketNumberForm;
