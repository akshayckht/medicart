import { useState } from 'react'
import Alert from '@mui/material/Alert'
import { visuallyHidden } from '../../ui/visuallyHidden'

// People see the seconds count down. Screen readers hear only the first number,
// because reading out a new one every second would be unbearable.
export function RateLimitAlert({ secondsLeft }: { secondsLeft: number }) {
  const [firstSeconds] = useState(secondsLeft)

  return (
    <Alert severity="error">
      <span aria-hidden>Try again in {secondsLeft} seconds</span>
      <span style={visuallyHidden}>Try again in {firstSeconds} seconds</span>
    </Alert>
  )
}
