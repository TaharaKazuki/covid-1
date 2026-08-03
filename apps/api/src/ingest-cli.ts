import { createDb } from '@app/db'

import { ingestNews } from './news/ingest'

// ローカル用の手動実行(本番はWorkerのCronが同じ処理を呼ぶ): bun run ingest
const db = await createDb({
  DATABASE_URL: process.env.DATABASE_URL,
  PGLITE_DATA_DIR: process.env.PGLITE_DATA_DIR || '.pglite',
})

const result = await ingestNews(db)
console.log(
  `news ingest: ${result.inserted} inserted / ${result.fetched} fetched from ${result.sources} sources`,
)

// PGliteは開いたままだとイベントループを掴み続けるので、取り込みが終わっても
// プロセスが返らない(パイプ越しだと出力すら見えない)。明示的に終える。
process.exit(0)
