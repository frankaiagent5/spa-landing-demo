const leadForm = document.getElementById('leadForm')
const leadTable = document.getElementById('leadTable')
const smsReply = document.getElementById('smsReply')
const staffNotice = document.getElementById('staffNotice')
const clearLeads = document.getElementById('clearLeads')
const bookNow = document.getElementById('bookNow')

const STORAGE_KEY = 'luna_medspa_demo_leads'

function getLeads() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
}

function setLeads(leads) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leads))
}

function renderLeads() {
  const leads = getLeads()
  if (!leads.length) {
    leadTable.innerHTML = `<tr><td colspan="6" style="color:#94a3b8">No leads yet.</td></tr>`
    return
  }

  leadTable.innerHTML = leads
    .map(
      (lead) => `
      <tr>
        <td>${new Date(lead.createdAt).toLocaleString()}</td>
        <td>${lead.name}</td>
        <td>${lead.phone}</td>
        <td>${lead.service}</td>
        <td>${lead.time}</td>
        <td>${lead.status}</td>
      </tr>
    `,
    )
    .join('')
}

function makeSms(lead) {
  return `Hi ${lead.name}, thanks for contacting Luna Aesthetics ✨\n\nWe got your request for ${lead.service}. A team member will text/call you shortly to lock in your ${lead.time.toLowerCase()} consultation.\n\nReply YES and we’ll prioritize your booking.`
}

function makeNotice(lead) {
  return `🚨 NEW LEAD - LUNA AESTHETICS\nName: ${lead.name}\nPhone: ${lead.phone}\nService: ${lead.service}\nPreferred: ${lead.time}\nNotes: ${lead.notes || 'N/A'}\n\nAction: Reply within 5 minutes.`
}

leadForm.addEventListener('submit', (e) => {
  e.preventDefault()
  const data = new FormData(leadForm)
  const lead = {
    name: data.get('name').toString().trim(),
    phone: data.get('phone').toString().trim(),
    service: data.get('service').toString(),
    time: data.get('time').toString(),
    notes: data.get('notes').toString().trim(),
    status: 'New',
    createdAt: Date.now(),
  }

  const leads = getLeads()
  leads.unshift(lead)
  setLeads(leads)
  renderLeads()

  smsReply.textContent = makeSms(lead)
  staffNotice.textContent = makeNotice(lead)
  leadForm.reset()
})

clearLeads.addEventListener('click', () => {
  setLeads([])
  renderLeads()
  smsReply.textContent = 'No lead submitted yet.'
  staffNotice.textContent = 'No lead submitted yet.'
})

bookNow.addEventListener('click', () => {
  document.getElementById('lead-form-section').scrollIntoView({ behavior: 'smooth' })
})

renderLeads()
