import { Chip, type ChipProps } from '@mui/material'
import { ReclamationStatus, ReclamationPriority } from '../api/reclamations'
import { InterventionStatus } from '../api/interventions'

type StatusType = 'reclamation' | 'priority' | 'intervention'

type StatusChipProps = {
  type: StatusType
  value: string  // Backend returns status as strings
}

const RECLAMATION_STATUS_CONFIG: Record<string, { label: string; color: ChipProps['color'] }> = {
  [ReclamationStatus.EnAttente]: { label: 'En attente', color: 'warning' },
  [ReclamationStatus.EnCours]: { label: 'En cours', color: 'info' },
  [ReclamationStatus.Resolue]: { label: 'Résolue', color: 'success' },
  [ReclamationStatus.Rejetee]: { label: 'Rejetée', color: 'error' },
  [ReclamationStatus.InterventionProgrammee]: { label: 'Intervention programmée', color: 'secondary' },
}

const PRIORITY_CONFIG: Record<string, { label: string; color: ChipProps['color'] }> = {
  [ReclamationPriority.Basse]: { label: 'Basse', color: 'default' },
  [ReclamationPriority.Normale]: { label: 'Normale', color: 'info' },
  [ReclamationPriority.Haute]: { label: 'Haute', color: 'warning' },
  [ReclamationPriority.Urgente]: { label: 'Urgente', color: 'error' },
}

const INTERVENTION_STATUS_CONFIG: Record<string, { label: string; color: ChipProps['color'] }> = {
  [InterventionStatus.Programmee]: { label: 'Programmée', color: 'info' },
  [InterventionStatus.EnCours]: { label: 'En cours', color: 'warning' },
  [InterventionStatus.Terminee]: { label: 'Terminée', color: 'success' },
  [InterventionStatus.Annulee]: { label: 'Annulée', color: 'error' },
}

export function StatusChip({ type, value }: StatusChipProps) {
  let config: { label: string; color: ChipProps['color'] } = { label: String(value), color: 'default' }

  if (type === 'reclamation') {
    config = RECLAMATION_STATUS_CONFIG[value] ?? config
  } else if (type === 'priority') {
    config = PRIORITY_CONFIG[value] ?? config
  } else if (type === 'intervention') {
    config = INTERVENTION_STATUS_CONFIG[value] ?? config
  }

  return <Chip label={config.label} color={config.color} size="small" />
}
