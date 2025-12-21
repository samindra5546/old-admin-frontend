import millify from 'millify';
import { useEffect, useState } from 'react';
import { GoDotFill } from 'react-icons/go';
import { Cell, Pie, PieChart, Tooltip } from 'recharts';
import NoDataImage from '../../../../src/images/background/empty.svg';
import CustomLoader from '../../../flight/components/SharedLayouts/CustomLoader';
import { formatNum } from '../../../utilities/helperUtils';
import CustomTooltip from './CustomTooltip';

const color = [{ code: '#71bfc2' }, { code: '#d182db' }];

const cx = 105;
const cy = 150;
const iR = 70;
const oR = 110;

const TotalNetRevenue = ({ data, isLoading }) => {
  const [result, setResult] = useState([]);

  useEffect(() => {
    if (data && typeof data === 'object') {
      const result = Object.keys(data)
        .filter(
          (key) =>
            key !== 'total' &&
            key !== 'domesticNetAmount' &&
            key !== 'internationalNetAmount'
        )
        .map((key) => {
          return {
            name: key.charAt(0).toUpperCase() + key.slice(1),
            value: data[key]
          };
        });
      setResult(result);
    }
  }, [data]);

  if (isLoading) return <CustomLoader />;

  return (
    <div>
      <h2 className="fs-4 mt-2">Total Net Revenue</h2>
      {data?.total ? (
        <div className="d-flex align-items-center justify-content-between">
          <div>
            <span className="d-flex align-items-center">
              <GoDotFill className="fs-3" style={{ color: '#71bfc2' }} />
              Domestic: {formatNum(data?.domesticNetAmount)?.split('.')[0]}(
              {data?.domestic}
              %)
            </span>
            <span className="d-flex align-items-center">
              <GoDotFill className="fs-3" style={{ color: '#d182db' }} />
              International:{' '}
              {formatNum(data?.internationalNetAmount)?.split('.')[0]}(
              {data?.international}%)
            </span>
          </div>
          <div>
            <PieChart width={225} height={320}>
              <Pie
                dataKey="value"
                startAngle={360}
                endAngle={0}
                data={result}
                cx={cx}
                cy={cy}
                paddingAngle={2}
                labelLine={false}
                innerRadius={iR}
                outerRadius={oR}
                fill="#8884d8"
                stroke="none">
                {color.map((entry, index) => (
                  <Cell key={`cell-${index + 1}`} fill={entry.code} />
                ))}
              </Pie>
              <Tooltip
                content={
                  <CustomTooltip
                    domestic={data?.domesticNetAmount}
                    international={data?.internationalNetAmount}
                  />
                }
              />
              <text
                x={cx}
                y={cy}
                fill="black"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={15}>
                <tspan x={cx} dy="-0.3em">
                  {formatNum(data?.total).split('.')[0]}
                </tspan>
                {data?.total?.toString()?.length > 3 && (
                  <tspan x={cx} dy="1.3em">
                    {millify(data?.total, {
                      units: ['', 'K', 'M', 'B', 'T', 'P', 'E'],
                      space: true,
                      precision: 2
                    })}
                  </tspan>
                )}
              </text>
            </PieChart>
          </div>
        </div>
      ) : (
        <div>
          <img className="empty-image" src={NoDataImage} alt="empty" />
        </div>
      )}
    </div>
  );
};

export default TotalNetRevenue;
