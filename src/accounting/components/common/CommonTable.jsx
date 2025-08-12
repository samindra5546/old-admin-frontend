import React, { Fragment } from 'react';
import { Table } from 'react-bootstrap';

import ReactPagination from '../../../flight/components/SharedLayouts/ReactPagination';
import TableLoaderSkeleton from '../../../shared/components/table/TableLoaderSkeleton';
import { scrollToTopOnAction } from '../../../utilities/helperUtils';
import CommonTooltip from './CommonTooltip';
import TableNoDataFound from './TableNoDataFound';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';

function CActionButton({ action, index, item, hasScrollAnimation = true }) {
  return (
    <PermissionWrapper componentCode={action?.componentCode}>
      <CommonTooltip text={action?.tooltip}>
        <button
          key={index}
          onClick={() => {
            action?.handler(item);
            hasScrollAnimation ? scrollToTopOnAction() : '';
          }}
          className={`btn shadow btn-xs sharp me-1 ${action?.bgColor}`}
          style={{
            backgroundColor: action?.bgColor
          }} // Set the background color
          disabled={action?.disableHandler && action?.disableHandler(item)}>
          {action?.icon}
        </button>
      </CommonTooltip>
    </PermissionWrapper>
  );
}

const CommonTable = ({
  headings,
  data,
  isLoading,
  actionIcons,
  size,
  setSize,
  page,
  setPage,
  disablePagination = false,
  children,
  isActionSticky = false,
  checkPermission = false,
  hasScrollAnimation = true,
  showTopRow = null
}) => {
  const stickyCSS = {
    position: 'sticky',
    right: '0',
    zIndex: '1'
  };

  return (
    <Fragment>
      <Table
        responsive
        className="primary-table-bordered table-bordered table-hover">
        {showTopRow && <tbody>{showTopRow}</tbody>}
        <thead className="thead-primary">
          <tr>
            <th
              style={{
                width: `${(data?.data?.length ?? 1).toString().length * 10}px`
              }}>
              SL
            </th>
            {headings?.map((heading, index) => (
              <th
                key={index}
                scope="col"
                className={heading?.className}
                style={heading?.style}>
                {heading?.label}
              </th>
            ))}
            {actionIcons && (
              <th
                scope="col"
                className="text-center sticky-col-right"
                style={{
                  width: `${actionIcons.length * 50}px`,
                  ...(isActionSticky ? { ...stickyCSS } : {})
                }}>
                Action
              </th>
            )}
          </tr>
        </thead>

        {isLoading ? (
          <TableLoaderSkeleton rowCount={10} />
        ) : (
          <tbody>
            {data?.data?.length === 0 || data?.length === 0 ? (
              <TableNoDataFound colSpan={headings?.length + 2} />
            ) : (
              <>
                {(data?.data || data)?.map((item, index) => (
                  <tr key={index}>
                    <td>{(page - 1) * size + index + 1}</td>
                    {headings?.map((heading, colIndex) => (
                      <td
                        key={colIndex}
                        className={heading.className}
                        style={{
                          // maxWidth: '150px', // Set your desired width
                          // wordWrap: 'break-word', // Allows long words to wrap
                          // whiteSpace: 'normal', // Ensures content can wrap
                          ...heading.style // Retain any other styles passed
                        }}>
                        {heading.render
                          ? heading.render(item[heading.key], item)
                          : item[heading.key]}
                      </td>
                    ))}
                    {actionIcons && (
                      <td
                        className="sticky-col-right"
                        style={{
                          ...(isActionSticky
                            ? { ...stickyCSS, backgroundColor: '#fff' }
                            : {})
                        }}>
                        <div className="d-flex gap-1 justify-content-center">
                          {actionIcons?.map((action, index) => (
                            <Fragment key={index}>
                              {checkPermission ? (
                                action?.isShow && action?.isShow(item) ? (
                                  <CActionButton
                                    action={action}
                                    index={index}
                                    item={item}
                                    hasScrollAnimation={hasScrollAnimation}
                                  />
                                ) : (
                                  <button
                                    disabled
                                    className="btn btn-xs sharp me-1"
                                  />
                                )
                              ) : (
                                <CActionButton
                                  action={action}
                                  index={index}
                                  item={item}
                                  hasScrollAnimation={hasScrollAnimation}
                                />
                              )}
                            </Fragment>
                          ))}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </>
            )}
            {children}
          </tbody>
        )}
      </Table>
      {data?.data?.length > 0 && !disablePagination && (
        <div className="d-flex gap-2 justify-content-between align-items-center pt-4">
          <div>
            <select
              name="page"
              id="page"
              className="form-select"
              value={size}
              onChange={(e) => {
                setSize(e.target.value);
                setPage(1);
              }}>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={500}>500</option>
              <option value={1000}>1000</option>
            </select>
          </div>
          <ReactPagination
            currentPage={page}
            setCurrentPage={setPage}
            totalPages={data?.totalPages}
          />
        </div>
      )}
    </Fragment>
  );
};

export default CommonTable;

