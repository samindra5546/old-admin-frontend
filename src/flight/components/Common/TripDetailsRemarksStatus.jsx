import { Controller } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import DatePickerController from '../../../common/components/FormComponents/DatePickerController';
import { isBeforeCurrentDateTime } from '../../../utilities/dateFormatter';

const TripDetailsRemarksStatus = ({ control, watch, updateHanderData }) => {
  const { pathname } = useLocation();

  return (
    <div className="row">
      {pathname !== '/alliance-configuration' &&
        pathname !== '/dynamic-add-ons-policy' &&
        pathname !== '/dynamic-charge-management' && (
          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label
                className="col-lg-4 col-form-label"
                htmlFor="val-validFrom">
                Valid From<small className="fs-12"> (Flight Date)</small>
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-6">
                <DatePickerController
                  id="val-validFrom"
                  name={'validFrom'}
                  control={control}
                  readOnly={isBeforeCurrentDateTime(
                    updateHanderData?.validFrom
                  )}
                  min={new Date()}
                />
              </div>
            </div>
            {/* Valid to date input */}
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label" htmlFor="val-validTo">
                Valid To<span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-6">
                <DatePickerController
                  id="val-validTo"
                  name={'validTo'}
                  control={control}
                  readOnly={isBeforeCurrentDateTime(updateHanderData?.validTo)}
                  min={watch('validFrom') || new Date()}
                />
              </div>
            </div>
            {/* Activation start date input */}
            <div className="form-group mb-3 row">
              <label
                className="col-lg-4 col-form-label"
                htmlFor="val-activationStart">
                Activation Start<small className="fs-12"> (Search Date)</small>
              </label>
              <div className="col-lg-6">
                <DatePickerController
                  id="val-activationStart"
                  name={'activationStart'}
                  control={control}
                  readOnly={isBeforeCurrentDateTime(
                    updateHanderData?.activationStart ??
                      updateHanderData?.validFrom
                  )}
                  min={new Date()}
                  max={watch('validFrom')}
                />
              </div>
            </div>
            {/* Activation end date input */}
            <div className="form-group mb-3 row">
              <label
                className="col-lg-4 col-form-label"
                htmlFor="val-activationEnd">
                Activation End
              </label>
              <div className="col-lg-6">
                <DatePickerController
                  id="val-activationEnd"
                  name={'activationEnd'}
                  control={control}
                  readOnly={isBeforeCurrentDateTime(
                    updateHanderData?.activationEnd ?? updateHanderData?.validTo
                  )}
                  min={watch('activationStart') || new Date()}
                  max={watch('validTo')}
                />
              </div>
            </div>
          </div>
        )}

      <div className="col-lg-6">
        {pathname === '/dynamic-discount' && (
          <div className="form-group mb-3 row">
            <label className="col-lg-4 col-form-label" htmlFor="isPromoCode">
              Promo Code?
            </label>
            <div className="col-lg-6">
              <div className="form-check form-switch">
                <Controller
                  control={control}
                  name="isPromoCode"
                  defaultValue={false}
                  render={({ field, fieldState: { error } }) => (
                    <>
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id="isPromoCode"
                        checked={field.value}
                        {...field}
                      />

                      {!!error && (
                        <p className="text-danger m-0">{error?.message}</p>
                      )}
                    </>
                  )}
                />
                <label className="form-check-label" htmlFor="isPromoCode">
                  Active
                </label>
              </div>
            </div>
          </div>
        )}

        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label" htmlFor="isActive">
            Status
          </label>
          <div className="col-lg-6">
            <div className="form-check form-switch">
              <Controller
                control={control}
                name="isActive"
                defaultValue={true}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <input
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      id="isActive"
                      checked={field.value}
                      {...field}
                    />

                    {!!error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                )}
              />
              <label className="form-check-label" htmlFor="isActive">
                Active
              </label>
            </div>
          </div>
        </div>

        {pathname !== '/dynamic-charge-management' && (
          <div className="form-group mb-3 row">
            <div className="col-lg-4 col-form-label d-flex gap-2 align-items-start">
              <label htmlFor="remarks-switch" className="mb-1">
                Remarks
              </label>
            </div>
            <div className="col-lg-6">
              <Controller
                control={control}
                name="remarks"
                defaultValue={''}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <textarea
                      className="form-txtarea form-control no-resize"
                      id="val-remarks"
                      name="val-remarks"
                      rows="6"
                      placeholder="Enter remarks"
                      {...field}
                    />

                    {!!error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                )}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TripDetailsRemarksStatus;
