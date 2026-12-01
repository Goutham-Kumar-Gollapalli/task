import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2 } from 'lucide-react'
import OnboardingLayout from '../../components/layout/OnboardingLayout'
import InfoMessage from '../../components/InfoMessage'
import { useRegistration } from '../../context/RegistrationContext'
import { extractApiError } from '../../services/api'
import { getOwnership, saveOwnership } from '../../services/businessService'
import {
  ENTITY_TYPES,
  IDENTITY_DOCUMENT_TYPES,
  OWNERSHIP_STRUCTURES,
} from '../../utils/countriesData'

const FORM_ID = 'business-ownership-form'

function createEmptyOwner() {
  return {
    fullName: '',
    roleOrTitle: '',
    ownershipPercentage: '',
    dateOfBirth: '',
    nationality: '',
    email: '',
    idDocumentType: IDENTITY_DOCUMENT_TYPES[0],
    idDocumentNumber: '',
  }
}

const INITIAL_VALUES = {
  legalEntityName: '',
  tradingName: '',
  entityType: ENTITY_TYPES[0],
  incorporationDate: '',
  ownershipStructure: OWNERSHIP_STRUCTURES[0],
  taxIdentificationNumber: '',
  beneficialOwners: [createEmptyOwner()],
}

function BusinessOwnershipPage() {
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
        const data = await getOwnership()
        if (!active) return
        setValues({
          legalEntityName: data.legalEntityName || '',
          tradingName: data.tradingName || '',
          entityType: data.entityType || ENTITY_TYPES[0],
          incorporationDate: data.incorporationDate || '',
          ownershipStructure: data.ownershipStructure || OWNERSHIP_STRUCTURES[0],
          taxIdentificationNumber: data.taxIdentificationNumber || '',
          beneficialOwners:
            data.beneficialOwners && data.beneficialOwners.length > 0
              ? data.beneficialOwners.map((o) => ({
                  id: o.id,
                  fullName: o.fullName || '',
                  roleOrTitle: o.roleOrTitle || '',
                  ownershipPercentage:
                    o.ownershipPercentage !== null && o.ownershipPercentage !== undefined
                      ? String(o.ownershipPercentage)
                      : '',
                  dateOfBirth: o.dateOfBirth || '',
                  nationality: o.nationality || '',
                  email: o.email || '',
                  idDocumentType: o.idDocumentType || IDENTITY_DOCUMENT_TYPES[0],
                  idDocumentNumber: o.idDocumentNumber || '',
                }))
              : [createEmptyOwner()],
        })
      } catch (err) {
        if (active) showToast(extractApiError(err, 'Failed to load ownership details.').message, 'error')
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

  function updateOwner(index, field, value) {
    setValues((prev) => {
      const nextOwners = prev.beneficialOwners.map((owner, idx) =>
        idx === index ? { ...owner, [field]: value } : owner
      )
      return { ...prev, beneficialOwners: nextOwners }
    })
    setErrors((prev) => {
      const key = `owner_${index}_${field}`
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  function addOwner() {
    setValues((prev) => ({
      ...prev,
      beneficialOwners: [...prev.beneficialOwners, createEmptyOwner()],
    }))
  }

  function removeOwner(index) {
    setValues((prev) => ({
      ...prev,
      beneficialOwners:
        prev.beneficialOwners.length > 1
          ? prev.beneficialOwners.filter((_, idx) => idx !== index)
          : prev.beneficialOwners,
    }))
  }

  function validate(v) {
    const next = {}
    if (!v.legalEntityName.trim()) next.legalEntityName = 'Legal business name is required.'
    if (!v.entityType.trim()) next.entityType = 'Entity type is required.'
    if (!v.ownershipStructure.trim()) next.ownershipStructure = 'Ownership structure is required.'
    v.beneficialOwners.forEach((owner, idx) => {
      if (!owner.fullName.trim()) {
        next[`owner_${idx}_fullName`] = 'Owner full name is required.'
      }
      if (owner.ownershipPercentage !== '') {
        const pct = Number(owner.ownershipPercentage)
        if (Number.isNaN(pct) || pct <= 0 || pct > 100) {
          next[`owner_${idx}_ownershipPercentage`] = 'Enter a percentage between 0.01 and 100.'
        }
      }
      if (owner.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(owner.email.trim())) {
        next[`owner_${idx}_email`] = 'Please enter a valid email address.'
      }
    })
    return next
  }

  async function persist(saveAsDraft) {
    setSaving(true)
    try {
      const cleanedOwners = values.beneficialOwners
        .filter((o) => o.fullName.trim().length > 0)
        .map((o) => ({
          id: o.id || null,
          fullName: o.fullName.trim(),
          roleOrTitle: o.roleOrTitle.trim() || null,
          ownershipPercentage: o.ownershipPercentage !== '' ? Number(o.ownershipPercentage) : null,
          dateOfBirth: o.dateOfBirth || null,
          nationality: o.nationality.trim() || null,
          email: o.email.trim() || null,
          idDocumentType: o.idDocumentType || null,
          idDocumentNumber: o.idDocumentNumber.trim() || null,
        }))

      await saveOwnership({
        legalEntityName: values.legalEntityName,
        tradingName: values.tradingName,
        entityType: values.entityType,
        incorporationDate: values.incorporationDate || null,
        ownershipStructure: values.ownershipStructure,
        taxIdentificationNumber: values.taxIdentificationNumber,
        beneficialOwners: cleanedOwners,
        saveAsDraft,
      })
      await refreshStatus()
      if (saveAsDraft) {
        showToast('Business ownership draft saved.', 'success')
      } else {
        showToast('Business ownership details saved.', 'success')
        navigate('/business-representative')
      }
    } catch (err) {
      const apiErr = extractApiError(err, 'Failed to save ownership details.')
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
      stepId="business-ownership"
      title="Business ownership"
      progressCurrent={3}
      progressTotal={5}
      estimatedTime="8 minutes"
      formId={FORM_ID}
      onSaveLater={() => persist(true)}
      saving={saving}
    >
      {loading ? (
        <p style={{ color: 'var(--text-soft)' }}>Loading ownership structure...</p>
      ) : (
        <form id={FORM_ID} className="business-form" onSubmit={handleSubmit} noValidate>
          <div className="business-form__field">
            <label className="business-form__label" htmlFor="legal-entity-name">
              Legal entity name
            </label>
            <input
              id="legal-entity-name"
              className={`business-form__control ${errors.legalEntityName ? 'is-invalid' : ''}`}
              type="text"
              placeholder="e.g., Niyutam Hospitality Pvt. Ltd."
              value={values.legalEntityName}
              onChange={(e) => updateField('legalEntityName', e.target.value)}
            />
            {errors.legalEntityName ? (
              <p className="business-form__error">{errors.legalEntityName}</p>
            ) : null}
          </div>

          <div className="business-form__row" style={{ marginTop: 18 }}>
            <div className="business-form__field">
              <label className="business-form__label" htmlFor="trading-name">
                Trading / DBA name (optional)
              </label>
              <input
                id="trading-name"
                className="business-form__control"
                type="text"
                placeholder="Public brand name"
                value={values.tradingName}
                onChange={(e) => updateField('tradingName', e.target.value)}
              />
            </div>

            <div className="business-form__field">
              <label className="business-form__label" htmlFor="entity-type">
                Legal entity type
              </label>
              <select
                id="entity-type"
                className={`business-form__control ${errors.entityType ? 'is-invalid' : ''}`}
                value={values.entityType}
                onChange={(e) => updateField('entityType', e.target.value)}
              >
                {ENTITY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.entityType ? <p className="business-form__error">{errors.entityType}</p> : null}
            </div>
          </div>

          <hr className="business-form__divider" />

          <div className="business-form__row">
            <div className="business-form__field">
              <label className="business-form__label" htmlFor="ownership-structure">
                Ownership structure
              </label>
              <select
                id="ownership-structure"
                className={`business-form__control ${errors.ownershipStructure ? 'is-invalid' : ''}`}
                value={values.ownershipStructure}
                onChange={(e) => updateField('ownershipStructure', e.target.value)}
              >
                {OWNERSHIP_STRUCTURES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="business-form__field">
              <label className="business-form__label" htmlFor="incorporation-date">
                Incorporation date
              </label>
              <input
                id="incorporation-date"
                className="business-form__control"
                type="date"
                value={values.incorporationDate}
                onChange={(e) => updateField('incorporationDate', e.target.value)}
              />
            </div>
          </div>

          <div className="business-form__field" style={{ marginTop: 18 }}>
            <label className="business-form__label" htmlFor="tax-id">
              Tax identification number (PAN / GSTIN / EIN / VAT)
            </label>
            <input
              id="tax-id"
              className="business-form__control"
              type="text"
              placeholder="e.g., AAACN1234F"
              value={values.taxIdentificationNumber}
              onChange={(e) => updateField('taxIdentificationNumber', e.target.value)}
            />
          </div>

          <hr className="business-form__divider" />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 className="business-form__section-title" style={{ margin: 0 }}>
              Beneficial owners &amp; directors
            </h2>
            <button type="button" className="business-form__secondary-btn" onClick={addOwner}>
              <Plus size={16} /> Add owner
            </button>
          </div>
          <InfoMessage>
            List every individual who owns 25% or more of the company or exercises significant control.
          </InfoMessage>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 18 }}>
            {values.beneficialOwners.map((owner, idx) => (
              <div key={idx} className="business-form__card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <strong style={{ fontSize: 14 }}>Owner #{idx + 1}</strong>
                  {values.beneficialOwners.length > 1 ? (
                    <button
                      type="button"
                      className="business-form__danger-btn"
                      onClick={() => removeOwner(idx)}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  ) : null}
                </div>

                <div className="business-form__row">
                  <div>
                    <label className="business-form__label" htmlFor={`owner-name-${idx}`}>
                      Full name
                    </label>
                    <input
                      id={`owner-name-${idx}`}
                      type="text"
                      className={`business-form__control ${errors[`owner_${idx}_fullName`] ? 'is-invalid' : ''}`}
                      placeholder="Legal full name"
                      value={owner.fullName}
                      onChange={(e) => updateOwner(idx, 'fullName', e.target.value)}
                    />
                    {errors[`owner_${idx}_fullName`] ? (
                      <p className="business-form__error">{errors[`owner_${idx}_fullName`]}</p>
                    ) : null}
                  </div>

                  <div>
                    <label className="business-form__label" htmlFor={`owner-pct-${idx}`}>
                      Ownership %
                    </label>
                    <input
                      id={`owner-pct-${idx}`}
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      className={`business-form__control ${
                        errors[`owner_${idx}_ownershipPercentage`] ? 'is-invalid' : ''
                      }`}
                      placeholder="e.g., 50"
                      value={owner.ownershipPercentage}
                      onChange={(e) => updateOwner(idx, 'ownershipPercentage', e.target.value)}
                    />
                    {errors[`owner_${idx}_ownershipPercentage`] ? (
                      <p className="business-form__error">{errors[`owner_${idx}_ownershipPercentage`]}</p>
                    ) : null}
                  </div>
                </div>

                <div className="business-form__row" style={{ marginTop: 14 }}>
                  <div>
                    <label className="business-form__label" htmlFor={`owner-role-${idx}`}>
                      Role or title
                    </label>
                    <input
                      id={`owner-role-${idx}`}
                      type="text"
                      className="business-form__control"
                      placeholder="e.g., Director / Partner"
                      value={owner.roleOrTitle}
                      onChange={(e) => updateOwner(idx, 'roleOrTitle', e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="business-form__label" htmlFor={`owner-email-${idx}`}>
                      Email
                    </label>
                    <input
                      id={`owner-email-${idx}`}
                      type="email"
                      className={`business-form__control ${errors[`owner_${idx}_email`] ? 'is-invalid' : ''}`}
                      placeholder="owner@company.com"
                      value={owner.email}
                      onChange={(e) => updateOwner(idx, 'email', e.target.value)}
                    />
                    {errors[`owner_${idx}_email`] ? (
                      <p className="business-form__error">{errors[`owner_${idx}_email`]}</p>
                    ) : null}
                  </div>
                </div>

                <div className="business-form__row" style={{ marginTop: 14 }}>
                  <div>
                    <label className="business-form__label" htmlFor={`owner-dob-${idx}`}>
                      Date of birth
                    </label>
                    <input
                      id={`owner-dob-${idx}`}
                      type="date"
                      className="business-form__control"
                      value={owner.dateOfBirth}
                      onChange={(e) => updateOwner(idx, 'dateOfBirth', e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="business-form__label" htmlFor={`owner-nat-${idx}`}>
                      Nationality
                    </label>
                    <input
                      id={`owner-nat-${idx}`}
                      type="text"
                      className="business-form__control"
                      placeholder="e.g., Indian"
                      value={owner.nationality}
                      onChange={(e) => updateOwner(idx, 'nationality', e.target.value)}
                    />
                  </div>
                </div>

                <div className="business-form__row" style={{ marginTop: 14 }}>
                  <div>
                    <label className="business-form__label" htmlFor={`owner-idtype-${idx}`}>
                      ID document type
                    </label>
                    <select
                      id={`owner-idtype-${idx}`}
                      className="business-form__control"
                      value={owner.idDocumentType}
                      onChange={(e) => updateOwner(idx, 'idDocumentType', e.target.value)}
                    >
                      {IDENTITY_DOCUMENT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="business-form__label" htmlFor={`owner-idnum-${idx}`}>
                      ID document number
                    </label>
                    <input
                      id={`owner-idnum-${idx}`}
                      type="text"
                      className="business-form__control"
                      placeholder="ID number"
                      value={owner.idDocumentNumber}
                      onChange={(e) => updateOwner(idx, 'idDocumentNumber', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </form>
      )}
    </OnboardingLayout>
  )
}

export default BusinessOwnershipPage
