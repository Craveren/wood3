export function formatDate(value: string | number | Date): string {
  try {
    const date = new Date(value)
    return isNaN(date.getTime()) ? '' : date.toLocaleDateString()
  } catch {
    return ''
  }
}

export function formatDateTime(value: string | number | Date): string {
  try {
    const date = new Date(value)
    return isNaN(date.getTime()) ? '' : date.toLocaleString()
  } catch {
    return ''
  }
}


