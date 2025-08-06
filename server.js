const express = require('express')
const cors = require('cors')
const axios = require('axios')
const dotenv = require("dotenv")
dotenv.config()

let googleClientId = process.env.GOOGLE_CLIENT_ID
let googleSecretCode = process.env.GOOGLE_CLIENT_SECRET
let redirectUri = process.env.GOOGLE_REDIRECT_URI

const app = express()
app.use(express.json())
app.use(cors({
  origin: ['http://localhost:5500', 'http://127.0.0.1:5500'],
  methods: ['GET', 'POST', "DELETE"]
}))

// 1. 구글 로그인 요청 URL 만들기
app.get('/google/login-url', (req, res) => {
  const base = 'https://accounts.google.com/o/oauth2/v2/auth'
  const query = new URLSearchParams({
    client_id: googleClientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'email profile',
    access_type: 'offline',
    prompt: 'consent'
  })

  res.send({ url: `${base}?${query}` })
})

// 2. 구글 콜백 (Authorization Code → Access Token 교환)
app.post('/google/callback', async (req, res) => {
  try {
    const { authorizationCode } = req.body

    const params = new URLSearchParams()
    params.append('code', authorizationCode)
    params.append('client_id', googleClientId)
    params.append('client_secret', googleSecretCode)
    params.append('redirect_uri', redirectUri)
    params.append('grant_type', 'authorization_code')

    const response = await axios.post('https://oauth2.googleapis.com/token', params.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })

    res.send(response.data.access_token)  // 클라이언트에서 받을 토큰
  } catch (err) {
    console.error(err)
    res.status(500).send('토큰 교환 실패')
  }
})


// 3. 사용자 정보 요청
app.post("/google/userinfo", async (req,res) => {
    const { googleAccessToken } = req.body
    
    const userRes = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${googleAccessToken}`
      }
    })

    const userInfo = userRes.data
    res.send(userInfo)

  })

app.delete("/google/logout", async (req, res) => {
    const { googleAccessToken } = req.body

    const response = await axios.post(`https://oauth2.googleapis.com/revoke?token=${googleAccessToken}`, {}, {
        headers: {
        'Content-type': 'application/x-www-form-urlencoded'
      }

    })
    res.send("로그아웃 성공!")
})



app.listen(3000, () => console.log("서버 실행 중"))
