import FormInputLabel from '../../../../common/components/FormComponents/FormInputLabel';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';

const OfflinePaymentSearch = ({
  control,
  handleSubmit,
  onSubmit,
  reset,
  dataLoading,
  setQuery
}) => {
  return (
    <div id="offline-payment-search" className="mb-4">
      <form className="form-group" onSubmit={handleSubmit(onSubmit)}>
        <div className="row g-3 align-items-end">
          {/* invoice code  */}
          <div className="col-xl-3 col-lg-4 col-md-6 col-12">
            <div className="form-group d-flex flex-column gap-1">
              <FormInputLabel
                label="Invoice Code"
                inputName="InvoiceCode"
                required
                className="text-nowrap"
              />
              <TextInputController
                control={control}
                name="InvoiceCode"
                placeholder="Enter Invoice Code"
              />
            </div>
          </div>
        </div>

        <div className="row mt-3">
          <div className="col-12">
            <div className="form-group d-flex gap-2 flex-wrap">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={dataLoading}>
                {dataLoading ? 'Searching...' : 'Search'}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  setQuery('');
                  reset();
                }}>
                Reset
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default OfflinePaymentSearch;
