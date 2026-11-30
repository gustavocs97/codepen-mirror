

//    </main>

// add o codigo entre esses dois acima ea baixo

//    </body>


// Para adicionar esse JavaScript no WordPress sem usar as tags <script> diretamente, você pode enfileirar o script externo e adicionar o código personalizado através do functions.php do seu tema.

//    <script src="https://cdn.jsdelivr.net/gh/studio-freight/lenis@1.0.22/bundled/lenis.min.js"></script>

//<script>
        const lenis = new Lenis({
          duration: 1.2,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          orientation: 'vertical',
          gestureOrientation: 'vertical',
          smoothWheel: true,
          wheelMultiplier: 1,
          smoothTouch: false,
          touchMultiplier: 2,
          infinite: false,
        })

        //get scroll value
        lenis.on('scroll', (e) => {
          console.log(e)
        })

        function raf(time) {
          lenis.raf(time)
          requestAnimationFrame(raf)
        }

        requestAnimationFrame(raf)
 //   </script>