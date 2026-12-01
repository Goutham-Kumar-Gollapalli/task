import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import OnboardingLayout from '../../components/layout/OnboardingLayout'
import DocumentPreviewModal from '../../components/modals/DocumentPreviewModal'
import { useRegistration } from '../../context/RegistrationContext'
import { extractApiError } from '../../services/api'
import { getApplicationSummary, submitApplication } from '../../services/businessService'

const FORM_ID = 'finish-submit-form'

function SummarySection({ title, editPath, locked, children }) {
  return (
    <div className="business-form__card" style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h3 style={{ fontFamily: 'var(--serif)', fontSize: 20, fontWeight: 500 }}>{title}</h3>
        {!locked ? (
          <Link
            to={editPath}
            style={{ color: 'var(--text)', fontSize: 14, fontWeight: 500, textUnderlineOffset: 3 }}
          >
            Edit
          </Link>
        ) : null}
      </div>
      {children}
    </div>
  )
}

function KeyValue({ label, value }) {
  return (
    <div style={{ marginBottom: 6, fontSize: 14 }}>
      <span style={{ color: 'var(--text-soft)' }}>{label}: </span>
      <span style={{ color: 'var(--text)', fontWeight: 500 }}>{value || 'Not provided'}</span>
    </div>
  )
}

