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
bun run typecheck     # tsc --noEmit(全ワークスペース + e2e)
bun run test          # vitest(apps/api + apps/web)
bun run test:e2e      # Playwright(サーバーは自動起動。要 bunx playwright install chromium)
bun run build         # webの本番ビルド(SSR含む)
```

`bun run dev` は `scripts/dev.ts` が両アプリの `dev` を並行実行する。`bun run --filter '*' dev` は使えない(`--filter` がワークスペースの依存順を守るため、`apps/web` が `apps/api` のwatchプロセスの終了を待ち続ける)。

## アーキテクチャ

Bunモノレポ(workspaces)。パッケージマネージャ・ランタイムともにBunを使う(npm/yarnは使わない)。

- `apps/web` — TanStack Start(SSR)+ TanStack Query。ルートは `src/routes/` のファイルベース。`src/routeTree.gen.ts` は自動生成(手で編集しない。oxfmtの対象外)。404とエラー画面は `src/components/ErrorStates.tsx` を `router.tsx` の `defaultNotFoundComponent` / `defaultErrorComponent` に登録している(ルートルートの `errorComponent` はroot自身のエラーしか捕まえないため)。セッションはSSR時に `src/lib/session.ts` で解決してルートルートの `context.user` に載せる。認証必須ルートは `beforeLoad` で `context.user` を見て `/login` にリダイレクトする(例: `src/routes/mypage.tsx`)
- `apps/api` — ElysiaJS。`src/app.ts` がアプリ本体で、`export type App` をEden Treatyがwebから型として参照する(`apps/web/src/lib/api.ts`)。APIの変更は自動的にwebの型に反映される。ローカルは `src/dev.ts`(Bun)、Cloudflare Workersは `src/worker.ts` がエントリ
- `packages/db` — Drizzleスキーマ(`src/schema.ts`)と接続ファクトリ。`DATABASE_URL` があればNeon、無ければPGlite(WASM Postgres)にフォールバックし、PGlite時は起動時に `migrations/` を自動適用する。スキーマ変更時は `bun run --cwd packages/db db:generate` でマイグレーションを生成してコミットする(DB接続不要)。Neonへの適用は `db:migrate`(要 `DATABASE_URL`)
- 認証はBetter Auth。`apps/api/src/auth.ts` でDrizzleアダプタと共に生成し、Elysiaの `/api/auth/*` で `auth.handler` に委譲する(プレフィックスを剥がさずRequestをそのまま渡すこと)。認証必須エンドポイントはルート定義に `{ requireSession: true }` を付けると `user` / `session` がコンテキストに入り、未ログインなら401で止まる(`app.ts` の `requireSession` マクロ。例: `/me`)。web側は `better-auth/react` の `authClient`(`apps/web/src/lib/auth.ts`)
- APIのエンドポイントには `t.Object` でリクエスト/レスポンススキーマを付ける(Eden Treaty経由でweb側の型精度に直結する)。エラー形式は `apps/api/src/errors.ts` の `errors` プラグインが `{ error, message? }` に統一する(プラグイン内のライフサイクルはデフォルトでlocalなので `as: 'global'` が必要)。ただし `/api/auth/*` の本文はBetter Authが持つため統一対象外。OpenAPIは `/openapi`(UI)と `/openapi/json`
- `packages/llm` — LLMアダプタ層。`summarize(input)` インターフェースにプロバイダ(Gemini / Workers AI / Ollama / fake)を差し込む設計。実装は `LLM_PROVIDER` 環境変数で切り替え

## 規約・進め方

- Lint/Formatはoxlintとoxfmtのみ(ESLint/Prettierは導入しない)。ルールは `.oxlintrc.json`、スタイルは `.oxfmtrc.json` に従う。`react-perf` プラグインは意図的に無効(インライン `style` とインラインハンドラを大量に警告するため)
- スタイルはTailwind CSS v4。インライン `style` 属性とCSS Modulesは使わない。設定はJSではなくCSSで、`apps/web/src/styles/global.css` の `@theme` にデザイントークンを置く。**`max-w-*` は `--container-*` 名前空間を読む**(`--width-*` では認識されない)。素の値を直接書かずトークン由来のユーティリティ(`text-ink-muted` / `max-w-page` など)を使う。プリフライトで足りない要素既定だけ `@layer base` で補う。グローバルCSSは `__root.tsx` で `?url` importして `head.links` に載せる(SSRのheadに `<link>` を出すため)
- 複数箇所で使う共通レイアウトのクラスは `apps/web/src/styles/page.ts` のような定数に切り出す(`@apply` はv4では非推奨)。それ以外はコンポーネントを抽出して `className` の羅列を閉じ込める
- クラスの並び順は `bun run format` が自動整列する(oxfmtの `sortTailwindcss`。`prettier-plugin-tailwindcss` と同じアルゴリズム)。**`stylesheet` にエントリCSSを指定しないと `@theme` のカスタムトークンが未知クラス扱いになり先頭に寄る**ので、`.oxfmtrc.json` で指定している
- commit前に `.githooks/pre-commit` が lint と format:check を実行する(`core.hooksPath` はpostinstallで設定。緊急時は `--no-verify`)
- 環境変数はリポジトリ直下の `.env` 1ファイルに集約する。`apps/api` は cwd が異なるため `--env-file=../../.env` で明示的に読み、`apps/web` は `vite.config.ts` の `envDir` で参照する。`.env` の空値は「未設定」として扱う(`??` ではなく `||` を使う)
- featureブランチ(例: `feature/1-monorepo-foundation`)で作業し、PR本文に `Refs #2` でIssueと紐付ける
- フェーズ順(基盤 → 認証 → ニュース取得 → サマライズ → 音声化)はIssue #2を正とする
- Neon / Cloudflare / Geminiの認証情報は未設定でもローカル起動とCIが通ることを維持する
- テストは `apps/api/test`(Vitest)、`apps/web/test`(Vitest + Testing Library、jsdom)、`e2e/`(Playwright)の3層。CIはジョブを分割して並列実行する(`.github/workflows/ci.yml`、共通セットアップは `.github/actions/setup`)
- E2Eでフォームを操作する前に `e2e/helpers.ts` の `gotoHydrated()` でハイドレーション完了を待つ。待たないと入力がDOMには入るがReactのstateに届かず(制御コンポーネントが空値を送信する)、送信ボタンもネイティブフォーム送信になってページが再読み込みされる
