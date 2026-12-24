import { expect, test } from 'vitest'

import { dropEmptyParams, requireJson, toApiError } from './apiClient'

test('uses the message, code and reference from the API error envelope', () => {
  const error = toApiError({
    response: {
      status: 404,
      data: {
        error: { code: 'not_found', message: 'Department not found.', details: [], request_id: 'r1' },
      },
    },
  })
  expect(error).toMatchObject({
    message: 'Department not found.',
    code: 'not_found',
    status: 404,
    requestId: 'r1',
  })
})

test('separates an unreachable server from an unexpected response', () => {
  expect(toApiError({}).code).toBe('network_error')
  expect(toApiError({ response: { status: 502, data: '<html>' } }).code).toBe('unexpected_response')
})

test('drops unset filters but keeps false and zero', () => {
  const params = { search: '', status: undefined, is_active: false, offset: 0 }
  expect(dropEmptyParams({ params }).params).toEqual({ is_active: false, offset: 0 })
})

test('rejects an HTML page returned in place of API data', () => {
  const html = { status: 200, headers: { 'content-type': 'text/html' } }
  expect(() => requireJson(html)).toThrow('The API address is not configured correctly.')
})
