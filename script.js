const STORAGE_KEY = 'luna_medspa_demo_leads_v2'
const SETTINGS_KEY = 'luna_medspa_demo_settings_v2'

const leadForm = document.getElementById('leadForm')
const missedCallForm = document.getElementById('missedCallForm')
const leadTable = document.getElementById('leadTable')
const smsReply = document.getElementById('smsReply')
const staffNotice = document.getElementById('staffNotice')
const missedCallPreview = document.getElementById('missedCallPreview')
const clearLeads = document.getElementById('clearLeads')
const submitBtn = document.getElementById('submitBtn')
const bookNow = document.getElementById('bookNow')

const settingsForm = document.getElementById('settingsForm')
const leadWebhookUrlInput = document.getElementById('leadWebhookUrl')
const missedCallWebhookUrlInput = document.getElementById('missedCallWebhookUrl')
const mockModeInput = document.getElementById('mockMode')
const testWebhookBtn = document.getElementById('testWebhook')
const settingsStatus = document.getElementById('settingsStatus')

function getLeads() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
}

function setLeads(leads) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leads))
}

function getSettings() {
  return JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{"leadWebhookUrl":"","missedCallWebhookUrl":"","mockMode":true}')
}

function setSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

function setStatus(message, type = '') {
  settingsStatus.textContent = message
  settingsStatus.className = `status ${type}`.trim()
}

function renderSettings() {
  const settings = getSettings()
  leadWebhookUrlInput.value = settings.leadWebhookUrl || ''
  missedCallWebhookUrlInput.value = settings.missedCallWebhookUrl || ''
  mockModeInput.checked = settings.mockMode !== false
}

function formatTime(ts) {
  return new Date(ts).toLocaleString()
}

function renderLeads() {
  const leads = getLeads()
  if (!leads.length) {
    leadTable.innerHTML = `<tr><td colspan="7" style="color:#94a3b8">No leads yet.</td></tr>`
    return
  }

  leadTable.innerHTML = leads
    .map(
      (lead) => `
      <tr>
        <td>${formatTime(lead.createdAt)}</td>
        <td>${lead.name}</td>
        <td>${lead.phone}</td>
        <td>${lead.service}</td>
        <td>${lead.time}</td>
        <td>${lead.status}</td>
        <td>${lead.source || 'Web Form'}</td>
      </tr>`,
    )
    .join('')
}

function makeSms(lead) {
  return `Hi ${lead.name}, thanks for contacting Luna Aesthetics ✨\n\nWe got your request for ${lead.service}. A team member will text/call you shortly to lock in your ${lead.time.toLowerCase()} consultation.\n\nReply YES and we’ll prioritize your booking.`
}

function makeNotice(lead) {
  return `🚨 NEW LEAD - LUNA AESTHETICS\nName: ${lead.name}\nPhone: ${lead.phone}\nService: ${lead.service}\nPreferred: ${lead.time}\nNotes: ${lead.notes || 'N/A'}\n\nAction: Reply within 5 minutes.`
}

async function postWebhook(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error(`Webhook failed (${response.status})`)
  }

  return response
}

settingsForm.addEventListener('submit', (e) => {
  e.preventDefault()

  const settings = {
    leadWebhookUrl: leadWebhookUrlInput.value.trim(),
    missedCallWebhookUrl: missedCallWebhookUrlInput.value.trim(),
    mockMode: mockModeInput.checked,
  }

  setSettings(settings)
  setStatus('Settings saved.', 'ok')
})

testWebhookBtn.addEventListener('click', async () => {
  const settings = getSettings()
  if (settings.mockMode) {
    setStatus('Mock mode is ON. Toggle it off to send live webhook tests.', 'ok')
    return
  }

  if (!settings.leadWebhookUrl) {
    setStatus('Add a Lead Intake Webhook URL first.', 'error')
    return
  }

  try {
    await postWebhook(settings.leadWebhookUrl, {
      event: 'test_ping',
      source: 'spa_landing_demo',
      timestamp: new Date().toISOString(),
    })
    setStatus('Webhook test sent successfully.', 'ok')
  } catch (err) {
    setStatus(`Webhook test failed: ${err.message}`, 'error')
  }
})

leadForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  submitBtn.disabled = true
  submitBtn.textContent = 'Submitting...'

  const data = new FormData(leadForm)
  const lead = {
    name: data.get('name').toString().trim(),
    phone: data.get('phone').toString().trim(),
    service: data.get('service').toString(),
    time: data.get('time').toString(),
    notes: data.get('notes').toString().trim(),
    status: 'New',
    source: 'Web Form',
    createdAt: Date.now(),
  }

  const settings = getSettings()
  const leads = getLeads()
  leads.unshift(lead)
  setLeads(leads)
  renderLeads()

  smsReply.textContent = makeSms(lead)
  staffNotice.textContent = makeNotice(lead)

  try {
    if (!settings.mockMode && settings.leadWebhookUrl) {
      await postWebhook(settings.leadWebhookUrl, {
        event: 'new_lead',
        lead,
        generatedSms: makeSms(lead),
        generatedStaffNotice: makeNotice(lead),
        timestamp: new Date().toISOString(),
      })
      setStatus('Lead submitted and webhook triggered.', 'ok')
    } else {
      setStatus('Lead submitted in mock mode (no external webhook call).', 'ok')
    }
  } catch (err) {
    setStatus(`Lead saved, but webhook failed: ${err.message}`, 'error')
  }

  leadForm.reset()
  submitBtn.disabled = false
  submitBtn.textContent = 'Submit Lead'
})

missedCallForm.addEventListener('submit', async (e) => {
  e.preventDefault()

  const formData = new FormData(missedCallForm)
  const payload = {
    event: 'missed_call',
    callerName: formData.get('callerName').toString().trim(),
    callerPhone: formData.get('callerPhone').toString().trim(),
    service: formData.get('callerService').toString().trim(),
    calledAt: formData.get('calledAt').toString().trim(),
    timestamp: new Date().toISOString(),
  }

  const preview = `Hi ${payload.callerName}, this is Luna Aesthetics 💫\nSorry we missed your call.\nWe can help with ${payload.service}.\nReply 1 for today, 2 for tomorrow, or ask any question here.`
  missedCallPreview.textContent = preview

  const lead = {
    name: payload.callerName,
    phone: payload.callerPhone,
    service: payload.service,
    time: 'N/A',
    notes: `Missed call at ${payload.calledAt}`,
    status: 'Missed Call',
    source: 'Phone',
    createdAt: Date.now(),
  }

  const leads = getLeads()
  leads.unshift(lead)
  setLeads(leads)
  renderLeads()

  const settings = getSettings()
  try {
    if (!settings.mockMode && settings.missedCallWebhookUrl) {
      await postWebhook(settings.missedCallWebhookUrl, payload)
      setStatus('Missed-call webhook triggered.', 'ok')
    } else {
      setStatus('Missed-call test ran in mock mode (no webhook call).', 'ok')
    }
  } catch (err) {
    setStatus(`Missed-call workflow failed: ${err.message}`, 'error')
  }

  missedCallForm.reset()
})

clearLeads.addEventListener('click', () => {
  setLeads([])
  renderLeads()
  smsReply.textContent = 'No lead submitted yet.'
  staffNotice.textContent = 'No lead submitted yet.'
  missedCallPreview.textContent = 'No missed-call test triggered yet.'
  setStatus('Leads cleared.', 'ok')
})

bookNow.addEventListener('click', () => {
  document.getElementById('lead-form-section').scrollIntoView({ behavior: 'smooth' })
})

renderSettings()
renderLeads()
