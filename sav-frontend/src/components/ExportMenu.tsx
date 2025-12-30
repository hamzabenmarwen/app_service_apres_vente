import { useState } from 'react'
import {
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  CircularProgress,
} from '@mui/material'
import {
  FileDownload,
  PictureAsPdf,
  TableChart,
  Description,
} from '@mui/icons-material'
import { exportToPDF, exportToExcel, exportToCSV, type ExportOptions } from '../utils/exportUtils'
import toast from 'react-hot-toast'

interface ExportMenuProps {
  options: Omit<ExportOptions, 'filename'> & { baseFilename: string }
  disabled?: boolean
}

export function ExportMenu({ options, disabled }: ExportMenuProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [loading, setLoading] = useState(false)
  const open = Boolean(anchorEl)

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const generateFilename = () => {
    const date = new Date().toISOString().split('T')[0]
    return `${options.baseFilename}_${date}`
  }

  const handleExport = async (type: 'pdf' | 'excel' | 'csv') => {
    setLoading(true)
    handleClose()

    try {
      const exportOptions: ExportOptions = {
        filename: generateFilename(),
        title: options.title,
        columns: options.columns,
        data: options.data,
      }

      // Small delay for UI feedback
      await new Promise(resolve => setTimeout(resolve, 300))

      switch (type) {
        case 'pdf':
          exportToPDF(exportOptions)
          toast.success('Export PDF généré avec succès')
          break
        case 'excel':
          exportToExcel(exportOptions)
          toast.success('Export Excel généré avec succès')
          break
        case 'csv':
          exportToCSV(exportOptions)
          toast.success('Export CSV généré avec succès')
          break
      }
    } catch (error) {
      console.error('Export error:', error)
      toast.error("Erreur lors de l'export")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button
        variant="outlined"
        startIcon={loading ? <CircularProgress size={18} /> : <FileDownload />}
        onClick={handleClick}
        disabled={disabled || loading || options.data.length === 0}
        aria-label="Exporter les données"
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
      >
        Exporter
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={() => handleExport('pdf')}>
          <ListItemIcon>
            <PictureAsPdf fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText>Export PDF</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleExport('excel')}>
          <ListItemIcon>
            <TableChart fontSize="small" color="success" />
          </ListItemIcon>
          <ListItemText>Export Excel</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleExport('csv')}>
          <ListItemIcon>
            <Description fontSize="small" color="info" />
          </ListItemIcon>
          <ListItemText>Export CSV</ListItemText>
        </MenuItem>
      </Menu>
    </>
  )
}
