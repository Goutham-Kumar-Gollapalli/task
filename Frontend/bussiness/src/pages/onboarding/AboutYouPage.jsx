import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import OnboardingLayout from '../../components/layout/OnboardingLayout'
import InfoMessage from '../../components/InfoMessage'
import { useAuth } from '../../context/AuthContext'
import { useRegistration } from '../../context/RegistrationContext'
import { extractApiError } from '../../services/api'
import { getProfile, saveProfile } from '../../services/businessService'
import { COUNTRIES } from '../../utils/countriesData'

const FORM_ID = 'about-you-form'

const INITIAL_VALUES = {
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  jobTitle: '',
  dateOfBirth: '',
  nationality: '',
  country: 'India',
  streetAddress: '',
  city: '',
  postalCode: '',
}

function AboutYouPage() {
  const { user } = useAuth()
  const { refreshStatus, showToast } = useRegistration()
  const navigate = useNavigate()
  const [values, setValues] = useState(INITIAL_VALUES)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await getProfile()
        if (!active) return
        const nameParts = (user?.fullName || '').trim().split(/\s+/)
        setValues({
          firstName: data.firstName || nameParts[0] || '',
          lastName: data.lastName || nameParts.slice(1).join(' ') || '',
          email: data.email || user?.email || '',
          phoneNumber: data.phoneNumber || '',
          jobTitle: data.jobTitle || '',
          dateOfBirth: data.dateOfBirth || '',
          nationality: data.nationality || '',
          country: data.country || 'India',
          streetAddress: data.streetAddress || '',
          city: data.city || '',
          postalCode: data.postalCode || '',
        })
      } catch (err) {
        if (active) showToast(extractApiError(err, 'Failed to load profile info.').message, 'error')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [user, showToast])

  function updateField(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => {
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  function validate(v) {
    const next = {}
    if (!v.firstName.trim()) next.firstName = 'First name is required.'
    if (!v.lastName.trim()) next.lastName = 'Last name is required.'
    if (!v.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) {
      next.email = 'Valid email address is required.'
    }
    if (!v.phoneNumber.trim() || !/^[+0-9()\s-]{7,25}$/.test(v.phoneNumber.trim())) {
      next.phoneNumber = 'Valid phone number is required.'
    }
    if (!v.country.trim()) next.country = 'Country is required.'
    if (!v.streetAddress.trim()) next.streetAddress = 'Street address is required.'
    if (!v.city.trim()) next.city = 'City is required.'
    if (!v.postalCode.trim()) next.postalCode = 'Postal code is required.'
    return next
  }

  async function persist(saveAsDraft) {
    setSaving(true)
    try {
      await saveProfile({
        ...values,
        dateOfBirth: values.dateOfBirth || null,
        saveAsDraft,
      })
      await refreshStatus()
      if (saveAsDraft) {
        showToast('Your profile draft has been saved.', 'success')
      } else {
        showToast('Profile information saved.', 'success')
        navigate('/business-details')
      }
    } catch (err) {
      const apiErr = extractApiError(err, 'Could not save profile information.')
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
      stepId="about-you"
      title="About you"
      progressCurrent={1}
      progressTotal={5}
      estimatedTime="5 minutes"
      formId={FORM_ID}
      onSaveLater={() => persist(true)}
      saving={saving}
    >
      {loading ? (
        <p style={{ color: 'var(--text-soft)' }}>Loading your profile details...</p>
      ) : (
        <form id={FORM_ID} className="business-form" onSubmit={handleSubmit} noValidate>
          <div className="business-form__row">
            <div className="business-form__field">
              <label className="business-form__label" htmlFor="first-name">
                First name
              </label>
              <input
                id="first-name"
                className={`business-form__control ${errors.firstName ? 'is-invalid' : ''}`}
                type="text"
                placeholder="Enter first name"
                value={values.firstName}
                onChange={(e) => updateField('firstName', e.target.value)}
              />
              {errors.firstName ? <p className="business-form__error">{errors.firstName}</p> : null}
            </div>

            <div className="business-form__field">
              <label className="business-form__label" htmlFor="last-name">
                Last name
              </label>
              <input
                id="last-name"
                className={`business-form__control ${errors.lastName ? 'is-invalid' : ''}`}
                type="text"
                placeholder="Enter last name"
                value={values.lastName}
                onChange={(e) => updateField('lastName', e.target.value)}
              />
              {errors.lastName ? <p className="business-form__error">{errors.lastName}</p> : null}
            </div>
          </div>

          <hr className="business-form__divider" />

          <div className="business-form__row">
            <div className="business-form__field">
              <label className="business-form__label" htmlFor="profile-email">
                Email address
              </label>
              <input
                id="profile-email"
                className={`business-form__control ${errors.email ? 'is-invalid' : ''}`}
                type="email"
                placeholder="you@company.com"
                value={values.email}
                onChange={(e) => updateField('email', e.target.value)}
              />
              {errors.email ? <p className="business-form__error">{errors.email}</p> : null}
            </div>

            <div className="business-form__field">
              <label className="business-form__label" htmlFor="profile-phone">
                Phone number
              </label>
              <input
                id="profile-phone"
                className={`business-form__control ${errors.phoneNumber ? 'is-invalid' : ''}`}
                type="tel"
                placeholder="+91 98765 43210"
                value={values.phoneNumber}
                onChange={(e) => updateField('phoneNumber', e.target.value)}
              />
              {errors.phoneNumber ? <p className="business-form__error">{errors.phoneNumber}</p> : null}
            </div>
          </div>

          <hr className="business-form__divider" />

          <div className="business-form__row">
            <div className="business-form__field">
              <label className="business-form__label" htmlFor="job-title">
                Role / Job title
              </label>
              <input
                id="job-title"
                className="business-form__control"
                type="text"
                placeholder="e.g., Founder, Managing Director"
                value={values.jobTitle}
                onChange={(e) => updateField('jobTitle', e.target.value)}
              />
            </div>

            <div className="business-form__field">
              <label className="business-form__label" htmlFor="dob">
                Date of birth
              </label>
              <input
                id="dob"
                className={`business-form__control ${errors.dateOfBirth ? 'is-invalid' : ''}`}
                type="date"
                value={values.dateOfBirth}
                onChange={(e) => updateField('dateOfBirth', e.target.value)}
              />
              {errors.dateOfBirth ? <p className="business-form__error">{errors.dateOfBirth}</p> : null}
            </div>
          </div>

          <hr className="business-form__divider" />

          <div className="business-form__row">
            <div className="business-form__field">
              <label className="business-form__label" htmlFor="profile-country">
                Country/region
              </label>
              <select
                id="profile-country"
                className={`business-form__control ${errors.country ? 'is-invalid' : ''}`}
                value={values.country}
                onChange={(e) => updateField('country', e.target.value)}
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.country ? <p className="business-form__error">{errors.country}</p> : null}
            </div>

            <div className="business-form__field">
              <label className="business-form__label" htmlFor="nationality">
                Nationality
              </label>
              <input
                id="nationality"
                className="business-form__control"
                type="text"
                placeholder="e.g., Indian"
                value={values.nationality}
                onChange={(e) => updateField('nationality', e.target.value)}
              />
            </div>
          </div>

          <hr className="business-form__divider" />

          <div className="business-form__field">
            <label className="business-form__label" htmlFor="street-address">
              Street address
            </label>
            <input
              id="street-address"
              className={`business-form__control ${errors.streetAddress ? 'is-invalid' : ''}`}
              type="text"
              placeholder="Building, street, and locality"
              value={values.streetAddress}
              onChange={(e) => updateField('streetAddress', e.target.value)}
            />
            {errors.streetAddress ? <p className="business-form__error">{errors.streetAddress}</p> : null}
          </div>

          <div className="business-form__row" style={{ marginTop: 18 }}>
            <div className="business-form__field">
              <label className="business-form__label" htmlFor="profile-city">
                City
              </label>
              <input
                id="profile-city"
                className={`business-form__control ${errors.city ? 'is-invalid' : ''}`}
                type="text"
                placeholder="City"
                value={values.city}
                onChange={(e) => updateField('city', e.target.value)}
              />
              {errors.city ? <p className="business-form__error">{errors.city}</p> : null}
            </div>

            <div className="business-form__field">
              <label className="business-form__label" htmlFor="profile-postal">
                Postal code
              </label>
              <input
                id="profile-postal"
                className={`business-form__control ${errors.postalCode ? 'is-invalid' : ''}`}
                type="text"
                placeholder="e.g., 560001"
                value={values.postalCode}
                onChange={(e) => updateField('postalCode', e.target.value)}
              />
              {errors.postalCode ? <p className="business-form__error">{errors.postalCode}</p> : null}
            </div>
          </div>

          <InfoMessage>
            Your personal profile details are stored securely and used to verify account ownership.
          </InfoMessage>
        </form>
      )}
    </OnboardingLayout>
  )
}

export default AboutYouPage
