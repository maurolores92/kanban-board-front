import {
  DocumentHeadTags,
  documentGetInitialProps,
  type DocumentHeadTagsProps
} from '@mui/material-nextjs/v16-pagesRouter'
import Document, { Head, Html, Main, NextScript, type DocumentContext, type DocumentProps } from 'next/document'

export default class CustomDocument extends Document<DocumentProps & DocumentHeadTagsProps> {
  static async getInitialProps(context: DocumentContext) {
    return documentGetInitialProps(context)
  }

  render() {
    return (
      <Html lang='es'>
        <Head>
          <link rel='icon' type='image/svg+xml' href='/favicon.svg' />
          <DocumentHeadTags {...this.props} />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}
