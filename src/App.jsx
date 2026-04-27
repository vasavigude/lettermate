import { useEffect, useMemo, useState } from 'react'
import './App.css'

const categories = {
  Academic: [
    'Leave request',
    'Assignment extension',
    'Apology for absence',
    'Permission letter',
    'Recommendation request',
    'Project approval',
    'Attendance shortage request',
  ],
  Professional: [
    'Leave application',
    'Resignation letter',
    'Work from home request',
    'Salary request',
    'Meeting follow-up',
    'HR complaint',
    'Promotion request',
  ],
  Official: [
    'Bank request',
    'Refund request',
    'Complaint letter',
    'Address change request',
    'Document request',
    'Cancellation request',
    'Maintenance request',
  ],
  Personal: [
    'Apology message',
    'Thank-you message',
    'Invitation message',
    'Congratulations message',
    'Condolence message',
    'Birthday wish',
    'Relationship message',
  ],
}

const recipients = [
  'Professor',
  'Principal',
  'HOD',
  'Manager',
  'HR',
  'Bank officer',
  'Landlord',
  'Friend',
  'Family member',
]

const tones = ['Formal', 'Polite', 'Professional', 'Friendly', 'Apologetic', 'Confident']
const formats = ['Email', 'Formal letter', 'WhatsApp message']
const lengths = ['Short', 'Medium', 'Detailed']

const blankProfile = {
  name: '',
  role: '',
  id: '',
  organization: '',
  department: '',
  phone: '',
}

const initialForm = {
  category: 'Academic',
  type: 'Leave request',
  recipient: 'Professor',
  tone: 'Polite',
  format: 'Email',
  length: 'Medium',
  reason: '',
  date: '',
  extra: '',
}

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function sentenceForTone(tone) {
  const lines = {
    Formal: 'I request you to kindly consider this matter and grant the necessary approval.',
    Polite: 'I would be grateful if you could kindly consider my request.',
    Professional: 'I request your consideration and support regarding this matter.',
    Friendly: 'I hope you can understand the situation and consider my request.',
    Apologetic: 'I sincerely apologize for the inconvenience caused and request your kind consideration.',
    Confident: 'I believe this request is reasonable and would appreciate your approval.',
  }

  return lines[tone] || lines.Polite
}

function closingForTone(tone) {
  if (tone === 'Friendly') return 'Thank you'
  if (tone === 'Apologetic') return 'With sincere apologies'
  return 'Yours sincerely'
}

function createBody(form, profile) {
  const name = profile.name || 'Your Name'
  const roleLine = [profile.role, profile.department, profile.organization].filter(Boolean).join(', ')
  const idLine = profile.id ? `ID/Roll No: ${profile.id}` : ''
  const dateLine = form.date ? `The important date for this request is ${form.date}.` : ''
  const extraLine = form.extra ? `Additional details: ${form.extra}` : ''
  const reason = form.reason || 'the situation mentioned above'

  const base = [
    `I am ${name}${roleLine ? `, ${roleLine}` : ''}.`,
    `I am writing regarding ${form.type.toLowerCase()} for ${reason}.`,
    dateLine,
    extraLine,
    sentenceForTone(form.tone),
  ].filter(Boolean)

  if (form.length === 'Short') return base.slice(0, 3).join('\n\n')
  if (form.length === 'Detailed') {
    return [
      ...base,
      'I have tried to explain the situation clearly and respectfully, and I assure you that I will follow any instructions or next steps required from my side.',
      'Please let me know if any further information or document is needed.',
    ].join('\n\n')
  }

  return base.join('\n\n')
}

function generateDraft(form, profile) {
  const name = profile.name || 'Your Name'
  const subject = `${form.type} - ${form.category}`
  const body = createBody(form, profile)
  const signOff = `${closingForTone(form.tone)},\n${name}${profile.id ? `\n${profile.id}` : ''}${profile.phone ? `\n${profile.phone}` : ''}`

  if (form.format === 'WhatsApp message') {
    return `Hello ${form.recipient},\n\n${body}\n\n${closingForTone(form.tone)},\n${name}`
  }

  if (form.format === 'Formal letter') {
    return `Date: ${new Date().toLocaleDateString()}\n\nTo,\nThe ${form.recipient},\n${profile.organization || 'Organization Name'}\n\nSubject: ${subject}\n\nRespected ${form.recipient},\n\n${body}\n\n${signOff}`
  }

  return `Subject: ${subject}\n\nRespected ${form.recipient},\n\n${body}\n\n${signOff}`
}

