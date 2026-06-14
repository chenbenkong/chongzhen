import http from 'node:http'

function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = ''
      res.on('data', (chunk) => { data += chunk })
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, data }))
      res.on('error', reject)
    }).on('error', reject)
  })
}

const urls = [
  'http://localhost:5175/src/main.tsx',
  'http://localhost:5175/src/App.tsx',
  'http://localhost:5175/src/components/GameOverScreen.tsx',
  'http://localhost:5175/src/index.css',
]

;(async () => {
  for (const url of urls) {
    try {
      const r = await get(url)
      const firstLine = r.data.split('\n').slice(0, 2).join(' | ')
      const errorMarker = r.data.includes('error') || r.data.includes('Error') || r.data.includes('throw') || r.data.includes('SyntaxError')
      console.log(`[${r.status}] ${url}`)
      console.log(`  > ${firstLine.slice(0, 250)}`)
      if (errorMarker) {
        console.log('  *** contains error markers ***')
        console.log(r.data.slice(0, 500))
      }
    } catch (e) {
      console.log(`[ERR] ${url}: ${e.message}`)
    }
  }
})()
