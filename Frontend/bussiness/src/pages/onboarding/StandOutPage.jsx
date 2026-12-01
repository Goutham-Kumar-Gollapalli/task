import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, Image as ImageIcon, Plus, Trash2, Upload } from 'lucide-react'
import OnboardingLayout from '../../components/layout/OnboardingLayout'
import InfoMessage from '../../components/InfoMessage'
import DocumentPreviewModal from '../../components/modals/DocumentPreviewModal'
import { useRegistration } from '../../context/RegistrationContext'
import { extractApiError } from '../../services/api'
import {
  deleteDocument,
  getDocuments,
  getPresentation,
  savePresentation,
  uploadDocument,
} from '../../services/businessService'

const FORM_ID = 'stand-out-form'

function createEmptyCertificate() {
  return {
    certificateName: '',
    issuingBody: '',
    certificateNumber: '',
    issueDate: '',
    expiryDate: '',
  }
}

function StandOutPage() {
  const { refreshStatus, showToast } = useRegistration()
  const navigate = useNavigate()

  const [headline, setHeadline] = useState('')
  const [brandStory, setBrandStory] = useState('')
  const [highlights, setHighlights] = useState('')
  const [certificates, setCertificates] = useState([])
  const [photos, setPhotos] = useState([])
  const [photoCategory, setPhotoCategory] = useState('COVER_IMAGE')
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [previewDoc, setPreviewDoc] = useState(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [pres, docs] = await Promise.all([getPresentation(), getDocuments()])
        if (!active) return
        setHeadline(pres.headline || '')
        setBrandStory(pres.brandStory || '')
        setHighlights(pres.highlights || '')
        setCertificates(
          (pres.certificates || []).map((c) => ({
            id: c.id,
            certificateName: c.certificateName || '',
            issuingBody: c.issuingBody || '',
            certificateNumber: c.certificateNumber || '',
            issueDate: c.issueDate || '',
            expiryDate: c.expiryDate || '',
          }))
        )
        setPhotos(docs.filter((d) => d.category === 'COVER_IMAGE' || d.category === 'GALLERY_IMAGE'))
      } catch (err) {
        if (active) showToast(extractApiError(err, 'Failed to load presentation details.').message, 'error')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showToast])

  function updateCert(index, field, value) {
    setCertificates((prev) =>
      prev.map((cert, idx) => (idx === index ? { ...cert, [field]: value } : cert))
    )
  }

  async function handleUploadPhoto() {
    if (!selectedPhoto) {
      showToast('Select a JPG or PNG image first.', 'error')
      return
    }
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(selectedPhoto.type)) {
      showToast('Cover and gallery photos must be JPG or PNG images.', 'error')
      return
    }
    setUploadingPhoto(true)
    try {
      const uploaded = await uploadDocument(selectedPhoto, photoCategory, 'Presentation media')
      setPhotos((prev) => [uploaded, ...prev])
      setSelectedPhoto(null)
      const input = document.getElementById('photo-upload-input')
      if (input) input.value = ''
      showToast('Photo uploaded.', 'success')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to upload photo.').message, 'error')
    } finally {
      setUploadingPhoto(false)
    }
  }

  async function handleDeletePhoto(id) {
    try {
      await deleteDocument(id)
      setPhotos((prev) => prev.filter((p) => p.id !== id))
      showToast('Photo removed.', 'info')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to remove photo.').message, 'error')
    }
  }

  async function persist(saveAsDraft) {
    setSaving(true)
    try {
      const validCerts = certificates
        .filter((c) => c.certificateName.trim() && c.issuingBody.trim())
        .map((c) => ({
          id: c.id || null,
          certificateName: c.certificateName.trim(),
          issuingBody: c.issuingBody.trim(),
          certificateNumber: c.certificateNumber.trim() || null,
          issueDate: c.issueDate || null,
          expiryDate: c.expiryDate || null,
        }))

      await savePresentation({
        headline,
        brandStory,
        highlights,
        certificates: validCerts,
        saveAsDraft,
      })
      await refreshStatus()
      if (saveAsDraft) {
        showToast('Presentation draft saved.', 'success')
      } else {
        showToast('Presentation details saved.', 'success')
        navigate('/finish')
      }
    } catch (err) {
      showToast(extractApiError(err, 'Could not save presentation details.').message, 'error')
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
      stepId="stand-out"
      title="Make your listing stand out"
      progressCurrent={3}
      progressTotal={4}
      estimatedTime="5 minutes"
      formId={FORM_ID}
      onSaveLater={() => persist(true)}
      saving={saving}
    >
      {loading ? (
        <p style={{ color: 'var(--text-soft)' }}>Loading story, certificates, and photos...</p>
      ) : (
        <form id={FORM_ID} className="business-form" onSubmit={handleSubmit} noValidate>
          <div className="business-form__alert" style={{ marginBottom: 22 }}>
            <strong>Optional section:</strong> Add certificates, brand story, and photos, or{' '}
            <button
              type="button"
              className="bottom-nav__link"
              style={{ fontSize: 14, padding: 0 }}
              onClick={() => navigate('/finish')}
            >
              skip to Finish up and publish
            </button>
            .
          </div>

          <h2 className="business-form__section-title">Story &amp; highlights</h2>
          <div className="business-form__field">
            <label className="business-form__label" htmlFor="story-headline">
              Headline
            </label>
            <input
              id="story-headline"
              type="text"
              className="business-form__control"
              placeholder="e.g., Restored 1920s courtyard residence in Bengaluru"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
            />
          </div>

          <div className="business-form__field" style={{ marginTop: 18 }}>
            <label className="business-form__label" htmlFor="brand-story">
              Your story
            </label>
            <textarea
              id="brand-story"
              className="business-form__control"
              placeholder="Tell guests about your heritage, craftsmanship, and mission..."
              value={brandStory}
              onChange={(e) => setBrandStory(e.target.value)}
            />
          </div>

          <div className="business-form__field" style={{ marginTop: 18 }}>
            <label className="business-form__label" htmlFor="story-highlights">
              Key highlights
            </label>
            <input
              id="story-highlights"
              type="text"
              className="business-form__control"
              placeholder="e.g., Eco-certified, Private gardens, Heritage architecture"
              value={highlights}
              onChange={(e) => setHighlights(e.target.value)}
            />
          </div>

          <hr className="business-form__divider" />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 className="business-form__section-title" style={{ margin: 0 }}>
              Certificates and licences
            </h2>
            <button
              type="button"
              className="business-form__secondary-btn"
              onClick={() => setCertificates((p) => [...p, createEmptyCertificate()])}
            >
              <Plus size={16} /> Add certificate
            </button>
          </div>

          {certificates.length === 0 ? (
            <InfoMessage>No optional certificates or trade licences added yet.</InfoMessage>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {certificates.map((cert, idx) => (
                <div key={idx} className="business-form__card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <strong style={{ fontSize: 14 }}>Certificate #{idx + 1}</strong>
                    <button
                      type="button"
                      className="business-form__danger-btn"
                      onClick={() => setCertificates((p) => p.filter((_, i) => i !== idx))}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                  <div className="business-form__row">
                    <div>
                      <label className="business-form__label">Certificate / Licence name</label>
                      <input
                        type="text"
                        className="business-form__control"
                        placeholder="e.g., Hospitality Safety Licence"
                        value={cert.certificateName}
                        onChange={(e) => updateCert(idx, 'certificateName', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="business-form__label">Issuing authority</label>
                      <input
                        type="text"
                        className="business-form__control"
                        placeholder="e.g., Municipal Authority"
                        value={cert.issuingBody}
                        onChange={(e) => updateCert(idx, 'issuingBody', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="business-form__row" style={{ marginTop: 12 }}>
                    <div>
                      <label className="business-form__label">Certificate number</label>
                      <input
                        type="text"
                        className="business-form__control"
                        placeholder="Licence number"
                        value={cert.certificateNumber}
                        onChange={(e) => updateCert(idx, 'certificateNumber', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="business-form__label">Expiry date</label>
                      <input
                        type="date"
                        className="business-form__control"
                        value={cert.expiryDate}
                        onChange={(e) => updateCert(idx, 'expiryDate', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <hr className="business-form__divider" />

          <h2 className="business-form__section-title">Cover and photos</h2>
          <div className="business-form__card">
            <div className="business-form__row">
              <div>
                <label className="business-form__label" htmlFor="photo-category">
                  Photo type
                </label>
                <select
                  id="photo-category"
                  className="business-form__control"
                  value={photoCategory}
                  onChange={(e) => setPhotoCategory(e.target.value)}
                >
                  <option value="COVER_IMAGE">Cover image</option>
                  <option value="GALLERY_IMAGE">Gallery photo</option>
                </select>
              </div>
              <div>
                <label className="business-form__label" htmlFor="photo-upload-input">
                  Select image (JPG, PNG)
                </label>
                <input
                  id="photo-upload-input"
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  className="business-form__control"
                  style={{ paddingTop: 14, lineHeight: 'normal' }}
                  onChange={(e) => setSelectedPhoto(e.target.files?.[0] || null)}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
              <button
                type="button"
                className="business-form__secondary-btn"
                onClick={handleUploadPhoto}
                disabled={uploadingPhoto}
              >
                <Upload size={16} /> {uploadingPhoto ? 'Uploading...' : 'Upload photo'}
              </button>
            </div>
          </div>

          {photos.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="business-form__card"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <ImageIcon size={18} />
                    <div>
                      <strong style={{ fontSize: 14 }}>{photo.originalFilename}</strong>
                      <p style={{ color: 'var(--text-soft)', fontSize: 13 }}>
                        {photo.category === 'COVER_IMAGE' ? 'Cover Photo' : 'Gallery Photo'}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="business-form__secondary-btn"
                      style={{ height: 36, padding: '0 12px' }}
                      onClick={() => setPreviewDoc(photo)}
                    >
                      <Eye size={14} /> Preview
                    </button>
                    <button
                      type="button"
                      className="business-form__danger-btn"
                      onClick={() => handleDeletePhoto(photo.id)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </form>
      )}
      <DocumentPreviewModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </OnboardingLayout>
  )
}

export default StandOutPage