function improveMessage(text, tone, recipient) {
  const clean = text.trim()

  if (!clean) {
    return 'Paste a rough message first. LetterMate will turn it into a clear, respectful version.'
  }

  const opener = recipient ? `Respected ${recipient},` : 'Hello,'
  const toneLine = {
    Formal: 'I would like to bring this matter to your attention in a respectful and clear manner.',
    Polite: 'I hope you are doing well. I wanted to explain this matter politely and clearly.',
    Professional: 'I am writing to communicate this matter in a clear and professional way.',
    Friendly: 'I hope you are doing well. I wanted to share this with you clearly.',
    Apologetic: 'I sincerely apologize for the inconvenience and would like to explain the situation.',
    Confident: 'I would like to explain this matter clearly and request your consideration.',
  }

  return `${opener}\n\n${toneLine[tone] || toneLine.Polite}\n\n${clean}\n\nI kindly request you to consider this and let me know the next steps.\n\nThank you.`
}

function App() {
  const [activeTab, setActiveTab] = useState('generate')
  const [profile, setProfile] = useState(() => readStorage('lettermate-profile', blankProfile))
  const [form, setForm] = useState(initialForm)
  const [drafts, setDrafts] = useState(() => readStorage('lettermate-drafts', []))
  const [generated, setGenerated] = useState('')
  const [roughText, setRoughText] = useState('')
  const [improvedText, setImprovedText] = useState('')
  const [copyStatus, setCopyStatus] = useState('')

  const categoryTypes = useMemo(() => categories[form.category] || [], [form.category])

  useEffect(() => {
    localStorage.setItem('lettermate-profile', JSON.stringify(profile))
  }, [profile])

  useEffect(() => {
    localStorage.setItem('lettermate-drafts', JSON.stringify(drafts))
  }, [drafts])

  function updateForm(field, value) {
    setForm((current) => {
      const next = { ...current, [field]: value }
      if (field === 'category') next.type = categories[value][0]
      return next
    })
  }

  function handleGenerate() {
    const draft = generateDraft(form, profile)
    setGenerated(draft)
    setCopyStatus('')
  }

  function saveDraft(content, source = 'Generated') {
    if (!content.trim()) return

    const nextDraft = {
      id: crypto.randomUUID(),
      title: `${source}: ${form.type}`,
      category: form.category,
      content,
      createdAt: new Date().toLocaleString(),
    }

    setDrafts((current) => [nextDraft, ...current].slice(0, 20))
  }

  async function copyText(content) {
    if (!content.trim()) return
    await navigator.clipboard.writeText(content)
    setCopyStatus('Copied')
    setTimeout(() => setCopyStatus(''), 1600)
  }

  function handleImprove() {
    setImprovedText(improveMessage(roughText, form.tone, form.recipient))
    setCopyStatus('')
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">AWS-ready project MVP</p>
          <h1>LetterMate</h1>
        </div>
        <p className="tagline">Fast letters, emails, replies, and polished messages from simple guided fields.</p>
      </header>

      <nav className="tabs" aria-label="LetterMate sections">
        <button className={activeTab === 'generate' ? 'active' : ''} onClick={() => setActiveTab('generate')}>
          Generate
        </button>
        <button className={activeTab === 'rewrite' ? 'active' : ''} onClick={() => setActiveTab('rewrite')}>
          Rewrite
        </button>
        <button className={activeTab === 'drafts' ? 'active' : ''} onClick={() => setActiveTab('drafts')}>
          Drafts
        </button>
        <button className={activeTab === 'profile' ? 'active' : ''} onClick={() => setActiveTab('profile')}>
          Profile
        </button>
      </nav>

      {activeTab === 'generate' && (
        <section className="workspace two-column">
          <form className="panel form-panel" onSubmit={(event) => event.preventDefault()}>
            <div className="panel-heading">
              <h2>Create a Draft</h2>
              <span>{form.format}</span>
            </div>

            <div className="form-grid">
              <label>
                Category
                <select value={form.category} onChange={(event) => updateForm('category', event.target.value)}>
                  {Object.keys(categories).map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>

              <label>
                Letter type
                <select value={form.type} onChange={(event) => updateForm('type', event.target.value)}>
                  {categoryTypes.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </label>

              <label>
                Recipient
                <select value={form.recipient} onChange={(event) => updateForm('recipient', event.target.value)}>
                  {recipients.map((recipient) => (
                    <option key={recipient}>{recipient}</option>
                  ))}
                </select>
              </label>

              <label>
                Tone
                <select value={form.tone} onChange={(event) => updateForm('tone', event.target.value)}>
                  {tones.map((tone) => (
                    <option key={tone}>{tone}</option>
                  ))}
                </select>
              </label>

              <label>
                Format
                <select value={form.format} onChange={(event) => updateForm('format', event.target.value)}>
                  {formats.map((format) => (
                    <option key={format}>{format}</option>
                  ))}
                </select>
              </label>

              <label>
                Length
                <select value={form.length} onChange={(event) => updateForm('length', event.target.value)}>
                  {lengths.map((length) => (
                    <option key={length}>{length}</option>
                  ))}
                </select>
              </label>
            </div>

            <label>
              Reason or purpose
              <textarea
                value={form.reason}
                onChange={(event) => updateForm('reason', event.target.value)}
                placeholder="Example: I was unwell and could not attend class yesterday."
              />
            </label>

            <div className="form-grid">
              <label>
                Date or deadline
                <input
                  value={form.date}
                  onChange={(event) => updateForm('date', event.target.value)}
                  placeholder="Example: 29 April 2026"
                />
              </label>

              <label>
                Extra detail
                <input
                  value={form.extra}
                  onChange={(event) => updateForm('extra', event.target.value)}
                  placeholder="Example: I can submit proof if needed."
                />
              </label>
            </div>

            <button className="primary-action" type="button" onClick={handleGenerate}>
              Generate Draft
            </button>
          </form>

          <section className="panel output-panel">
            <div className="panel-heading">
              <h2>Output</h2>
              <div className="action-row">
                <button type="button" onClick={() => copyText(generated)}>
                  Copy
                </button>
                <button type="button" onClick={() => saveDraft(generated)}>
                  Save
                </button>
              </div>
            </div>
            <pre>{generated || 'Fill the form and click Generate Draft. Your letter will appear here.'}</pre>
            {copyStatus && <p className="status">{copyStatus}</p>}
          </section>
        </section>
      )}

      {activeTab === 'rewrite' && (
        <section className="workspace two-column">
          <section className="panel">
            <div className="panel-heading">
              <h2>Improve Rough Text</h2>
              <span>{form.tone} tone</span>
            </div>
            <label>
              Rough message
              <textarea
                value={roughText}
                onChange={(event) => setRoughText(event.target.value)}
                placeholder="Example: sir i was absent yesterday please excuse me"
              />
            </label>
            <div className="form-grid">
              <label>
                Recipient
                <select value={form.recipient} onChange={(event) => updateForm('recipient', event.target.value)}>
                  {recipients.map((recipient) => (
                    <option key={recipient}>{recipient}</option>
                  ))}
                </select>
              </label>
              <label>
                Tone
                <select value={form.tone} onChange={(event) => updateForm('tone', event.target.value)}>
                  {tones.map((tone) => (
                    <option key={tone}>{tone}</option>
                  ))}
                </select>
              </label>
            </div>
            <button className="primary-action" type="button" onClick={handleImprove}>
              Improve Message
            </button>
          </section>

          <section className="panel output-panel">
            <div className="panel-heading">
              <h2>Improved Version</h2>
              <div className="action-row">
                <button type="button" onClick={() => copyText(improvedText)}>
                  Copy
                </button>
                <button type="button" onClick={() => saveDraft(improvedText, 'Improved')}>
                  Save
                </button>
              </div>
            </div>
            <pre>{improvedText || 'Paste a rough message and click Improve Message.'}</pre>
            {copyStatus && <p className="status">{copyStatus}</p>}
          </section>
        </section>
      )}

      {activeTab === 'drafts' && (
        <section className="workspace">
          <section className="panel">
            <div className="panel-heading">
              <h2>Saved Drafts</h2>
              <span>{drafts.length} saved</span>
            </div>

            <div className="draft-list">
              {drafts.length === 0 && <p className="empty">Saved drafts will appear here.</p>}
              {drafts.map((draft) => (
                <article className="draft-card" key={draft.id}>
                  <div>
                    <h3>{draft.title}</h3>
                    <p>{draft.createdAt}</p>
                  </div>
                  <pre>{draft.content}</pre>
                  <div className="action-row">
                    <button type="button" onClick={() => copyText(draft.content)}>
                      Copy
                    </button>
                    <button type="button" onClick={() => setDrafts((items) => items.filter((item) => item.id !== draft.id))}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </section>
      )}

      {activeTab === 'profile' && (
        <section className="workspace">
          <section className="panel">
            <div className="panel-heading">
              <h2>Autofill Profile</h2>
              <span>Saved on this browser</span>
            </div>
            <div className="form-grid profile-grid">
              {Object.keys(blankProfile).map((field) => (
                <label key={field}>
                  {field === 'id' ? 'ID or roll number' : field.charAt(0).toUpperCase() + field.slice(1)}
                  <input
                    value={profile[field]}
                    onChange={(event) => setProfile((current) => ({ ...current, [field]: event.target.value }))}
                    placeholder={field === 'organization' ? 'College, company, or office' : ''}
                  />
                </label>
              ))}
            </div>
            <p className="helper-text">
              These details are automatically added to generated drafts. They stay in your browser until you clear them.
            </p>
          </section>
        </section>
      )}
    </main>
  )
}

export default App
