import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import OnboardingLayout from '../components/layout/OnboardingLayout'
import BusinessDetailsForm from '../components/BusinessDetailsForm'
import { useRegistration } from '../context/RegistrationContext'
import { extractApiError } from '../services/api'
import { getBusinessDetails, saveBusinessDetails } from '../services/businessService'

const FORM_ID = 'business-details-form'

const INITIAL_VALUES = {
  country: 'India',
  registrationNumber: '',
  issuingAuthority: '',
}

function BusinessDetailsPage() {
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
        const data = await getBusinessDetails()
        if (!active) return
        setValues({
          country: data.country || 'India',
          registrationNumber: data.registrationNumber || '',
          issuingAuthority: data.issuingAuthority || '',
        })
      } catch (err) {
        if (active) showToast(extractApiError(err, 'Failed to load business details.').message, 'error')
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
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  function validate(nextValues) {
    const nextErrors = {}
    if (!nextValues.country.trim()) {
      nextErrors.country = 'Country or region is required.'
    }
    if (!nextValues.registrationNumber.trim()) {
      nextErrors.registrationNumber = 'Business registration number is required.'
    }
    if (!nextValues.issuingAuthority.trim()) {
      nextErrors.issuingAuthority = 'Issuing authority is required.'
    }
    return nextErrors
  }

  async function persist(saveAsDraft) {
    setSaving(true)
    try {
      await saveBusinessDetails({ ...values, saveAsDraft })
      await refreshStatus()
      if (saveAsDraft) {
        showToast('Business details draft saved.', 'success')
      } else {
        showToast('Business details saved.', 'success')
        navigate('/business-ownership')
      }
    } catch (err) {
      const apiErr = extractApiError(err, 'Failed to save business details.')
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
    if (Object.keys(nextErrors).length > 0) {
      const focusId = nextErrors.country
        ? 'country'
        : nextErrors.registrationNumber
          ? 'registration-number'
          : 'issuing-authority'
      document.getElementById(focusId)?.focus()
      return
    }
    persist(false)
  }

  return (
    <OnboardingLayout
      stepId="business-details"
      title="Business details"
      progressCurrent={2}
      progressTotal={5}
      estimatedTime="10 minutes"
      formId={FORM_ID}
      onSaveLater={() => persist(true)}
      saving={saving}
    >
      {loading ? (
        <p style={{ color: 'var(--text-soft)' }}>Loading business details...</p>
      ) : (
        <BusinessDetailsForm
          id={FORM_ID}
          values={values}
          errors={errors}
          onChange={updateField}
          onSubmit={handleSubmit}
        />
      )}
    </OnboardingLayout>
  )
}

export default BusinessDetailsPage
