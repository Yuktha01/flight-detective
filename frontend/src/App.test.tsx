import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FlightApiError, getDiscoveredFlights, getFlight } from './services/flightApi'
import type { FlightResponse } from './types/flight'
import App from './App'

vi.mock('./services/flightApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./services/flightApi')>()
  return { ...actual, getFlight: vi.fn(), getDiscoveredFlights: vi.fn() }
})

const mockedGetFlight = vi.mocked(getFlight)
const mockedGetDiscoveredFlights = vi.mocked(getDiscoveredFlights)

const flightResponse: FlightResponse = {
  flight: {
    number: '1531',
    iata: 'SU1531',
    icao: 'AFL1531',
    status: 'in_flight',
    date: '2026-09-28',
  },
  airline: { name: 'Aeroflot', iata: 'SU', icao: 'AFL' },
  route: {
    departure: {
      airport: 'Sheremetyevo International Airport',
      iata: 'SVO',
      icao: 'UUEE',
      terminal: 'C',
      gate: '12',
    },
    arrival: {
      airport: 'Pulkovo Airport',
      iata: 'LED',
      icao: 'ULLI',
      terminal: '1',
      gate: '4',
    },
  },
  departure: {
    scheduled: '2026-09-28T10:00:00+03:00',
    estimated: '2026-09-28T10:15:00+03:00',
    actual: null,
    delayMinutes: 15,
  },
  arrival: {
    scheduled: '2026-09-28T11:30:00+03:00',
    estimated: null,
    actual: null,
    delayMinutes: 8,
  },
  aircraft: { registration: 'RA-12345', iata: 'A320', icao: 'A320' },
  live: {
    updated: '2026-09-28T10:45:00+03:00',
    latitude: 59.93,
    longitude: 30.36,
    altitudeMeters: 10000,
    direction: 180,
    speedKmh: 800,
    speedVertical: 2,
    isGround: false,
  },
  insight: {
    delayMinutes: 15,
    delayStatus: 'delayed',
    summary: 'This flight is delayed by 15 minutes.',
  },
  retrievedAt: '2026-09-28T10:45:00.000Z',
}

