import { useEffect } from 'react'
import { X } from 'lucide-react'
import './HelpModal.css'

const HELP_COPY = {
  'about-you': {
    title: 'About you',
    description:
      'Enter the personal details of the primary account holder managing this business verification.',
    tips: [
      'Use your legal name as it appears on government-issued identification.',
      'Provide a direct email and phone number where compliance updates can reach you.',
    ],
  },
  'business-details': {
    title: 'Business details',
    description:
      'We verify every registered entity against official national registries to protect marketplace trust.',
    tips: [
      'Select the country or jurisdiction where your business is legally incorporated.',
      'For India, enter your CIN, LLPIN, or GSTIN and list MCA or GST Council as the issuing authority.',
      'For the UK, provide your 8-digit Companies House registration number.',
    ],
  },
  'business-ownership': {
    title: 'Business ownership',
    description:
      'Regulators require disclosure of the legal entity structure and any beneficial owners holding 25% or more equity or control.',
    tips: [
      'Include all directors or ultimate beneficial owners.',
      'Ensure ownership percentages accurately reflect your shareholding register.',
    ],
  },
  'business-representative': {
    title: 'Business representative',
    description:
      'Designate an authorized signatory or executive who is empowered to act on behalf of the business.',
    tips: [
      'If you are the authorized representative, toggle "Use my profile info" to pre-fill details.',
      'Government ID details must match the document uploaded in the next step.',
    ],
  },
  'additional-verification': {
    title: 'Additional verification',
    description:
      'Add your operating business locations and upload supporting verification documents (PDF, JPG, or PNG up to 10MB).',
    tips: [
      'At least one primary business location and one verification document are required before submission.',
      'Accepted documents include Certificate of Incorporation, Passport/National ID, and recent utility bills.',
    ],
  },
  'listing-details': {
    title: 'Listing details (Optional)',
    description:
      'Share what your business offers so customers understand your house, services, and capacity.',
    tips: ['You may skip or refine this section at any time before publishing.'],
  },
  'account-details': {
    title: 'Account details (Optional)',
    description:
      'Configure settlement currency, payout bank account details, and standard trading/cancellation terms.',
    tips: ['Ensure the account holder name matches your legal business entity or authorized owner.'],
  },
  'stand-out': {
    title: 'Make your listing stand out (Optional)',
    description:
      'Highlight trade licences, quality certificates, your brand story, and cover/gallery imagery.',
    tips: ['High-resolution JPG or PNG photos help your listing stand out once approved.'],
  },
  finish: {
    title: 'Finish up and publish',
    description:
      'Review every Part 1 and Part 2 section carefully, confirm the accuracy declaration, and submit your application for verification.',
    tips: [
      'Once submitted, an administrator will review your details and documents.',
      'If edits are requested, you can update and resubmit directly from this flow.',
    ],
  },
}

function HelpModal({ isOpen, stepId, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const copy = HELP_COPY[stepId] || HELP_COPY['business-details']

  return (
    <div className="help-modal__backdrop" role="dialog" aria-modal="true" aria-labelledby="help-modal-title">
      <div className="help-modal__panel">
        <div className="help-modal__header">
          <h2 id="help-modal-title">{copy.title} — Help</h2>
          <button type="button" className="help-modal__close" onClick={onClose} aria-label="Close help">
            <X size={18} />
          </button>
        </div>
        <p className="help-modal__desc">{copy.description}</p>
        <ul className="help-modal__list">
          {copy.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
        <div className="help-modal__footer">
          <button type="button" className="bottom-nav__continue" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  )
}

export default HelpModal
