import { addCollection, Icon as IconifyIcon, type IconProps } from '@iconify/react'
import icons from 'src/configs/icons.json'

addCollection(icons)

const Icon = (props: IconProps) => <IconifyIcon ssr fontSize='1.375rem' {...props} />

export default Icon
