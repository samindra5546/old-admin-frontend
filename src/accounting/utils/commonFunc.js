export const isValidNumber = (value) =>
  value ? /^\d+$/.test(value) && !value.includes('e') : false;

export const allowOnlyNumber = (e) => {
  const isValidKey = /^[0-9.]$/.test(e.key);

  if (!isValidKey || e.key === 'e') {
    e.preventDefault();
  }
};

export const allowOnlyIntegerNumber = (e) => {
  const isValidKey = /^[0-9]$/.test(e.key);

  if (!isValidKey || e.key === 'e') {
    e.preventDefault();
  }
};

export const allowOnlyPhoneNumber = (e) => {
  const isValidKey = /^[0-9+]$/.test(e.key);

  if (!isValidKey || e.key === 'e') {
    e.preventDefault();
  }
};

export const allowOnlyFaxNumber = (e) => {
  const isValidKey = /^[0-9+()\-\s]$/.test(e.key);

  if (!isValidKey) {
    e.preventDefault();
  }
};


// filtering column value
export const searchValueInColumn = (obj, key, value) => {
  if (obj[key] !== null && obj[key] !== undefined && key === 'accStatus') {
    if (obj[key].toString() === value) {
      return true;
    }
  }
  if (obj[key] !== null && obj[key] !== undefined && key === 'isReconGL') {
    if (obj[key].toString() === value) {
      return true;
    }
  }

  if (
    obj[key] &&
    obj[key].toString().toLowerCase().includes(value.toLowerCase())
  ) {
    return true;
  }

  for (const prop in obj) {
    if (typeof obj[prop] === 'object' && obj[prop] !== null) {
      if (searchValueInColumn(obj[prop], key, value)) {
        return true;
      }
    } else if (Array.isArray(obj[prop])) {
      for (const item of obj[prop]) {
        if (searchValueInColumn(item, key, value)) {
          return true;
        }
      }
    }
  }
  return false;
};

export function isEmptyObject(obj) {
  return Object.keys(obj || {}).length === 0;
}

export function onChangeSelectInput({
  obj = {},
  name = '',
  value = '',
  setValue = () => {}
}) {
  if (isEmptyObject(obj)) {
    setValue(name, '', { shouldDirty: true });
  } else {
    setValue(name, value, { shouldDirty: true });
  }
}
