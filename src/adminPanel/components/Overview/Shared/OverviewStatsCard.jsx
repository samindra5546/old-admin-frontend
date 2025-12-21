import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import { Fragment } from 'react';
import { Card } from 'react-bootstrap';
import { handleOnErrorValidationMessage } from '../../../../flight/helpers/validationMessageHandler';
import { convertToTitleCase } from '../../../../utilities/helperUtils';

const OverviewStatsCard = ({
  title = 'Stats',
  titlePropertyKey = '',
  apiEndpoint = '',
  filterDateFrom
}) => {
  const today = moment().format('YYYY-MM-DD');

  const { isLoading, data: { data = {} } = {} } = useQuery(
    [
      `${apiEndpoint}?FromDate=${filterDateFrom || today}&ToDate=${today}`,
      filterDateFrom
    ],
    {
      enabled: !!apiEndpoint,
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  return (
    <Card className="overview-stats-card placeholder-glow">
      <Card.Title className="d-flex justify-content-between align-items-stretch fw-bold fs-4">
        <span>{title}</span>
        {!!titlePropertyKey && (
          <span className={isLoading ? 'placeholder' : ''}>
            {data[titlePropertyKey]?.toLocaleString('en-IN') || ''}
          </span>
        )}
      </Card.Title>

      <Card.Body>
        {isLoading ? (
          <Fragment>
            {new Array(3).fill(null).map((_, index) => {
              return (
                <Card.Text
                  key={`placeholder-${index + 1}`}
                  className="d-flex justify-content-between align-items-stretch mt-2">
                  <span className="text-capitalize placeholder"></span>
                  <span className="h5 m-0 placeholder"></span>
                </Card.Text>
              );
            })}
          </Fragment>
        ) : (
          <Fragment>
            {Object.entries(data).map(([key = '', value = ''], index) => {
              if (key === titlePropertyKey) return null;

              return (
                <Card.Text
                  key={index + 1}
                  className="d-flex justify-content-between align-items-stretch mt-1">
                  <span className="text-capitalize">
                    {convertToTitleCase(key)}
                  </span>
                  <span className="h5 m-0">
                    {value?.toLocaleString('en-IN')}
                  </span>
                </Card.Text>
              );
            })}
          </Fragment>
        )}
      </Card.Body>
    </Card>
  );
};

export default OverviewStatsCard;
