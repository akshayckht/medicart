import Box from '@mui/material/Box'
import CheckCircle from '@mui/icons-material/CheckCircle'
import RadioButtonUnchecked from '@mui/icons-material/RadioButtonUnchecked'
import { visuallyHidden } from '../../ui/visuallyHidden'

export function PasswordChecklist({ password }: { password: string }) {
  const rules = [
    { label: 'At least 8 characters', isMet: password.length >= 8 },
    { label: 'One number', isMet: /[0-9]/.test(password) },
    { label: 'One uppercase letter', isMet: /[A-Z]/.test(password) },
  ]
  const metCount = rules.filter((rule) => rule.isMet).length

  return (
    <Box sx={{ mt: 1 }}>
      <Box aria-hidden sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0.5 }}>
        {rules.map((rule, index) => (
          <Box
            key={rule.label}
            sx={{ height: 4, borderRadius: 2, bgcolor: index < metCount ? 'success.main' : 'divider' }}
          />
        ))}
      </Box>
      <Box
        component="ul"
        aria-label="Password requirements"
        sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2, rowGap: 0.5, m: 0, mt: 1, p: 0, listStyle: 'none' }}
      >
        {rules.map(({ label, isMet }) => {
          const Icon = isMet ? CheckCircle : RadioButtonUnchecked
          return (
            <Box
              component="li"
              key={label}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                fontSize: 12,
                fontWeight: 600,
                color: isMet ? 'success.main' : 'text.secondary',
              }}
            >
              <Icon aria-hidden sx={{ fontSize: 16 }} />
              {label}
              <span style={visuallyHidden}>{isMet ? ' (done)' : ' (not done yet)'}</span>
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}
