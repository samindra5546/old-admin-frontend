import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { Table } from 'react-bootstrap';

import ReactPagination from '../../../flight/components/SharedLayouts/ReactPagination';
import TableLoaderSkeleton from '../../../shared/components/table/TableLoaderSkeleton';
import { scrollToTopOnAction } from '../../../utilities/helperUtils';
import CommonTooltip from './CommonTooltip';
import TableNoDataFound from './TableNoDataFound';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { format } from 'date-fns';
import { BsX } from 'react-icons/bs';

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
          type="button"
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
  showTopRow = null,
  enableSearch = false
}) => {
  const stickyCSS = {
    position: 'sticky',
    right: '0',
    zIndex: '1'
  };

  const [inputValue, setInputValue] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = useMemo(() => {
    const targetData = data?.data || data || [];

    if (!searchTerm) return targetData;

    const lowerQuery = searchTerm.toLowerCase();

    return targetData.filter((item) =>
      Object.values(item).some((value) => {
        if (value === null || value === undefined) return false;
        let compareValue = value;
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
          try {
            const dateObj = new Date(value);
            compareValue = format(dateObj, 'dd MMM, yyyy');
          } catch {
            compareValue = value;
          }
        }
        return compareValue.toString().toLowerCase().includes(lowerQuery);
      })
    );
  }, [searchTerm, data]);

  useEffect(() => {
    setSearchTerm(inputValue);
  }, [inputValue]);

  return (
    <Fragment>
      {enableSearch && (
        <div className="d-flex justify-content-end m-3">
          <div className="d-flex gap-2 w-auto align-items-center">
            <div className="position-relative">
              <input
                type="text"
                className="form-control pe-5"
                value={inputValue}
                placeholder="Search In Table"
                onChange={(e) => setInputValue(e.target.value)}
              />

              {inputValue && (
                <button
                  type="button"
                  className="btn btn-sm position-absolute end-0 top-50 translate-middle-y me-2 p-0 border-0 bg-transparent"
                  onClick={() => setInputValue('')}
                  style={{ zIndex: 2 }}>
                  <BsX size={20} />
                </button>
              )}
            </div>
            <button
              className="btn btn-primary"
              onClick={() => setSearchTerm(inputValue)}>
              Search
            </button>
          </div>
        </div>
      )}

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
            {filteredData === 0 || filteredData?.length === 0 ? (
              <TableNoDataFound colSpan={headings?.length + 2} />
            ) : (
              <>
                {filteredData?.map((item, index) => (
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
      {!searchTerm && filteredData.length > 0 && !disablePagination && (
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

