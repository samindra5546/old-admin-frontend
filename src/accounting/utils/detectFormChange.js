const detectFormChange = (watchedValues, actualValues) => {
  const sortKeys = (obj) => {
    return JSON.stringify(
      Object.keys(obj || {})
        .sort()
        .reduce((acc, key) => {
          acc[key] = obj[key];
          return acc;
        }, {})
    );
  };

  const isChanged =
    JSON.stringify(sortKeys(watchedValues)) !==
    JSON.stringify(sortKeys(actualValues));

  // console.log(sortKeys(watchedValues));
  // console.log(sortKeys(actualValues));

  // console.log(JSON.stringify(sortKeys(watchedValues)));
  // console.log(JSON.stringify(sortKeys(actualValues)));

  return isChanged;
};

export default detectFormChange;

