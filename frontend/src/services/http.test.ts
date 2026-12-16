import { http, HttpError } from './http'

const PATH = '/transactions'
const URL = `/api${PATH}`
const JSON_HEADERS = { 'Content-Type': 'application/json' }

function stubFetch(response: Response) {
  const fetchStub = vi.fn().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchStub)
  return fetchStub
}

describe('http', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('given a path, when requesting, then prefixes it with the API url', async () => {
    const fetchStub = stubFetch(Response.json({}))
    await http(PATH)
    expect(fetchStub).toHaveBeenCalledExactlyOnceWith(URL, { headers: JSON_HEADERS })
  })

  it('given custom headers, when requesting, then merges them with the defaults', async () => {
    const fetchStub = stubFetch(Response.json({}))
    const headers = { 'X-Test': 'yes' }
    await http(PATH, { headers })
    expect(fetchStub).toHaveBeenCalledWith(URL, { headers: { ...JSON_HEADERS, ...headers } })
  })

  it('given a successful response, when requesting, then returns the parsed body', async () => {
    const body = { id: 1 }
    stubFetch(Response.json(body))
    const result = await http(PATH)
    expect(result).toEqual(body)
  })

  it('given a 204 response, when requesting, then returns undefined', async () => {
    stubFetch(new Response(null, { status: 204 }))
    const result = await http(PATH)
    expect(result).toBeUndefined()
  })

  it('given a failed response, when requesting, then throws an HttpError', async () => {
    stubFetch(new Response(null, { status: 404, statusText: 'Not Found' }))
    const request = http(PATH)
    await expect(request).rejects.toBeInstanceOf(HttpError)
    await expect(request).rejects.toMatchObject({ status: 404, message: 'Not Found' })
  })
})
