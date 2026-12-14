import type { AdditionalContext, InputMethod } from '../types'

export const MAX_INPUT_LENGTH = 4000

export const EMPTY_CONTEXT: AdditionalContext = {
  appUrl: '',
  environment: '',
  device: '',
  errorMessage: '',
  notes: '',
}

export function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * The API contract only accepts `input` and `mode`. Optional context fields are
 * composed into the input text so the model can use them without a contract change.
 */
export function buildRequestInput(
  method: InputMethod,
  text: string,
  context: AdditionalContext,
) {
  const sections: string[] = []
  const trimmed = text.trim()

  if (method === 'ticket') {
    sections.push(
      'Source: pasted ticket or bug report. Extract the relevant bug details from it.',
      '',
      trimmed,
    )
  } else {
    sections.push(trimmed)
  }

  const details = [
    context.appUrl.trim() && `Application URL: ${context.appUrl.trim()}`,
    context.environment.trim() && `Environment: ${context.environment.trim()}`,
    context.device.trim() && `Browser or device: ${context.device.trim()}`,
    context.errorMessage.trim() && `Error message: ${context.errorMessage.trim()}`,
    context.notes.trim() && `Technical details: ${context.notes.trim()}`,
  ].filter((detail): detail is string => Boolean(detail))

  if (details.length > 0) {
    sections.push('', 'Additional context provided by the user:', ...details.map((detail) => `- ${detail}`))
  }

  return sections.join('\n')
}
