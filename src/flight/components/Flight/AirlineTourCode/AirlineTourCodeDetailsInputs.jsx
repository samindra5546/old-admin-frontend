import { useQuery } from '@tanstack/react-query';
import { Fragment } from 'react';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import SwitchInputController from '../../../../common/components/FormComponents/SwitchInputController';
import MultiRbdController from '../../Common/DynamicSelection/MultiRbdController';

const AirlineTourCodeDetailsInputs = ({ control = {} }) => {
  const {
    data: { data: supplierOptions = [] } = {},
    isLoading: isSupplierLoading
  } = useQuery(['/api/Supplier/DropdownForSuppliers']);

  const {
    data: { data: airlinesOptions = [] } = {},
    isLoading: isAirlinesLoading
  } = useQuery(['/api/CommonDropdown/DropdownForAirlines']);

  const { data: { data: tripTypeOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForTripTypes'
  ]);

  const { data: { data: cabinClassesOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCabinClasses'
  ]);

  const { data: { data: airportOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirports'
  ]);

  const { data: { data: countryOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCountries'
  ]);

  return (
    <div className="form-validation">
      {/* suppliers */}
      <div className="row">
        <div className="col-lg-6">
          <div className="form-group mb-3 row g-0">
            <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
              <label htmlFor="val-supplier" className="mb-1 ms-4 ps-1">
                Supplier<span className="text-danger">&nbsp;*</span>
              </label>
            </div>
            <div className="col-lg-9">
              <ReactSelectInputController
                control={control}
                name="suppliers"
                options={supplierOptions}
                isClearable={true}
                isMulti={true}
                placeholder="Select Supplier"
                isLoading={isSupplierLoading}
              />
            </div>
          </div>
        </div>

        {/* airline */}
        <div className="col-lg-6">
          <div className="form-group mb-3 row">
            <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
              <label htmlFor="val-airline" className="mb-1 ms-4 ps-1">
                Airline<span className="text-danger">&nbsp;*</span>
              </label>
            </div>
            <div className="col-lg-9">
              <ReactSelectInputController
                control={control}
                name="airlineId"
                options={airlinesOptions}
                isClearable={true}
                placeholder="Select Airline"
                isLoading={isAirlinesLoading}
              />
            </div>
          </div>
        </div>
      </div>

      {/* trip types */}
      <div className="row">
        <div className="col-lg-6">
          <div className="form-group mb-3 row g-0">
            <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
              <label htmlFor="tripTypes" className="mb-1 ms-4 ps-1">
                Trip Type<span className="text-danger">&nbsp;*</span>
              </label>
            </div>
            <div className="col-lg-9">
              <ReactSelectInputController
                control={control}
                name="tripTypes"
                options={tripTypeOptions}
                isClearable={true}
                isMulti={true}
                placeholder="Select Trip Type"
              />
            </div>
          </div>
        </div>

        {/* cabin class */}
        <div className="col-lg-6">
          <div className="form-group mb-3 row">
            <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
              <label htmlFor="cabinClasses" className="mb-1 ms-4 ps-1">
                Cabin Class<span className="text-danger">&nbsp;*</span>
              </label>
            </div>
            <div className="col-lg-9">
              <ReactSelectInputController
                control={control}
                name="cabinClasses"
                options={cabinClassesOptions}
                isClearable={true}
                isMulti={true}
                placeholder="Select Cabin Class"
              />
            </div>
          </div>
        </div>
      </div>

      {/* rbd class */}
      <div className="row">
        <div className="col-lg-6">
          <div className="form-group mb-3 row g-0">
            <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
              <label htmlFor="rbds" className="mb-1 ms-4 ps-1">
                RBD Class
              </label>
            </div>
            <div className="col-lg-9">
              <MultiRbdController control={control} listFieldName="rbds" />
            </div>
          </div>
        </div>

        {/* status */}
        <div className="col-lg-6">
          <div className="form-group mb-3 row">
            <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
              <label htmlFor="input-isActive" className="mb-1 ms-4 ps-1">
                Status
              </label>
            </div>
            <div className="col-lg-8">
              <SwitchInputController
                control={control}
                name="isActive"
                activeText="Active"
                inactiveText="Inactive"
              />
            </div>
          </div>
        </div>
      </div>

      <Fragment>
        {/* Origin Airport - Destination Airport  */}
        <div className="form-group mb-3 row">
          <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
            <label htmlFor="input-originAirports" className="mb-1 ms-4 ps-1">
              Origin Airport - Destination Airport
              <span className="text-danger">&nbsp;*</span>
            </label>
          </div>
          <div className="col-lg-9">
            <div className="mb-1 row">
              <div className="col-lg-1  col-form-label ">
                <label htmlFor="input-originAirports">From</label>
              </div>
              <div className="col-lg-11">
                <ReactSelectInputController
                  control={control}
                  name="originAirports"
                  options={airportOptions}
                  isClearable={true}
                  isMulti={true}
                  placeholder="Select Origin Airport"
                />
              </div>
            </div>
            <div className="row">
              <div className="col-lg-1  col-form-label ">
                <label htmlFor="input-destinationAirports">To</label>
              </div>
              <div className="col-lg-11">
                <ReactSelectInputController
                  control={control}
                  name="destinationAirports"
                  options={airportOptions}
                  isClearable={true}
                  isMulti={true}
                  placeholder="Select Destination Airport"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Origin Country - Destination Country  */}
        <div className="form-group mb-3 row">
          <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
            <label htmlFor="input-originCountries" className="mb-1 ms-4 ps-1">
              Origin Country - Destination Country
              <span className="text-danger">&nbsp;*</span>
            </label>
          </div>
          <div className="col-lg-9">
            <div className="mb-1 row">
              <div className="col-lg-1  col-form-label ">
                <label htmlFor="input-originCountries">From</label>
              </div>
              <div className="col-lg-11">
                <ReactSelectInputController
                  control={control}
                  name="originCountries"
                  options={countryOptions}
                  isClearable={true}
                  isMulti={true}
                  placeholder="Select Origin Country"
                />
              </div>
            </div>
            <div className="row">
              <div className="col-lg-1  col-form-label ">
                <label htmlFor="input-destinationCountries">To</label>
              </div>
              <div className="col-lg-11">
                <ReactSelectInputController
                  control={control}
                  name="destinationCountries"
                  options={countryOptions}
                  isClearable={true}
                  isMulti={true}
                  placeholder="Select Destination Country"
                />
              </div>
            </div>
          </div>
        </div>
      </Fragment>
    </div>
  );
};

export default AirlineTourCodeDetailsInputs;
