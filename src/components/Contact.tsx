import { useState, useRef, type ChangeEvent, type FormEvent } from 'react'
import { FaPaperPlane, FaEnvelope, FaMapMarkerAlt, FaPhone } from 'react-icons/fa'
import emailjs from '@emailjs/browser'
import { personalInfo, contactData } from '../data/portfolioData'
import './Contact.css'

/* ═══ EmailJS config ═══
   1. Sign up at https://www.emailjs.com (free: 200 emails/month)
   2. Create an Email Service (e.g. Gmail) → copy Service ID
   3. Create an Email Template with variables: {{from_name}}, {{from_email}}, {{subject}}, {{message}}
   4. Copy your Public Key from Account → API Keys
   5. Paste the three values below:
*/
const EMAILJS_SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID  ?? ''
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? ''
const EMAILJS_PUBLIC_KEY   = import.meta.env.VITE_EMAILJS_PUBLIC_KEY  ?? ''

interface FormData {
  name: string
  email: string
  subject: string
  message: string
}

export default function Contact() {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const formRef = useRef<HTMLFormElement>(null)

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    const { name: field, value } = e.target
    // Map EmailJS template field names back to our state keys
    const key = field === 'from_name' ? 'name'
              : field === 'from_email' ? 'email'
              : field as keyof FormData
    setFormData({ ...formData, [key]: value })
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!formRef.current) return

    setStatus('sending')

    try {
      await emailjs.sendForm(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        formRef.current,
        EMAILJS_PUBLIC_KEY,
      )
      setStatus('success')
      setFormData({ name: '', email: '', subject: '', message: '' })
      setTimeout(() => setStatus('idle'), 4000)
    } catch {
      setStatus('error')
      setTimeout(() => setStatus('idle'), 4000)
    }
  }

  return (
    <section id="contact" className="section contact-section">
      <h2 className="section-title">
        Get In <span>Touch</span>
      </h2>
      <p className="section-subtitle">Let's work together</p>

      <div className="contact-grid">
        <div className="contact-info">
          <h3 className="contact-info-title">{contactData.heading}</h3>
          <p className="contact-info-text">{contactData.text}</p>

          <div className="contact-details">
            <div className="contact-detail">
              <div className="contact-detail-icon">
                <FaEnvelope />
              </div>
              <div>
                <h4>Email</h4>
                <p>{personalInfo.email}</p>
              </div>
            </div>

            <div className="contact-detail">
              <div className="contact-detail-icon">
                <FaMapMarkerAlt />
              </div>
              <div>
                <h4>Location</h4>
                <p>{contactData.location}</p>
              </div>
            </div>

            <div className="contact-detail">
              <div className="contact-detail-icon">
                <FaPhone />
              </div>
              <div>
                <h4>Phone</h4>
                <p>{contactData.phone}</p>
              </div>
            </div>
          </div>
        </div>

        <form className="contact-form" ref={formRef} onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <input
                type="text"
                name="from_name"
                placeholder="Your Name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <input
                type="email"
                name="from_email"
                placeholder="Your Email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <input
              type="text"
              name="subject"
              placeholder="Subject"
              value={formData.subject}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <textarea
              name="message"
              placeholder="Your Message"
              rows={6}
              value={formData.message}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn-primary contact-btn" disabled={status === 'sending'}>
            <FaPaperPlane /> {status === 'sending' ? 'Sending...' : 'Send Message'}
          </button>

          {status === 'success' && (
            <p className="form-status success">Message sent successfully!</p>
          )}
          {status === 'error' && (
            <p className="form-status error">Failed to send. Please try again.</p>
          )}
        </form>
      </div>
    </section>
  )
}
