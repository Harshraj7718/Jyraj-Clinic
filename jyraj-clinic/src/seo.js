import { specialityPages } from './specialityData.js'
import { doctorPages } from './doctorData.js'
import { CONTACT, PHONE, EMAIL } from './data.js'
import { FAQ } from './faq.js'

export const SITE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SITE_URL) || 'https://jyrajclinic.com'
const OG = '/img/og.jpg'
const NAME = 'Jyraj Clinic'
const CLINIC_ID = SITE + '/#clinic'

const trim = (t, n = 158) => (t.length <= n ? t : t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…')
const abs = (p) => (p.startsWith('http') ? p : SITE + p)

const ADDRESS = { '@type': 'PostalAddress', streetAddress: 'Shop No. 13, Ground Floor, Tower Florence Plaza (Paramount Shopping Complex), Floraville, Sector 137', addressLocality: 'Noida', addressRegion: 'Uttar Pradesh', postalCode: '201305', addressCountry: 'IN' }

const clinicNode = () => ({
  '@type': ['MedicalClinic', 'LocalBusiness'],
  '@id': CLINIC_ID,
  name: NAME,
  alternateName: 'Jyraj Clinic Multi Speciality Clinic Noida',
  url: SITE + '/',
  logo: abs('/img/logo.png'),
  image: abs(OG),
  description: 'Multi speciality clinic in Sector 137, Noida for high-risk pregnancy care, fetal medicine, orthopaedics, joint replacement, sports medicine, physiotherapy and dietetics.',
  telephone: PHONE,
  email: EMAIL,
  priceRange: '₹₹',
  address: ADDRESS,
  geo: { '@type': 'GeoCoordinates', latitude: 28.5101167, longitude: 77.4028365 },
  hasMap: CONTACT.mapLink,
  areaServed: [{ '@type': 'City', name: 'Noida' }, { '@type': 'City', name: 'Greater Noida' }, { '@type': 'AdministrativeArea', name: 'Delhi NCR' }],
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '10:00', closes: '20:30' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: '10:00', closes: '13:30' },
  ],
  contactPoint: [
    { '@type': 'ContactPoint', telephone: PHONE, contactType: 'appointments', areaServed: 'IN', availableLanguage: ['en', 'hi'] },
    { '@type': 'ContactPoint', telephone: '+91-1204146049', contactType: 'emergency', areaServed: 'IN' },
  ],
  sameAs: CONTACT.social.map((s) => s[1]),
  medicalSpecialty: ['Obstetric', 'Gynecologic', 'Orthopedic', 'PhysicalTherapy', 'Dietetic', 'Surgical'],
  availableService: specialityPages.map((s) => ({ '@type': 'MedicalProcedure', name: s.title, url: SITE + '/speciality/' + s.slug })),
})

const crumbs = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
})

const faqNode = () => ({
  '@type': 'FAQPage',
  mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
})

const SPEC_DOC = { 'Dr. Jyoti Gupta': 'jyoti-gupta', 'Dr. Rajesh Prasad Gupta': 'rajesh-prasad-gupta', 'Dt. Anu Pandita': 'anu-pandita', 'Dr. Kashish Chaudhary': 'kashish-chaudhary' }
const MED_SPEC = { 'jyoti-gupta': ['Obstetric', 'Gynecologic'], 'rajesh-prasad-gupta': ['Orthopedic'], 'anu-pandita': ['Dietetic'], 'kashish-chaudhary': ['PhysicalTherapy'] }

export function allRoutes() {
  return ['/', '/about', '/speciality', ...specialityPages.map((s) => '/speciality/' + s.slug), ...doctorPages.map((d) => '/doctor/' + d.slug), '/contact', '/gallery']
}

