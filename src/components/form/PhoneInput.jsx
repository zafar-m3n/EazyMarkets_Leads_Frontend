import React from "react";
import { defaultCountries, PhoneInput as IntlPhoneInput } from "react-international-phone";
import "react-international-phone/style.css";

// The built-in formats cut off numbers they do not expect, such as 00971501234567.
const COUNTRIES = defaultCountries.map(([name, iso2, dialCode, , ...rest]) => [name, iso2, dialCode, undefined, ...rest]);
const LONG_PHONE_MASK = ".".repeat(32);

const PhoneInput = ({ value, onChange, error = "", className = "", label, ...rest }) => {
  return (
    <div className="w-full">
      {label && <label className="block mb-1 text-sm font-medium text-gray-800">{label}</label>}
      <IntlPhoneInput
        defaultCountry="GB"
        disableDialCodePrefill
        countries={COUNTRIES}
        defaultMask={LONG_PHONE_MASK}
        value={value}
        onChange={onChange}
        className={`react-international-phone-input-container w-full ${className}`}
        {...rest}
      />
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default PhoneInput;
