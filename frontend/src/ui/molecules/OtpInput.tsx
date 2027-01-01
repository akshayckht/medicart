import { useRef } from 'react'
import type { ClipboardEvent, KeyboardEvent, Ref } from 'react'
import Box from '@mui/material/Box'
import OutlinedInput from '@mui/material/OutlinedInput'

type OtpInputProps = {
  // One string per box. An empty box is ''.
  value: string[]
  onChange: (value: string[]) => void
  label: string
  hasError: boolean
  errorId: string
  // Points to the first box, so the form can focus it.
  firstBoxRef: Ref<HTMLInputElement>
}

export function OtpInput({ value, onChange, label, hasError, errorId, firstBoxRef }: OtpInputProps) {
  const groupRef = useRef<HTMLDivElement>(null)
  const lastIndex = value.length - 1

  function focusBox(index: number) {
    const boxes = groupRef.current?.querySelectorAll('input')
    boxes?.[Math.min(Math.max(index, 0), lastIndex)]?.focus()
  }

  // Puts the digits into the boxes, starting at one box and moving right.
  function fillFrom(start: number, digits: string) {
    onChange(value.map((old, index) => digits[index - start] ?? old))
    focusBox(start + digits.length)
  }

  function handleChange(index: number, text: string) {
    const digits = text.replace(/\D/g, '')
    if (digits.length >= value.length) {
      // The phone filled in the whole code from the SMS.
      fillFrom(0, digits)
    } else if (digits) {
      fillFrom(index, digits.slice(-1))
    } else if (!text) {
      onChange(value.map((old, i) => (i === index ? '' : old)))
    }
  }

  function handlePaste(index: number, event: ClipboardEvent) {
    event.preventDefault()
    const digits = event.clipboardData.getData('text').replace(/\D/g, '')
    if (digits) fillFrom(digits.length >= value.length ? 0 : index, digits)
  }

  function handleKeyDown(index: number, event: KeyboardEvent) {
    if (event.key === 'Backspace' && !value[index] && index > 0) {
      // This box is already empty, so delete the digit before it.
      event.preventDefault()
      onChange(value.map((old, i) => (i === index - 1 ? '' : old)))
      focusBox(index - 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusBox(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusBox(index + 1)
    }
  }

  return (
    <Box
      ref={groupRef}
      role="group"
      aria-label={label}
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(${value.length}, minmax(0, 1fr))`,
        gap: 1,
        maxWidth: { sm: 328 },
      }}
    >
      {value.map((digit, index) => (
        <OutlinedInput
          key={index}
          value={digit}
          error={hasError}
          autoFocus={index === 0}
          inputRef={index === 0 ? firstBoxRef : undefined}
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          onChange={(event) => handleChange(index, event.target.value)}
          onFocus={(event) => event.target.select()}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={(event) => handlePaste(index, event)}
          slotProps={{
            input: {
              inputMode: 'numeric',
              'aria-label': `Digit ${index + 1} of ${value.length}`,
              'aria-describedby': hasError ? errorId : undefined,
            },
          }}
          sx={(theme) => ({
            height: 48,
            bgcolor: 'background.paper',
            fontSize: 20,
            fontWeight: 600,
            '& input': { p: 0, textAlign: 'center', fontVariantNumeric: 'tabular-nums' },
            '&:not(.Mui-error):not(.Mui-focused):not(:hover) .MuiOutlinedInput-notchedOutline': {
              borderColor: theme.palette.input.border,
            },
          })}
        />
      ))}
    </Box>
  )
}
