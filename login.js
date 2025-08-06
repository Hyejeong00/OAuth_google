const googleLoginButton = document.querySelector("#google")

const profileImage = document.querySelector("img")
const userName = document.querySelector("#user_name")
const logoutButton = document.querySelector("#logout_button")

let googleAccessToken = null

function renderUserInfo(imgURL, name) {
  profileImage.src = imgURL
  userName.textContent = name
}

googleLoginButton.onclick = async () => {
    const res = await axios.get('http://localhost:3000/google/login-url')
    location.href = res.data.url
}

window.onload = async () => {
    const url = new URL(location.href)
    const urlParams = url.searchParams
    const authorizationCode = urlParams.get('code')

    if(authorizationCode){
        const codeRes = await axios.post(`http://localhost:3000/google/callback`, { authorizationCode })
        googleAccessToken = codeRes.data
        console.log(googleAccessToken)
        const tokenRes = await axios.post(`http://localhost:3000/google/userinfo`, { googleAccessToken })
        console.log(tokenRes.data)
        const user = tokenRes.data

        renderUserInfo(user.picture, user.name)
        console.log("구글 로그인 성공")
    }
}

logoutButton.onclick = () => {
    axios.delete("http://localhost:3000/google/logout", {
      data: { googleAccessToken }
    })
    .then(res => {
      console.log(res.data)
      renderUserInfo('', '')
    })
}
