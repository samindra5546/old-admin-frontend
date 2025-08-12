export const TourCurrencyInput = ({
    name,
    label,
    currency,
    appendix,
    register,
    errors,
    onChange,
    isRequired,
    isDisabled = false,
    type = 'number',
    className = ""
}) => {
    return (
        <div className={`form-group row mb-2 ${className}`}>
            <div className="" style={{ fontSize: '1rem' }}>
                <div className="d-flex align-items-start">
                    <input
                        type={type}
                        className="form-control"
                        style={
                            isDisabled
                                ? { textAlign: 'right', cursor: 'default' }
                                : { textAlign: 'right' }
                        }
                        id={name}
                        name={name}
                        disabled={isDisabled}
                        {...register(name, { onChange: onChange })}
                    />

                    {currency ? (
                        <strong className="text-end mt-2" style={{ width: '5ch' }}>
                            {currency}
                        </strong>
                    ) : null}
                    {appendix ? (
                        <strong className="text-end mt-2" style={{ width: '5ch' }}>
                            {appendix}
                        </strong>
                    ) : null}
                </div>
                {errors && (
                    <p className="text-danger m-0 fs-6">{errors?.[name]?.message}</p>
                )}
            </div>
        </div>
    );
};

