const ActiveStatusTableCell = ({
  isActive,
  showIcon = true,
  activeText = 'Active',
  inactiveText = 'Inactive'
}) => {
  return (
    <div>
      {isActive ? (
        <div className="d-flex align-items-center">
          {showIcon && <i className="fa fa-circle text-success me-1"></i>}{' '}
          {activeText}
        </div>
      ) : (
        <div className="d-flex align-items-center">
          {showIcon && <i className="fa fa-circle text-danger me-1"></i>}{' '}
          {inactiveText}
        </div>
      )}
    </div>
  );
};

export default ActiveStatusTableCell;

