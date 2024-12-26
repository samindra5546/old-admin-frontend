//hook
import { useState } from 'react';
import { useForm } from 'react-hook-form';

//components
import { Button, Col, Row } from 'react-bootstrap';

// APIs

//notification toast
import { BiSearch } from 'react-icons/bi';
import { API } from '../../api/endpoints';
import { booleanOptions } from '../../utils/constants';
import SearchModal from '../common/SearchModal';
import AccDatePickerController from './AccDatePickerController';
import CommonInputFields from './CommonInputFields';
import AccReactSelectInputController from './FormController/AccReactSelectInputController';
import ReactSelectInputController from './FormController/ReactSelectInputController';
// import formatDate from '../../utils/formatDate';

const CommonFilterFields = ({
  fields,
  getSearchFieldsValue,
  refetch,
  searchValues,
  setSearchPage,
  glType = 'c',
  customQuery = '',
  handleSelectedData = () => {}
}) => {
  const [showModal, setShowModal] = useState(false);
  const [fieldInfo, setFieldInfo] = useState({});

  const nonEmptySearchValues = Object.fromEntries(
    Object.entries(searchValues || {})?.filter(([_, value]) => value !== '')
  );
  // All Function
  const {
    handleSubmit,
    control,
    reset,
    setValue,
    clearErrors,
    formState: { errors }
  } = useForm({
    defaultValues: nonEmptySearchValues ? nonEmptySearchValues : null
  });

  const _handleSubmit = (data) => {
    setSearchPage && setSearchPage(1);

    delete data?.reconGlName;
    delete data?.rId;

    const payload = Object.fromEntries(
      Object.entries(data || {})?.filter(([_, value]) => value !== '')
    );

    getSearchFieldsValue(payload);
  };

  // Close Modal ...
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const getItemFromParentGlTable = (obj) => {
    if (!obj) return;

    clearErrors('reconGlId');
    setValue('reconGlId', obj?.id);
    setValue('rId', obj?.accountNo);
    setValue('reconGlName', obj?.accName);
  };

  const getSelectedValueParentGlName = (obj) => {
    if (!obj) {
      setValue('reconGlName', '');
      return;
    }

    clearErrors('reconGlId');
    setValue('reconGlId', obj?.id);
    setValue('rId', obj?.accountNo);
    setValue('reconGlName', obj?.accName);
  };

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {fields?.length > 0 &&
              fields?.map((field, index) => (
                <FilterCommonInput
                  key={index}
                  type={field?.type}
                  isSearchable={field?.isSearchable}
                  {...(!!field?.isSearchable && {
                    optionMaxWidth: field?.optionMaxWidth,
                    isClearable: field?.isClearable,
                    handleSelectedData: handleSelectedData
                  })}
                  name={field?.name}
                  label={field?.label}
                  control={control}
                  options={field?.options}
                  dataLabel={field?.dataLabel}
                  dataValue={field?.dataValue}
                  field={field}
                  errors={errors}
                  getSelectedValueParentGlName={getSelectedValueParentGlName}
                  setShowModal={setShowModal}
                />
              ))}
          </Row>

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <button
              type="button"
              className="btn btn-danger mt-2"
              onClick={() => {
                getSearchFieldsValue({});
                refetch();
                const emptyObject = {};
                for (const key in nonEmptySearchValues) {
                  // eslint-disable-next-line no-prototype-builtins
                  if (nonEmptySearchValues?.hasOwnProperty(key)) {
                    emptyObject[key] = '';
                  }
                }
                reset(emptyObject);
              }}>
              Clear
            </button>

            <Button type="submit" variant="primary" className="mt-2">
              {'Search'}
            </Button>
          </div>
        </form>

        <SearchModal
          show={showModal}
          onClose={handleCloseModal}
          size={'lg'}
          criteria={glType}
          getItemFromParentGlTable={getItemFromParentGlTable}
          customQuery={customQuery}
        />
      </div>
    </div>
  );
};

