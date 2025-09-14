import { useLocation, useNavigate } from 'react-router-dom';

const useUrlPagination = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state || {};

  const page = Number.isInteger(state.page) && state.page > 0 ? state.page : 1;
  const size = Number.isInteger(state.size) && state.size > 0 ? state.size : 10;
  const searchParam =
    typeof state.searchParam === 'string' ? state.searchParam : new URLSearchParams(location.search).get('search') || '';

  const updateState = (partialState) => {
    navigate(`${location.pathname}${location.search}${location.hash}`, {
      state: { ...state, ...partialState },
      replace: true
    });
  };

  const setPage = (value) => {
    const parsed = parseInt(value, 10);
    if (Number.isInteger(parsed) && parsed > 0) {
      updateState({ page: parsed });
    }
  };

  const setSize = (value) => {
    const parsed = parseInt(value, 10);
    if (Number.isInteger(parsed) && parsed > 0) {
      updateState({ size: parsed, page: 1 });
    }
  };

  const setSearch = (value) => {
    if (typeof value === 'string') {
      updateState({ searchParam: value, page: 1 });
    }
  };

  const rollbackPageByRecords = (recordCount) => {
    if (
      Number.isInteger(recordCount) &&
      recordCount >= 0 &&
      page > 1 &&
      (page - 1) * size >= recordCount
    ) {
      setPage(page - 1);
    }
  };

  return {
    page,
    size,
    searchParam,
    setPage,
    setSize,
    setSearch,
    rollbackPageByRecords
  };
};

export default useUrlPagination;
