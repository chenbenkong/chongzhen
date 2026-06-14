// 简单 Node 脚本：下载页面 HTML 并打印前 100 行
import http from 'node:http'
import { promisify } from 'node:util'

const get = (url) => new Promise((resolve, reject) => {
  http.get(url, (res) => {
    let data = ''
    res.on('data', (chunk) => { data += chunk })
    res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, data }))
    res.on('error', reject)
  }).on('error', reject)
})

try {
  const result = await get('http://localhost:5175/')
  console.log('Status:', result.status)
  console.log('Content-Type:', result.headers['content-type'])
  console.log('Body length:', result.data.length)
  console.log('--- First 100 lines ---')
  result.data.split('\n').slice(0, 100).forEach((line, i) => {
    console.log(`${i+1}: ${line}`)
  })
} catch (e) {
  console.error('Error:', e.message)
}
