import { useQuery } from '@tanstack/react-query';
import { Fragment } from 'react';
import { useLocation } from 'react-router-dom';
import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';
import MultiRbdController from './DynamicSelection/MultiRbdController';
import MultiSelectController from './TripDetailsInputs/MultiSelectController';
import MultiSelectControllerWithFlag from './TripDetailsInputs/MultiSelectControllerWithFlag';

const TripDetailsInputs = ({
  control = {},
  isFieldActive = () => false,
  toggleActiveField = () => {},
  defaultFlagType = 'None'
}) => {
  const { pathname } = useLocation();

  const { data: { data: supplierOptions = [] } = {} } = useQuery([
    '/api/Supplier/DropdownForSuppliers'
  ]);

  const { data: { data: alliances = [] } = {} } = useQuery(
    ['/api/AllianceConfiguration/DropdownForAlliance'],
    {
      enabled: pathname === '/alliance-configuration'
    }
  );

  const { data: { data: airlinesOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlines'
  ]);

  const { data: { data: tripTypeOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForTripTypes'
  ]);

  const { data: { data: cabinClassesOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCabinClasses'
  ]);

  const { data: { data: airportOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirports'
  ]);

  const { data: { data: cityOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCities'
  ]);

  const { data: { data: countryOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCountries'
  ]);

  return (
    <div className="form-validation">
      {/* suppliers */}
      <div className="form-group mb-3 row">
        <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
          <label htmlFor="val-supplier" className="mb-1 ms-4 ps-1">
            Supplier<span className="text-danger">&nbsp;*</span>
          </label>
        </div>
        <div className="col-lg-8">
          {pathname !== '/dynamic-add-ons-policy' ? (
            <MultiSelectController
              control={control}
              listFieldName="suppliers"
              listOptions={supplierOptions}
            />
          ) : (
            <ReactSelectInputController
              control={control}
              name="supplierId"
              options={supplierOptions}
            />
          )}
        </div>
      </div>

      {pathname === '/alliance-configuration' && (
        <div className="form-group mb-3 row">
          <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
            <label htmlFor="val-supplier" className="mb-1 ms-4 ps-1">
              Alliance<span className="text-danger">&nbsp;*</span>
            </label>
          </div>
          <div className="col-lg-8">
            <ReactSelectInputController
              control={control}
              name="alliance"
              options={alliances}
            />
          </div>
        </div>
      )}

      {/* trip types */}
      <div className="form-group mb-3 row">
        <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
          <label htmlFor="trip-type-switch" className="mb-1 ms-4 ps-1">
            Trip Type<span className="text-danger">&nbsp;*</span>
          </label>
        </div>
        <div className="col-lg-8">
          <MultiSelectController
            control={control}
            listFieldName="tripTypes"
            listOptions={tripTypeOptions}
          />
        </div>
      </div>

      {/* cabin class */}
      {pathname !== '/dynamic-charge-management' && (
        <div className="form-group mb-3 row">
          <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
            <label htmlFor="cabin-class-switch" className="mb-1 ms-4 ps-1">
              Cabin Class<span className="text-danger">&nbsp;*</span>
            </label>
          </div>
          <div className="col-lg-8">
            <MultiSelectController
              control={control}
              listFieldName="cabinClasses"
              listOptions={cabinClassesOptions}
            />
          </div>
        </div>
      )}

      {/* rbd class */}
      {pathname !== '/dynamic-charge-management' && (
        <div className="form-group mb-3 row">
          <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
            <label
              htmlFor="bookingRestrictionRBDs-switch"
              className="mb-1 ms-4 ps-1">
              RBD
            </label>
          </div>
          <div className="col-lg-8">
            <MultiRbdController control={control} listFieldName="rbds" />
          </div>
        </div>
      )}

          {/* airlines */}
          <div className="form-group mb-3 row">
            <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
              <input
                className="form-check-input mb-2"
                type="checkbox"
                name="airlines-switch"
                id="airlines-switch"
                checked={isFieldActive('airlines-switch')}
                onChange={() => toggleActiveField('airlines-switch')}
              />
              <label htmlFor="airlines-switch" className="mb-1">
                Airlines
              </label>
            </div>
            <div className="col-lg-8">
              <MultiSelectControllerWithFlag
                control={control}
                flagFieldName="airlineFlag"
                defaultFlagFieldValue="None"
                listFieldName="airlines"
                defaultFlagType={defaultFlagType}
                listOptions={airlinesOptions}
                isActive={isFieldActive('airlines-switch')}
              />
            </div>
          </div>

      {pathname !== '/dynamic-add-ons-policy' && (
        <Fragment>
          {/* Origin Airport - Destination Airport  */}
          <div className="form-group mb-3 row">
            <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
              <input
                className="form-check-input mb-2"
                type="checkbox"
                name="airport-origin-destination-switch"
                id="airport-origin-destination-switch"
                checked={isFieldActive('airport-switch')}
                onChange={() => toggleActiveField('airport-switch')}
              />
              <label
                htmlFor="airport-origin-destination-switch"
                className="mb-1">
                Origin Airport - Destination Airport
              </label>
            </div>
            <div className="col-lg-8">
              <div className="mb-1 row">
                <div className="col-lg-1  col-form-label ">
                  <label htmlFor="originAirportFlag">From</label>
                </div>
                <div className="col-lg-11">
                  <MultiSelectControllerWithFlag
                    control={control}
                    flagFieldName="originAirportFlag"
                    listFieldName="originAirports"
                    defaultFlagType={defaultFlagType}
                    listOptions={airportOptions}
                    isActive={isFieldActive('airport-switch')}
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-lg-1  col-form-label ">
                  <label htmlFor="destinationAirportFlag">To</label>
                </div>
                <div className="col-lg-11">
                  <MultiSelectControllerWithFlag
                    control={control}
                    flagFieldName="destinationAirportFlag"
                    listFieldName="destinationAirports"
                    defaultFlagType={defaultFlagType}
                    listOptions={airportOptions}
                    isActive={isFieldActive('airport-switch')}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Origin City - Destination City  */}
          <div className="form-group mb-3 row">
            <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
              <input
                className="form-check-input mb-2"
                type="checkbox"
                name="city-origin-destination-switch"
                id="city-origin-destination-switch"
                checked={isFieldActive('city-switch')}
                onChange={() => toggleActiveField('city-switch')}
              />
              <label htmlFor="city-origin-destination-switch" className="mb-1">
                Origin City - Destination City
              </label>
            </div>
            <div className="col-lg-8">
              <div className="mb-1 row">
                <div className="col-lg-1  col-form-label ">
                  <label htmlFor="originCityFlag">From</label>
                </div>
                <div className="col-lg-11">
                  <MultiSelectControllerWithFlag
                    control={control}
                    flagFieldName="originCityFlag"
                    listFieldName="originCities"
                    defaultFlagType={defaultFlagType}
                    listOptions={cityOptions}
                    isActive={isFieldActive('city-switch')}
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-lg-1  col-form-label ">
                  <label htmlFor="destinationCityFlag">To</label>
                </div>
                <div className="col-lg-11">
                  <MultiSelectControllerWithFlag
                    control={control}
                    flagFieldName="destinationCityFlag"
                    listFieldName="destinationCities"
                    defaultFlagType={defaultFlagType}
                    listOptions={cityOptions}
                    isActive={isFieldActive('city-switch')}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Origin Country - Destination Country  */}
          <div className="form-group mb-3 row">
            <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
              <input
                className="form-check-input mb-2"
                type="checkbox"
                name="country-origin-destination-switch"
                id="country-origin-destination-switch"
                checked={isFieldActive('country-switch')}
                onChange={() => toggleActiveField('country-switch')}
              />
              <label
                htmlFor="country-origin-destination-switch"
                className="mb-1">
                Origin Country - Destination Country
              </label>
            </div>
            <div className="col-lg-8">
              <div className="mb-1 row">
                <div className="col-lg-1  col-form-label ">
                  <label htmlFor="originCountryFlag">From</label>
                </div>
                <div className="col-lg-11">
                  <MultiSelectControllerWithFlag
                    control={control}
                    flagFieldName="originCountryFlag"
                    listFieldName="originCountries"
                    defaultFlagType={defaultFlagType}
                    listOptions={countryOptions}
                    isActive={isFieldActive('country-switch')}
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-lg-1  col-form-label ">
                  <label htmlFor="destinationCountryFlag">To</label>
                </div>
                <div className="col-lg-11">
                  <MultiSelectControllerWithFlag
                    control={control}
                    flagFieldName="destinationCountryFlag"
                    listFieldName="destinationCountries"
                    defaultFlagType={defaultFlagType}
                    listOptions={countryOptions}
                    isActive={isFieldActive('country-switch')}
                  />
                </div>
              </div>
            </div>
          </div>
        </Fragment>
      )}
    </div>
  );
};

export default TripDetailsInputs;
