export const fmt = {
  currency: (value: string | number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value)),

  percent: (value: string | number) =>
    `${Number(value).toFixed(2)}%`,

  number: (value: string | number) =>
    new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 }).format(Number(value)),

  date: (value: string) =>
    new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(value)),
}

export const profitColor = (profit: string | number) =>
  Number(profit) >= 0 ? 'teal' : 'red'
