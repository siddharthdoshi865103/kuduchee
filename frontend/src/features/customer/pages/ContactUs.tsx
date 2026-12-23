import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { SEO } from '../../../components/SEO';
import { Reveal } from '../../../components/ui/Motion';
import { siteService, type SiteSettingsData } from '../../../services/siteService';

export const ContactUs: React.FC = () => {
  const [siteSettings, setSiteSettings] = useState<SiteSettingsData | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    siteService.getSiteSettings().then(setSiteSettings).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error('Please fill in all required fields.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await siteService.submitContactInquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: message.trim(),
      });
      toast.success(res.detail || 'Thank you! Your message has been sent to Kuduchee Studio.');
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to submit inquiry. Please try WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="font-sans text-charcoal space-y-12 py-8 md:py-12 px-4 md:px-12 max-w-screen-xl mx-auto">
      <SEO
        title="Contact Kuduchee Studio (Kudu Chee) — Customer Support & Inquiry"
        description="Contact Kuduchee (Kudu Chee) Studio by Kaviz Creations Private Limited. Studio Phone: +91 9599652190, Email: info@kuduchee.in, Website: www.kuduchee.in, Ashram Road, Ahmedabad."
        canonicalUrl="https://kuduchee.in/contact"
      />
      
      {/* ─── PAGE HEADER ─── */}
      <Reveal className="border-b border-warm-gray pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-label block mb-1">Get In Touch</span>
          <h1 className="font-brand text-3xl md:text-5xl text-charcoal">Contact Kuduchee Studio</h1>
          <p className="text-xs md:text-sm text-mid-gray font-light mt-1.5">
            Have questions about our studio ceramics, bulk orders, or shipping? We're here to assist you.
          </p>
        </div>
        <img src="/logos/secondary-brass.png" alt="Kuduchee" className="hidden sm:block h-7 w-auto object-contain opacity-90 shrink-0" />
      </Reveal>

      <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* Left Column: Contact Cards & Info */}
        <div className="lg:col-span-5 space-y-5">
          <div className="card-luxury rounded-3xl overflow-hidden">
            {/* Soft Porcelain Header Strip */}
            <div className="bg-[#EFE8E2]/65 border-b border-warm-gray px-6 py-5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-white border border-[#C2B280]/50 shadow-xs flex items-center justify-center shrink-0">
                <img src="/logos/logomark-dark.png" alt="Kuduchee" className="w-6 h-6 object-contain" />
              </div>
              <div>
                <h3 className="font-brand text-xl text-charcoal">Kuduchee Studio</h3>
                <span className="text-[11px] text-mid-gray font-medium block">Kaviz Creations Pvt Ltd</span>
              </div>
            </div>

            <div className="p-6 space-y-4.5 text-xs">
              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-[#C2B280]/18 text-[#8E7B47] flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-charcoal block">Corporate Office &amp; Studio Location</span>
                  <span className="text-mid-gray leading-relaxed font-light block">
                    {siteSettings?.company_location || '510 A, Sun West Bank, Ashram Road, Ahmedabad, Gujarat 380009, India'}
                  </span>
                  <span className="inline-block text-[10px] font-mono font-bold text-[#8E7B47] bg-[#FAF8F5] border border-[#C2B280]/45 px-2.5 py-0.5 rounded-md mt-2">
                    GSTIN: 24AAICK1328G1ZT
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3.5 pt-1">
                <div className="w-8 h-8 rounded-xl bg-[#A8BC8F]/22 text-[#526A3E] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-charcoal block">Phone / WhatsApp</span>
                  <a href={`tel:${siteSettings?.contact_phone || '9599652190'}`} className="text-mid-gray hover:text-[#B36A2B] transition-colors font-mono">
                    +91 {siteSettings?.contact_phone || '9599652190'}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3.5 pt-1">
                <div className="w-8 h-8 rounded-xl bg-[#D69151]/18 text-[#B36A2B] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-charcoal block">Official Email Address</span>
                  <a href={`mailto:${siteSettings?.contact_email || 'info@kuduchee.in'}`} className="text-mid-gray hover:text-[#B36A2B] transition-colors font-mono">
                    {siteSettings?.contact_email || 'info@kuduchee.in'}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3.5 pt-1">
                <div className="w-8 h-8 rounded-xl bg-[#CEAA9D]/25 text-[#996555] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-charcoal block">Studio Hours</span>
                  <span className="text-mid-gray font-light">Monday – Saturday: 10:00 AM – 7:00 PM IST</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick WhatsApp Banner */}
          <a
            href="https://wa.me/919599652190?text=Hello%20Kuduchee%20Studio!%20I%20have%20an%20inquiry."
            target="_blank"
            rel="noopener noreferrer"
            className="bg-gradient-to-r from-[#EFF4E8] to-white border border-[#A8BC8F]/70 rounded-2xl p-5 flex items-center justify-between gap-4 text-charcoal hover:shadow-md hover:border-[#A8BC8F] transition-[box-shadow,border-color] shadow-2xs group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#A8BC8F] text-[#2D2D2D] flex items-center justify-center shrink-0 shadow-xs">
                <i className="fa-brands fa-whatsapp text-xl" />
              </div>
              <div>
                <span className="text-xs font-bold text-charcoal block">Instant WhatsApp Support</span>
                <span className="text-[11px] text-mid-gray">Chat directly with our studio representative</span>
              </div>
            </div>
            <span className="text-xs font-bold text-[#526A3E] group-hover:translate-x-1 transition-transform whitespace-nowrap">
              Chat →
            </span>
          </a>
        </div>

        {/* Right Column: Message Form */}
        <div className="lg:col-span-7 card-luxury rounded-3xl p-6 md:p-8 space-y-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#C2B280] via-[#D69151] to-[#CEAA9D]" />
          <div>
            <h3 className="font-brand text-2xl text-charcoal mb-1">Send Us a Message</h3>
            <p className="text-xs text-mid-gray font-light">Fill out the form below and we will get back to you within 24 hours.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="input-label">Full Name *</label>
                <input
                  type="text"
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="input-label">Email Address *</label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  required
                />
              </div>
            </div>

            <div>
              <label className="input-label">Phone Number</label>
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="input-label">Message *</label>
              <textarea
                rows={4}
                placeholder="How can we help you today?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="input-field resize-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-soft w-full flex items-center justify-center gap-2 shadow-md disabled:opacity-50 py-3.5 cursor-pointer"
            >
              {submitting ? (
                <span>Sending…</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Send Inquiry</span>
                </>
              )}
            </button>
          </form>
        </div>

      </div>

      {/* ─── GOOGLE MAPS EMBED OF SUN WEST BANK ASHRAM ROAD AHMEDABAD ─── */}
      <section className="space-y-4 pt-4">
        <div className="flex items-center justify-between border-b border-warm-gray/40 pb-3">
          <div>
            <span className="text-label block">Location &amp; Visit</span>
            <h2 className="font-brand text-2xl text-charcoal">Find Us at Sun West Bank, Ashram Road</h2>
          </div>
          <a
            href="https://maps.google.com/?q=Sun+Westbank+Ashram+Road+Ahmedabad"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-brass uppercase tracking-wider hover:underline"
          >
            Open in Google Maps ↗
          </a>
        </div>

        <div className="w-full h-80 md:h-96 rounded-2xl overflow-hidden border border-warm-gray/60 shadow-md bg-porcelain">
          <iframe
            title="Sun West Bank Ashram Road Ahmedabad Map"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3671.4925893245455!2d72.56942087592497!3d23.042371979159937!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e84897f1f9d3b%3A0xbca88d8b9d03cb47!2sSun%20Westbank!5e0!3m2!1sen!2sin!4v1711000000000!5m2!1sen!2sin"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

    </div>
  );
};

export default ContactUs;
