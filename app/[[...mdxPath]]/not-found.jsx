
import { NotFoundPage } from 'nextra-theme-docs'
import Space404 from '../components/Space404'

export default function NotFound() {
  return (
    <NotFoundPage content="Submit an issue" labels="broken-link">
      <Space404 />
    </NotFoundPage>
  )
}
