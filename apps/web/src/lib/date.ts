/**
 * ISO文字列を日本時間の表示に整える。タイムゾーンを明示するのは、SSR(UTC)と
 * ブラウザ(ローカル)で出力が割れるとハイドレーションエラーになるため。
 */
export function formatJst(iso: string) {
  return new Date(iso).toLocaleString('ja-JP', {
    timeZone: 'Asia/Tokyo',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
