import { useState } from 'react'
import {
  Box,
  TextField,
  InputAdornment,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Paper,
  Collapse,
  Button,
  Grid,
} from '@mui/material'
import { Search, FilterList, Close, Clear } from '@mui/icons-material'

export type FilterConfig = {
  key: string
  label: string
  type: 'select' | 'text' | 'date'
  options?: { value: string | number; label: string }[]
}

type SearchBarProps = {
  placeholder?: string
  value: string
  onChange: (value: string) => void
  filters?: FilterConfig[]
  activeFilters?: Record<string, string | number>
  onFilterChange?: (filters: Record<string, string | number>) => void
  onClearFilters?: () => void
}

export function SearchBar({
  placeholder = 'Rechercher...',
  value,
  onChange,
  filters = [],
  activeFilters = {},
  onFilterChange,
  onClearFilters,
}: SearchBarProps) {
  const [showFilters, setShowFilters] = useState(false)

  const activeFilterCount = Object.values(activeFilters).filter(Boolean).length

  const handleFilterChange = (key: string, newValue: string | number) => {
    if (onFilterChange) {
      onFilterChange({ ...activeFilters, [key]: newValue })
    }
  }

  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        <TextField
          fullWidth
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              ),
              endAdornment: value && (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => onChange('')}>
                    <Close fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'background.paper',
            },
          }}
        />
        {filters.length > 0 && (
          <Button
            variant={showFilters ? 'contained' : 'outlined'}
            startIcon={<FilterList />}
            onClick={() => setShowFilters(!showFilters)}
            sx={{ whiteSpace: 'nowrap', minWidth: 'auto' }}
          >
            Filtres
            {activeFilterCount > 0 && (
              <Chip
                size="small"
                label={activeFilterCount}
                color="primary"
                sx={{ ml: 1, height: 20, minWidth: 20 }}
              />
            )}
          </Button>
        )}
      </Box>

      <Collapse in={showFilters}>
        <Paper sx={{ mt: 2, p: 2 }} variant="outlined">
          <Grid container spacing={2} alignItems="center">
            {filters.map((filter) => (
              <Grid key={filter.key} size={{ xs: 12, sm: 6, md: 3 }}>
                {filter.type === 'select' && filter.options && (
                  <FormControl fullWidth size="small">
                    <InputLabel>{filter.label}</InputLabel>
                    <Select
                      value={activeFilters[filter.key] || ''}
                      label={filter.label}
                      onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                    >
                      <MenuItem value="">Tous</MenuItem>
                      {filter.options.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
                {filter.type === 'text' && (
                  <TextField
                    fullWidth
                    size="small"
                    label={filter.label}
                    value={activeFilters[filter.key] || ''}
                    onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                  />
                )}
                {filter.type === 'date' && (
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    label={filter.label}
                    value={activeFilters[filter.key] || ''}
                    onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                )}
              </Grid>
            ))}
            {activeFilterCount > 0 && (
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  color="inherit"
                  startIcon={<Clear />}
                  onClick={onClearFilters}
                >
                  Effacer les filtres
                </Button>
              </Grid>
            )}
          </Grid>
        </Paper>
      </Collapse>
    </Box>
  )
}