function FilterCommonInput({
  type = '',
  isSearchable = false,
  name = '',
  label = '',
  control = {},
  options = [],
  dataLabel = '',
  dataValue = '',
  field,
  errors,
  placeholder,
  getSelectedValueParentGlName = () => {},
  setShowModal = () => {},
  handleSelectedData = () => {},
  optionMaxWidth = '400px',
  isClearable = true
}) {
  if (isSearchable) {
    return (
      <Col xs={12} sm={6} key={name}>
        <div className="position-relative">
          <div className="mb-3 form-group row">
            <label className="col-lg-4 col-form-label" htmlFor={`val-${name}`}>
              {label}
              {/* <span className="text-danger">&nbsp;*</span> */}
            </label>
            <div className="col-lg-8">
              <AccReactSelectInputController
                control={control}
                name={name}
                options={
                  options?.map((item) => ({
                    id: item[dataValue],
                    name: item[dataLabel]
                  })) ?? []
                }
                optionMaxWidth={optionMaxWidth}
                isClearable={isClearable}
                onChangeHandler={(data) => handleSelectedData(name, data)}
              />
            </div>
          </div>
        </div>
      </Col>
    );
  }

  if (type === 'date') {
    return (
      <Col xs={12} sm={6} key={name}>
        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label " htmlFor="val-validFrom ">
            {label}
          </label>
          <div className="col-lg-8">
            <AccDatePickerController
              control={control}
              name={name}
              dateOnly
              canEdit
            />
          </div>
        </div>
      </Col>
    );
  } else if (type === 'reactInputDropDown') {
    return (
      <Col xs={12} sm={6} key={name}>
        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label " htmlFor="val-validFrom ">
            {label}
          </label>
          <div className="col-lg-8">
            <AccReactSelectInputController
              control={control}
              options={options}
              name={name}
              placeholder={placeholder}
              isClearable
              {...field}
            />
          </div>
        </div>
      </Col>
    );
  } else if (type === 'autocomplete') {
    return (
      <Col xs={12} sm={6} key={field?.name}>
        <div className="position-relative">
          <CommonInputFields
            label={field?.label}
            errors={errors}
            type={field?.type}
            name={field?.name}
            control={control}
            getSelectedValue={getSelectedValueParentGlName}
            asyncOptionsUrl={field?.asyncOptionsUrl}
            dataLabel={field?.dataLabel}
            dataValue={field?.dataValue}
            placeholder={field?.placeholder}
            onPasteAutoFill
            required={field?.required}
          />

          <Button
            className="position-absolute top-0 p-2"
            variant="outline-primary"
            style={{ right: 0 }}>
            <BiSearch
              size={25}
              onClick={() => {
                setShowModal(true);
              }}
            />
          </Button>
        </div>
      </Col>
    );
  } else if (type === 'status') {
    return (
      <Col xs={12} sm={6} key={name}>
        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label " htmlFor="val-validFrom ">
            {label}
          </label>
          <div className="col-lg-8">
            <ReactSelectInputController
              control={control}
              name={name}
              labelKey="name"
              valueKey="code"
              placeholder={placeholder}
              isClearable={true}
              options={options?.length > 0 ? options : booleanOptions(true)}
              {...field}
            />
          </div>
        </div>
      </Col>
    );
  } else {
    return (
      <Col xs={12} sm={6} key={field?.name}>
        <div className="position-relative">
          <CommonInputFields
            label={field?.label}
            errors={errors}
            type={field?.type}
            name={field?.name}
            control={control}
            {...field}
            {...(field?.name === 'accParent' && {
              asyncOptionsUrl:
                API.ChartOfParentAccountGetByGLCodeAndTypeId +
                `?isActive=true&glCode=`
            })}
          />
          {field?.name === 'accParent' && (
            <Button
              className="position-absolute top-0 "
              variant="outline-primary"
              style={{ padding: 6, left: '77%' }}>
              <BiSearch
                size={25}
                onClick={() => {
                  setShowModal(true);
                }}
              />
            </Button>
          )}
        </div>
      </Col>
    );
  }
}

export default CommonFilterFields;

