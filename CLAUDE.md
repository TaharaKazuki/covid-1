# News Summary

自分好みの口調で毎朝ニュースを読んで・聴けるサイト。要件定義は [Issue #2](https://github.com/TaharaKazuki/covid-1/issues/2) を参照。

## コマンド

```sh
bun install           # 依存インストール(ルートで1回。postinstallで .env とgit hooksを用意)
bun run dev           # API + Web を同時起動(Ctrl-Cで両方停止)
bun run dev:api       # API単体(http://localhost:3000)
bun run dev:web       # Web単体(http://localhost:5173)
bun run lint          # oxlint
bun run format        # oxfmt(format:check で検査のみ)
bun run typecheck     # tsc --noEmit(全ワークスペース)
bun run test          # vitest(apps/api)
bun run build         # webの本番ビルド(SSR含む)
```

`bun run dev` は `scripts/dev.ts` が両アプリの `dev` を並行実行する。`bun run --filter '*' dev` は使えない(`--filter` がワークスペースの依存順を守るため、`apps/web` が `apps/api` のwatchプロセスの終了を待ち続ける)。

## アーキテクチャ

Bunモノレポ(workspaces)。パッケージマネージャ・ランタイムともにBunを使う(npm/yarnは使わない)。

- `apps/web` — TanStack Start(SSR)+ TanStack Query。ルートは `src/routes/` のファイルベース。`src/routeTree.gen.ts` は自動生成(手で編集しない。oxfmtの対象外)
- `apps/api` — ElysiaJS。`src/app.ts` がアプリ本体で、`export type App` をEden Treatyがwebから型として参照する(`apps/web/src/lib/api.ts`)。APIの変更は自動的にwebの型に反映される。ローカルは `src/dev.ts`(Bun)、Cloudflare Workersは `src/worker.ts` がエントリ
- `packages/db` — Drizzleスキーマ(`src/schema.ts`)と接続ファクトリ。`DATABASE_URL` があればNeon、無ければPGlite(WASM Postgres)にフォールバックし、PGlite時は起動時に `migrations/` を自動適用する。スキーマ変更時は `bun run --cwd packages/db db:generate` でマイグレーションを生成してコミットする(DB接続不要)。Neonへの適用は `db:migrate`(要 `DATABASE_URL`)
- 認証はBetter Auth。`apps/api/src/auth.ts` でDrizzleアダプタと共に生成し、Elysiaの `/api/auth/*` で `auth.handler` に委譲する(プレフィックスを剥がさずRequestをそのまま渡すこと)。認証必須エンドポイントは `auth.api.getSession({ headers })` でセッション確認(例: `/me`)。web側は `better-auth/react` の `authClient`(`apps/web/src/lib/auth.ts`)
- `packages/llm` — LLMアダプタ層。`summarize(input)` インターフェースにプロバイダ(Gemini / Workers AI / Ollama / fake)を差し込む設計。実装は `LLM_PROVIDER` 環境変数で切り替え

## 規約・進め方

- Lint/Formatはoxlintとoxfmtのみ(ESLint/Prettierは導入しない)。ルールは `.oxlintrc.json`、スタイルは `.oxfmtrc.json` に従う。`react-perf` プラグインは意図的に無効(インライン `style` とインラインハンドラを大量に警告するため)
- commit前に `.githooks/pre-commit` が lint と format:check を実行する(`core.hooksPath` はpostinstallで設定。緊急時は `--no-verify`)
- 環境変数はリポジトリ直下の `.env` 1ファイルに集約する。`apps/api` は cwd が異なるため `--env-file=../../.env` で明示的に読み、`apps/web` は `vite.config.ts` の `envDir` で参照する。`.env` の空値は「未設定」として扱う(`??` ではなく `||` を使う)
- featureブランチ(例: `feature/1-monorepo-foundation`)で作業し、PR本文に `Refs #2` でIssueと紐付ける
- フェーズ順(基盤 → 認証 → ニュース取得 → サマライズ → 音声化)はIssue #2を正とする
- Neon / Cloudflare / Geminiの認証情報は未設定でもローカル起動とCIが通ることを維持する
