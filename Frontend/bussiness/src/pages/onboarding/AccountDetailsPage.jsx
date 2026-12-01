import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import OnboardingLayout from '../../components/layout/OnboardingLayout'
import InfoMessage from '../../components/InfoMessage'
import { useRegistration } from '../../context/RegistrationContext'
import { extractApiError } from '../../services/api'
import { getAccountDetails, saveAccountDetails } from '../../services/businessService'
import { CURRENCIES } from '../../utils/countriesData'

const FORM_ID = 'account-details-form'

const INITIAL_VALUES = {
  settlementCurrency: 'INR',
  bankName: '',
  accountHolderName: '',
  accountNumberOrIban: '',
  routingOrIfscCode: '',
  paymentTerms: 'Net 15',
  cancellationPolicy: '',
  minimumBookingNotice: '24 hours',
  tradingTermsAccepted: false,
}

function AccountDetailsPage() {
  const { refreshStatus, showToast } = useRegistration()
  const navigate = useNavigate()
  const [values, setValues] = useState(INITIAL_VALUES)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await getAccountDetails()
        if (!active) return
        setValues({
          settlementCurrency: data.settlementCurrency || 'INR',
          bankName: data.bankName || '',
          accountHolderName: data.accountHolderName || '',
          accountNumberOrIban: data.accountNumberOrIban || '',
          routingOrIfscCode: data.routingOrIfscCode || '',
          paymentTerms: data.paymentTerms || 'Net 15',
          cancellationPolicy: data.cancellationPolicy || '',
          minimumBookingNotice: data.minimumBookingNotice || '24 hours',
          tradingTermsAccepted: Boolean(data.tradingTermsAccepted),
        })
      } catch (err) {
        if (active) showToast(extractApiError(err, 'Failed to load account details.').message, 'error')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [showToast])

  async function persist(saveAsDraft) {
    setSaving(true)
    try {
      await saveAccountDetails({ ...values, saveAsDraft })
      await refreshStatus()
      if (saveAsDraft) {
        showToast('Account & trading terms draft saved.', 'success')
      } else {
        showToast('Account details saved.', 'success')
        navigate('/stand-out')
      }
    } catch (err) {
      showToast(extractApiError(err, 'Could not save account details.').message, 'error')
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
      stepId="account-details"
      title="Account details"
      progressCurrent={2}
      progressTotal={4}
      estimatedTime="5 minutes"
      formId={FORM_ID}
      onSaveLater={() => persist(true)}
      saving={saving}
    >
      {loading ? (
        <p style={{ color: 'var(--text-soft)' }}>Loading account and trading terms...</p>
      ) : (
        <form id={FORM_ID} className="business-form" onSubmit={handleSubmit} noValidate>
          <div className="business-form__alert" style={{ marginBottom: 22 }}>
            <strong>Optional section:</strong> Configure payout and trading terms, or{' '}
            <button
              type="button"
              className="bottom-nav__link"
              style={{ fontSize: 14, padding: 0 }}
              onClick={() => navigate('/stand-out')}
            >
              skip to Make your listing stand out
            </button>
            .
          </div>

          <div className="business-form__row">
            <div>
              <label className="business-form__label" htmlFor="settlement-currency">
                Settlement currency
              </label>
              <select
                id="settlement-currency"
                className="business-form__control"
                value={values.settlementCurrency}
                onChange={(e) => setValues((p) => ({ ...p, settlementCurrency: e.target.value }))}
              >
                {CURRENCIES.map((cur) => (
                  <option key={cur} value={cur}>
                    {cur}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="business-form__label" htmlFor="bank-name">
                Bank name
              </label>
              <input
                id="bank-name"
                type="text"
                className="business-form__control"
                placeholder="e.g., HDFC Bank"
                value={values.bankName}
                onChange={(e) => setValues((p) => ({ ...p, bankName: e.target.value }))}
              />
            </div>
          </div>

          <div className="business-form__row" style={{ marginTop: 18 }}>
            <div>
              <label className="business-form__label" htmlFor="account-holder">
                Account holder name
              </label>
              <input
                id="account-holder"
                type="text"
                className="business-form__control"
                placeholder="Registered business name"
                value={values.accountHolderName}
                onChange={(e) => setValues((p) => ({ ...p, accountHolderName: e.target.value }))}
              />
            </div>

            <div>
              <label className="business-form__label" htmlFor="account-number">
                Account number / IBAN
              </label>
              <input
                id="account-number"
                type="text"
                className="business-form__control"
                placeholder="Account number or IBAN"
                value={values.accountNumberOrIban}
                onChange={(e) => setValues((p) => ({ ...p, accountNumberOrIban: e.target.value }))}
              />
            </div>
          </div>

          <div className="business-form__row" style={{ marginTop: 18 }}>
            <div>
              <label className="business-form__label" htmlFor="routing-code">
                IFSC / SWIFT / Routing code
              </label>
              <input
                id="routing-code"
                type="text"
                className="business-form__control"
                placeholder="e.g., HDFC0001234"
                value={values.routingOrIfscCode}
                onChange={(e) => setValues((p) => ({ ...p, routingOrIfscCode: e.target.value }))}
              />
            </div>

            <div>
              <label className="business-form__label" htmlFor="payment-terms">
                Trading / Payment terms
              </label>
              <select
                id="payment-terms"
                className="business-form__control"
                value={values.paymentTerms}
                onChange={(e) => setValues((p) => ({ ...p, paymentTerms: e.target.value }))}
              >
                <option value="Immediate on booking">Immediate on booking</option>
                <option value="Net 7">Net 7 days</option>
                <option value="Net 15">Net 15 days</option>
                <option value="Net 30">Net 30 days</option>
              </select>
            </div>
          </div>

          <hr className="business-form__divider" />

          <div className="business-form__field">
            <label className="business-form__label" htmlFor="min-notice">
              Minimum notice period
            </label>
            <input
              id="min-notice"
              type="text"
              className="business-form__control"
              placeholder="e.g., 24 hours"
              value={values.minimumBookingNotice}
              onChange={(e) => setValues((p) => ({ ...p, minimumBookingNotice: e.target.value }))}
            />
          </div>

          <div className="business-form__field" style={{ marginTop: 18 }}>
            <label className="business-form__label" htmlFor="cancellation-policy">
              Cancellation &amp; refund terms
            </label>
            <textarea
              id="cancellation-policy"
              className="business-form__control"
              placeholder="Specify refund windows, deposits, and rescheduling policy..."
              value={values.cancellationPolicy}
              onChange={(e) => setValues((p) => ({ ...p, cancellationPolicy: e.target.value }))}
            />
          </div>

          <div className="business-form__card" style={{ marginTop: 18 }}>
            <label className="business-form__checkbox-row">
              <input
                type="checkbox"
                checked={values.tradingTermsAccepted}
                onChange={(e) => setValues((p) => ({ ...p, tradingTermsAccepted: e.target.checked }))}
              />
              <span>I agree to the standard marketplace settlement and trading terms.</span>
            </label>
          </div>

          <InfoMessage>
            Bank details are used exclusively for verified partner payouts.
          </InfoMessage>
        </form>
      )}
    </OnboardingLayout>
  )
}

export default AccountDetailsPage
