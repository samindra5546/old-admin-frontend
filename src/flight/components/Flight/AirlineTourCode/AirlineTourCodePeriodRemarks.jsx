import { Controller } from 'react-hook-form';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import { isBeforeCurrentDateTime } from '../../../../utilities/dateFormatter';

const dateFields = [
  {
    label: (
      <>
        Valid From<small className="fs-12"> (Sales Period)</small>
      </>
    ),
    name: 'validFrom',
    required: true,
    min: () => new Date()
  },
  {
    label: (
      <>
        Valid To<small className="fs-12"> (Sales Period)</small>
      </>
    ),
    name: 'validTo',
    required: true,
    min: (watch) => watch('validFrom') || new Date()
  },
  {
    label: 'Inbound Start Date',
    name: 'inboundStartDate',
    required: true,
    min: () => new Date()
  },
  {
    label: 'Inbound End Date',
    name: 'inboundEndDate',
    required: true,
    min: (watch) => watch('inboundStartDate') || new Date()
  },
  {
    label: 'Outbound Start Date',
    name: 'outboundStartDate',
    required: true,
    min: () => new Date()
  },
  {
    label: 'Outbound End Date',
    name: 'outboundEndDate',
    required: true,
    min: (watch) => watch('outboundStartDate') || new Date()
  }
];

const DateField = ({ control, watch, updateHandlerData, fieldConfig }) => (
  <div className="col-lg-6">
    <div className="form-group mb-3 row">
      <label
        className="col-lg-4 col-form-label"
        htmlFor={`input-${fieldConfig.name}`}>
        {fieldConfig.label}
        {fieldConfig.required && <span className="text-danger">&nbsp;*</span>}
      </label>
      <div className="col-lg-8">
        <DatePickerController
          name={fieldConfig.name}
          control={control}
          readOnly={isBeforeCurrentDateTime(
            updateHandlerData?.[fieldConfig.name]
          )}
          min={fieldConfig.min(watch)}
        />
      </div>
    </div>
  </div>
);

const AirlineTourCodePeriodRemarks = ({
  control = {},
  watch = () => null,
  updateHandlerData = {}
}) => {
  return (
    <div className="row">
      {dateFields.map((fieldConfig) => (
        <DateField
          key={fieldConfig.name}
          control={control}
          watch={watch}
          updateHandlerData={updateHandlerData}
          fieldConfig={fieldConfig}
        />
      ))}

      <div className="col-12">
        <div className="form-group mb-3 row">
          <div className="col-lg-2 col-form-label d-flex gap-2 align-items-start">
            <label htmlFor="val-remarks" className="mb-1">
              Remarks
            </label>
          </div>
          <div className="col-lg-10">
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
      </div>
    </div>
  );
};

export default AirlineTourCodePeriodRemarks;
