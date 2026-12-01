import { useCallback, useEffect, useState } from 'react'
import { Check, Eye, FileSearch, XCircle } from 'lucide-react'
import TopUtilityBar from '../../components/common/TopUtilityBar'
import DocumentPreviewModal from '../../components/modals/DocumentPreviewModal'
import { useRegistration } from '../../context/RegistrationContext'
import { extractApiError } from '../../services/api'
import {
  adminApproveApplication,
  adminGetApplication,
  adminListApplications,
  adminMarkUnderReview,
  adminRejectApplication,
} from '../../services/businessService'
import './AdminDashboardPage.css'

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
]

function AdminDashboardPage() {
  const { showToast } = useRegistration()
  const [statusFilter, setStatusFilter] = useState('')
  const [applications, setApplications] = useState([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loadingList, setLoadingList] = useState(true)

  const [selectedId, setSelectedId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [loadingDetail, setLoadingDetail] = useState(false)

  const [remarks, setRemarks] = useState('')
  const [acting, setActing] = useState(false)
  const [previewDoc, setPreviewDoc] = useState(null)

  const loadList = useCallback(async () => {
    try {
      const data = await adminListApplications(statusFilter, page, 15)
      setApplications(data.content || [])
      setTotalPages(data.totalPages || 0)
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load applications.').message, 'error')
    } finally {
      setLoadingList(false)
    }
  }, [statusFilter, page, showToast])

  useEffect(() => {
    let active = true
    adminListApplications(statusFilter, page, 15)
      .then((data) => {
        if (!active) return
        setApplications(data.content || [])
        setTotalPages(data.totalPages || 0)
      })
      .catch((err) => {
        if (active) showToast(extractApiError(err, 'Failed to load applications.').message, 'error')
      })
      .finally(() => {
        if (active) setLoadingList(false)
      })
    return () => {
      active = false
    }
  }, [statusFilter, page, showToast])

  async function selectApplication(appId) {
    setSelectedId(appId)
    setLoadingDetail(true)
    setRemarks('')
    try {
      const data = await adminGetApplication(appId)
      setDetail(data)
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load application details.').message, 'error')
    } finally {
      setLoadingDetail(false)
    }
  }

  async function handleAction(actionType) {
    if (!detail) return
    const appId = detail.verification.applicationId
    if (actionType === 'reject' && !remarks.trim()) {
      showToast('Please enter rejection remarks explaining what must be corrected.', 'error')
      return
    }

    setActing(true)
    try {
      let updated
      if (actionType === 'review') {
        updated = await adminMarkUnderReview(appId, remarks)
        showToast('Application marked as Under Review.', 'info')
      } else if (actionType === 'approve') {
        updated = await adminApproveApplication(appId, remarks)
        showToast('Application approved.', 'success')
      } else {
        updated = await adminRejectApplication(appId, remarks)
        showToast('Application rejected with remarks.', 'info')
      }
      setDetail(updated)
      setRemarks('')
      await loadList()
    } catch (err) {
      showToast(extractApiError(err, 'Action could not be completed.').message, 'error')
    } finally {
      setActing(false)
    }
  }

  const currentStatus = detail?.verification?.status
  const canReviewOrDecide = currentStatus === 'SUBMITTED' || currentStatus === 'UNDER_REVIEW'

  return (
    <div className="admin-page">
      <TopUtilityBar />
      <main className="admin-page__main">
        <div className="admin-page__header">
          <div>
            <h1>Verification review console</h1>
            <p style={{ marginTop: 6, color: 'var(--text-soft)', fontSize: 15 }}>
              Inspect submitted business registrations, documents, and compliance history.
            </p>
          </div>
          <div className="admin-page__filters">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value || 'ALL'}
                type="button"
                className={`admin-filter-btn ${statusFilter === f.value ? 'is-active' : ''}`}
                onClick={() => {
                  setStatusFilter(f.value)
                  setPage(0)
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="admin-grid">
          <section aria-label="Applications list">
            {loadingList ? (
              <p style={{ color: 'var(--text-soft)' }}>Loading applications...</p>
            ) : applications.length === 0 ? (
              <div className="business-form__card">
                <p style={{ color: 'var(--text-soft)' }}>No applications match this filter.</p>
              </div>
            ) : (
              <div className="admin-list">
                {applications.map((item) => (
                  <button
                    key={item.applicationId}
                    type="button"
                    className={`admin-list-item ${selectedId === item.applicationId ? 'is-selected' : ''}`}
                    onClick={() => selectApplication(item.applicationId)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: 15 }}>
                        {item.legalEntityName || item.applicantName}
                      </strong>
                      <span className={`status-badge status-badge--${item.status}`}>
                        {item.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p style={{ marginTop: 6, color: 'var(--text-soft)', fontSize: 13 }}>
                      {item.applicantEmail}
                    </p>
                    <p style={{ marginTop: 4, color: 'var(--text-muted)', fontSize: 12 }}>
                      {item.country || 'Country N/A'} • Reg #: {item.registrationNumber || 'Pending'}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {totalPages > 1 ? (
              <div style={{ display: 'flex', gap: 10, marginTop: 14, alignItems: 'center' }}>
                <button
                  type="button"
                  className="business-form__secondary-btn"
                  disabled={page === 0}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </button>
                <span style={{ fontSize: 13, color: 'var(--text-soft)' }}>
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  type="button"
                  className="business-form__secondary-btn"
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            ) : null}
          </section>

          <section className="admin-detail" aria-label="Application detail">
            {!selectedId ? (
              <p style={{ color: 'var(--text-soft)' }}>
                Select an application from the list to inspect its details, documents, and audit trail.
              </p>
            ) : loadingDetail || !detail ? (
              <p style={{ color: 'var(--text-soft)' }}>Loading application details...</p>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <h2>{detail.ownership?.legalEntityName || detail.applicant?.fullName}</h2>
                    <p style={{ color: 'var(--text-soft)', fontSize: 14, marginTop: 4 }}>
                      Application #{detail.verification.applicationId} • {detail.applicant?.email}
                    </p>
                  </div>
                  <span className={`status-badge status-badge--${currentStatus}`}>
                    {currentStatus.replace('_', ' ')}
                  </span>
                </div>

                <div className="admin-detail__section">
                  <h3>About applicant &amp; representative</h3>
                  <p style={{ fontSize: 14 }}>
                    <strong>Applicant:</strong> {detail.profile?.firstName} {detail.profile?.lastName} ({detail.profile?.phoneNumber || 'N/A'})
                  </p>
                  <p style={{ fontSize: 14, marginTop: 4 }}>
                    <strong>Representative:</strong> {detail.representative?.fullName || 'N/A'} —{' '}
                    {detail.representative?.identityDocumentType || 'ID'}: {detail.representative?.identityDocumentNumber || 'N/A'}
                  </p>
                </div>

                <div className="admin-detail__section">
                  <h3>Business details &amp; ownership</h3>
                  <p style={{ fontSize: 14 }}>
                    <strong>Country:</strong> {detail.businessDetails?.country || 'N/A'} •{' '}
                    <strong>Reg #:</strong> {detail.businessDetails?.registrationNumber || 'N/A'} •{' '}
                    <strong>Authority:</strong> {detail.businessDetails?.issuingAuthority || 'N/A'}
                  </p>
                  <p style={{ fontSize: 14, marginTop: 4 }}>
                    <strong>Entity Type:</strong> {detail.ownership?.entityType || 'N/A'} •{' '}
                    <strong>Tax ID:</strong> {detail.ownership?.taxIdentificationNumber || 'N/A'}
                  </p>
                  {detail.ownership?.beneficialOwners?.length ? (
                    <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 13, color: 'var(--text-soft)' }}>
                      {detail.ownership.beneficialOwners.map((o, idx) => (
                        <li key={idx}>
                          {o.fullName} — {o.roleOrTitle || 'Owner'} ({o.ownershipPercentage ?? '?'}%)
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>

                <div className="admin-detail__section">
                  <h3>Locations &amp; uploaded documents</h3>
                  {detail.locations?.map((loc) => (
                    <p key={loc.id} style={{ fontSize: 13, color: 'var(--text-soft)', marginBottom: 4 }}>
                      <strong>{loc.locationName}:</strong> {loc.streetAddress}, {loc.city}, {loc.country}
                    </p>
                  ))}
                  {detail.documents?.length ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                      {detail.documents.map((doc) => (
                        <div
                          key={doc.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '8px 12px',
                            border: '1px solid var(--line)',
                            borderRadius: 8,
                            fontSize: 13,
                          }}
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
                            <Eye size={13} /> Inspect
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ fontSize: 13, color: 'var(--text-soft)' }}>No documents uploaded.</p>
                  )}
                </div>

                {canReviewOrDecide ? (
                  <div className="admin-detail__section">
                    <h3>Review decision</h3>
                    <textarea
                      className="business-form__control"
                      placeholder="Enter verification notes or rejection remarks..."
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                    <div className="admin-detail__actions">
                      {currentStatus === 'SUBMITTED' ? (
                        <button
                          type="button"
                          className="business-form__secondary-btn"
                          disabled={acting}
                          onClick={() => handleAction('review')}
                        >
                          <FileSearch size={15} /> Mark Under Review
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="bottom-nav__continue"
                        style={{ height: 44 }}
                        disabled={acting}
                        onClick={() => handleAction('approve')}
                      >
                        <Check size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                        Approve
                      </button>
                      <button
                        type="button"
                        className="business-form__danger-btn"
                        style={{ height: 44, padding: '0 16px' }}
                        disabled={acting}
                        onClick={() => handleAction('reject')}
                      >
                        <XCircle size={15} /> Reject with remarks
                      </button>
                    </div>
                  </div>
                ) : null}

                {detail.history?.length ? (
                  <div className="admin-detail__section">
                    <h3>Audit history</h3>
                    {detail.history.map((h) => (
                      <div key={h.id} style={{ fontSize: 13, marginBottom: 8 }}>
                        <strong>{h.toStatus.replace('_', ' ')}</strong> •{' '}
                        <span style={{ color: 'var(--text-soft)' }}>
                          {new Date(h.createdAt).toLocaleString()} by {h.actorEmail}
                        </span>
                        {h.remarks ? (
                          <p style={{ color: 'var(--text-soft)', marginTop: 2 }}>{h.remarks}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </section>
        </div>
      </main>
      <DocumentPreviewModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  )
}

export default AdminDashboardPage
