import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import OnboardingLayout from '../../components/layout/OnboardingLayout'
import InfoMessage from '../../components/InfoMessage'
import { useRegistration } from '../../context/RegistrationContext'
import { extractApiError } from '../../services/api'
import { getProfile, getRepresentative, saveRepresentative } from '../../services/businessService'
import { COUNTRIES, IDENTITY_DOCUMENT_TYPES } from '../../utils/countriesData'

const FORM_ID = 'business-representative-form'

const INITIAL_VALUES = {
  sameAsProfile: false,
  fullName: '',
  jobTitle: '',
  email: '',
  phoneNumber: '',
  dateOfBirth: '',
  nationality: '',
  country: 'India',
  streetAddress: '',
  city: '',
  postalCode: '',
  identityDocumentType: IDENTITY_DOCUMENT_TYPES[0],
  identityDocumentNumber: '',
  identityExpiryDate: '',
}

function BusinessRepresentativePage() {
  const { refreshStatus, showToast } = useRegistration()
  const navigate = useNavigate()
  const [values, setValues] = useState(INITIAL_VALUES)
  const [profileCache, setProfileCache] = useState(null)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [rep, profile] = await Promise.all([getRepresentative(), getProfile()])
        if (!active) return
        setProfileCache(profile)
        setValues({
          sameAsProfile: Boolean(rep.sameAsProfile),
          fullName: rep.fullName || '',
          jobTitle: rep.jobTitle || '',
          email: rep.email || '',
          phoneNumber: rep.phoneNumber || '',
          dateOfBirth: rep.dateOfBirth || '',
          nationality: rep.nationality || '',
          country: rep.country || 'India',
          streetAddress: rep.streetAddress || '',
          city: rep.city || '',
          postalCode: rep.postalCode || '',
          identityDocumentType: rep.identityDocumentType || IDENTITY_DOCUMENT_TYPES[0],
          identityDocumentNumber: rep.identityDocumentNumber || '',
          identityExpiryDate: rep.identityExpiryDate || '',
        })
      } catch (err) {
        if (active) showToast(extractApiError(err, 'Failed to load representative info.').message, 'error')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showToast])

  function updateField(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => {
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  function handleSameAsProfileToggle(checked) {
    if (checked && profileCache) {
      const combinedName = `${profileCache.firstName || ''} ${profileCache.lastName || ''}`.trim()
      setValues((prev) => ({
        ...prev,
        sameAsProfile: true,
        fullName: combinedName || prev.fullName,
        jobTitle: profileCache.jobTitle || prev.jobTitle,
        email: profileCache.email || prev.email,
        phoneNumber: profileCache.phoneNumber || prev.phoneNumber,
        dateOfBirth: profileCache.dateOfBirth || prev.dateOfBirth,
        nationality: profileCache.nationality || prev.nationality,
        country: profileCache.country || prev.country,
        streetAddress: profileCache.streetAddress || prev.streetAddress,
        city: profileCache.city || prev.city,
        postalCode: profileCache.postalCode || prev.postalCode,
      }))
    } else {
      updateField('sameAsProfile', checked)
    }
  }

  function validate(v) {
    const next = {}
    if (!v.fullName.trim()) next.fullName = 'Representative full name is required.'
    if (!v.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) {
      next.email = 'Valid representative email is required.'
    }
    if (!v.phoneNumber.trim() || !/^[+0-9()\s-]{7,25}$/.test(v.phoneNumber.trim())) {
      next.phoneNumber = 'Valid representative phone number is required.'
    }
    if (!v.identityDocumentType.trim()) {
      next.identityDocumentType = 'Identity document type is required.'
    }
    if (!v.identityDocumentNumber.trim()) {
      next.identityDocumentNumber = 'Identity document number is required.'
    }
    return next
  }

  async function persist(saveAsDraft) {
    setSaving(true)
    try {
      await saveRepresentative({
        ...values,
        dateOfBirth: values.dateOfBirth || null,
        identityExpiryDate: values.identityExpiryDate || null,
        saveAsDraft,
      })
      await refreshStatus()
      if (saveAsDraft) {
        showToast('Business representative draft saved.', 'success')
      } else {
        showToast('Business representative saved.', 'success')
        navigate('/additional-verification')
      }
    } catch (err) {
      const apiErr = extractApiError(err, 'Failed to save representative details.')
      setErrors((prev) => ({ ...prev, ...(apiErr.fieldErrors || {}) }))
      showToast(apiErr.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    persist(false)
  }

  return (
    <OnboardingLayout
      stepId="business-representative"
      title="Business representative"
      progressCurrent={4}
      progressTotal={5}
      estimatedTime="6 minutes"
      formId={FORM_ID}
      onSaveLater={() => persist(true)}
      saving={saving}
    >
      {loading ? (
        <p style={{ color: 'var(--text-soft)' }}>Loading representative details...</p>
      ) : (
        <form id={FORM_ID} className="business-form" onSubmit={handleSubmit} noValidate>
          <div className="business-form__card" style={{ marginBottom: 24 }}>
            <label className="business-form__checkbox-row">
              <input
                type="checkbox"
                checked={values.sameAsProfile}
                onChange={(e) => handleSameAsProfileToggle(e.target.checked)}
              />
              <span>
                <strong>I am the authorized business representative</strong>
                <br />
                <span style={{ color: 'var(--text-soft)', fontSize: 13 }}>
                  Copy personal contact and address information from About you.
                </span>
              </span>
            </label>
          </div>

          <div className="business-form__row">
            <div>
              <label className="business-form__label" htmlFor="rep-fullname">
                Full legal name
              </label>
              <input
                id="rep-fullname"
                type="text"
                className={`business-form__control ${errors.fullName ? 'is-invalid' : ''}`}
                placeholder="Authorized signatory full name"
                value={values.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
              />
              {errors.fullName ? <p className="business-form__error">{errors.fullName}</p> : null}
            </div>

            <div>
              <label className="business-form__label" htmlFor="rep-title">
                Role / Job title
              </label>
              <input
                id="rep-title"
                type="text"
                className="business-form__control"
                placeholder="e.g., Director, CEO"
                value={values.jobTitle}
                onChange={(e) => updateField('jobTitle', e.target.value)}
              />
            </div>
          </div>

          <div className="business-form__row" style={{ marginTop: 18 }}>
            <div>
              <label className="business-form__label" htmlFor="rep-email">
                Email address
              </label>
              <input
                id="rep-email"
                type="email"
                className={`business-form__control ${errors.email ? 'is-invalid' : ''}`}
                placeholder="rep@company.com"
                value={values.email}
                onChange={(e) => updateField('email', e.target.value)}
              />
              {errors.email ? <p className="business-form__error">{errors.email}</p> : null}
            </div>

            <div>
              <label className="business-form__label" htmlFor="rep-phone">
                Phone number
              </label>
              <input
                id="rep-phone"
                type="tel"
                className={`business-form__control ${errors.phoneNumber ? 'is-invalid' : ''}`}
                placeholder="+91 98765 43210"
                value={values.phoneNumber}
                onChange={(e) => updateField('phoneNumber', e.target.value)}
              />
              {errors.phoneNumber ? <p className="business-form__error">{errors.phoneNumber}</p> : null}
            </div>
          </div>

          <hr className="business-form__divider" />

          <h2 className="business-form__section-title">Check your identity</h2>

          <div className="business-form__row">
            <div>
              <label className="business-form__label" htmlFor="rep-id-type">
                Identity document type
              </label>
              <select
                id="rep-id-type"
                className={`business-form__control ${errors.identityDocumentType ? 'is-invalid' : ''}`}
                value={values.identityDocumentType}
                onChange={(e) => updateField('identityDocumentType', e.target.value)}
              >
                {IDENTITY_DOCUMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.identityDocumentType ? (
                <p className="business-form__error">{errors.identityDocumentType}</p>
              ) : null}
            </div>

            <div>
              <label className="business-form__label" htmlFor="rep-id-num">
                Document number
              </label>
              <input
                id="rep-id-num"
                type="text"
                className={`business-form__control ${errors.identityDocumentNumber ? 'is-invalid' : ''}`}
                placeholder="Enter ID or passport number"
                value={values.identityDocumentNumber}
                onChange={(e) => updateField('identityDocumentNumber', e.target.value)}
              />
              {errors.identityDocumentNumber ? (
                <p className="business-form__error">{errors.identityDocumentNumber}</p>
              ) : null}
            </div>
          </div>

          <div className="business-form__row" style={{ marginTop: 18 }}>
            <div>
              <label className="business-form__label" htmlFor="rep-dob">
                Date of birth
              </label>
              <input
                id="rep-dob"
                type="date"
                className="business-form__control"
                value={values.dateOfBirth}
                onChange={(e) => updateField('dateOfBirth', e.target.value)}
              />
            </div>

            <div>
              <label className="business-form__label" htmlFor="rep-expiry">
                Document expiry date
              </label>
              <input
                id="rep-expiry"
                type="date"
                className="business-form__control"
                value={values.identityExpiryDate}
                onChange={(e) => updateField('identityExpiryDate', e.target.value)}
              />
            </div>
          </div>

          <hr className="business-form__divider" />

          <div className="business-form__row">
            <div>
              <label className="business-form__label" htmlFor="rep-country">
                Country/region
              </label>
              <select
                id="rep-country"
                className="business-form__control"
                value={values.country}
                onChange={(e) => updateField('country', e.target.value)}
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="business-form__label" htmlFor="rep-nationality">
                Nationality
              </label>
              <input
                id="rep-nationality"
                type="text"
                className="business-form__control"
                placeholder="e.g., Indian"
                value={values.nationality}
                onChange={(e) => updateField('nationality', e.target.value)}
              />
            </div>
          </div>

          <div className="business-form__field" style={{ marginTop: 18 }}>
            <label className="business-form__label" htmlFor="rep-street">
              Residential street address
            </label>
            <input
              id="rep-street"
              type="text"
              className="business-form__control"
              placeholder="Street address"
              value={values.streetAddress}
              onChange={(e) => updateField('streetAddress', e.target.value)}
            />
          </div>

          <div className="business-form__row" style={{ marginTop: 18 }}>
            <div>
              <label className="business-form__label" htmlFor="rep-city">
                City
              </label>
              <input
                id="rep-city"
                type="text"
                className="business-form__control"
                placeholder="City"
                value={values.city}
                onChange={(e) => updateField('city', e.target.value)}
              />
            </div>

            <div>
              <label className="business-form__label" htmlFor="rep-postal">
                Postal code
              </label>
              <input
                id="rep-postal"
                type="text"
                className="business-form__control"
                placeholder="Postal code"
                value={values.postalCode}
                onChange={(e) => updateField('postalCode', e.target.value)}
              />
            </div>
          </div>

          <InfoMessage>
            Make sure you upload the corresponding identity document on the next screen.
          </InfoMessage>
        </form>
      )}
    </OnboardingLayout>
  )
}

export default BusinessRepresentativePage
