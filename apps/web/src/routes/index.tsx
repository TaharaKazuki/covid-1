import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

import { api } from '../lib/api'
import { LEAD, PAGE } from '../styles/page'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  const health = useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const { data, error } = await api.health.get()
      if (error) throw error
      return data
    },
    retry: false,
  })

  return (
    <main className={PAGE}>
      <h1>News Summary</h1>
      <p className={LEAD}>自分好みの口調で毎朝ニュースを読んで・聴けるサイト(構築中)</p>
      <p>
        API status:{' '}
        {health.isPending ? 'checking...' : health.isError ? 'unreachable' : health.data.status}
      </p>
    </main>
  )
}
