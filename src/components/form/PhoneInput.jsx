import React, { useId } from "react";
import { defaultCountries, PhoneInput as IntlPhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import Field from "./Field";

// The built-in formats cut off numbers they do not expect, such as 00971501234567.
const COUNTRIES = defaultCountries.map(([name, iso2, dialCode, , ...rest]) => [
  name,
  iso2,
  dialCode,
  undefined,
  ...rest,
]);
const LONG_PHONE_MASK = ".".repeat(32);

const PhoneInput = ({ value, onChange, error, label, placeholder }) => {
  const id = useId();

  return (
    <Field id={id} label={label} error={error}>
      <IntlPhoneInput
        defaultCountry="us"
        disableDialCodePrefill
        countries={COUNTRIES}
        defaultMask={LONG_PHONE_MASK}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        inputProps={{ id }}
      />
    </Field>
  );
};

export default PhoneInput;
