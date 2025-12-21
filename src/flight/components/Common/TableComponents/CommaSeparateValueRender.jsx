import { prettyDateTime } from '../../../../utilities/dateFormatter';

const CommaSeparateValueRender = ({data = '', isDate = false}) => {
  if (!data) return '';

  return (
    <div className="d-flex flex-wrap flex-column">
      {data?.split(',')?.map((value, idx) => (
        <p key={idx + 1} className="m-0">
          {isDate ? prettyDateTime(value, true) : (value || '')}
        </p>
      ))}
    </div>
  );
};

export default CommaSeparateValueRender;

