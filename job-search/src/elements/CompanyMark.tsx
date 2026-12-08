import { companyColor, companyMark } from '@/lib/format'

type CompanyMarkProps = {
  company: string
  large?: boolean
}

export function CompanyMark({ company, large = false }: CompanyMarkProps) {
  return (
    <span
      className={`company-mark ${companyColor(company)} ${large ? 'company-mark-large' : ''}`}
      aria-hidden="true"
    >
      {companyMark(company)}
    </span>
  )
}
