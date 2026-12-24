<script setup>
/**
 * Contact — direct contact channels + message form.
 *
 * ── Form delivery ────────────────────────────────────────────────────────────
 * If VITE_FORMSPREE_ENDPOINT is set, the form posts JSON to that endpoint
 * (https://formspree.io/f/xxxxxxxx — see .env.example).
 * Otherwise it opens the visitor's mail app with a complete pre-filled email
 * addressed to contactDetails.email, so the form works with no backend.
 * The WhatsApp action also pre-fills the chat with the typed message.
 */
import { computed, nextTick, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Info,
  LoaderCircle,
  Mail,
  Send,
} from '@lucide/vue'
import { siGithub, siInstagram, siWhatsapp } from 'simple-icons'

import BrandIcon from './BrandIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { buildWhatsappUrl, contactDetails } from '@/data/socials'
import { useGsap } from '@/motion/useGsap'

const { t } = useI18n()
const root = ref(null)

useGsap(root, ({ gsap, root }) => {
  const info = root.querySelector('.contact__info')
  const notice = root.querySelector('.contact__notice')
  const channels = root.querySelectorAll('.channel')
  const list = root.querySelector('.channels')
  const card = root.querySelector('.contact__form-card')

  // clamp() keeps these reveals reachable on very tall viewports, where the
  // contact block sits inside the last 50% of the page and a plain "top 50%"
  // would fall past the maximum scroll position (see Footer.vue).

  // Callout wipes open from the left; channels slide in from alternating sides.
  if (notice && info) {
    gsap.fromTo(
      notice,
      { clipPath: 'inset(0 100% 0 0)', x: -16 },
      {
        clipPath: 'inset(0 0% 0 0)',
        x: 0,
        duration: 0.9,
        ease: 'expo.out',
        scrollTrigger: { trigger: info, start: 'clamp(top 50%)', once: true },
      },
    )
  }

  if (list) {
    gsap.from(channels, {
      x: (i) => (i % 2 === 0 ? -28 : 28),
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      stagger: 0.09,
      scrollTrigger: { trigger: list, start: 'clamp(top 50%)', once: true },
    })
  }

  // Form card pops up with a slightly springy scale.
  if (card) {
    gsap.from(card, {
      y: 46,
      opacity: 0,
      scale: 0.94,
      duration: 0.95,
      ease: 'back.out(1.5)',
      scrollTrigger: { trigger: card, start: 'clamp(top 50%)', once: true },
    })
  }
})

/* ── Direct contact channels (data lives in src/data/socials.js) ───────────── */
const channels = computed(() => [
  {
    id: 'email',
    href: `mailto:${contactDetails.email}`,
    value: contactDetails.email,
    icon: Mail,
    external: false,
  },
  {
    id: 'whatsapp',
    href: buildWhatsappUrl(t('contact.whatsappMessage')),
    value: contactDetails.phoneDisplay,
    brand: siWhatsapp,
    external: true,
  },
  {
    id: 'instagram',
    href: contactDetails.instagramUrl,
    value: `@${contactDetails.instagramHandle}`,
    brand: siInstagram,
    external: true,
  },
  {
    id: 'github',
    href: contactDetails.githubUrl,
    value: `@${contactDetails.githubHandle}`,
    brand: siGithub,
    external: true,
  },
])

/* ── Contact form state & validation ───────────────────────────────────────── */
const NAME_MAX = 80
const EMAIL_MAX = 254
const MESSAGE_MIN = 10
const MESSAGE_MAX = 3000
const MAX_LINKS = 3
const MIN_FILL_MS = 2000
const SUBMIT_COOLDOWN_MS = 30_000
const LAST_SUBMIT_KEY = 'anthony-contact-last-submit'

/** Only accept HTTPS endpoints without embedded credentials. */
function resolveFormEndpoint(raw) {
  if (!raw) return ''
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' || url.username || url.password) return ''
    return url.href
  } catch {
    return ''
  }
}

const formEndpoint = resolveFormEndpoint((import.meta.env.VITE_FORMSPREE_ENDPOINT || '').trim())

