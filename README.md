# spa-landing-demo

Client-ready med spa lead response demo.

Live page: https://frankaiagent5.github.io/spa-landing-demo/

## What it does

- Web lead intake form
- Instant SMS message generation
- Front-desk notification generation
- Missed-call workflow test
- Lead tracker table (local storage)
- Optional webhook delivery for live automation

## Connect to real automation

In **System Settings** on the page:

1. Add `Lead Intake Webhook URL`
2. (Optional) Add `Missed-Call Webhook URL`
3. Turn off `Mock Mode`
4. Click `Test Webhook`

Use Zapier/Make/n8n/custom backend endpoint.

## Lead webhook payload

```json
{
  "event": "new_lead",
  "lead": {
    "name": "Jane Doe",
    "phone": "(904) 555-1234",
    "service": "Botox",
    "time": "Afternoon",
    "notes": "...",
    "status": "New",
    "source": "Web Form",
    "createdAt": 1700000000000
  },
  "generatedSms": "...",
  "generatedStaffNotice": "...",
  "timestamp": "2026-02-22T00:00:00.000Z"
}
```

## Missed-call webhook payload

```json
{
  "event": "missed_call",
  "callerName": "John Smith",
  "callerPhone": "(904) 555-6789",
  "service": "Botox",
  "calledAt": "After hours",
  "timestamp": "2026-02-22T00:00:00.000Z"
}
```
