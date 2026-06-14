// 修复版 - 用 promise 替代 top-level await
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

get('http://localhost:5175/').then((result) => {
  console.log('Status:', result.status)
  console.log('Content-Type:', result.headers['content-type'])
  console.log('Body length:', result.data.length)
  console.log('--- First 30 lines ---')
  result.data.split('\n').slice(0, 30).forEach((line, i) => {
    console.log(`${i+1}: ${line.slice(0, 200)}`)
  })
}).catch((e) => {
  console.error('Error:', e.message)
})
