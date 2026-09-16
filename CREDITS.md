# 素材クレジット

パンと珈琲「暁（あかつき）」は実在しません。デザイン習作として制作した架空のベーカリーです。
住所・電話番号・価格・営業時間はすべて架空のものです。

## 写真

[Unsplash](https://unsplash.com) の無償ライセンス（商用利用可・帰属表示は任意）の写真のみを使用しています。
Unsplash+（有料・透かし入り）の写真は使っていません。両点とも配信URLが `images.unsplash.com/photo-` で始まる無償枠のものです。

取得後、ffmpeg で共通のグレーディング（彩度を落とし、暖色寄りのカラーバランス、わずかな粒子）を通し、表示サイズへ縮小しています。原版のまま使用しているものはありません。

| ファイル | 撮影 | 出典 |
|---|---|---|
| `dawn` | Clark Young | https://unsplash.com/photos/jfbMODLPrQ0 |
| `coffee` | Najib Kalil | https://unsplash.com/photos/x-8DF-Ry0Zo |

各画像は `.webp`（実配信）と `.jpg`（フォールバック）の2形式を同梱しています。

## 書体

Google Fonts より、いずれもオープンライセンス。

| 用途 | 書体 |
|---|---|
| 和文見出し | Zen Antique |
| 和文本文 | Zen Kaku Gothic New |
| 欧文ディスプレイ（時刻・価格） | Fraunces |
| 欧文ラベル | Inter |

## 設計の参照

構図・余白・書体クラス・パレットの傾向は [Inspo](https://github.com/Nutlope/inspo)（MIT）の MCP サーバー経由で、
実在する飲食店サイト20件の実測値から引いています。参照した具体的なサイトと、何を引いて何を引かなかったかは
`docs/superpowers/specs/2026-09-16-akatsuki-bakery-site-design.md` に記載しています。

いずれのサイトのレイアウトも複製していません。
