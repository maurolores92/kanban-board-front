import '@mui/material/Button'
import '@mui/material/styles'

type CustomColors = Record<
  | 'darkRgb'
  | 'mainRgb'
  | 'lightRgb'
  | 'lightPaperBg'
  | 'darkPaperBg'
  | 'bodyBg'
  | 'trackBg'
  | 'avatarBg'
  | 'tableHeaderBg',
  string
>

declare module '@mui/material/styles' {
  interface Palette {
    customColors: CustomColors
  }
  interface PaletteOptions {
    customColors?: CustomColors
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides {
    tonal: true
  }
}
