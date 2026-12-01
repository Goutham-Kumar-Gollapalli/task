import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import OnboardingLayout from '../../components/layout/OnboardingLayout'
import InfoMessage from '../../components/InfoMessage'
import { useRegistration } from '../../context/RegistrationContext'
import { extractApiError } from '../../services/api'
import { getListingDetails, saveListingDetails } from '../../services/businessService'
import { BUSINESS_CATEGORIES, OFFERING_OPTIONS } from '../../utils/countriesData'

const FORM_ID = 'listing-details-form'

const INITIAL_VALUES = {
  listingTitle: '',
  businessCategory: BUSINESS_CATEGORIES[0],
  summaryDescription: '',
  offerings: [],
  guestCapacity: '',
  operatingHours: '',
  websiteUrl: '',
}

function ListingDetailsPage() {
  const { refreshStatus, showToast } = useRegistration()
  const navigate = useNavigate()
  const [values, setValues] = useState(INITIAL_VALUES)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await getListingDetails()
        if (!active) return
        setValues({
          listingTitle: data.listingTitle || '',
          businessCategory: data.businessCategory || BUSINESS_CATEGORIES[0],
          summaryDescription: data.summaryDescription || '',
          offerings: data.offeringsCsv
            ? data.offeringsCsv.split(',').map((s) => s.trim()).filter(Boolean)
            : [],
          guestCapacity:
            data.guestCapacity !== null && data.guestCapacity !== undefined
              ? String(data.guestCapacity)
              : '',
          operatingHours: data.operatingHours || '',
          websiteUrl: data.websiteUrl || '',
        })
      } catch (err) {
        if (active) showToast(extractApiError(err, 'Failed to load listing details.').message, 'error')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showToast])

  function toggleOffering(option) {
    setValues((prev) => {
      const exists = prev.offerings.includes(option)
      return {
        ...prev,
        offerings: exists
          ? prev.offerings.filter((o) => o !== option)
          : [...prev.offerings, option],
      }
    })
  }

  async function persist(saveAsDraft) {
    setSaving(true)
    try {
      await saveListingDetails({
        listingTitle: values.listingTitle,
        businessCategory: values.businessCategory,
        summaryDescription: values.summaryDescription,
        offeringsCsv: values.offerings.join(', '),
        guestCapacity: values.guestCapacity ? Number(values.guestCapacity) : null,
        operatingHours: values.operatingHours,
        websiteUrl: values.websiteUrl,
        saveAsDraft,
      })
      await refreshStatus()
      if (saveAsDraft) {
        showToast('Listing details draft saved.', 'success')
      } else {
        showToast('Listing details saved.', 'success')
        navigate('/account-details')
      }
    } catch (err) {
      showToast(extractApiError(err, 'Could not save listing details.').message, 'error')
    } finally {
      setSaving(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    persist(false)
  }

  return (
    <OnboardingLayout
      stepId="listing-details"
      title="Listing details"
      progressCurrent={1}
      progressTotal={4}
      estimatedTime="5 minutes"
      formId={FORM_ID}
      onSaveLater={() => persist(true)}
      saving={saving}
    >
      {loading ? (
        <p style={{ color: 'var(--text-soft)' }}>Loading listing details...</p>
      ) : (
        <form id={FORM_ID} className="business-form" onSubmit={handleSubmit} noValidate>
          <div className="business-form__alert" style={{ marginBottom: 22 }}>
            <strong>Optional section:</strong> Present what you offer. You can fill this out now or skip directly to{' '}
            <button
              type="button"
              className="bottom-nav__link"
              style={{ fontSize: 14, padding: 0 }}
              onClick={() => navigate('/account-details')}
            >
              Account details
            </button>
            .
          </div>

          <div className="business-form__field">
            <label className="business-form__label" htmlFor="listing-title">
              House or listing title
            </label>
            <input
              id="listing-title"
              type="text"
              className="business-form__control"
              placeholder="e.g., The Courtyard Heritage House"
              value={values.listingTitle}
              onChange={(e) => setValues((p) => ({ ...p, listingTitle: e.target.value }))}
            />
          </div>

          <div className="business-form__row" style={{ marginTop: 18 }}>
            <div>
              <label className="business-form__label" htmlFor="business-category">
                Business category
              </label>
              <select
                id="business-category"
                className="business-form__control"
                value={values.businessCategory}
                onChange={(e) => setValues((p) => ({ ...p, businessCategory: e.target.value }))}
              >
                {BUSINESS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="business-form__label" htmlFor="guest-capacity">
                Guest or client capacity
              </label>
              <input
                id="guest-capacity"
                type="number"
                min="1"
                className="business-form__control"
                placeholder="e.g., 24"
                value={values.guestCapacity}
                onChange={(e) => setValues((p) => ({ ...p, guestCapacity: e.target.value }))}
              />
            </div>
          </div>

          <hr className="business-form__divider" />

          <div className="business-form__field">
            <label className="business-form__label" htmlFor="summary-description">
              What you offer
            </label>
            <textarea
              id="summary-description"
              className="business-form__control"
              placeholder="Describe your services, spaces, and guest experience..."
              value={values.summaryDescription}
              onChange={(e) => setValues((p) => ({ ...p, summaryDescription: e.target.value }))}
            />
          </div>

          <div style={{ marginTop: 18 }}>
            <span className="business-form__label">Select key offerings</span>
            <div className="business-form__row" style={{ marginTop: 8 }}>
              {OFFERING_OPTIONS.map((opt) => (
                <label key={opt} className="business-form__checkbox-row business-form__card" style={{ padding: 12 }}>
                  <input
                    type="checkbox"
                    checked={values.offerings.includes(opt)}
                    onChange={() => toggleOffering(opt)}
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </div>

          <hr className="business-form__divider" />

          <div className="business-form__row">
            <div>
              <label className="business-form__label" htmlFor="operating-hours">
                Operating hours
              </label>
              <input
                id="operating-hours"
                type="text"
                className="business-form__control"
                placeholder="e.g., Mon–Sun, 09:00 – 21:00"
                value={values.operatingHours}
                onChange={(e) => setValues((p) => ({ ...p, operatingHours: e.target.value }))}
              />
            </div>

            <div>
              <label className="business-form__label" htmlFor="website-url">
                Website URL
              </label>
              <input
                id="website-url"
                type="url"
                className="business-form__control"
                placeholder="https://example.com"
                value={values.websiteUrl}
                onChange={(e) => setValues((p) => ({ ...p, websiteUrl: e.target.value }))}
              />
            </div>
          </div>

          <InfoMessage>
            Listing details help showcase your house once verification is approved.
          </InfoMessage>
        </form>
      )}
    </OnboardingLayout>
  )
}

export default ListingDetailsPage
