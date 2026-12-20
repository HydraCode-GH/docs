
'use client'

import { useEffect } from 'react'
import './space404.css'

export default function Space404() {
  useEffect(() => {
    const stars = []
    let interval

    function createStar() {
      const star = document.createElement('div')
      star.className = 'star'

      star.style.top = `${Math.random() * window.innerHeight}px`
      star.style.right = '-5px'

      document.body.appendChild(star)
      stars.push(star)

      let right = -5

      function animate() {
        right += 3
        star.style.right = `${right}px`

        if (right >= window.innerWidth + 5) {
          star.remove()
          const index = stars.indexOf(star)
          if (index !== -1) stars.splice(index, 1)
          return
        }

        requestAnimationFrame(animate)
      }

      requestAnimationFrame(animate)
    }

    interval = setInterval(createStar, 100)

    return () => {
      clearInterval(interval)
      stars.forEach(star => star.remove())
    }
  }, [])

  return (
    <div className="space404">
      <div className="text">
        <div>Houston, wir haben ein Problem.</div>
        <h1>404</h1>
        <br />
        <div>Die Seite ist leider im All verloren gegangen.</div>
        <br />
        <div>
          Vielleicht wurde sie von Aliens entführt - oder du bist
          einfach falsch abgebogen.
        </div>
        <div>
          Versuch es nochmal oder kehre zur Startseite zurück.
        </div>
      </div>

      <div className="astronaut">
        <img
          src="https://images.vexels.com/media/users/3/152639/isolated/preview/506b575739e90613428cdb399175e2c8-space-astronaut-cartoon-by-vexels.png"
          alt="Astronaut"
        />
      </div>
    </div>
  )
}
