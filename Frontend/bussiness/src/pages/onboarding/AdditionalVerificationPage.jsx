import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, FileText, MapPin, Plus, Trash2, Upload } from 'lucide-react'
import OnboardingLayout from '../../components/layout/OnboardingLayout'
import InfoMessage from '../../components/InfoMessage'
import DocumentPreviewModal from '../../components/modals/DocumentPreviewModal'
import { useRegistration } from '../../context/RegistrationContext'
import { extractApiError } from '../../services/api'
import {
  createLocation,
  deleteDocument,
  deleteLocation,
  getDocuments,
  getLocations,
  updateVerificationProgress,
  uploadDocument,
} from '../../services/businessService'
import {
  CITIES_BY_STATE,
  COUNTRIES,
  DOCUMENT_CATEGORIES,
  STATES_BY_COUNTRY,
} from '../../utils/countriesData'

const EMPTY_LOCATION = {
  locationName: '',
  locationType: 'HEADQUARTERS',
  country: 'India',
  stateProvince: 'Karnataka',
  city: 'Bengaluru',
  streetAddress: '',
  postalCode: '',
  phoneNumber: '',
  primaryLocation: true,
}

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
const MAX_BYTES = 10 * 1024 * 1024

function AdditionalVerificationPage() {
  const { refreshStatus, showToast } = useRegistration()
  const navigate = useNavigate()

  const [locations, setLocations] = useState([])
  const [locForm, setLocForm] = useState(EMPTY_LOCATION)
  const [locErrors, setLocErrors] = useState({})
  const [savingLocation, setSavingLocation] = useState(false)

  const [documents, setDocuments] = useState([])
  const [docCategory, setDocCategory] = useState('REGISTRATION_CERTIFICATE')
  const [docNotes, setDocNotes] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploadingDoc, setUploadingDoc] = useState(false)
  const [previewDoc, setPreviewDoc] = useState(null)

  const [loading, setLoading] = useState(true)
  const [advancing, setAdvancing] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [locs, docs] = await Promise.all([getLocations(), getDocuments()])
        if (!active) return
        setLocations(locs)
        setDocuments(docs)
      } catch (err) {
        if (active) showToast(extractApiError(err, 'Failed to load locations and documents.').message, 'error')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showToast])

  const stateOptions = STATES_BY_COUNTRY[locForm.country] || []
  const cityOptions = CITIES_BY_STATE[locForm.stateProvince] || []

  function handleCountryChange(country) {
    const nextStates = STATES_BY_COUNTRY[country] || []
    const nextState = nextStates[0] || ''
    const nextCities = CITIES_BY_STATE[nextState] || []
    setLocForm((prev) => ({
      ...prev,
      country,
      stateProvince: nextState,
      city: nextCities[0] || '',
    }))
  }

  function handleStateChange(stateProvince) {
    const nextCities = CITIES_BY_STATE[stateProvince] || []
    setLocForm((prev) => ({
      ...prev,
      stateProvince,
      city: nextCities[0] || '',
    }))
  }

  async function handleAddLocation(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!locForm.locationName.trim()) nextErrors.locationName = 'Location name is required.'
    if (!locForm.country.trim()) nextErrors.country = 'Country is required.'
    if (!locForm.city.trim()) nextErrors.city = 'City is required.'
    if (!locForm.streetAddress.trim()) nextErrors.streetAddress = 'Street address is required.'
    if (!locForm.postalCode.trim()) nextErrors.postalCode = 'Postal code is required.'
    setLocErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSavingLocation(true)
    try {
      await createLocation(locForm)
      const updated = await getLocations()
      setLocations(updated)
      setLocForm({ ...EMPTY_LOCATION, primaryLocation: false })
      await refreshStatus()
      showToast('Business location added.', 'success')
    } catch (err) {
      const apiErr = extractApiError(err, 'Could not add business location.')
      setLocErrors(apiErr.fieldErrors || {})
      showToast(apiErr.message, 'error')
    } finally {
      setSavingLocation(false)
    }
  }

  async function handleDeleteLocation(id) {
    try {
      await deleteLocation(id)
      setLocations((prev) => prev.filter((item) => item.id !== id))
      showToast('Business location removed.', 'info')
    } catch (err) {
      showToast(extractApiError(err, 'Could not delete location.').message, 'error')
    }
  }

  async function handleUploadDocument(event) {
    event.preventDefault()
    if (!selectedFile) {
      showToast('Please choose a PDF, JPG, or PNG file to upload.', 'error')
      return
    }
    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      showToast('Only PDF, JPG, and PNG files are allowed.', 'error')
      return
    }
    if (selectedFile.size > MAX_BYTES) {
      showToast('File size must not exceed 10MB.', 'error')
      return
    }

    setUploadingDoc(true)
    try {
      const created = await uploadDocument(selectedFile, docCategory, docNotes)
      setDocuments((prev) => [created, ...prev])
      setSelectedFile(null)
      setDocNotes('')
      const fileInput = document.getElementById('doc-file-input')
      if (fileInput) fileInput.value = ''
      await refreshStatus()
      showToast('Document uploaded securely.', 'success')
    } catch (err) {
      showToast(extractApiError(err, 'Document upload failed.').message, 'error')
    } finally {
      setUploadingDoc(false)
    }
  }

  async function handleDeleteDocument(id) {
    try {
      await deleteDocument(id)
      setDocuments((prev) => prev.filter((doc) => doc.id !== id))
      showToast('Document removed.', 'info')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to remove document.').message, 'error')
    }
  }

  async function handleSaveLater() {
    await updateVerificationProgress('additional-verification')
    await refreshStatus()
    showToast('Progress saved. You can finish anytime.', 'success')
  }

  async function handleContinue() {
    if (locations.length === 0) {
      showToast('Please add at least one business location before continuing.', 'error')
      return
    }
    if (documents.length === 0) {
      showToast('Please upload at least one verification document before continuing.', 'error')
      return
    }
    setAdvancing(true)
    try {
      await updateVerificationProgress('listing-details', 'additional-verification')
      await refreshStatus()
      showToast('Additional verification completed.', 'success')
      navigate('/listing-details')
    } catch (err) {
      showToast(extractApiError(err, 'Could not complete step.').message, 'error')
    } finally {
      setAdvancing(false)
    }
  }

  return (
    <OnboardingLayout
      stepId="additional-verification"
      title="Additional verification"
      progressCurrent={5}
      progressTotal={5}
      estimatedTime="7 minutes"
      onSaveLater={handleSaveLater}
      onContinueClick={handleContinue}
      saving={advancing}
    >
      {loading ? (
        <p style={{ color: 'var(--text-soft)' }}>Loading locations and documents...</p>
      ) : (
        <div className="business-form">
          <h2 className="business-form__section-title">Business locations</h2>
          <InfoMessage>
            Provide your headquarters and any operating branches or properties.
          </InfoMessage>

          {locations.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
              {locations.map((loc) => (
                <div
                  key={loc.id}
                  className="business-form__card"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <MapPin size={15} />
                      <strong>{loc.locationName}</strong>
                      <span className="status-badge">{loc.locationType}</span>
                      {loc.primaryLocation ? <span className="status-badge">Primary</span> : null}
                    </div>
                    <p style={{ marginTop: 6, color: 'var(--text-soft)', fontSize: 14 }}>
                      {loc.streetAddress}, {loc.city}
                      {loc.stateProvince ? `, ${loc.stateProvince}` : ''}, {loc.country} — {loc.postalCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="business-form__danger-btn"
                    onClick={() => handleDeleteLocation(loc.id)}
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <form onSubmit={handleAddLocation} className="business-form__card" style={{ marginTop: 16 }} noValidate>
            <strong style={{ display: 'block', fontSize: 14, marginBottom: 14 }}>
              Add a business location
            </strong>
            <div className="business-form__row">
              <div>
                <label className="business-form__label" htmlFor="loc-name">
                  Location name
                </label>
                <input
                  id="loc-name"
                  type="text"
                  className={`business-form__control ${locErrors.locationName ? 'is-invalid' : ''}`}
                  placeholder="e.g., Bengaluru Head Office"
                  value={locForm.locationName}
                  onChange={(e) => setLocForm((p) => ({ ...p, locationName: e.target.value }))}
                />
                {locErrors.locationName ? <p className="business-form__error">{locErrors.locationName}</p> : null}
              </div>

              <div>
                <label className="business-form__label" htmlFor="loc-type">
                  Location type
                </label>
                <select
                  id="loc-type"
                  className="business-form__control"
                  value={locForm.locationType}
                  onChange={(e) => setLocForm((p) => ({ ...p, locationType: e.target.value }))}
                >
                  <option value="HEADQUARTERS">Headquarters</option>
                  <option value="BRANCH">Branch Office</option>
                  <option value="PROPERTY">Hospitality Property</option>
                  <option value="WAREHOUSE">Warehouse / Operations</option>
                </select>
              </div>
            </div>

            <div className="business-form__row" style={{ marginTop: 14 }}>
              <div>
                <label className="business-form__label" htmlFor="loc-country">
                  Country/region
                </label>
                <select
                  id="loc-country"
                  className="business-form__control"
                  value={locForm.country}
                  onChange={(e) => handleCountryChange(e.target.value)}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="business-form__label" htmlFor="loc-state">
                  State / Province
                </label>
                {stateOptions.length > 0 ? (
                  <select
                    id="loc-state"
                    className="business-form__control"
                    value={locForm.stateProvince}
                    onChange={(e) => handleStateChange(e.target.value)}
                  >
                    {stateOptions.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="loc-state"
                    type="text"
                    className="business-form__control"
                    placeholder="State or province"
                    value={locForm.stateProvince}
                    onChange={(e) => handleStateChange(e.target.value)}
                  />
                )}
              </div>
            </div>

            <div className="business-form__row" style={{ marginTop: 14 }}>
              <div>
                <label className="business-form__label" htmlFor="loc-city">
                  City
                </label>
                {cityOptions.length > 0 ? (
                  <select
                    id="loc-city"
                    className={`business-form__control ${locErrors.city ? 'is-invalid' : ''}`}
                    value={locForm.city}
                    onChange={(e) => setLocForm((p) => ({ ...p, city: e.target.value }))}
                  >
                    {cityOptions.map((ct) => (
                      <option key={ct} value={ct}>
                        {ct}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="loc-city"
                    type="text"
                    className={`business-form__control ${locErrors.city ? 'is-invalid' : ''}`}
                    placeholder="City"
                    value={locForm.city}
                    onChange={(e) => setLocForm((p) => ({ ...p, city: e.target.value }))}
                  />
                )}
                {locErrors.city ? <p className="business-form__error">{locErrors.city}</p> : null}
              </div>

              <div>
                <label className="business-form__label" htmlFor="loc-postal">
                  Postal code
                </label>
                <input
                  id="loc-postal"
                  type="text"
                  className={`business-form__control ${locErrors.postalCode ? 'is-invalid' : ''}`}
                  placeholder="Postal / ZIP code"
                  value={locForm.postalCode}
                  onChange={(e) => setLocForm((p) => ({ ...p, postalCode: e.target.value }))}
                />
                {locErrors.postalCode ? <p className="business-form__error">{locErrors.postalCode}</p> : null}
              </div>
            </div>

            <div className="business-form__row" style={{ marginTop: 14 }}>
              <div>
                <label className="business-form__label" htmlFor="loc-street">
                  Street address
                </label>
                <input
                  id="loc-street"
                  type="text"
                  className={`business-form__control ${locErrors.streetAddress ? 'is-invalid' : ''}`}
                  placeholder="Street address"
                  value={locForm.streetAddress}
                  onChange={(e) => setLocForm((p) => ({ ...p, streetAddress: e.target.value }))}
                />
                {locErrors.streetAddress ? (
                  <p className="business-form__error">{locErrors.streetAddress}</p>
                ) : null}
              </div>

              <div>
                <label className="business-form__label" htmlFor="loc-phone">
                  Location phone (optional)
                </label>
                <input
                  id="loc-phone"
                  type="tel"
                  className="business-form__control"
                  placeholder="+91 80 1234 5678"
                  value={locForm.phoneNumber}
                  onChange={(e) => setLocForm((p) => ({ ...p, phoneNumber: e.target.value }))}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, flexWrap: 'wrap', gap: 12 }}>
              <label className="business-form__checkbox-row">
                <input
                  type="checkbox"
                  checked={locForm.primaryLocation}
                  onChange={(e) => setLocForm((p) => ({ ...p, primaryLocation: e.target.checked }))}
                />
                <span>Set as primary business location</span>
              </label>

              <button type="submit" className="business-form__secondary-btn" disabled={savingLocation}>
                <Plus size={16} /> {savingLocation ? 'Adding...' : 'Add location'}
              </button>
            </div>
          </form>

          <hr className="business-form__divider" />

          <h2 className="business-form__section-title">Verification documents</h2>
          <InfoMessage>
            Upload official PDF, JPG, or PNG files (max 10MB each). Stored privately for reviewer access only.
          </InfoMessage>

          <form onSubmit={handleUploadDocument} className="business-form__card" style={{ marginTop: 16 }}>
            <div className="business-form__row">
              <div>
                <label className="business-form__label" htmlFor="doc-category">
                  Document type
                </label>
                <select
                  id="doc-category"
                  className="business-form__control"
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value)}
                >
                  {DOCUMENT_CATEGORIES.filter((c) => !c.value.endsWith('_IMAGE')).map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="business-form__label" htmlFor="doc-file-input">
                  Select file (PDF, JPG, PNG)
                </label>
                <input
                  id="doc-file-input"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="business-form__control"
                  style={{ paddingTop: 14, lineHeight: 'normal' }}
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </div>
            </div>

            <div style={{ marginTop: 14 }}>
              <label className="business-form__label" htmlFor="doc-notes">
                Notes (optional)
              </label>
              <input
                id="doc-notes"
                type="text"
                className="business-form__control"
                placeholder="e.g., Certificate issued 2024"
                value={docNotes}
                onChange={(e) => setDocNotes(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button type="submit" className="business-form__secondary-btn" disabled={uploadingDoc}>
                <Upload size={16} /> {uploadingDoc ? 'Uploading...' : 'Upload document'}
              </button>
            </div>
          </form>

          {documents.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="business-form__card"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <FileText size={18} />
                    <div>
                      <strong style={{ fontSize: 14 }}>{doc.originalFilename}</strong>
                      <p style={{ color: 'var(--text-soft)', fontSize: 13 }}>
                        {doc.category.replace(/_/g, ' ')} • {(doc.fileSize / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="business-form__secondary-btn"
                      style={{ height: 36, padding: '0 12px' }}
                      onClick={() => setPreviewDoc(doc)}
                    >
                      <Eye size={14} /> Preview
                    </button>
                    <button
                      type="button"
                      className="business-form__danger-btn"
                      onClick={() => handleDeleteDocument(doc.id)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      )}

      <DocumentPreviewModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </OnboardingLayout>
  )
}

export default AdditionalVerificationPage