function FinishPublishPage() {
  const { refreshStatus, showToast } = useRegistration()
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [declarationName, setDeclarationName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [previewDoc, setPreviewDoc] = useState(null)

  useEffect(() => {
    let active = true
    getApplicationSummary()
      .then((data) => {
        if (!active) return
        setSummary(data)
        setTermsAccepted(Boolean(data.verification?.termsAccepted))
        setDeclarationName(
          data.verification?.declarationName || data.applicant?.fullName || ''
        )
      })
      .catch((err) => {
        if (active) showToast(extractApiError(err, 'Failed to load application preview.').message, 'error')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [showToast])

  const status = summary?.verification?.status
  const isLocked = status === 'SUBMITTED' || status === 'UNDER_REVIEW' || status === 'APPROVED'

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitError('')
    if (!termsAccepted) {
      setSubmitError('Please confirm that all submitted information is accurate.')
      return
    }
    if (!declarationName.trim()) {
      setSubmitError('Please enter your full name as the authorized signatory.')
      return
    }

    setSubmitting(true)
    try {
      const updated = await submitApplication({
        termsAccepted: true,
        declarationName: declarationName.trim(),
      })
      setSummary(updated)
      await refreshStatus()
      showToast('Application submitted for verification!', 'success')
    } catch (err) {
      const { message } = extractApiError(err, 'Unable to submit application.')
      setSubmitError(message)
      showToast(message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <OnboardingLayout
      stepId="finish"
      title="Finish up and publish"
      progressCurrent={4}
      progressTotal={4}
      estimatedTime="3 minutes"
      formId={isLocked ? undefined : FORM_ID}
      continueLabel={isLocked ? `Status: ${status.replace('_', ' ')}` : 'Send for verification'}
      hideSaveLater
      saving={submitting}
      onContinueClick={isLocked ? () => {} : undefined}
    >
      {loading || !summary ? (
        <p style={{ color: 'var(--text-soft)' }}>Loading complete application preview...</p>
      ) : (
        <div className="business-form">
          {status === 'APPROVED' ? (
            <div className="business-form__alert business-form__alert--success" style={{ marginBottom: 20 }}>
              <strong>Verification approved!</strong> Your business has been verified and approved by{' '}
              {summary.verification.reviewedByEmail}.
              {summary.verification.adminRemarks ? ` Remarks: ${summary.verification.adminRemarks}` : ''}
            </div>
          ) : null}

          {status === 'SUBMITTED' || status === 'UNDER_REVIEW' ? (
            <div className="business-form__alert business-form__alert--warning" style={{ marginBottom: 20 }}>
              <strong>Application {status.replace('_', ' ').toLowerCase()}:</strong> Submitted on{' '}
              {summary.verification.submittedAt
                ? new Date(summary.verification.submittedAt).toLocaleString()
                : 'recently'}
              . Our compliance team is reviewing your submission.
            </div>
          ) : null}

          <SummarySection title="About you" editPath="/about-you" locked={isLocked}>
            <KeyValue
              label="Name"
              value={`${summary.profile?.firstName || ''} ${summary.profile?.lastName || ''}`.trim()}
            />
            <KeyValue label="Email" value={summary.profile?.email} />
            <KeyValue label="Phone" value={summary.profile?.phoneNumber} />
            <KeyValue label="Role" value={summary.profile?.jobTitle} />
            <KeyValue
              label="Address"
              value={
                summary.profile?.streetAddress
                  ? `${summary.profile.streetAddress}, ${summary.profile.city || ''} ${summary.profile.postalCode || ''}, ${summary.profile.country || ''}`
                  : ''
              }
            />
          </SummarySection>

          <SummarySection title="Business details" editPath="/business-details" locked={isLocked}>
            <KeyValue label="Country/region" value={summary.businessDetails?.country} />
            <KeyValue label="Business registration number" value={summary.businessDetails?.registrationNumber} />
            <KeyValue label="Issuing authority" value={summary.businessDetails?.issuingAuthority} />
          </SummarySection>

          <SummarySection title="Business ownership" editPath="/business-ownership" locked={isLocked}>
            <KeyValue label="Legal entity name" value={summary.ownership?.legalEntityName} />
            <KeyValue label="Entity type" value={summary.ownership?.entityType} />
            <KeyValue label="Ownership structure" value={summary.ownership?.ownershipStructure} />
            <KeyValue label="Tax ID" value={summary.ownership?.taxIdentificationNumber} />
            <KeyValue
              label="Beneficial owners"
              value={
                summary.ownership?.beneficialOwners?.length
                  ? summary.ownership.beneficialOwners
                      .map((o) => `${o.fullName}${o.ownershipPercentage ? ` (${o.ownershipPercentage}%)` : ''}`)
                      .join(', ')
                  : 'None added'
              }
            />
          </SummarySection>

          <SummarySection title="Business representative" editPath="/business-representative" locked={isLocked}>
            <KeyValue label="Full name" value={summary.representative?.fullName} />
            <KeyValue label="Email" value={summary.representative?.email} />
            <KeyValue label="Phone" value={summary.representative?.phoneNumber} />
            <KeyValue
              label="Identity document"
              value={
                summary.representative?.identityDocumentType
                  ? `${summary.representative.identityDocumentType} (${summary.representative.identityDocumentNumber || 'N/A'})`
                  : ''
              }
            />
          </SummarySection>

          <SummarySection
            title="Locations & documents"
            editPath="/additional-verification"
            locked={isLocked}
          >
            <KeyValue
              label="Locations"
              value={
                summary.locations?.length
                  ? summary.locations.map((l) => `${l.locationName} (${l.city}, ${l.country})`).join(' • ')
                  : 'None added'
              }
            />
            <div style={{ marginTop: 8 }}>
              <span style={{ fontSize: 14, color: 'var(--text-soft)' }}>Uploaded documents:</span>
              {summary.documents?.length ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                  {summary.documents.map((doc) => (
                    <div
                      key={doc.id}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 14 }}
                    >
                      <span>
                        {doc.originalFilename} ({doc.category.replace(/_/g, ' ')})
                      </span>
                      <button
                        type="button"
                        className="business-form__secondary-btn"
                        style={{ height: 30, padding: '0 10px', fontSize: 12 }}
                        onClick={() => setPreviewDoc(doc)}
                      >
                        <Eye size={13} /> Preview
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <span style={{ fontSize: 14, marginLeft: 6 }}>None uploaded</span>
              )}
            </div>
          </SummarySection>

          <SummarySection title="Part 2: House presentation (Optional)" editPath="/listing-details" locked={isLocked}>
            <KeyValue label="Listing title" value={summary.listingDetails?.listingTitle} />
            <KeyValue label="Category" value={summary.listingDetails?.businessCategory} />
            <KeyValue label="Settlement currency" value={summary.accountDetails?.settlementCurrency} />
            <KeyValue label="Story headline" value={summary.presentation?.headline} />
            <KeyValue
              label="Certificates"
              value={
                summary.presentation?.certificates?.length
                  ? summary.presentation.certificates.map((c) => c.certificateName).join(', ')
                  : 'None added'
              }
            />
          </SummarySection>

          {!isLocked ? (
            <form id={FORM_ID} onSubmit={handleSubmit} className="business-form__card" noValidate>
              <h3 style={{ fontFamily: 'var(--serif)', fontSize: 20, fontWeight: 500, marginBottom: 12 }}>
                Declaration &amp; submission
              </h3>
              {submitError ? (
                <div className="business-form__alert business-form__alert--error" style={{ marginBottom: 14 }}>
                  {submitError}
                </div>
              ) : null}
              <div style={{ marginBottom: 14 }}>
                <label className="business-form__label" htmlFor="declaration-name">
                  Authorized signatory full name
                </label>
                <input
                  id="declaration-name"
                  type="text"
                  className="business-form__control"
                  placeholder="Enter your full legal name"
                  value={declarationName}
                  onChange={(e) => setDeclarationName(e.target.value)}
                />
              </div>
              <label className="business-form__checkbox-row">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                />
                <span>
                  I confirm that all business details, ownership disclosures, and uploaded documents are accurate and authentic.
                </span>
              </label>
            </form>
          ) : null}

          {summary.history?.length ? (
            <div className="business-form__card" style={{ marginTop: 16 }}>
              <h3 style={{ fontFamily: 'var(--serif)', fontSize: 20, fontWeight: 500, marginBottom: 12 }}>
                Verification timeline
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {summary.history.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      paddingBottom: 10,
                      borderBottom: '1px solid var(--line)',
                      fontSize: 13,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <strong>{item.toStatus.replace('_', ' ')}</strong>
                      <span style={{ color: 'var(--text-soft)' }}>
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p style={{ marginTop: 4, color: 'var(--text-soft)' }}>
                      {item.remarks} ({item.actorEmail})
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      )}

      <DocumentPreviewModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </OnboardingLayout>
  )
}

export default FinishPublishPage
