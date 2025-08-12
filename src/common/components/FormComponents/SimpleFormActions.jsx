import React from 'react';

const SimpleFormActions = ({
  onFormReset = () => {},
  onUpdateReset = () => {},
  isUpdating = false,
  isLoading = false,
  isSingleColumn = false,
  isNoColumn = false,
  disableActions = false,
  saveText = 'Save'
}) => {
  return (
    <div
      className={`form-group my-2 row ${isNoColumn ? 'col-xl-12' : isSingleColumn ? 'col-xl-8' : ''}`}>
      <div
        className={`col-lg-${isNoColumn ? '12' : isSingleColumn ? '8' : '10'} ${isNoColumn ? 'ps-4' : 'ps-1'} ms-auto`}>
        {!isUpdating ? (
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isLoading || disableActions}>
            {isLoading ? `Saving...` : saveText}
          </button>
        ) : (
          <button type="submit" className="btn btn-primary">
            {isLoading ? `Updating...` : 'Update'}
          </button>
        )}
        {!!isUpdating && (
          <button
            type="button"
            disabled={disableActions}
            onClick={onUpdateReset}
            className="btn btn-info ms-2">
            Reset
          </button>
        )}
        <button
          type="button"
          onClick={onFormReset}
          disabled={disableActions}
          className="btn btn-danger ms-2">
          {isUpdating ? 'Cancel' : 'Reset'}
        </button>
      </div>
    </div>
  );
};

export default SimpleFormActions;