// Timestamp set when the component mounts; used to reject instant bot submits.
const mountedAt = Date.now()

const form = reactive({
  name: '',
  email: '',
  message: '',
  company: '', // honeypot — must stay empty
})

// Each field stores the i18n key of its current error, or '' when valid.
const errors = reactive({
  name: '',
  email: '',
  message: '',
})

// 'idle' | 'sending' | 'success' | 'error' | 'mailto' | 'rate-limited'
const status = ref('idle')

const formEl = ref(null)
const nameInput = ref(null)
const successPanel = ref(null)
const mailtoHref = ref('')

// The form and the success panel are swapped with a <Transition mode="out-in">,
// so focus is moved in @after-enter (the target element only exists by then).
let focusNameAfterReset = false

function handleStateEntered() {
  if (status.value === 'success') {
    successPanel.value?.focus()
  } else if (status.value === 'idle' && focusNameAfterReset) {
    focusNameAfterReset = false
    nameInput.value?.focus()
  }
}

const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g
const LINK_PATTERN = /(?:https?:\/\/|www\.)\S+/gi

/** Strip control characters and collapse whitespace on single-line inputs. */
function cleanSingleLine(value) {
  return value
    .replace(/[\r\n\t]+/g, ' ')
    .replace(CONTROL_CHARS, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Normalise line endings, drop control characters and cap blank lines. */
function cleanMessage(value) {
  return value
    .replace(/\r\n?/g, '\n')
    .replace(CONTROL_CHARS, '')
    .replace(/\t/g, '  ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function sanitizedValues() {
  return {
    name: cleanSingleLine(form.name),
    email: cleanSingleLine(form.email),
    message: cleanMessage(form.message),
  }
}

function validateField(field, values = sanitizedValues()) {
  const value = values[field]

  if (field === 'name') {
    errors.name =
      value.length < 2 || value.length > NAME_MAX || !NAME_PATTERN.test(value)
        ? 'contact.form.errors.name'
        : ''
  } else if (field === 'email') {
    errors.email =
      value.length > EMAIL_MAX || value.includes('..') || !EMAIL_PATTERN.test(value)
        ? 'contact.form.errors.email'
        : ''
  } else if (field === 'message') {
    if (value.length < MESSAGE_MIN) errors.message = 'contact.form.errors.message'
    else if (value.length > MESSAGE_MAX) errors.message = 'contact.form.errors.messageTooLong'
    else if ((value.match(LINK_PATTERN)?.length ?? 0) > MAX_LINKS) {
      errors.message = 'contact.form.errors.messageLinks'
    } else errors.message = ''
  }

  return !errors[field]
}

function clearError(field) {
  errors[field] = ''
}

/** Announce form state changes to screen readers through a persistent live region. */
const announcement = computed(() => {
  if (status.value === 'success') return `${t('contact.form.successTitle')} ${t('contact.form.success')}`
  if (status.value === 'error') return `${t('contact.form.errorTitle')}. ${t('contact.form.error')}`
  if (status.value === 'mailto') {
    return `${t('contact.form.mailtoTitle')}. ${t('contact.form.mailto')}`
  }
  if (status.value === 'rate-limited') {
    return `${t('contact.form.rateLimitedTitle')}. ${t('contact.form.rateLimited')}`
  }
  return ''
})

function buildMailtoUrl({ name, email, message }) {
  const subject = t('contact.form.mailSubject', { name })
  const body = t('contact.form.mailBody', { name, email, message })
  return `mailto:${contactDetails.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

// WhatsApp action: reuse the typed fields when present, otherwise the generic
// greeting so the visitor never has to start from an empty chat.
const whatsappFormUrl = computed(() => {
  const name = cleanSingleLine(form.name)
  const email = cleanSingleLine(form.email)
  const message = cleanMessage(form.message)

  if (!message) return buildWhatsappUrl(t('contact.whatsappMessage'))

  const signature = [name, email].filter(Boolean).join(' — ')
  const intro = t('contact.form.whatsappBody', { message })
  const body = signature ? `${intro}\n\n— ${signature}` : intro
  return buildWhatsappUrl(body)
})

function readLastSubmit() {
  try {
    return Number(window.localStorage.getItem(LAST_SUBMIT_KEY)) || 0
  } catch {
    return 0
  }
}

function rememberSubmit(timestamp) {
  try {
    window.localStorage.setItem(LAST_SUBMIT_KEY, String(timestamp))
  } catch {
    /* localStorage unavailable: cooldown is simply skipped */
  }
}

function isRateLimited(now) {
  const elapsed = now - readLastSubmit()
  return elapsed >= 0 && elapsed < SUBMIT_COOLDOWN_MS
}

async function handleSubmit() {
  if (status.value === 'sending') return

  const values = sanitizedValues()

  // Re-validate every field (no short-circuit, so all errors show at once).
  const validity = ['name', 'email', 'message'].map((field) => validateField(field, values))

  if (validity.includes(false)) {
    await nextTick()
    formEl.value?.querySelector('[aria-invalid="true"]')?.focus()
    return
  }

  // Reflect sanitised values in the fields before any action.
  form.name = values.name
  form.email = values.email
  form.message = values.message

  // Honeypot filled or form submitted instantly → silently pretend success.
  if (form.company || Date.now() - mountedAt < MIN_FILL_MS) {
    status.value = 'success'
    return
  }

  const now = Date.now()
  if (isRateLimited(now)) {
    status.value = 'rate-limited'
    return
  }

  // No Formspree endpoint → compose a pre-filled email in the visitor's mail app.
  if (!formEndpoint) {
    mailtoHref.value = buildMailtoUrl(values)
    status.value = 'mailto'
    rememberSubmit(now)
    window.location.href = mailtoHref.value
    return
  }

  status.value = 'sending'

  try {
    const response = await fetch(formEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      body: JSON.stringify({
        name: values.name,
        email: values.email,
        message: values.message,
        _subject: t('contact.form.mailSubject', { name: values.name }),
      }),
    })

    if (!response.ok) throw new Error(`Formspree responded with ${response.status}`)

    rememberSubmit(now)
    status.value = 'success'
    form.name = ''
    form.email = ''
    form.message = ''
    errors.name = errors.email = errors.message = ''
  } catch (error) {
    console.error('[contact] Message could not be sent:', error)
    status.value = 'error'
  }
}

async function resetForm() {
  form.name = ''
  form.email = ''
  form.message = ''
  form.company = ''
  errors.name = errors.email = errors.message = ''
  mailtoHref.value = ''
  focusNameAfterReset = true
  status.value = 'idle'
}
</script>

<template>
  <section id="contact" ref="root" class="section contact" aria-labelledby="contact-title">
    <div class="container">
      <SectionHeading
        :eyebrow="t('contact.eyebrow')"
        :title="t('contact.title')"
        :lead="t('contact.lead')"
        title-id="contact-title"
      />

      <div class="contact__layout">
        <!-- Direct channels -->
        <div class="contact__info">
          <!-- Neutral message — intentionally NOT an "available for work" badge -->
          <p class="contact__notice">
            <span class="contact__notice-rule" aria-hidden="true"></span>
            <span>{{ t('contact.availability') }}</span>
          </p>

          <ul class="channels" role="list" :aria-label="t('contact.channelsLabel')">
            <li v-for="channel in channels" :key="channel.id">
              <a
                class="channel"
                :href="channel.href"
                :target="channel.external ? '_blank' : undefined"
                :rel="channel.external ? 'noopener noreferrer' : undefined"
              >
                <span class="channel__icon">
                  <BrandIcon v-if="channel.brand" :icon="channel.brand" :size="18" />
                  <component :is="channel.icon" v-else :size="18" :stroke-width="1.8" aria-hidden="true" />
                </span>

                <span class="channel__body">
                  <span class="channel__label">{{ t(`contact.channels.${channel.id}.label`) }}</span>
                  <span class="channel__value">{{ channel.value }}</span>
                </span>

                <component
                  :is="channel.external ? ArrowUpRight : ArrowRight"
                  class="channel__arrow"
                  :size="20"
                  :stroke-width="1.7"
                  aria-hidden="true"
                />

                <span v-if="channel.external" class="sr-only"> - {{ t('a11y.newTab') }}</span>
              </a>
            </li>
          </ul>
        </div>

        <!-- Message form -->
        <div class="contact__form-card card">
          <!-- Persistent live region for status announcements -->
          <p class="sr-only" role="status" aria-live="polite">{{ announcement }}</p>

          <Transition name="form-state" mode="out-in" @after-enter="handleStateEntered">
            <!-- Success state -->
            <div
              v-if="status === 'success'"
              key="success"
              ref="successPanel"
              class="form-state"
              tabindex="-1"
            >
              <span class="form-state__icon">
                <CheckCircle2 :size="30" :stroke-width="1.8" aria-hidden="true" />
              </span>
              <h3 class="form-state__title">{{ t('contact.form.successTitle') }}</h3>
              <p class="form-state__text">{{ t('contact.form.success') }}</p>
              <button type="button" class="btn btn--secondary form-state__button" @click="resetForm">
                {{ t('contact.form.sendAnother') }}
              </button>
            </div>

            <!-- Form -->
            <form
              v-else
              key="form"
              ref="formEl"
              novalidate
              :aria-busy="status === 'sending'"
              @submit.prevent="handleSubmit"
            >
              <h3 class="contact-form__title">{{ t('contact.form.title') }}</h3>
              <p class="contact-form__subtitle">{{ t('contact.form.subtitle') }}</p>

              <div class="contact-form__fields">
                <div class="contact-form__row">
                  <!-- Name -->
                  <div class="form-field">
                    <label class="form-label" for="contact-name">
                      {{ t('contact.form.name') }}
                      <span class="form-required" aria-hidden="true">*</span>
                      <span class="sr-only">({{ t('contact.form.required') }})</span>
                    </label>
                    <input
                      id="contact-name"
                      ref="nameInput"
                      v-model.trim="form.name"
                      class="form-control"
                      type="text"
                      name="name"
                      autocomplete="name"
                      autocapitalize="words"
                      spellcheck="false"
                      required
                      :minlength="2"
                      :maxlength="NAME_MAX"
                      :placeholder="t('contact.form.namePlaceholder')"
                      :aria-invalid="errors.name ? 'true' : undefined"
                      :aria-describedby="errors.name ? 'contact-name-error' : undefined"
                      @input="clearError('name')"
                    />
                    <p v-if="errors.name" id="contact-name-error" class="form-error">
                      <AlertCircle aria-hidden="true" />
                      <span>{{ t(errors.name) }}</span>
                    </p>
                  </div>

                  <!-- Email -->
                  <div class="form-field">
                    <label class="form-label" for="contact-email">
                      {{ t('contact.form.email') }}
                      <span class="form-required" aria-hidden="true">*</span>
                      <span class="sr-only">({{ t('contact.form.required') }})</span>
                    </label>
                    <input
                      id="contact-email"
                      v-model.trim="form.email"
                      class="form-control"
                      type="email"
                      name="email"
                      inputmode="email"
                      autocomplete="email"
                      autocapitalize="none"
                      spellcheck="false"
                      required
                      :maxlength="EMAIL_MAX"
                      :placeholder="t('contact.form.emailPlaceholder')"
                      :aria-invalid="errors.email ? 'true' : undefined"
                      :aria-describedby="errors.email ? 'contact-email-error' : undefined"
                      @input="clearError('email')"
                    />
                    <p v-if="errors.email" id="contact-email-error" class="form-error">
                      <AlertCircle aria-hidden="true" />
                      <span>{{ t(errors.email) }}</span>
                    </p>
                  </div>
                </div>

                <!-- Message -->
                <div class="form-field">
                  <label class="form-label" for="contact-message">
                    {{ t('contact.form.message') }}
                    <span class="form-required" aria-hidden="true">*</span>
                    <span class="sr-only">({{ t('contact.form.required') }})</span>
                  </label>
                  <textarea
                    id="contact-message"
                    v-model="form.message"
                    class="form-control"
                    name="message"
                    rows="6"
                    required
                    :minlength="MESSAGE_MIN"
                    :maxlength="MESSAGE_MAX"
                    :placeholder="t('contact.form.messagePlaceholder')"
                    :aria-invalid="errors.message ? 'true' : undefined"
                    :aria-describedby="errors.message ? 'contact-message-error' : undefined"
                    @input="clearError('message')"
                  ></textarea>
                  <p v-if="errors.message" id="contact-message-error" class="form-error">
                    <AlertCircle aria-hidden="true" />
                    <span>{{ t(errors.message) }}</span>
                  </p>
                </div>
              </div>

              <!-- Honeypot field for bots (never visible, never focusable) -->
              <div class="form-honeypot" aria-hidden="true">
                <label for="contact-company">Company</label>
                <input
                  id="contact-company"
                  v-model="form.company"
                  type="text"
                  name="_gotcha"
                  tabindex="-1"
                  autocomplete="off"
                />
              </div>

              <!-- Feedback alerts -->
              <p v-if="status === 'error'" class="form-alert form-alert--error">
                <AlertCircle :size="18" :stroke-width="1.9" aria-hidden="true" />
                <span>
                  <strong>{{ t('contact.form.errorTitle') }}.</strong>
                  {{ t('contact.form.error') }}
                </span>
              </p>

              <p v-else-if="status === 'mailto'" class="form-alert form-alert--info">
                <Info :size="18" :stroke-width="1.9" aria-hidden="true" />
                <span>
                  <strong>{{ t('contact.form.mailtoTitle') }}.</strong>
                  {{ t('contact.form.mailto') }}
                  <a class="form-alert__link" :href="mailtoHref">{{ t('contact.form.openMailApp') }}</a>
                </span>
              </p>

              <p v-else-if="status === 'rate-limited'" class="form-alert form-alert--info">
                <Info :size="18" :stroke-width="1.9" aria-hidden="true" />
                <span>
                  <strong>{{ t('contact.form.rateLimitedTitle') }}.</strong>
                  {{ t('contact.form.rateLimited') }}
                </span>
              </p>

              <div class="contact-form__actions">
                <button
                  type="submit"
                  class="btn btn--primary btn--block"
                  :disabled="status === 'sending'"
                >
                  <LoaderCircle
                    v-if="status === 'sending'"
                    class="contact-form__spinner"
                    :size="18"
                    :stroke-width="2"
                    aria-hidden="true"
                  />
                  <Send v-else :size="17" :stroke-width="1.9" aria-hidden="true" />
                  {{ status === 'sending' ? t('contact.form.sending') : t('contact.form.submit') }}
                </button>

                <a
                  class="btn btn--secondary btn--block"
                  :href="whatsappFormUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <BrandIcon :icon="siWhatsapp" :size="17" />
                  {{ t('contact.form.whatsapp') }}
                  <span class="sr-only"> - {{ t('a11y.newTab') }}</span>
                </a>
              </div>
            </form>
          </Transition>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.contact {
  background-color: var(--color-bg);
  color: var(--color-text);
}

.contact__layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(2.5rem, 5vw, 4rem);

  @include respond(lg) {
    grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
    align-items: start;
    column-gap: clamp(3rem, 6vw, 6rem);
  }
}

// ── Left column: notice + channels ───────────────────────────────────────────
.contact__notice {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  max-width: 34ch;
  margin: 0 0 clamp(1.5rem, 2.8vw, 2rem);
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(1.125rem, 1rem + 0.55vw, 1.4375rem);
  font-weight: 650;
  line-height: 1.25;
  letter-spacing: -0.025em;
}

.contact__notice-rule {
  flex: none;
  width: 1.75rem;
  height: 2px;
  margin-top: 0.6em;
  background-color: var(--color-accent);
}

.channels {
  border-top: 1px solid var(--color-border-strong);
  // Rows start offset horizontally before sliding in; keep that offset from
  // widening the page on browsers where root `overflow-x: clip` is unsupported.
  overflow-x: hidden;
  overflow-x: clip;
}

.channel {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.875rem;
  min-height: 4.75rem;
  padding: 0.875rem 0.25rem;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text);
  transition: color var(--transition-fast);

  @include focus-ring(3px);

  @include hover {
    color: var(--color-accent);

    .channel__arrow {
      color: var(--color-accent);
      transform: translate(0.1875rem, -3px);
    }

    .channel__icon {
      border-color: var(--color-accent);
      color: var(--color-accent);
    }
  }
}

.channel__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 2.75rem;
  height: 2.75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xs);
  color: var(--color-text-muted);
  transition:
    border-color var(--transition-fast),
    color var(--transition-fast);
}

.channel__body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.channel__label {
  color: var(--color-text-muted);
  font-size: 0.6875rem;
  font-weight: 650;
  letter-spacing: 0.14em;
  line-height: 1.5;
  text-transform: uppercase;
}

.channel__value {
  color: inherit;
  font-size: clamp(0.9375rem, 0.9rem + 0.3vw, 1.125rem);
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
}

.channel__arrow {
  flex: none;
  color: var(--color-text-muted);
  transition:
    color var(--transition-fast),
    transform var(--transition-base);
}

// ── Right column: form card ──────────────────────────────────────────────────
.contact__form-card {
  padding: clamp(1.375rem, 3.5vw, 2.5rem);
  border-radius: var(--radius-lg);
  box-shadow: none;
}

.contact-form__title {
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 1.3rem + 0.7vw, 2rem);
  font-weight: 750;
  line-height: 1.05;
  letter-spacing: -0.035em;
}

.contact-form__subtitle {
  margin-top: 0.375rem;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  line-height: 1.55;
}

.contact-form__fields {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1.5rem;
}

.contact-form__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;

  @include respond(md) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.contact-form__actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.contact-form__spinner {
  animation: contact-spin 0.9s linear infinite;
}

@keyframes contact-spin {
  to {
    transform: rotate(360deg);
  }
}

// ── Alerts ───────────────────────────────────────────────────────────────────
.form-alert {
  display: flex;
  align-items: flex-start;
  gap: 0.625rem;
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  line-height: 1.55;

  svg {
    flex: none;
    margin-top: 2px;
  }

  strong {
    font-weight: 700;
  }

  &--error {
    border-color: var(--color-error-border);
    background-color: var(--color-error-soft);
    color: var(--color-error);
  }

  &--info {
    border-color: var(--color-border-strong);
    background-color: var(--color-bg);
    color: var(--color-text);
  }
}

.form-alert__link {
  border-radius: var(--radius-xs);
  color: var(--color-accent);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 0.1875rem;

  @include focus-ring(2px);
}

// ── Success state ────────────────────────────────────────────────────────────
.form-state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  min-height: 26.25rem;

  &:focus {
    outline: none;
  }
}

.form-state__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3.5rem;
  height: 3.5rem;
  margin-bottom: 1.25rem;
  border-radius: var(--radius-sm);
  background-color: var(--color-accent-soft);
  color: var(--color-accent);
}

.form-state__title {
  font-size: 1.5rem;
  font-weight: 750;
  line-height: 1.25;
  letter-spacing: -0.02em;
}

.form-state__text {
  margin-top: 0.5rem;
  max-width: 46ch;
  color: var(--color-text-muted);
  line-height: 1.7;
}

.form-state__button {
  margin-top: 1.5rem;
}

// ── Transitions ──────────────────────────────────────────────────────────────
.form-state-enter-active,
.form-state-leave-active {
  transition:
    opacity 180ms ease,
    transform 220ms var(--ease-out);
}

.form-state-enter-from,
.form-state-leave-to {
  opacity: 0;
  transform: translateY(0.5rem);
}

// ── Reduced motion ───────────────────────────────────────────────────────────
@include reduced-motion {
  .channel {
    transition: none;

    &:hover {
      transform: none;

      .channel__arrow {
        transform: none;
      }
    }
  }

  .channel__arrow,
  .channel__icon {
    transition: none;
  }

  .contact-form__spinner {
    animation: none;
  }
}
</style>