export function getSeo(path) {
  let title, description, image = OG, graph = [], type = 'website'
  const home = [['Home', '/']]
  if (path === '/') {
    title = 'Jyraj Clinic – Multi Speciality Clinic in Sector 137, Noida'
    description = 'Jyraj Clinic, Sector 137 Noida: high-risk pregnancy and fetal medicine, orthopaedics, joint replacement, sports medicine, physiotherapy and dietitian. Book an appointment.'
    graph = [clinicNode(), { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: NAME, publisher: { '@id': CLINIC_ID }, inLanguage: 'en-IN' }, faqNode()]
  } else if (path === '/about') {
    title = 'About Jyraj Clinic – Top-rated Doctors in Noida'
    description = 'Jyraj Clinic is a trusted multi-speciality clinic in Sector 137, Noida offering personalized, ethical and high-quality care under one roof. Meet our mission and our specialists.'
    graph = [{ '@type': 'AboutPage', url: abs('/about'), name: 'About Jyraj Clinic', about: { '@id': CLINIC_ID } }, crumbs([...home, ['About us', '/about']])]
  } else if (path === '/speciality') {
    title = 'Specialities – Pregnancy, Orthopaedics, Physio & More | Jyraj Clinic Noida'
    description = 'Explore our specialities: high-risk pregnancy, fetal medicine, genetic counseling, arthroscopy, trauma, joint replacement, general surgery, physiotherapy and dietitian in Noida.'
    graph = [{ '@type': 'CollectionPage', url: abs('/speciality'), name: 'Specialities at Jyraj Clinic', about: { '@id': CLINIC_ID } }, crumbs([...home, ['Speciality', '/speciality']])]
  } else if (path.startsWith('/speciality/')) {
    const s = specialityPages.find((x) => x.slug === path.slice(12))
    if (s) {
      title = s.title + ' in Noida | Jyraj Clinic'
      const firstP = (s.blocks.find((b) => b.t === 'p') || {}).x || s.desc
      description = trim(s.desc + ' ' + firstP)
      graph = [
        { '@type': ['MedicalWebPage', 'WebPage'], url: abs(path), name: s.title, description: s.desc, about: { '@type': 'MedicalProcedure', name: s.title }, lastReviewed: undefined, isPartOf: { '@id': SITE + '/#website' } },
        { '@type': 'Service', name: s.title, serviceType: s.short, description: s.desc, provider: { '@id': CLINIC_ID }, areaServed: { '@type': 'City', name: 'Noida' }, url: abs(path) },
        crumbs([...home, ['Speciality', '/speciality'], [s.title, path]]),
      ]
    }
  } else if (path.startsWith('/doctor/')) {
    const d = doctorPages.find((x) => x.slug === path.slice(8))
    if (d) {
      title = d.name + ' – ' + d.role + ' in Noida | Jyraj Clinic'
      const firstP = (d.intro.find((b) => b.t === 'p') || {}).x || d.line
      description = trim(d.name + ', ' + d.role + ' at Jyraj Clinic, Noida. ' + firstP)
      image = d.img
      type = 'profile'
      graph = [
        { '@type': ['Physician', 'Person'], '@id': abs(path) + '#person', name: d.name, jobTitle: d.role, description: d.line, image: abs(d.img), url: abs(path), medicalSpecialty: MED_SPEC[d.slug], sameAs: d.slug === 'rajesh-prasad-gupta' ? CONTACT.social.map((x) => x[1]) : undefined, worksFor: { '@id': CLINIC_ID }, workLocation: { '@id': CLINIC_ID }, hasCredential: d.quals.map((q) => ({ '@type': 'EducationalOccupationalCredential', name: q })) },
        crumbs([...home, ['About us', '/about'], [d.name, path]]),
      ]
    }
  } else if (path === '/contact') {
    title = 'Contact & Book an Appointment | Jyraj Clinic, Sector 137 Noida'
    description = 'Call +91-9407618500, WhatsApp or visit Jyraj Clinic, Tower Florence Plaza, Sector 137, Noida. Open Mon–Sat 10 AM–8:30 PM, Sun 10 AM–1:30 PM. Book an appointment online.'
    graph = [{ '@type': 'ContactPage', url: abs('/contact'), name: 'Contact Jyraj Clinic', about: { '@id': CLINIC_ID } }, crumbs([...home, ['Contact', '/contact']])]
  } else if (path === '/gallery') {
    title = 'Gallery – Events & Media | Jyraj Clinic Noida'
    description = 'Photos from Jyraj Clinic and our doctors’ community and sports medicine events, including the 29th Junior National Sepak Takraw Championship.'
    graph = [{ '@type': 'ImageGallery', url: abs('/gallery'), name: 'Jyraj Clinic gallery' }, crumbs([...home, ['Gallery', '/gallery']])]
  }
  if (!title) { title = 'Jyraj Clinic – Multi Speciality Clinic in Noida'; description = 'Jyraj Clinic, Sector 137 Noida.' }
  const clean = JSON.parse(JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }))
  return { title, description, canonical: abs(path === '/' ? '/' : path), image: abs(image), type, jsonld: graph.length ? clean : null }
}

/** Browser: keep <head> in step with the current page. */
export function applyHead(path) {
  const m = getSeo(path)
  const set = (sel, attr, val, create) => {
    let el = document.head.querySelector(sel)
    if (!el && create) { el = create(); document.head.appendChild(el) }
    if (el) el.setAttribute(attr, val)
  }
  const meta = (key, val, by = 'name') => set(`meta[${by}="${key}"]`, 'content', val, () => { const e = document.createElement('meta'); e.setAttribute(by, key); return e })
  document.title = m.title
  meta('description', m.description)
  set('link[rel="canonical"]', 'href', m.canonical, () => { const e = document.createElement('link'); e.rel = 'canonical'; return e })
  meta('og:title', m.title, 'property'); meta('og:description', m.description, 'property'); meta('og:url', m.canonical, 'property')
  meta('og:image', m.image, 'property'); meta('og:type', m.type, 'property')
  meta('twitter:title', m.title); meta('twitter:description', m.description); meta('twitter:image', m.image)
  let ld = document.getElementById('ld-json')
  if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'ld-json'; document.head.appendChild(ld) }
  ld.textContent = m.jsonld ? JSON.stringify(m.jsonld) : ''
}
