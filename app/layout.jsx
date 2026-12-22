
import { Footer, Layout, Navbar } from 'nextra-theme-docs'
import { Head } from 'nextra/components'
import { getPageMap } from 'nextra/page-map'
import 'nextra-theme-docs/style.css'

export const metadata = {}

const navbar = (
  <Navbar
    logo={
      <>
        <img
          src="/favicon.ico"
          width="32"
          height="32"
          style={{ marginRight: '8px' }}
        />
        <b>Starling Horizon Docs</b>
      </>
    }
  />
)
const footer = (
  <Footer>
    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
      <span>
        {' This work, made by '}
        <a href="https://github.com/TerribleScorpion">PinguinPocalypse@HydraCode,</a>
        {' is licensed under '}
        <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
          CC BY-NC-SA 4.0
        </a>
      </span>

      {['cc', 'by', 'nc', 'sa'].map(icon => (
        <img
          key={icon}
          src={`https://mirrors.creativecommons.org/presskit/icons/${icon}.svg`}
          alt={icon.toUpperCase()}
          width={16}
          height={16}
        />
      ))}
    </div>
  </Footer>
)

export default async function RootLayout({ children }) {
  return (
    <html lang="de" dir="ltr" suppressHydrationWarning>
      <Head />
      <body>
        <Layout
          navbar={navbar}
          footer={footer}
          pageMap={await getPageMap()}
          docsRepositoryBase="https://github.com/shuding/nextra/tree/main/docs"
        >
          {children}
        </Layout>
      </body>
    </html>
  )
}