describe('Flight Detective app', () => {
  beforeEach(() => {
    mockedGetFlight.mockReset()
    mockedGetDiscoveredFlights.mockReset()
  })

  it('shows the initial empty state', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Start with a flight number' })).toBeInTheDocument()
  })

  it('renders the GitHub and LinkedIn links with free-to-use vector icons', () => {
    render(<App />)

    const githubNavLinks = screen.getAllByRole('link', { name: /github repository/i })
    expect(githubNavLinks.length).toBeGreaterThanOrEqual(1)
    const [githubBtn] = githubNavLinks
    expect(githubBtn).toHaveAttribute('href', 'https://github.com/Yuktha01/flight-detective')
    expect(githubBtn.querySelector('svg.github-icon')).toBeInTheDocument()
    expect(githubBtn).not.toHaveTextContent(/^GH$/)

    const linkedinLinks = screen.getAllByRole('link', { name: /linkedin profile/i })
    expect(linkedinLinks.length).toBeGreaterThanOrEqual(1)
    const [linkedinBtn] = linkedinLinks
    expect(linkedinBtn).toHaveAttribute('href', 'https://www.linkedin.com/in/yuktha-kb/')
    expect(linkedinBtn.querySelector('svg.linkedin-icon')).toBeInTheDocument()
  })

  it('shows loading while a valid flight request is pending', async () => {
    let resolveFlight!: (flight: FlightResponse) => void
    mockedGetFlight.mockReturnValue(new Promise((resolve) => {
      resolveFlight = resolve
    }))
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('textbox', { name: /flight number/i }), ' su1531 ')
    await user.click(screen.getByRole('button', { name: /investigate/i }))

    expect(screen.getByRole('status')).toHaveTextContent('CHECKING SU1531')
    expect(mockedGetFlight).toHaveBeenCalledWith('SU1531')
    expect(screen.getByRole('textbox', { name: /flight number/i })).toBeDisabled()

    await act(async () => {
      resolveFlight(flightResponse)
    })
  })

  it('accepts an alphanumeric airline code such as W2', async () => {
    mockedGetFlight.mockResolvedValue(flightResponse)
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('textbox', { name: /flight number/i }), 'w24979')
    await user.click(screen.getByRole('button', { name: /investigate/i }))

    expect(mockedGetFlight).toHaveBeenCalledWith('W24979')
    expect(await screen.findByRole('heading', { name: 'SU1531' })).toBeInTheDocument()
  })

  it('accepts a three-letter airline code such as GEC', async () => {
    mockedGetFlight.mockResolvedValue(flightResponse)
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('textbox', { name: /flight number/i }), 'gec8387')
    await user.click(screen.getByRole('button', { name: /investigate/i }))

    expect(mockedGetFlight).toHaveBeenCalledWith('GEC8387')
  })

  it('renders flight details after a successful response', async () => {
    mockedGetFlight.mockResolvedValue(flightResponse)
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('textbox', { name: /flight number/i }), 'su1531')
    await user.click(screen.getByRole('button', { name: /investigate/i }))

    expect(await screen.findByRole('heading', { name: 'SU1531' })).toBeInTheDocument()
    expect(screen.getAllByText('Aeroflot')[0]).toBeInTheDocument()
    expect(screen.getAllByText('SVO')[0]).toBeInTheDocument()
    expect(screen.getAllByText('LED')[0]).toBeInTheDocument()
    expect(screen.getByText('This flight is delayed by 15 minutes.')).toBeInTheDocument()
    expect(screen.getAllByText(/RA-12345/)[0]).toBeInTheDocument()
    expect(screen.getByText('Ground speed')).toBeInTheDocument()
  })

  it('renders live flight details when some telemetry values are unavailable', async () => {
    mockedGetFlight.mockResolvedValue({
      ...flightResponse,
      live: {
        ...flightResponse.live!,
        latitude: null,
        altitudeMeters: null,
      },
    })
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('textbox', { name: /flight number/i }), 'su1531')
    await user.click(screen.getByRole('button', { name: /investigate/i }))

    expect(await screen.findByRole('heading', { name: 'SU1531' })).toBeInTheDocument()
    expect(screen.getByText('Not available')).toBeInTheDocument()
    expect(screen.getByText('Not available, 30.36')).toBeInTheDocument()
  })

  it('renders the flight when the API cannot provide a status', async () => {
    mockedGetFlight.mockResolvedValue({
      ...flightResponse,
      flight: { ...flightResponse.flight, status: 'unknown' },
    })
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('textbox', { name: /flight number/i }), 'su1531')
    await user.click(screen.getByRole('button', { name: /investigate/i }))

    expect(await screen.findByRole('heading', { name: 'SU1531' })).toBeInTheDocument()
    expect(screen.getByText('status unavailable')).toBeInTheDocument()
  })

  it('shows the not-found state for a 404 response', async () => {
    mockedGetFlight.mockRejectedValue(new FlightApiError("We couldn't find that flight.", 404, 'FLIGHT_NOT_FOUND'))
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('textbox', { name: /flight number/i }), 'AI302')
    await user.click(screen.getByRole('button', { name: /investigate/i }))

    expect(await screen.findByRole('heading', { name: 'We could not locate that flight' })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent("We couldn't find that flight.")
  })

  it('shows invalid-input feedback for a 400 response', async () => {
    mockedGetFlight.mockRejectedValue(new FlightApiError('Please enter a valid flight number.', 400, 'INVALID_FLIGHT_NUMBER'))
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('textbox', { name: /flight number/i }), 'AI302')
    await user.click(screen.getByRole('button', { name: /investigate/i }))

    expect(await screen.findByText('Please enter a valid flight number.')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /flight number/i })).toHaveAttribute('aria-invalid', 'true')
  })

  it('shows the unavailable state for other API failures', async () => {
    mockedGetFlight.mockRejectedValue(new FlightApiError('Flight information is temporarily unavailable.', 503))
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('textbox', { name: /flight number/i }), 'AI302')
    await user.click(screen.getByRole('button', { name: /investigate/i }))

    expect(await screen.findByRole('heading', { name: 'We hit a delay on our end' })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Flight information is temporarily unavailable.')
  })

  it('selects an available discovered flight and investigates it on Surprise Me', async () => {
    mockedGetDiscoveredFlights.mockResolvedValue({
      flights: [
        {
          flightNumber: 'SU1531',
          airlineName: 'Aeroflot',
          status: 'in_flight',
          departure: { airport: 'SVO', iata: 'SVO' },
          arrival: { airport: 'LED', iata: 'LED' },
          flightDate: '2026-09-28',
        },
      ],
      retrievedAt: '2026-09-28T10:45:00.000Z',
    })
    mockedGetFlight.mockResolvedValue(flightResponse)

    const user = userEvent.setup()
    render(<App />)

    const surpriseButton = screen.getByRole('button', { name: 'Surprise Me' })
    await user.click(surpriseButton)

    expect(mockedGetDiscoveredFlights).toHaveBeenCalledTimes(1)
    expect(mockedGetFlight).toHaveBeenCalledWith('SU1531')
    expect(screen.getByRole('textbox', { name: /flight number/i })).toHaveValue('SU1531')
    expect(await screen.findByRole('heading', { name: 'SU1531' })).toBeInTheDocument()
  })

  it('displays not-found message when no discovered flights are available', async () => {
    mockedGetDiscoveredFlights.mockResolvedValue({
      flights: [],
      retrievedAt: '2026-09-28T10:45:00.000Z',
    })

    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Surprise Me' }))

    expect(await screen.findByRole('heading', { name: 'We could not locate that flight' })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('No live flights currently discovered.')
  })

  it('displays an error alert when discovering flights fails', async () => {
    mockedGetDiscoveredFlights.mockRejectedValue(
      new FlightApiError('Flight data service is temporarily unavailable.', 503),
    )

    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Surprise Me' }))

    expect(await screen.findByRole('heading', { name: 'We hit a delay on our end' })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Flight data service is temporarily unavailable.')
  })

  it('renders the integrated ghost corridor hint and triggers investigation on suggestion click', async () => {
    mockedGetFlight.mockResolvedValue(flightResponse)
    const user = userEvent.setup()
    render(<App />)

    const routeButton = screen.getByRole('button', { name: 'BA249' })
    expect(routeButton).toBeInTheDocument()

    await user.click(routeButton)

    expect(mockedGetFlight).toHaveBeenCalledWith('BA249')
    expect(screen.getByRole('textbox', { name: /flight number/i })).toHaveValue('BA249')
  })

  it('investigates a flight when clicking a quick route chip', async () => {
    mockedGetFlight.mockResolvedValue(flightResponse)
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'BA249' }))

    expect(mockedGetFlight).toHaveBeenCalledWith('BA249')
    expect(screen.getByRole('textbox', { name: /flight number/i })).toHaveValue('BA249')
  })

  it('refreshes flight data with cache bypass when clicking the refresh button', async () => {
    mockedGetFlight.mockResolvedValue(flightResponse)
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('textbox', { name: /flight number/i }), 'su1531')
    await user.click(screen.getByRole('button', { name: /investigate/i }))

    expect(await screen.findByRole('heading', { name: 'SU1531' })).toBeInTheDocument()
    expect(mockedGetFlight).toHaveBeenCalledTimes(1)

    const refreshButton = screen.getByRole('button', { name: 'Refresh flight data' })
    await user.click(refreshButton)

    expect(mockedGetFlight).toHaveBeenCalledTimes(2)
    expect(mockedGetFlight).toHaveBeenLastCalledWith('SU1531', true)
  })
})
