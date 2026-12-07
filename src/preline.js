let preline

export async function initPreline() {
  if (!preline) {
    preline = await import('preline')
  }
  requestAnimationFrame(() => {
    preline.HSStaticMethods?.autoInit()
  })
}
