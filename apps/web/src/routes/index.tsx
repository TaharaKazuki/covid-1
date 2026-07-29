import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { api } from '../lib/api'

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
    <main
      style={{ fontFamily: 'sans-serif', maxWidth: 640, margin: '4rem auto', padding: '0 1rem' }}
    >
      <h1>News Summary</h1>
      <p>自分好みの口調で毎朝ニュースを読んで・聴けるサイト(構築中)</p>
      <p>
        API status:{' '}
        {health.isPending ? 'checking...' : health.isError ? 'unreachable' : health.data.status}
      </p>
    </main>
  )
}
