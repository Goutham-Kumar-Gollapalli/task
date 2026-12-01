import InfoMessage from './InfoMessage'
import { COUNTRIES, COUNTRY_REGISTRATION_HINTS } from '../utils/countriesData'
import './BusinessDetailsForm.css'

function BusinessDetailsForm({ id, values, errors, onChange, onSubmit }) {
  const hints = COUNTRY_REGISTRATION_HINTS[values.country] || COUNTRY_REGISTRATION_HINTS.default

  return (
    <form id={id} className="business-form" onSubmit={onSubmit} noValidate>
      <div className="business-form__field">
        <label className="business-form__label" htmlFor="country">
          Country/region
        </label>
        <select
          id="country"
          className={`business-form__control ${errors.country ? 'is-invalid' : ''}`}
          value={values.country}
          aria-invalid={errors.country ? 'true' : 'false'}
          onChange={(event) => onChange('country', event.target.value)}
        >
          {COUNTRIES.map((country) => (
            <option key={country} value={country}>
              {country}
            </option>
          ))}
        </select>
        {errors.country ? <p className="business-form__error">{errors.country}</p> : null}
      </div>

      <hr className="business-form__divider" />

      <div className="business-form__field">
        <label className="business-form__label" htmlFor="registration-number">
          {hints.regLabel}
        </label>
        <input
          id="registration-number"
          className={`business-form__control ${errors.registrationNumber ? 'is-invalid' : ''}`}
          type="text"
          placeholder={hints.regPlaceholder}
          value={values.registrationNumber}
          aria-invalid={errors.registrationNumber ? 'true' : 'false'}
          onChange={(event) => onChange('registrationNumber', event.target.value)}
        />
        {errors.registrationNumber ? (
          <p className="business-form__error">{errors.registrationNumber}</p>
        ) : null}
        <InfoMessage>{hints.regHint}</InfoMessage>
      </div>

      <hr className="business-form__divider" />

      <div className="business-form__field">
        <label className="business-form__label" htmlFor="issuing-authority">
          Issuing authority
        </label>
        <input
          id="issuing-authority"
          className={`business-form__control ${errors.issuingAuthority ? 'is-invalid' : ''}`}
          type="text"
          placeholder={hints.authorityPlaceholder}
          value={values.issuingAuthority}
          aria-invalid={errors.issuingAuthority ? 'true' : 'false'}
          onChange={(event) => onChange('issuingAuthority', event.target.value)}
        />
        {errors.issuingAuthority ? (
          <p className="business-form__error">{errors.issuingAuthority}</p>
        ) : null}
        <InfoMessage>
          Enter the name of the government agency that issued your registration number.
        </InfoMessage>
      </div>
    </form>
  )
}

export default BusinessDetailsForm
