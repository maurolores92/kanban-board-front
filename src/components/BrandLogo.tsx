import { useTheme } from '@mui/material/styles'

const BrandLogo = ({ size = 32 }: { size?: number }) => {
  const { palette } = useTheme()

  return (
    <svg width={size} height={size} viewBox='0 0 32 32' aria-hidden='true'>
      <rect width='32' height='32' rx='8' fill={palette.primary.main} />
      <rect x='7' y='7' width='5' height='18' rx='1.5' fill='#fff' />
      <rect x='13.5' y='7' width='5' height='11' rx='1.5' fill='#fff' fillOpacity='.8' />
      <rect x='20' y='7' width='5' height='14' rx='1.5' fill='#fff' fillOpacity='.6' />
    </svg>
  )
}

export default BrandLogo
