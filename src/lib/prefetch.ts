/** Warm the StretchDetail chunk when a card is about to be opened (hover / touch / focus). */
let done = false
export function prefetchStretchDetail() {
  if (done) return
  done = true
  void import('../pages/StretchDetail').catch(() => {
    done = false
  })
}
